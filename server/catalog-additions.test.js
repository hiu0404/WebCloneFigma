import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { withCatalogAdditions, createPublicImages } from './catalog-additions.js'
import { productFaqs } from '../src/lib/productFaqContent.js'
import { renderProductInitialHtml } from './public-seo.js'

const entries = JSON.parse(fs.readFileSync(new URL('./catalog-additions.json', import.meta.url)))
const records = Object.entries(entries).map(([id, { name, brand, model }]) => ({ id, name, brand, model }))

test('each new answer renders with the correct product and a manufacturer source', () => {
  const sites = new Set(['bio-optica.it','www.leica-microsystems.com','downloads.leica-microsystems.com','www.citotest.com','www.hurontechnologies.com','www.p1h.it'])
  const questions = new Set()
  assert.equal(records.length, 44)
  let documents = 0
  for (const record of records) {
    const product = withCatalogAdditions(Object.freeze(record))
    const faqs = productFaqs(product)
    const html = renderProductInitialHtml(product, 'https://eco-link.vn')
    assert.ok(faqs.length >= 3 && faqs.length <= 10)
    assert.equal(faqs.length, entries[record.id].faqs.length)
    for (const faq of faqs) {
      assert.ok(sites.has(new URL(faq.sourceUrl).hostname))
      assert.ok(html.includes(faq.sourceUrl))
      assert.ok(html.includes(faq.question.replaceAll('&','&amp;')), faq.question)
      assert.ok(!questions.has(faq.question))
      questions.add(faq.question)
    }
    if (product.pdfUrl) {
      documents++
      assert.match(product.pdfUrl, /^https:\/\/.+pdf$/i)
      assert.ok(html.includes(product.pdfUrl))
    }
  }
  assert.equal(questions.size, 183)
  assert.equal(documents, 12)
})

test('a changed identity, edited answer, suppression or existing PDF takes priority', () => {
  const record = records.find(r => entries[r.id].documentUrl)
  for (const key of ['name','brand','model','id']) {
    const other = { ...record, [key]: 'different' }
    assert.equal(withCatalogAdditions(other), other)
  }
  const custom = { ...record, pdfUrl: '/uploads/manual.pdf', faqs: [{ question: 'Q?', answer: 'A', enabled: false }] }
  assert.equal(withCatalogAdditions(custom), custom)
  assert.deepEqual(productFaqs(withCatalogAdditions(custom)), [])
  assert.deepEqual(productFaqs(withCatalogAdditions({...record, editorial:{ suppressFaq:true }})), [])
  const edited = { ...record, faqs: [{question:'Edited?', answer:'Yes'}] }
  assert.equal(withCatalogAdditions(edited).faqs, edited.faqs)
  assert.equal(withCatalogAdditions({...record, pdfUrl:custom.pdfUrl}).pdfUrl, custom.pdfUrl)
})

test('an absent derivative or a replaced upload keeps its CMS URL', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'ecolink-media-'))
  t.after(() => fs.rmSync(dir, {recursive:true,force:true}))
  const sources = JSON.parse(fs.readFileSync(new URL('./media-sources.json', import.meta.url)))
  assert.equal(new Set(Object.values(sources).map(entry=>entry.sha256 || entry)).size, 21)
  const [url, hash] = Object.entries(sources)[0]
  const item = { imageUrl:url, installationPhotos:[{url, caption:'Caption'}] }
  assert.deepEqual(createPublicImages(dir)(item),item)
  fs.mkdirSync(path.join(dir,'public',path.dirname(url)), {recursive:true})
  fs.mkdirSync(path.join(dir,'dist/webp'), {recursive:true})
  fs.writeFileSync(path.join(dir,'public',url),'replacement')
  fs.writeFileSync(path.join(dir,'dist/webp', hash + '.webp'),'old')
  assert.deepEqual(createPublicImages(dir)(item),item)
})

test('public PDF repairs match only specific failing URLs and preserve editor values', () => {
  const repairs = records.filter(r => entries[r.id].replacesUrl)
  assert.equal(repairs.length, 2)
  for (const r of repairs) {
    const { replacesUrl, documentUrl } = entries[r.id]
    const item = { ...r, pdfUrl: replacesUrl }
    assert.equal(withCatalogAdditions(item).pdfUrl, replacesUrl)
    assert.equal(withCatalogAdditions(item, {publicView:true}).pdfUrl, documentUrl)
    const custom = { ...item, pdfUrl:'/uploads/new.pdf' }
    assert.equal(withCatalogAdditions(custom, {publicView:true}).pdfUrl, custom.pdfUrl)
  }
})
