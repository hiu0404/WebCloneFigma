import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createHash } from 'node:crypto'
import { brotliDecompressSync,gunzipSync } from 'node:zlib'
import express from 'express'
import { request } from 'node:http'
import { delivery, encode, presentation } from './delivery.js'
import { fingerprint } from './public-revisions.js'

function temporary(t) {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(),'ecolink-serve-'))
  t.after(()=>fs.rmSync(dist,{recursive:true,force:true}))
  return dist
}

test('Public delivery negotiates representations, including revalidation, without touching private endpoints',async t=>{
  const dist=temporary(t)
  fs.mkdirSync(path.join(dist,'assets'))
  const asset='/assets/index-01234567.js',data='const banner = "Giải phẫu bệnh";\n'.repeat(90)
  fs.writeFileSync(path.join(dist,asset),data)
  const app=express()
  app.use(delivery(dist))
  app.use(express.static(dist, { immutable: true, maxAge: '365d' }))
  app.get('/api/products',(_,res)=>res.json({data}))
  app.get('/api/admin/preview',(_,res)=>res.json({data}))
  app.get('/',(req,res)=>res.type('text/html; charset=utf-8').send(encode(req,res,data)))
  const server=app.listen(0,'127.0.0.1')
  await new Promise(resolve=>server.once('listening',resolve))
  t.after(()=>server.close())
  function get(url,headers={},method='GET'){
    return new Promise((resolve,reject)=>{
      request({host:'127.0.0.1',port:server.address().port,path:url,method,headers},res=>{
        const parts=[]
        res.on('data',chunk=>parts.push(chunk))
        res.on('end',()=>resolve({status:res.statusCode,...res.headers,body:Buffer.concat(parts)}))
      }).on('error',reject).end()
    })
  }
  for(const url of ['/',asset,'/api/products']){
    const raw=await get(url)
    assert.equal(raw.status,200)
    assert.match(raw.vary,/Accept-Encoding/i)
    assert.equal(raw['content-encoding'],undefined)
    if(url==='/')assert.match(raw['content-type'],/^text\/html/)
    if(url===asset)assert.match(raw['cache-control'],/immutable/)
    for(const [codec,decode] of [['br',brotliDecompressSync],['gzip',gunzipSync]]){
      const headers={'accept-encoding':codec}
      const result=await get(url,headers)
      assert.equal(result['content-encoding'],codec)
      assert.deepEqual(decode(result.body),raw.body)
      assert.ok(result.body.length<raw.body.length)
      if (url===asset) assert.match(result['cache-control'],/immutable/)
      assert.ok(result.etag)
      assert.equal((await get(url,{...headers,'if-none-match':result.etag})).status,304)
      assert.equal((await get(url,headers,'HEAD')).body.length,0)
    }
    assert.equal((await get(url,{'accept-encoding':'br;q=0,gzip;q=0'}))['content-encoding'],undefined)
  }
  assert.equal((await get(asset,{range:'bytes=0-99','accept-encoding':'gzip'})).status,206)
  assert.equal((await get('/api/products',{cookie:'x=1','accept-encoding':'gzip'}))['content-encoding'],undefined)
  assert.equal((await get('/api/admin/preview',{'accept-encoding':'br'}))['content-encoding'],undefined)
})

test('Responsive sources preserve original image, scope and dimensions and retire a changed upload',t=>{
  const dist=temporary(t)
  fs.mkdirSync(path.join(dist,'responsive'))
  fs.writeFileSync(path.join(dist,'responsive','sm.webp'),'small')
  const original=path.join(dist,'item.svg')
  fs.writeFileSync(original,'original')
  const url='/uploads/item.svg'
  const item={width:800,height:600,digest:createHash('sha256').update('original').digest('hex'),variants:[[360,'sm.webp',5]]}
  const meta=path.join(dist,'.variants.json')
  fs.writeFileSync(meta,JSON.stringify({[url]:item}))
  const doc='<html><head></head><body><main><img src="'+url+'" fetchpriority="high" alt="máy"></main></body></html>'
  const page=presentation(dist,dist)
  assert.equal(page(doc,'/admin'),doc)
  const rendered=page(doc,'/san-pham/test')
  assert.ok(rendered.includes('srcset="/responsive/sm.webp 360w, /uploads/item.svg 800w"'))
  assert.ok(rendered.includes('src="'+url+'"'))
  assert.ok(rendered.includes('width="800" height="600"'))
  assert.ok(!rendered.includes('loading="lazy"'))
  assert.equal(fingerprint(rendered),fingerprint(doc), 'Image delivery hints must not change the HTTP content hash')
  const news = doc.replace(' fetchpriority="high"','')
  assert.equal(fingerprint(page(news,'/tin-tuc')),fingerprint(news))
  const sized = doc.replace(' alt=', ' width="300" height="225" alt=')
  assert.equal(fingerprint(page(sized,'/tin-tuc')),fingerprint(sized))
  assert.notEqual(fingerprint(page(sized,'/tin-tuc')),fingerprint(doc))
  assert.notEqual(fingerprint(page(news.replace('alt="máy"','alt="máy mới"'),'/tin-tuc')),fingerprint(news))
  assert.ok(!page('<head></head>','/').includes('sm.webp'))
  fs.writeFileSync(original,'changed')
  fs.utimesSync(original,100,100)
  assert.ok(!page(doc,'/').includes('sm.webp'))
  assert.ok(!presentation(dist,dist)(doc,'/').includes('sm.webp'))
  assert.equal(fingerprint(doc),fingerprint(page(doc,'/')))
})
