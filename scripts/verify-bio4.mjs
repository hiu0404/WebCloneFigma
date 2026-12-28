import { profiles } from '../server/bio-optica-four.js'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const base=process.argv[2]
assert.ok(base==='https://eco-link.vn'||/^http:\/\/127\.0\.0\.1:\d+$/.test(base))
const get=async path=>{
  const r=await fetch(base+path,{redirect:'error',signal:AbortSignal.timeout(20000)})
  assert.equal(r.status,200,path)
  return r
}
const list=await (await get('/api/products')).json()
const images=new Set()
for(const [id,p] of Object.entries(profiles)){
  assert.equal(list.find(x=>x.id===id)?.imageUrl,p.image)
  const api=await (await get('/api/public/products/'+p.slug)).json()
  const page=await (await get('/san-pham/'+p.slug)).text()
  const detail=JSON.parse(page.match(/id="ecolink-detail"[^>]*>(.*?)<\/script>/s)[1])
  assert.deepEqual(detail.guide,api.guide)
  assert.equal(api.id,id)
  assert.equal(api.model,p.model)
  assert.equal(api.imageUrl,p.image)
  assert.deepEqual(api.imageSizes[p.image],p.size)
  assert.equal(api.editorial.imageAlt,p.alt)
  assert.ok(page.includes('alt="'+p.alt+'"') && page.includes('content="'+base+p.image+'"'),p.slug)
  assert.ok(api.guide.mobileContact && api.guide.sections.length>=6 && api.guide.specs.length>=12)
  for(const s of api.guide.sections) assert.ok(page.includes('href="#'+s.id+'"')&&page.includes(s.title),s.title)
  assert.equal(api.faqs.length,4)
  for (const f of api.faqs) assert.ok(page.includes(f.question) && f.sourceUrl===api.pdfUrl)
  const r=await get(p.image)
  assert.match(r.headers.get('content-type'),/^image\/webp/)
  const data=Buffer.from(await r.arrayBuffer())
  assert.ok(data.equals(readFileSync('public'+p.image)) && data.length<80000)
  images.add(p.image)
  console.log(p.model,api.guide.sections.length,api.guide.specs.length,data.length)
}
assert.equal(images.size,4)
console.log('BIO4_DISPLAY_OK',images.size)
