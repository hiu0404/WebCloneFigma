import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {verifyReleaseMedia} from './verify-release-media.mjs'
import {digest} from '../server/public-revisions.js'

const [base,baseline,audit]=process.argv.slice(2)
assert.match(base,/^(https:\/\/eco-link.vn|http:\/\/127\.0\.0\.1:\d+)$/)
const fetchLocal=path=>fetch(base+path,{redirect:'error',signal:AbortSignal.timeout(30000)})
const get=async path=>{
  const response=await fetchLocal(path)
  assert.equal(response.status,200,path)
  return response
}
const xml=await (await get('/sitemap.xml')).text()
const locations=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname)
const urls=locations.filter(x=>x.startsWith('/san-pham/')).sort()
assert.ok(urls.length)
const snapshot={}
const hash=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex')
for(const url of urls){
  const item=await (await get('/api/public/products/'+url.split('/').pop())).json()
  assert.equal(item.canonicalPath,url)
  if(audit){
    const html=await (await get(url)).text()
    const embedded=html.match(/id="ecolink-detail"[^>]*>(.*?)<\/script>/s)
    assert.ok(embedded,url)
    assert.deepEqual(JSON.parse(embedded[1]),item,url)
    if(item.pdfUrl?.startsWith('/uploads/')){
      const pdf=await get(item.pdfUrl)
      assert.match(pdf.headers.get('content-type')||'',/^application\/pdf/)
      await pdf.body?.cancel()
    }
  }
  snapshot[url]=hash(item)
}
for(const collection of ['products','microscopes','forensic-products','picc-products']){
  const data=await (await get('/api/'+collection)).json()
  snapshot[collection]=hash(data)
}
snapshot.locations=hash(locations.sort())
snapshot.images=digest([...xml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m=>new URL(m[1]).pathname).sort())
if(!audit){
  fs.writeFileSync(baseline,JSON.stringify(snapshot),{flag:'wx',mode:0o600})
  console.log('CMS_BASELINE_OK',urls.length)
}else{
  assert.deepEqual(snapshot,JSON.parse(fs.readFileSync(baseline,'utf8')),'Public product, image or URL changed')
  const read=name=>JSON.parse(fs.readFileSync(name,'utf8'))
  const data=read('server/data/product-content.json')
  const inventory=read(audit)
  const admin=await (await get('/admin/product-content')).text()
  assert.match(admin,/name="robots" content="noindex/)
  const main=admin.match(/src="(\/assets\/index-[\w-]+\.js)"/)?.[1]
  assert.ok(main)
  const chunk=(await (await get(main)).text()).match(/ProductContentPage-[\w-]+\.js/)?.[0]
  assert.ok(chunk)
  assert.ok(fs.readFileSync('dist/assets/'+chunk).equals(Buffer.from(await (await get('/assets/'+chunk)).arrayBuffer())))
  assert.ok([401,503].includes((await fetchLocal('/api/admin/product-content')).status))
  for(const k of ['panels','slides','solutions'])assert.deepEqual(await (await get('/api/public/product-'+k)).json(),data[k])
  for(const [url,expected] of Object.entries(read('scripts/media/legacy-covers.json'))){
    const bytes=await (await get('/'+url)).arrayBuffer()
    assert.equal(createHash('sha256').update(Buffer.from(bytes)).digest('hex'),expected,url)
  }
  const media=await verifyReleaseMedia(inventory,read('server/media-sources.json'),'.',url=>{
    assert.ok(url.startsWith(base+'/webp/'))
    return fetchLocal(url.slice(base.length))
  })
  console.log('CMS_PUBLIC_OK',urls.length,'URLS',locations.length,'MEDIA',media.verified,'PANELS',data.panels.length)
}
