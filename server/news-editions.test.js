import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { publicEdition } from './news-editions.js'
import { verifiedProductContent, withVerifiedProductContent } from './verified-product-content.js'

const editions = Object.entries(JSON.parse(readFileSync(new URL('./news-editions.json', import.meta.url),'utf8')))
test('Public articles keep original headlines and use unique local WebP files and concise metadata', () => {
  const images = new Set(), titles = new Set(), descriptions = new Set()
  for (const [slug, entry] of editions) {
    const article = { id: entry.id, slug, title: entry.title, excerpt: entry.excerpt, imageUrl: entry.originalImage,
      editorial: { ogImage: entry.originalImage } }
    const saved = structuredClone(article)
    const visible = publicEdition(article)
    assert.deepEqual(article, saved)
    assert.equal(visible.title, article.title)
    assert.deepEqual(publicEdition(visible), visible)
    if (entry.seoTitle) {
      assert.equal(visible.editorial.seoTitle, entry.seoTitle)
      assert.ok(entry.seoTitle.length <= 70, slug)
      titles.add(entry.seoTitle)
    }
    if (entry.seoDescription) {
      assert.equal(visible.editorial.seoDescription, entry.seoDescription)
      assert.ok(entry.seoDescription.length <= 165, slug)
      descriptions.add(entry.seoDescription)
    }
    if (entry.image) {
      assert.equal(visible.imageUrl, entry.image)
      assert.equal(visible.editorial.ogImage, entry.image)
      assert.match(entry.image, /^\/news-media\/(bio-optica|citotest-pci)-[0-9a-f]{18}\.webp$/)
      const data = readFileSync(new URL('../public' + entry.image, import.meta.url))
      assert.equal(data.toString('ascii',8,12),'WEBP')
      assert.ok(entry.image.endsWith(createHash('sha256').update(data).digest('hex').slice(0,18) + '.webp'))
      images.add(entry.image)
    }
  }
  assert.deepEqual([editions.length, images.size, titles.size, descriptions.size], [39,25,31,7])
})

test('New uploads, CMS overrides, rewritten text and reused URLs retain editorial control', () => {
  for (const [slug, e] of editions) {
    const input = { slug, id: e.id, title: e.title, excerpt: e.excerpt, imageUrl: '/uploads/custom.jpg' }
    const editorial = { seoTitle: 'Title', seoDescription: 'Summary', ogImage: '/custom.jpg' }
    assert.deepEqual(publicEdition({ ...input, editorial }), { ...input, editorial })
    assert.deepEqual(publicEdition({ ...input, title: 'Edited' }).editorial, {})
    assert.equal(publicEdition({ ...input, excerpt: 'New' }).editorial.seoDescription, undefined)
    const other = { ...input, id: 'new', imageUrl: e.originalImage }
    assert.equal(publicEdition(other), other)
  }
})

test('Citations are limited to reviewed answers, original models and unmodified source data', () => {
  for (const id of ['qz22b9zwuw5h', 'ia7ccxoa03z3', 'o25wyg9e0pjy']) {
    const { faqs, manufacturerUrl } = verifiedProductContent[id]
    const first = faqs[0]
    for (const set of [[first], faqs]) {
      const output = withVerifiedProductContent({ id, faqs: set })
      assert.equal(output.faqs[0].sourceUrl, manufacturerUrl)
      assert.deepEqual(output.faqs.slice(1), faqs.slice(1))
      assert.ok(!first.sourceUrl)
    }
    for (const change of [{ enabled: false }, { answer: 'Other' }, { question: 'Edited' }, { sourceUrl: 'https://example.org/' }]) {
      const edited = [{ ...first, ...change }]
      assert.equal(withVerifiedProductContent({ id, faqs: edited }).faqs, edited)
    }
    for (const change of [{ model: 'Other' }, { manufacturerUrl: 'https://example.org/' }, { editorial: { suppressFaq: true } }]) {
      assert.ok(!withVerifiedProductContent({ id, faqs, ...change }).faqs[0].sourceUrl)
    }
  }
})
