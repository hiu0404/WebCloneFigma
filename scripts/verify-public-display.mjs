import { additions } from './pathology-release.mjs'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
if(process.argv[2]==='--preview'){
  const changes=read(process.argv[3])
  assert.deepEqual(changes.removed,[])
  const expected = [...additions, '/san-pham', '/san-pham/may-in-ma-vach-cassette-uc-160',
    '/san-pham/may-in-ma-vach-cassette-uc-600', '/giai-phau-benh', '/giai-phau-benh/trimmingtech',
    '/giai-phau-benh/tissue-tension','/giai-phau-benh/laser-cassette']
  assert.deepEqual(changes.changed.sort(),expected.sort())
  console.log('DISPLAY_PREVIEW_OK',expected.length)
  process.exit(0)
}
const {base,pages}=read(process.argv[2])
assert.ok(base==='https://eco-link.vn'||/^http:\/\/127\.0\.0\.1:\d+$/.test(base))
async function get(path){
  const url=new URL(path,base)
  assert.equal(url.origin,base)
  const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(20000)})
  assert.equal(r.status,200,path)
  return r.text()
}
const xml=await get('/sitemap.xml')
const times=new Map([...xml.matchAll(/<url>\s*<loc>([^<]*)<\/loc>\s*<lastmod>([^<]+)/g)].map(m=>[new URL(m[1]).pathname,m[2]]))
const forbidden=/BEC150-170|(?:40|50)-\d{3}-\d{3}|50-F\d{3}|KIT059FO|65-SL3000|\b14007\b|\b4500\d{2}\b|8004-0\d{3}|05-\d{5}|0[23]\d{2}-\d{4}|\b10-(?:10|20|30|33|42)\b|EM ?10[29]|\b\d{14}\b|Mã máy|Mã hàng|Mã đặt hàng|Mã phụ kiện/i
let n=0,m=0
for(const {path,type} of pages){
  if(!['product','article'].includes(type))continue
  const html=await get(path)
  const graph=[...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap(match=>JSON.parse(match[1])['@graph']||[])
  const node=graph.find(o=>o['@type'].toLowerCase()===type)
  const detail=JSON.parse(html.match(/id="ecolink-detail"[^>]*>(.*?)<\/script>/s)[1])
  if(type==='article'){
    const modified=times.get(path)
    assert.ok(modified && Date.parse(modified)>=Date.parse(node.datePublished),path)
    assert.equal(node.dateModified,modified,path)
    assert.equal(detail.publicModifiedAt,modified,path)
    const api=JSON.parse(await get('/api/news/'+detail.slug))
    assert.equal(api.publicModifiedAt,modified,path)
    m++
  }else{
    for(const data of [node,detail])assert.ok(!data.sku&&!data.mpn,path)
    const text=html.match(/<main\b.*?<\/main>/s)[0].replace(/<script\b.*?<\/script>/gs,'').replace(/<[^>]*>/g,' ')
    const family = ({'casette-co-nap':'EM 102','cassette-khong-co-nap':'EM 109'})[detail.slug]
    if (family) {
      assert.equal(node.model,family)
      assert.ok(text.includes(family),path)
      assert.equal(node.brand.name.toLowerCase(),'citotest')
    }
    const redactFamily = value=>family ? value.replaceAll(family,'') : value
    assert.doesNotMatch(redactFamily(text),forbidden,path)
    assert.doesNotMatch(redactFamily(JSON.stringify(node,(k,v)=>typeof v==='string'&&v.startsWith('http')?'':v)),forbidden,path)
    if(path==='/san-pham/may-duc-benh-pham'){
      assert.equal(node.model,'BEC150 và BCP170')
      assert.equal(detail.model,node.model)
      assert.ok(text.includes('BEC150')&&text.includes('BCP170'))
    }
    if(!detail.guide && process.env.ECOLINK_CMS_ESTABLISHED){n++;continue}
    assert.equal(detail.guide.mpn,undefined)
    assert.equal(node.model,detail.model)
    assert.deepEqual((node.additionalProperty||[]).map(p=>[p.name,p.value]),detail.guide.specs.slice(2))
    n++
  }
}
assert.equal(n,57)
assert.equal(m,46)
console.log('PUBLIC_DISPLAY_OK',n,'ARTICLE_LASTMOD_OK',m)
