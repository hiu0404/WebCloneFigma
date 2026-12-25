// Read-only crawl of every URL currently published in the site's sitemap.
// Usage: node scripts/audit_public_seo.mjs http://127.0.0.1:5180
const base = (process.argv[2] || 'https://eco-link.vn').replace(/\/$/, '')
const publicOrigin = 'https://eco-link.vn'

function pathsFromSitemap(xml) {
  return [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)]
    .map((match) => new URL(match[1].replace(/&amp;/g, '&')).pathname + new URL(match[1].replace(/&amp;/g, '&')).search)
}

function structuredTypes(html) {
  const types = []
  for (const match of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try {
      const data = JSON.parse(match[1])
      for (const item of data['@graph'] || [data]) types.push(item['@type'])
    } catch { types.push('INVALID_JSON_LD') }
  }
  return types
}

async function check(path) {
  const response = await fetch(`${base}${path}`, { redirect: 'manual', headers: { 'User-Agent': 'EcolinkSeoAudit/1.0' } })
  const html = await response.text()
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1]?.replace(/&amp;/g, '&')
  const expected = `${publicOrigin}${path}`
  const types = structuredTypes(html)
  const issues = []
  if (response.status !== 200) issues.push(`HTTP ${response.status}`)
  if (canonical !== expected) issues.push(`canonical ${canonical || 'missing'}`)
  if (!/<title>[^<]+<\/title>/.test(html)) issues.push('missing title')
  if (!/<meta name="description" content="[^"]+"/.test(html)) issues.push('missing description')
  if (!/<h1(?:\s|>)[\s\S]*?<\/h1>/.test(html)) issues.push('missing H1 in initial HTML')
  if (/noindex/i.test(response.headers.get('x-robots-tag') || '') || /<meta name="robots" content="[^"]*noindex/i.test(html)) issues.push('noindex')
  if (!types.includes('Organization')) issues.push('missing Organization JSON-LD')
  if (path.startsWith('/san-pham/') && !types.includes('Product')) issues.push('missing Product JSON-LD')
  if (path.startsWith('/tin-tuc/') && !types.includes('Article')) issues.push('missing Article JSON-LD')
  if (types.includes('INVALID_JSON_LD')) issues.push('invalid JSON-LD')
  return { path, issues }
}

const sitemapResponse = await fetch(`${base}/sitemap.xml`)
if (!sitemapResponse.ok) throw new Error(`Sitemap HTTP ${sitemapResponse.status}`)
const paths = pathsFromSitemap(await sitemapResponse.text())
const results = []
for (let offset = 0; offset < paths.length; offset += 8) {
  results.push(...await Promise.all(paths.slice(offset, offset + 8).map(check)))
}
const problems = results.filter((result) => result.issues.length)
console.log(`Sitemap URLs: ${paths.length}`)
console.log(`URLs with technical issues: ${problems.length}`)
for (const { path, issues } of problems) console.log(`${path}: ${issues.join(', ')}`)
if (problems.length) process.exitCode = 1
