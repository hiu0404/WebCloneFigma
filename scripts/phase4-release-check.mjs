// Post-switch public smoke test. No authentication or live writes.
import assert from 'node:assert/strict'
import fs from 'node:fs'
const report = JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
const base = report.base
async function get(path, status=200) {
  const response=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(15000)})
  assert.equal(response.status,status,path)
  return response
}

const coverslippers=await (await get('/giai-phau-benh/laminating-machine')).text()
assert.match(coverslippers,/<caption>So sánh hai máy dán phim IPI<\/caption>/)
for(const story of ['/tin-tuc/dung-dich-vat-tu-te-bao-hoc-nhuom-pap','/tin-tuc/dung-dich-nhuom-he-pha-san-mo-hoc']){
  assert.ok(report.pages.find(p=>p.path==='/hoa-chat/nhuom-thuong-quy').links.some(l=>l===base+story),story)
}
for(const path of ['/cassette-nhua-co-nap-lo-nho/','/cassette-nhua-co-nap-lo-nho','/phase4-missing-check','/san-pham/phase4-missing-check']){
  assert.match((await get(path,404)).headers.get('x-robots-tag'),/noindex/)
}
for(const path of ['/giai-phau-benh/','/san-pham/may-xu-ly-mo/']){
  assert.equal((await get(path,301)).headers.get('location'),path.slice(0,-1))
}
assert.match((await get('/tim-kiem?q=cassette')).headers.get('x-robots-tag'),/noindex/)
for(const sku of ['TrimmingTech130','VitroStainer 42','10-42']){
  const page=report.pages.find(p=>p.type==='product' && p.h1.includes(sku))
  assert.ok(page,'Missing catalog page for '+sku)
  const html=await (await get(page.path)).text()
  const json=html.match(/data-ecolink-seo="true">(.*?)<\/script>/s)?.[1]
  assert.equal(JSON.parse(json)['@graph'].find(obj=>obj['@type']==='Product').model,sku)
}
const targetCount=Object.keys(JSON.parse(fs.readFileSync('server/media-sources.json','utf8'))).length
assert.equal(report.imageChecks.filter(i=>new URL(i.url).pathname.startsWith('/webp/') && i.status===200 && i.bytes<1e6).length,targetCount)
console.log('PHASE4_PUBLIC_OK',report.pages.length)
