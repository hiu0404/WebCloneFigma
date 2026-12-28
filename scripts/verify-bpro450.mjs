import { publicProductDisplay } from '../server/public-product-display.js'
import assert from 'node:assert/strict'
import { cover, questions, guide, heading, seoTitle, seoDescription } from '../server/bpro450.js'
const base=process.argv[2]
assert.ok(base==='https://eco-link.vn'||(base.startsWith('http://127.0.0.1:') && new URL(base).origin === base))
const slug='may-xu-ly-mo'
const get=async path=>{
  const r=await fetch(base+path,{redirect:'error',signal:AbortSignal.timeout(20000)})
  assert.equal(r.status,200,path)
  return r
}
const page=await (await get('/san-pham/'+slug)).text()
const detail=await (await get('/api/public/products/'+slug)).json()
assert.equal(detail.id,'esa97g9i6in7')
assert.equal(detail.seoTitle,seoTitle)
assert.equal(detail.seoDescription,seoDescription)
const visible = publicProductDisplay({guide, faqs: questions})
assert.deepEqual(detail.guide?.specs,visible.guide.specs)
const h1=page.match(/<h1>(.*?)<\/h1>/s)?.[1]
assert.equal(h1?.replace(/<[^>]*>/g,''), heading)
for(const token of ['B-PRO450','Bio-Optica']) assert.ok(h1.includes('<span style="white-space:nowrap">'+token+'</span>'))
assert.match(page, /class="guide-mobile-contact"><a href="tel:\+84812119668">[^<]+<\/a><a href="#bao-gia">/)
assert.ok(page.includes('<title>'+seoTitle+'</title>'))
assert.ok(page.includes('content="'+seoDescription+'"'))
assert.equal(page.match(/<table /g)?.length,4)
assert.ok((await get(cover)).headers.get('content-type').startsWith('image/webp'))
for(const section of guide.sections) assert.ok(page.includes('<h2>'+section.title+'</h2>'))
assert.deepEqual(detail.faqs,visible.faqs)
assert.equal(detail.installationPhotos.length,12)
assert.equal(new Set(detail.installationPhotos.map(p=>p.url)).size,12)
assert.ok(detail.installationPhotos.every(p=>p.caption && detail.imageSizes[p.url]))
assert.ok(!page.includes('40-100-200'))
console.log('BPRO450_PROFILE_OK',detail.guide.sections.length,detail.guide.specs.length,detail.faqs.length)
