// Read-only release checks against both the staging origin and the public site.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { vitroDossier, vitroPath } from '../src/lib/publicSeo.js'

const { base, pages, summary } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))
assert.ok(base === 'https://eco-link.vn' || /^http:\/\/127\.0\.0\.1:\d+$/.test(base))
assert.ok(pages.length > 0 && pages.length === summary.sitemapUrls)
const page = path => pages.find(p => p.path === path)
async function get(path, method = 'GET') {
  const url = new URL(path, base)
  assert.equal(url.origin, base)
  const r = await fetch(url, { method, redirect: 'error', signal: AbortSignal.timeout(18000) })
  assert.equal(r.status, 200, path)
  return r
}
const localImages = new Set()
for (const p of pages) {
  assert.ok(p.ogImage, p.path)
  if (new URL(p.ogImage).origin === base) localImages.add(p.ogImage)
  if (p.schema.includes('CollectionPage') || p.path.startsWith(vitroPath + '/')) {
    assert.equal(p.schema.filter(type => type === 'BreadcrumbList').length, 1, p.path)
  }
}
// Check the actual initial HTML both before activation and on the public host.
const collections = pages.filter(p => p.schema.includes('CollectionPage'))
for (const {path} of collections) {
  const html = await (await get(path)).text()
  const trails = [...html.matchAll(/<nav aria-label="Breadcrumb">([\s\S]*?)<\/nav>/g)]
  assert.equal(trails.length, 1, path + ' breadcrumb')
  assert.equal((html.match(/<h1\b/g) || []).length, 1, path + ' H1')
  assert.equal((trails[0][1].match(/aria-current="page"/g) || []).length, 1, path + ' current page')
  assert.ok(trails[0][1].includes('<a href="/">'), path + ' home link')
}
console.log('CATEGORY_HTML_OK', collections.length)
const notice = page('/tin-tuc/thong-bao-thu-hoi-ban-cong-bo-tieu-chuan-ap-dung-thiet-bi-y-te-loai-a')
assert.ok(notice?.articleImage && notice.ogImage, 'Missing notice image')
if (new URL(notice.articleImage).origin === base) localImages.add(notice.articleImage)
const images = [...localImages]
for (let i=0; i<images.length; i+=4) {
  await Promise.all(images.slice(i,i+4).map(async url => {
    const r = await get(url, 'HEAD')
    assert.match(r.headers.get('content-type') || '', /^image\//, url)
  }))
}
for (const route of ['/', '/san-pham']) {
  const data = await (await get('/api/public/directory?path=' + encodeURIComponent(route))).json()
  const html = await (await get(route)).text()
  const embedded = JSON.parse(html.match(/id="ecolink-directory">([^<]*)<\/script>/)?.[1] || 'null')
  assert.deepEqual(embedded, data)
  const links = data.groups.flatMap(g => g.links)
  assert.ok(links.length > 0)
  for (const link of links) assert.ok(page(route).links.includes(base + link.href), link.href)
}
assert.ok((await (await get(vitroPath)).text()).includes(vitroDossier))
const panels = pages.filter(p => p.path.startsWith(vitroPath + '/'))
for (const panel of panels) assert.ok(page('/khang-the').links.includes(panel.url), panel.path)
if(!process.env.ECOLINK_CMS_ESTABLISHED){
  const fsC = await (await get('/san-pham/kinh-hien-vi-so-sanh-fs-c-fs-m')).text()
  assert.ok(fsC.includes('https://www.leica-microsystems.com/en/products/microscopes/family/leica-fs-c'))
  assert.ok(!fsC.includes('www.leica-microsystems.com/products/light-microscopes/p/leica-fs-c/'))
  const pci = await (await get('/san-pham/lam-kinh-tich-dien-duong-pci')).text()
  assert.match(pci, /href="https:\/\/www\.vitomedical\.no\/wp-content\/uploads\/2023\/01\/Citotest-Histopathology-catalogue\.pdf#page=11"/)
}
console.log('SEO_SURFACES_OK', pages.length, 'BREADCRUMBS', pages.filter(p=>p.schema.includes('BreadcrumbList')).length,
  'OG', pages.filter(p=>p.ogImage).length, 'ARTICLE_IMAGES', pages.filter(p=>p.articleImage).length, 'VITRO', panels.length)
