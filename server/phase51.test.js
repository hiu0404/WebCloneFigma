import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import { renderNewsIndexInitialHtml, renderProductInitialHtml } from './public-seo.js'
import { buildProductSeoDescription } from '../src/lib/productSeoSchema.js'
import { withCatalogAdditions } from './catalog-additions.js'

test('article images have an escaped editor label or the article title', () => {
  const article = { title: 'A & B', status: 'published', slug: 'test', imageUrl: '/uploads/image.png', featured: true }
  const labelled = { ...article, editorial: { imageAlt: 'Ảnh "thử" <1>' } }
  const cards = renderNewsIndexInitialHtml([labelled, article])
  assert.match(cards, /alt="Ảnh &quot;thử&quot; &lt;1&gt;"/)
  assert.match(cards, /alt="A &amp; B"/)
  const detail = renderProductInitialHtml({title:'T'}, 'https://eco-link.vn', { products: [
    { name: article.title, featured: true, image: article.imageUrl, href: '/san-pham/test' },
  ] })
  assert.match(detail, /alt="A &amp; B"/)
})

test('product snippets prefer complete sentences and keep short editor copy', () => {
  const description = 'Phòng xét nghiệm có thể tra mã sản phẩm và đối chiếu dung tích theo tài liệu của hãng.'
  assert.equal(buildProductSeoDescription('', description + ' Tiếp theo '.repeat(20)), description)
  assert.equal(buildProductSeoDescription('Tên', 'Tự động', 'Nội dung riêng'), 'Nội dung riêng')
  const words = buildProductSeoDescription('', 'Thiết bị '.repeat(25))
  assert.ok(words.length <= 160 && /(?:Thiết|bị)…$/.test(words))
  assert.ok(!/[\uD800-\uDBFF]…/.test(buildProductSeoDescription('', 'x'.repeat(158) + '🔬xx')))
})

test('new purchasing guidance stays tied to reviewed Bio-Optica records and inherits CMS overrides', () => {
  const entries = JSON.parse(fs.readFileSync(new URL('./catalog-additions.json', import.meta.url)))
  for (const id of ['mkkxn56lp8qp','hteisb71v0nc','7jmcy66xtmse','6ee8xhiah749','sn5f1w9dscvm',
    'vsgqfr2txkb5','7x7nztsispg8','rlxp45qtnhur','nadf5ia2f5eu','67k4r3zk9a23']) {
    const {name, brand, model, sourceUrl} = entries[id]
    const record = {id, name, brand, model}
    const result = withCatalogAdditions(record, {publicView:true})
    assert.ok(result.faqs.some(f => f.answer.length > 130 && f.sourceUrl === sourceUrl))
    assert.equal(withCatalogAdditions({...record, editorial:{suppressFaq:true}}).faqs, undefined)
    const custom = [{question:'Tùy chỉnh?',answer:'Có'}]
    assert.equal(withCatalogAdditions({...record,faqs:custom}).faqs,custom)
  }
})

test('reviewed search snippets are public defaults only, preserving editor text', () => {
  const entries = JSON.parse(fs.readFileSync(new URL('./catalog-additions.json', import.meta.url)))
  const items = Object.entries(entries).filter(([, entry]) => entry.seoDescription)
  assert.equal(items.length, 5)
  for (const [id, { name, brand, model, seoDescription }] of items) {
    const record = { id, name, brand, model }
    const view = { publicView: true }
    assert.ok(seoDescription.length <= 160 && seoDescription.endsWith('.'))
    assert.equal(withCatalogAdditions(record, view).seoDescription, seoDescription)
    assert.equal(withCatalogAdditions(record).seoDescription, undefined)
    assert.equal(withCatalogAdditions({ ...record, brand: 'Other' }, view).seoDescription, undefined)
    assert.equal(withCatalogAdditions({ ...record, seoDescription: 'CMS' }, view).seoDescription, 'CMS')
  }
})
