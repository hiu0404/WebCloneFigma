import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { publicLink, publicProductSlug } from '../src/lib/publicLinks.js'
const entries = JSON.parse(readFileSync(new URL('../server/catalog-guides.json',import.meta.url),'utf8'))
const paths = Object.keys(entries).map(slug => '/san-pham/'+slug).sort()
assert.equal(paths.length,50)
const base = process.argv[2]
if (base==='--preview') {
  const preview = JSON.parse(readFileSync(process.argv[3],'utf8'))
  assert.deepEqual(preview.removed,[])
  assert.deepEqual(preview.changed.sort(),paths)
  console.log('PAGES_CHANGED',paths.length,'REMOVED 0')
  process.exit(0)
}
assert.ok(base==='https://eco-link.vn'||(/^http:\/\/127\.0\.0\.1:\d+$/.test(base)))
const get=async path=>{
  const r=await fetch(base+path,{redirect:'error',signal:AbortSignal.timeout(25000)})
  assert.equal(r.status,200,path)
  return r.text()
}
const xml = await get('/sitemap.xml')
const urls = new Set([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname))
let faqCount=0
for(const [slug,entry] of Object.entries(entries)){
  const publicSlug=publicProductSlug(slug)
  const path='/san-pham/'+publicSlug
  assert.ok(urls.has(path),slug)
  const html=await get(path)
  const detail=JSON.parse(await get('/api/public/products/'+publicSlug))
  assert.equal(detail.id,entry.id,slug)
  const guide=detail.guide
  assert.ok(guide?.mobileContact,slug)
  assert.deepEqual(JSON.parse(html.match(/id=.ecolink-detail.[^>]*>(.*?)<\/script>/s)?.[1]||'null')?.guide,guide,slug)
  assert.equal(html.match(/<h1\b/g)?.length,1,slug)
  assert.ok(html.includes('class="guide-mobile-contact"'),slug)
  assert.ok(html.includes('href="#thong-so"'),slug)
  assert.ok(html.includes('href="#bao-gia"'),slug)
  assert.ok(html.includes('<table '),slug)
  assert.ok(guide.sections.length>=6 && guide.specs.length>=4,slug)
  for(const section of guide.sections) {
    assert.ok(html.includes('id="'+section.id+'"'),slug)
    for(const block of section.blocks)for(const [url] of block.links||[])assert.ok(urls.has(publicLink(url)),url)
  }
  const graph=[...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap(m=>{
    const schema=JSON.parse(m[1])
    return schema['@graph']||schema
  })
  const products=graph.filter(o=>o['@type']==='Product')
  assert.equal(products.length,1,slug)
  assert.equal(products[0].sku,undefined,slug)
  assert.equal(products[0].mpn,undefined,slug)
  assert.deepEqual(products[0].additionalProperty.map(p=>[p.name,p.value]),guide.specs.slice(2),slug)
  faqCount+=detail.faqs.length
}
console.log('CATALOG_DETAIL_OK',paths.length,'FAQ',faqCount)
