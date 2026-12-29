import { reviewedScope } from '../server/leica.js'
// Read-only audit of public sitemap URLs and server-delivered HTML.
// node scripts/audit_public_seo.mjs [base URL] [--json path] [--csv path]
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { buildProductHeading } from '../src/lib/productSeoSchema.js'

const args = process.argv.slice(2)
const base = (args[0]?.startsWith('http') ? args.shift() : 'https://eco-link.vn').replace(/\/$/, '')
const output = (flag) => { const index = args.indexOf(flag); return index < 0 ? '' : args[index + 1] || '' }
const jsonPath = output('--json')
const csvPath = output('--csv')
const origin = new URL(base).origin
const headers = { 'User-Agent': 'EcolinkSeoAudit/2.0' }
const findings = []
const pages = []

const decode = (text) => String(text || '').replace(/&(?:amp|quot|lt|gt|#39);/g, (key) => ({
  '&amp;': '&', '&quot;': '"', '&lt;': '<', '&gt;': '>', '&#39;': "'",
})[key])
const plain = (html) => decode(String(html || '').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim()
const attr = (tag, name) => decode(tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))?.[1]
  ?? tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'))?.[2] ?? '')
const tagWith = (html, tagName, attrName, value) => [...html.matchAll(new RegExp(`<${tagName}\\b[^>]*>`, 'gi'))]
  .map((match) => match[0]).find((tag) => attr(tag, attrName).toLowerCase() === value) || ''

function issue(url, type, problem, severity, recommendation, details = '') {
  findings.push({ url, type, issue: problem, severity, recommendation, details, status: 'open' })
}
function kind(path) {
  if (path.startsWith('/san-pham/')) return 'product'
  if (path.startsWith('/tin-tuc/')) return 'article'
  if (path.startsWith('/tin-tuc')) return 'news-index'
  if (['/', '/gioi-thieu', '/lien-he'].includes(path)) return 'core'
  return 'category-or-static'
}
function localUrl(raw, pageUrl) {
  if (!raw || /^(?:#|mailto:|tel:|javascript:|data:)/i.test(raw)) return ''
  try { const url = new URL(raw, pageUrl); url.hash = ''; return url.origin === origin ? url.href : '' }
  catch { return '' }
}
function schemaEntities(html, url, type) {
  const entities = []
  for (const match of html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try { const data = JSON.parse(match[1]); entities.push(...(data['@graph'] || [data])) }
    catch { issue(url, type, 'invalid_json_ld', 'High', 'Sửa cú pháp JSON-LD trong HTML phía server.') }
  }
  return entities
}

async function inspect(path) {
  const url = `${base}${path}`
  const type = kind(path)
  let response
  try { response = await fetch(url, { redirect: 'manual', headers, signal: AbortSignal.timeout(20000) }) }
  catch (error) { issue(url, type, 'request_failed', 'Critical', 'Kiểm tra máy chủ và TLS.', String(error)); return }
  if (response.status !== 200) {
    issue(url, type, 'non_200', 'Critical', 'Chỉ giữ URL trả về HTTP 200 trong sitemap.', `HTTP ${response.status}`)
    return
  }
  const html = await response.text()
  const canonical = attr(tagWith(html, 'link', 'rel', 'canonical'), 'href')
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]).trim()
  const description = attr(tagWith(html, 'meta', 'name', 'description'), 'content').trim()
  // An inline span does not insert spaces before punctuation in a heading.
  const headings = [...html.matchAll(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>/gi)].map((match) => plain(match[1].replace(/<\/?span\b[^>]*>/gi, '')))
  const robots = [response.headers.get('x-robots-tag') || '', attr(tagWith(html, 'meta', 'name', 'robots'), 'content')].join(',').toLowerCase()
  const entities = schemaEntities(html, url, type)
  const schema = entities.map((item) => item['@type'])
  const social = [...html.matchAll(/<meta\b[^>]*>/gi)].map(m => m[0]).filter(tag => attr(tag,'property') === 'og:image')
  const ogImage = attr(social[0] || '', 'content')
  if (social.length !== 1 || !/^https?:\/\//i.test(ogImage)) issue(url, type, 'invalid_sharing_image', 'High', 'Kiểm tra ảnh chia sẻ và địa chỉ tuyệt đối của ảnh.')
  const articleImage = entities.find(node => node['@type'] === 'Article')?.image
  if (type === 'article' && !articleImage) issue(url, type, 'missing_article_image', 'Review', 'Đối chiếu ảnh minh họa phù hợp với bài viết.')
  const trails = entities.filter(node => node['@type'] === 'BreadcrumbList')
  if (schema.includes('CollectionPage') || path.startsWith('/khang-the/khang-the-vitro/')) {
    const items = trails[0]?.itemListElement
    if (trails.length !== 1 || !Array.isArray(items) || items.length < 2 || items.at(-1)?.item !== url ||
        items.some((n,i) => n.position !== i + 1 || !n.name || !localUrl(n.item, url))) {
      issue(url, type, 'invalid_category_breadcrumb', 'High', 'Đồng bộ đường dẫn phân cấp trong HTML và React.')
    }
  }
  const links = [...html.matchAll(/<a\b[^>]*>/gi)].map((match) => localUrl(attr(match[0], 'href'), url)).filter(Boolean)
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => ({
    src: localUrl(attr(match[0], 'src'), url), alt: attr(match[0], 'alt'),
  }))
  const questions = [...html.matchAll(/<h3>(.*?)<\/h3>/gi)].map(m=>plain(m[1]))
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1] || ''
  if (!title) issue(url, type, 'missing_title', 'High', 'Đặt SEO Title riêng cho trang.')
  if (!description) issue(url, type, 'missing_description', 'Medium', 'Đặt Meta Description riêng cho trang.')
  if (canonical !== `${origin}${path}`) issue(url, type, 'canonical_mismatch', 'High', 'Đặt canonical đúng URL chính thức.', canonical || 'missing')
  if (!headings[0]) issue(url, type, 'missing_h1', 'High', 'Đưa H1 chủ đề vào HTML ban đầu.')
  if (headings.length > 1) issue(url, type, 'multiple_h1', 'Low', 'Kiểm tra cấu trúc tiêu đề.', String(headings.length))
  if (/noindex|nosnippet|none/.test(robots)) issue(url, type, 'blocked_index_or_snippet', 'High', 'Gỡ chỉ thị chặn trên URL cần lập chỉ mục.', robots)
  if (!schema.includes('Organization')) issue(url, type, 'missing_organization_schema', 'Medium', 'Bổ sung Organization JSON-LD.')
  if (type === 'product' && !schema.includes('Product')) issue(url, type, 'missing_product_schema', 'High', 'Bổ sung Product JSON-LD từ dữ liệu thật.')
  if (type === 'article' && !schema.includes('Article')) issue(url, type, 'missing_article_schema', 'High', 'Bổ sung Article JSON-LD.')
  if (['product', 'article'].includes(type) && !schema.includes('BreadcrumbList')) issue(url, type, 'missing_breadcrumb_schema', 'Medium', 'Bổ sung BreadcrumbList.')
  if (type === 'product') {
    const folded = (headings[0] || '').normalize('NFC').toLowerCase().replace(/[™®]/g,'')
    if (/\b([a-z]{3,}[a-z0-9]*)[\s–-]+\1\b/.test(folded))
      issue(url,type,'repeated_heading_word','Medium','Rà soát tên model lặp trong H1.', headings[0])
    const product = entities.find((item) => item['@type'] === 'Product')
    const page = entities.find((item) => item['@type'] === 'WebPage')
    const crumb = entities.find((item) => item['@type'] === 'BreadcrumbList')?.itemListElement?.at(-1)
    if (page?.name && page.name !== headings[0]) issue(url, type, 'webpage_name_h1_mismatch', 'Medium', 'Đồng nhất WebPage name và H1.', `${page.name} <> ${headings[0]}`)
    try {
      const productResponse = await fetch(`${base}/api/public/products/${encodeURIComponent(path.split('/').at(-1))}`, { headers, signal: AbortSignal.timeout(20000) })
      if (!productResponse.ok) issue(url, type, 'product_api_unavailable', 'High', 'Kiểm tra API sản phẩm.', String(productResponse.status))
      else {
        const item = await productResponse.json()
        if (!item.faqs?.some(faq=>faq.enabled !== false)) issue(url,type,'review_product_faq','Review','Đối chiếu tài liệu hãng trước khi thêm FAQ riêng.')
        if (item.faqs?.some(faq=>faq.enabled !== false && !item.editorial?.suppressFaq && !questions.includes(faq.question)))
          issue(url,type,'missing_initial_faq','High','Kiểm tra đồng bộ FAQ giữa API và HTML.')
        if (item.pdfUrl && !html.includes(item.pdfUrl.replaceAll('&','&amp;'))) issue(url,type,'missing_initial_pdf','Medium','Bổ sung liên kết tài liệu trong HTML.')
        const expected = buildProductHeading(item.name || item.title, item.model || item.sku, item.brand, item.seoName)
        const card = reviewedScope(item) ? item.name : expected
        if (product?.name !== card) issue(url,type,'product_name_mismatch','Medium','Kiểm tra tên Product với tên thẻ đã duyệt.',product?.name+' <> '+card)
        if (crumb?.name !== card) issue(url,type,'breadcrumb_name_mismatch','Low','Kiểm tra tên sản phẩm cuối breadcrumb.',crumb?.name+' <> '+card)
        if (expected !== headings[0]) issue(url, type, 'product_heading_inconsistent', 'Medium', 'Kiểm tra tên, model, hãng và H1 phía server.', `${expected} <> ${headings[0]}`)
      }
    } catch { issue(url, type, 'product_api_unavailable', 'High', 'Kiểm tra API sản phẩm công khai.') }
  }
  if (plain(main).length < (['product', 'article'].includes(type) ? 180 : 70)) {
    issue(url, type, 'thin_initial_html', 'Medium', 'Bổ sung nội dung đã xác minh vào HTML phía server.', `characters=${plain(main).length}`)
  }
  for (const image of images) if (image.src && !image.alt.trim()) {
    issue(url, type, 'missing_image_alt', 'Low', 'Viết alt mô tả đúng ảnh có ý nghĩa nội dung.', image.src)
  }
  pages.push({ url, path, type, canonical, schema, ogImage, articleImage, questions, title, description, h1: headings[0] || '', links, images: images.map((item) => item.src).filter(Boolean) })
}

async function batches(items, size, action) {
  for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map(action))
}
async function headStatus(url) {
  try { return (await fetch(url, { method: 'HEAD', redirect: 'manual', headers, signal: AbortSignal.timeout(20000) })).status }
  catch { return 0 }
}
async function inspectTechnicalRoutes() {
  const robotsUrl = `${base}/robots.txt`
  try {
    const robotsResponse = await fetch(robotsUrl, { redirect: 'manual', headers, signal: AbortSignal.timeout(20000) })
    const robots = await robotsResponse.text()
    if (robotsResponse.status !== 200 || !robots.split(/\r?\n/).some((line) => line.trim() === `Sitemap: ${origin}/sitemap.xml`)) {
      issue(robotsUrl, 'technical', 'robots_or_sitemap_discovery', 'High', 'Trả robots.txt hợp lệ và khai báo sitemap chính thức.', `HTTP ${robotsResponse.status}`)
    }
    if (/^Disallow:\s*\/\s*$/im.test(robots)) issue(robotsUrl, 'technical', 'site_blocked_by_robots', 'Critical', 'Gỡ lệnh chặn toàn bộ website khỏi robots.txt.')
  } catch (error) { issue(robotsUrl, 'technical', 'robots_request_failed', 'High', 'Kiểm tra robots.txt.', String(error)) }
  for (const path of ['/tim-kiem', '/admin']) {
    const url = `${base}${path}`
    try {
      const response = await fetch(url, { redirect: 'manual', headers, signal: AbortSignal.timeout(20000) })
      const html = await response.text()
      const robots = `${response.headers.get('x-robots-tag') || ''},${attr(tagWith(html, 'meta', 'name', 'robots'), 'content')}`
      if (!/noindex/i.test(robots)) issue(url, 'technical', 'nonpublic_page_indexable', 'High', 'Đặt noindex cho trang quản trị và tìm kiếm nội bộ.', robots)
    } catch (error) { issue(url, 'technical', 'technical_route_failed', 'Medium', 'Kiểm tra trang và chỉ thị noindex.', String(error)) }
  }
  for (const route of ['/san-pham/', '/tin-tuc/', '/giai-phau-benh/', '/kinh-hien-vi/']) {
    const url = base+route+'__missing_ecolink_page__'
    const status = await headStatus(url)
    if(status!==404) issue(url,'technical','missing_route_not_404','High','Trả 404 cho URL không tồn tại.',String(status))
  }
  const missingUrl = `${base}/__ecolink_seo_audit_missing_page__`
  const missingStatus = await headStatus(missingUrl)
  if (missingStatus !== 404) issue(missingUrl, 'technical', 'soft_404', 'High', 'Trả HTTP 404 thật cho URL không tồn tại.', `HTTP ${missingStatus || 'failed'}`)
  const slashUrl = `${base}/gioi-thieu/`
  try {
    const response = await fetch(slashUrl, { method: 'HEAD', redirect: 'manual', headers, signal: AbortSignal.timeout(20000) })
    if (response.status !== 301 || new URL(response.headers.get('location') || '', base).pathname !== '/gioi-thieu') {
      issue(slashUrl, 'technical', 'trailing_slash_duplicate', 'Medium', 'Chuyển hướng 301 về URL chính thức không có dấu gạch chéo cuối.', `HTTP ${response.status}`)
    }
  } catch (error) { issue(slashUrl, 'technical', 'trailing_slash_check_failed', 'Low', 'Kiểm tra chuẩn hóa dấu gạch chéo cuối.', String(error)) }
}
async function save(file, content) {
  if (!file) return
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, content, 'utf8')
}
const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`

async function main() {
  const sitemap = await fetch(`${base}/sitemap.xml`, { headers, signal: AbortSignal.timeout(20000) })
  if (!sitemap.ok) throw new Error(`Sitemap HTTP ${sitemap.status}`)
  const xml = await sitemap.text()
  const locations = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)].map((match) => decode(match[1]))
  if (!locations.length || !/<urlset\b/.test(xml) || !xml.trim().endsWith('</urlset>') || locations.length !== (xml.match(/<url>/g)||[]).length)
    issue(base+'/sitemap.xml','sitemap','invalid_sitemap','Critical','Kiểm tra cấu trúc XML và danh sách URL.')
  const imageLocations = [...xml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m=>localUrl(decode(m[1]),base)).filter(Boolean)
  const seen = new Set()
  const paths = []
  for (const location of locations) {
    let path
    try { const url = new URL(location); if (url.origin !== origin) throw new Error(); path = url.pathname + url.search }
    catch { issue(location, 'sitemap', 'invalid_sitemap_url', 'High', 'Chỉ dùng URL tuyệt đối thuộc eco-link.vn.'); continue }
    if (seen.has(path)) issue(location, 'sitemap', 'duplicate_sitemap_url', 'Medium', 'Gỡ URL trùng khỏi sitemap.')
    else { seen.add(path); paths.push(path) }
  }
  await batches(paths, 8, inspect)
  await inspectTechnicalRoutes()
  for (const field of ['title', 'description', 'h1']) {
    const groups = new Map()
    for (const page of pages) {
      const value = page[field].toLocaleLowerCase('vi').replace(/\s+/g, ' ').trim()
      if (value) groups.set(value, [...(groups.get(value) || []), page])
    }
    for (const group of groups.values()) if (group.length > 1) for (const page of group) {
      issue(page.url, page.type, `duplicate_${field}`, 'Medium', `Viết ${field === 'title' ? 'SEO Title' : field} riêng.`, group.map((item) => item.path).join(', '))
    }
  }
  const inbound = new Map(paths.map((path) => [`${base}${path}`, 0]))
  for (const page of pages) for (const link of new Set(page.links)) {
    if (link !== page.url && inbound.has(link)) inbound.set(link, inbound.get(link) + 1)
  }
  for (const page of pages) if (page.path !== '/' && !inbound.get(page.url)) {
    issue(page.url, page.type, 'orphan_in_initial_html', 'Medium', 'Thêm liên kết từ danh mục hoặc bài viết liên quan trong HTML ban đầu.')
  }
  const linked = [...new Set(pages.flatMap((page) => page.links))].filter((url) => !inbound.has(url))
  await batches(linked, 8, async (url) => {
    const status = await headStatus(url)
    if (!status || status >= 400) issue(url, 'internal-link', 'broken_internal_link', 'High', 'Sửa hoặc gỡ liên kết bị lỗi.', `HTTP ${status || 'failed'}`)
    else if (status >= 300) {
      const visited = new Set()
      let next = url
      let error = 'redirecting_internal_link'
      while (next) {
        if (visited.has(next)) {error = 'redirect_loop';break}
        if (visited.size >= 8) {error='redirect_chain';break}
        visited.add(next)
        const r = await fetch(next,{method:'HEAD',redirect:'manual',headers,signal:AbortSignal.timeout(10000)}).catch(()=>null)
        if(!r || r.status >= 400) {error='broken_redirect';break}
        if(r.status < 300) break
        if(visited.size > 1) error='redirect_chain'
        next = localUrl(r.headers.get('location'),next)
      }
      issue(url,'internal-link',error,['redirect_loop','broken_redirect'].includes(error)?'High':'Low','Trỏ trực tiếp đến URL đích.',[...visited].join(' → '))
    }
  })
  const imageUrls = [...new Set([...imageLocations,...pages.flatMap(page=>page.images)])]
  const imageChecks = []
  await batches(imageUrls, 8, async (url) => {
    const response = await fetch(url,{method:'HEAD',headers,signal:AbortSignal.timeout(15000)}).catch(()=>null)
    const status = response?.status || 0
    const size = Number(response?.headers.get('content-length'))
    imageChecks.push({url,status,bytes:size})
    if(size > 1000000) issue(url,'image','large_image','Review','Kiểm tra kích thước ảnh và phương án WebP.',String(size))
    if (!response?.ok || !response.headers.get('content-type')?.startsWith('image/')) issue(url, 'image', 'broken_image', 'High', 'Sửa đường dẫn ảnh lỗi.', `HTTP ${status || 'failed'}`)
  })
  const summary = { sitemapUrls: paths.length, pagesChecked: pages.length, findings: findings.length,
    bySeverity: Object.fromEntries(['Critical', 'High', 'Medium', 'Low', 'Review'].map((level) => [level, findings.filter((item) => item.severity === level).length])) }
  const report = { imageChecks, base, generatedAt: new Date().toISOString(), summary, findings, pages }
  await save(jsonPath, JSON.stringify(report, null, 2))
  await save(csvPath, ['URL,Loại trang,Vấn đề,Mức độ nghiêm trọng,Đề xuất xử lý,Chi tiết,Trạng thái',
    ...findings.map((item) => [item.url, item.type, item.issue, item.severity, item.recommendation, item.details, item.status].map(csvCell).join(','))].join('\n'))
  console.log(`Sitemap URLs: ${paths.length}`)
  console.log(`Pages checked: ${pages.length}`)
  console.log(`Findings: ${findings.length} (${Object.entries(summary.bySeverity).map(([key, count]) => `${key} ${count}`).join(', ')})`)
  if (jsonPath) console.log(`JSON report: ${jsonPath}`)
  if (csvPath) console.log(`CSV report: ${csvPath}`)
  if (findings.some((item) => ['Critical', 'High'].includes(item.severity))) process.exitCode = 1
}

await main()
