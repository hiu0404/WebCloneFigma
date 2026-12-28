// Verify real HTTP responses against the release and the local CMS, without posting data.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import path from 'node:path'
import { withCatalogAdditions } from '../server/catalog-additions.js'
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
let matched = 0, count = 0, documents = 0
for (const id of ids) {
  const record = cms.find(item => item.id === id)
  if (!record || record.status !== 'active' || record.editorial?.noindex) continue
  const expected = withCatalogAdditions(record, { publicView: true })
  if (expected === record) continue
  const page = pages.find(p => p.path === '/san-pham/' + encodeURIComponent(record.slug))
  assert.ok(page, 'Missing product ' + record.slug)
  const product = await (await read(base + '/api/public/products/' + encodeURIComponent(record.slug))).json()
  assert.equal(product.id, id)
  if (expected.faqs !== record.faqs) {
    assert.deepEqual(product.faqs, expected.faqs, page.path)
    assert.deepEqual(page.questions, expected.faqs.map(f => f.question), page.path)
    count += expected.faqs.length
    matched++
  }
  if (expected.pdfUrl !== record.pdfUrl) {
    assert.equal(product.pdfUrl, expected.pdfUrl, page.path)
    documents++
  }
}
console.log('FAQ products:', matched, 'New answers:', count, 'Added or repaired PDF links:', documents)
if (matched !== ids.length) console.warn('REVIEW: check edited, hidden or inactive products:', ids.length - matched)
const hashes = Object.values(json('server/media-sources.json'))
let bytes = 0
for (const entry of hashes) {
  const format = entry.format || 'webp'
  const file = (entry.sha256 || entry) + '.' + format
  const url = base + '/webp/' + file
  const image = imageChecks.find(item => item.url === url)
  assert.ok(image && image.status === 200, 'Missing from image audit: ' + url)
  const response = await read(url)
  assert.equal(response.headers.get('content-type')?.split(';')[0], 'image/' + format)
  const data = Buffer.from(await response.arrayBuffer())
  assert.ok(data.length < 1000000 && data.equals(fs.readFileSync(path.join(root,'dist/webp',file))), url)
  bytes += data.length
}
console.log('Optimized images checked:',hashes.length,'Total bytes:',bytes)
