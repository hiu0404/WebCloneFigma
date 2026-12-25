import assert from 'node:assert/strict'
import test from 'node:test'
import { withDocumentDefaults, pathomatFlyer } from './catalog-document-defaults.js'
import { withCatalogAdditions } from './catalog-additions.js'
import { verifiedProductContent } from './verified-product-content.js'
import { buildProductSeoSchema } from '../src/lib/productSeoSchema.js'

const cassette = Object.freeze({
  id: 'u4apz8mzvuqd', slug: 'casette-co-nap', name: 'Cassette có nắp', brand: 'Citotest',
  manufacturerUrl: 'https://www.citotest.com/EM-102-Tissue-Processing-Embedding-Cassettes-pd42170927.html',
})
const periodic = Object.freeze({
  id: '10ht9nuddidr', slug: 'dung-dich-periodic-acid-1', name: 'Dung dịch Periodic Acid 1%', brand: 'Bio-Optica',
  manufacturerUrl: 'https://bio-optica.it/ftp/Sito/technical_datasheet/05030_en.pdf',
})
const primary = row => buildProductSeoSchema(row, 'https://eco-link.vn')['@graph'].find(x=>x['@type']==='Product')

test('verified cassette model and Bio-Optica SKU use distinct Product properties and preserve FAQ', () => {
  const model = withDocumentDefaults(cassette)
  const sku = withDocumentDefaults(periodic)
  assert.equal(primary(model).model, 'EM 102')
  assert.equal(primary(model).sku, undefined)
  assert.equal(primary(sku).model, undefined)
  assert.equal(primary(sku).sku, '05-05030/L')
  assert.equal(withCatalogAdditions(model).faqs.length, 4)
  assert.equal(withCatalogAdditions(sku).faqs.length, 3)
  assert.match(model.pdfUrl, /#page=24$/)
  assert.equal(cassette.model, undefined)
  assert.equal(periodic.sku, undefined)
})
test('admin PDF and codes take precedence and changed record identities do not inherit new references', () => {
  const manual = { ...cassette, pdfUrl: '/uploads/manual.pdf', sku: 'WAREHOUSE-26' }
  assert.deepEqual(withDocumentDefaults(manual), manual)
  const changed = { ...cassette, model: 'EM 121' }
  assert.equal(withDocumentDefaults(changed), changed)
  const newSlug = { ...periodic, slug: 'different-reagent' }
  assert.equal(withDocumentDefaults(newSlug), newSlug)
})
test('Pathomat replaces only the dead PDF and the exact old affected FAQ answers', () => {
  const id = 'beuvhzwx91j1'
  const baseline = verifiedProductContent[id]
  const legacy = baseline.faqs[2].sourceUrl
  const edited = {question: 'Do quản trị viên viết?', answer:'Đã kiểm tra', sourceUrl:'https://example.com/document.pdf'}
  const record = { ...baseline, id, slug:'may-dan-lamen-tu-dong-ipi-pathomat', pdfUrl:legacy, faqs:[...baseline.faqs, edited] }
  const fixed=withDocumentDefaults(record)
  assert.equal(fixed.pdfUrl,pathomatFlyer)
  assert.match(fixed.faqs[2].answer,/120 lam.+10 phút/)
  assert.equal(fixed.faqs[2].sourceUrl,pathomatFlyer)
  assert.equal(fixed.faqs.at(-1),edited)
  assert.equal(withDocumentDefaults({...record,pdfUrl:'/uploads/local.pdf'}).pdfUrl,'/uploads/local.pdf')
  assert.equal(withDocumentDefaults({...record,model:'Another model'}).pdfUrl,legacy)
  assert.equal(record.pdfUrl,legacy)
})
