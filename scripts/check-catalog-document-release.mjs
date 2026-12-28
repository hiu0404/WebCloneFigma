import assert from 'node:assert/strict'
import fs from 'node:fs'
import { pathomatFlyer } from '../server/catalog-document-defaults.js'

const base = new URL(process.argv[2] || 'https://eco-link.vn')
const defaults = JSON.parse(fs.readFileSync(new URL('../server/catalog-document-defaults.json', import.meta.url)))
async function get(path) {
  const response = await fetch(new URL(path,base), { redirect:'error', cache:'no-store', signal:AbortSignal.timeout(15000) })
  assert.equal(response.status, 200, path)
  return response
}

const route = '/san-pham/may-dan-lamen-tu-dong-ipi-pathomat'
const pathomat = await (await get('/api/public/products/may-dan-lamen-tu-dong-ipi-pathomat')).json()
assert.equal(pathomat.pdfUrl, pathomatFlyer)
assert.ok(pathomat.faqs.some(faq => faq.sourceUrl === pathomatFlyer && /120 lam.+10 phút/.test(faq.answer)))
const html = await (await get(route)).text()
assert.ok(html.includes(pathomatFlyer))
assert.ok(!html.includes('IPI-Pathomat-brochure-English_.pdf'))

let pdfs=0
let identifiers=0
for (const [id,entry] of Object.entries(defaults)) {
  const { slug,pdfUrl,sku,model } = entry
  const item = await (await get('/api/public/products/'+slug)).json()
  assert.equal(item.id,id)
  if (pdfUrl) {assert.equal(item.pdfUrl,pdfUrl,slug); pdfs++}
  if (sku || model) {
    // Only the verified model families appear. Purchase references stay private.
    const family = ({'casette-co-nap':'EM 102','cassette-khong-co-nap':'EM 109'})[slug]
    assert.equal(item.sku, undefined, slug)
    if (model) assert.equal(item.model, family, slug)
    const html = await (await get('/san-pham/'+slug)).text()
    const schema = html.match(/data-ecolink-seo="true">(.*?)<\/script>/s)?.[1]
    const product = JSON.parse(schema)['@graph'].find(node=>node['@type']==='Product')
    assert.equal(product.sku, undefined, slug)
    if (model) assert.equal(product.model, family, slug)
    assert.ok(item.faqs.length)
    identifiers++
  }
}
console.log('CATALOG_DOCUMENTS_PUBLIC_OK',pdfs,identifiers)
