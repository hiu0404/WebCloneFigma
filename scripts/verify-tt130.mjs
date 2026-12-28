import assert from 'node:assert/strict'
import { cover, guide, heading, seoTitle, seoDescription } from '../server/trimming-tech-130.js'
const base=process.argv[2]
assert.ok(base==='https://eco-link.vn'||(base.startsWith('http://127.0.0.1:') && new URL(base).origin === base))
const slug='ban-phau-tich-benh-pham'
const get=async path=>{
  const r=await fetch(base+path,{redirect:'error',signal:AbortSignal.timeout(20000)})
  assert.equal(r.status,200,path)
  return r
}
const page=await (await get('/san-pham/'+slug)).text()
const detail=await (await get('/api/public/products/'+slug)).json()
assert.equal(detail.id,'mkkxn56lp8qp')
assert.equal(detail.guide?.mobileContact,true)
assert.ok(page.includes('class="guide-mobile-contact"'))
assert.equal(detail.seoTitle,seoTitle)
assert.equal(detail.seoDescription,seoDescription)
assert.deepEqual(detail.guide?.specs,guide.specs)
assert.ok(page.includes('<h1>'+heading+'</h1>'))
assert.ok(page.includes('<title>'+seoTitle+'</title>'))
assert.ok(page.includes('content="'+seoDescription+'"'))
assert.equal(page.match(/<table /g)?.length,4)
assert.ok((await get(cover)).headers.get('content-type').startsWith('image/webp'))
for(const section of guide.sections) assert.ok(page.includes('<h2>'+section.title+'</h2>'))
console.log('TT130_PROFILE_OK',detail.guide.sections.length,detail.guide.specs.length,detail.faqs.length)
