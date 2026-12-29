import { publicProductSlug } from '../src/lib/publicLinks.js'
import { displayFaqs } from '../server/public-product-display.js'
// Verify real HTTP responses against the release and the local CMS, without posting data.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
import { withCatalogAdditions } from '../server/catalog-additions.js'
import { normalizeProductFaqs, productFaqs } from '../src/lib/productFaqContent.js'
import { verifyReleaseMedia } from './verify-release-media.mjs'
const [reportFile, root = '.'] = process.argv.slice(2)
const json = file => JSON.parse(fs.readFileSync(file, 'utf8'))
const { pages, imageChecks, base } = json(reportFile)
const ids = Object.keys(json('server/catalog-additions.json'))
const cms = ['products','microscopes','forensic-products','picc-products']
  .flatMap(name => json(path.join(root, 'server/data', name + '.json')))
const read = async url => {
  const response = await fetch(url, {redirect:'error',signal:AbortSignal.timeout(15000)})
  assert.equal(response.status, 200, url)
  return response
}

let matched = 0, count = 0, documents = 0, defaults = 0
for (const id of ids) {
  const record = cms.find(item => item.id === id)
  if (!record || record.status !== 'active' || record.editorial?.noindex) continue
  const expected = withCatalogAdditions(record, { publicView: true })
  const slug = encodeURIComponent(publicProductSlug(record.slug))
  const page = pages.find(p => p.path === '/san-pham/' + slug)
  assert.ok(page, 'Missing product ' + record.slug)
  const product = await (await read(base + '/api/public/products/' + slug)).json()
  assert.equal(product.id, id)
  const visible = normalizeProductFaqs(expected.faqs).filter(f => f.enabled)
  assert.deepEqual(product.faqs, displayFaqs(visible), page.path)
  const suppressed = Boolean(expected.editorial?.suppressFaq || (expected.faqs?.length && !visible.length))
  assert.equal(Boolean(product.editorial?.suppressFaq), suppressed, page.path)
  const questions = productFaqs(product).map(f => f.question)
  assert.deepEqual(page.questions, questions, page.path)
  count += questions.length
  matched++
  if (expected.faqs !== record.faqs) defaults++
  if (expected.pdfUrl !== record.pdfUrl) {
    assert.equal(product.pdfUrl, expected.pdfUrl, page.path)
    documents++
  }
}
console.log('FAQ products checked:', matched, 'Visible answers:', count, 'Default sets applied:', defaults,
  'Added or repaired PDF links:', documents, 'Not public or absent:', ids.length - matched)
const result = await verifyReleaseMedia({ base, imageChecks, pages }, json('server/media-sources.json'), root, read)
console.log('MEDIA_VERIFIED', result.verified, 'IN_AUDIT', result.listed, 'BYTES', result.bytes)
