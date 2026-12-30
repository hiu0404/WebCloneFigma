import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const editions = JSON.parse(readFileSync(new URL('../server/news-editions.json', import.meta.url), 'utf8'))
const read = file => JSON.parse(readFileSync(file, 'utf8'))
if (process.argv[2] === '--preview') {
  const preview = read(process.argv[3])
  assert.deepEqual(preview.removed, [])
  // Only pages whose published output changes may receive a new lastmod.
  const expected = [
    ...Object.keys(editions).map(slug => '/tin-tuc/' + slug),
    ...[4,5,6,7,8].map(n => '/tin-tuc?page=' + n),
    '/san-pham/ban-phau-tich-benh-pham',
    '/san-pham/may-dan-lamen-tung-lam-ipi-pathoslide',
    '/san-pham/may-quet-tieu-ban-tu-dong-tissuescope-le120', '/san-pham/may-quet-tieu-ban-tissuescope-iq-huron',
  ]
  assert.deepEqual(preview.changed.sort(), expected.sort())
  console.log('PAGES_CHANGED', expected.length, 'REMOVED 0')
  process.exit(0)
}

const { base, pages, findings } = read(process.argv[2])
assert.ok(base === 'https://eco-link.vn' || /^http:\/\/127\.0\.0\.1:\d+$/.test(base))
assert.deepEqual(findings, [])
async function get(path) {
  const url = new URL(path, base)
  assert.equal(url.origin, base)
  const res = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(25000) })
  assert.equal(res.status, 200, path)
  return res
}
const articles = pages.filter(p => p.path.startsWith('/tin-tuc/'))
assert.equal(articles.length, 46)
for (const page of articles) {
  assert.ok(page.title && page.title.length <= 70, page.path + ' ' + page.title)
  assert.ok(page.description && page.description.length <= 165, page.path + ' ' + page.description)
}
let images = 0
for (const [slug, entry] of Object.entries(editions)) {
  const p = articles.find(row => row.path === '/tin-tuc/' + slug)
  assert.ok(p, slug)
  if (entry.seoTitle) assert.equal(p.title, entry.seoTitle, slug)
  if (entry.seoDescription) assert.equal(p.description, entry.seoDescription, slug)
  if (!entry.image) continue
  assert.equal(p.ogImage, base + entry.image, slug)
  assert.equal(p.articleImage, base + entry.image, slug)
  const res = await get(entry.image)
  assert.match(res.headers.get('content-type') || '', /^image\/webp/i)
  assert.ok(Buffer.from(await res.arrayBuffer()).equals(readFileSync('public' + entry.image)), slug)
  images++
}
assert.equal(images, 25)
const products = pages.filter(p => p.path.startsWith('/san-pham/'))
assert.equal(products.length, 57)
let answers = 0
for (const page of products) {
  const item = await (await get('/api/public/products/' + page.path.slice('/san-pham/'.length))).json()
  if(!process.env.ECOLINK_CMS_ESTABLISHED)assert.ok(item.guide?.mobileContact, page.path)
  for (const faq of item.faqs.filter(f => f.enabled !== false)) {
    if(!faq.sourceUrl&&process.env.ECOLINK_CMS_ESTABLISHED)continue
    assert.ok(faq.sourceUrl && /^https?:\/\//.test(faq.sourceUrl), page.path)
    answers++
  }
}
if(!process.env.ECOLINK_CMS_ESTABLISHED)assert.equal(answers, 237)
console.log('NEWS_ARTICLES', articles.length, 'LOCAL_WEBP', images, 'PRODUCTS', products.length, 'FAQ_SOURCES', answers)
