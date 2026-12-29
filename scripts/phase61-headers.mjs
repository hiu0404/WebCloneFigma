// Inspect public representations using anonymous GETs only; do not log cookies.
import fs from 'node:fs'
import {request as http} from 'node:http'
import {request as https} from 'node:https'
import {brotliDecompressSync,gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'

const report = {}
const stage=process.argv[2]==='--stage'?process.argv[3]:null
if(process.argv[2]==='--stage')assert.match(stage||'',/^http:\/\/127\.0\.0\.1:\d+$/)
const read=(base,url,headers={})=>new Promise((resolve,reject)=>{
  const send=base.startsWith('https:')?https:http
  send(base+url,{headers,timeout:15000},res=>{
    const buffers=[]
    res.on('data',chunk=>buffers.push(chunk))
    res.on('end',()=>{
      const raw=Buffer.concat(buffers)
      const {etag,vary,'cache-control':cache,'content-encoding':codec='identity','content-type':type}=res.headers
      const body=raw.length===0?raw:codec==='br'?brotliDecompressSync(raw):codec==='gzip'?gunzipSync(raw):raw
      resolve({meta:{url,status:res.statusCode,type,codec,vary,cache,etag,size:raw.length,decoded:body.length},body})
    })
  }).on('error',reject).on('timeout',function(){this.destroy(new Error('timeout'))}).end()
})
for(const [name,base] of Object.entries(stage?{after:stage}:{before:'http://127.0.0.1:19662',after:'http://127.0.0.1:19663',...(process.argv.includes('--live')?{live:'https://eco-link.vn'}:{})})){
 const rows=report[name]=[]
 try{
 const html=(await read(base,'/san-pham/may-xu-ly-mo')).body.toString()
 const paths=['/san-pham/may-xu-ly-mo',html.match(/\/assets\/index-[\w-]+\.js/)[0],html.match(/\/assets\/index-[\w-]+\.css/)[0],'/api/products','/fonts/inter-v20-latin.woff2',html.match(/\/responsive\/[a-f0-9]{64}\.webp/)?.[0]].filter(Boolean)
 if(name==='after')assert.equal(paths.length,6)
 for(const path of paths){
   let original
   for (const codec of ['identity','gzip','br']){
    const headers={'accept-encoding':codec}
    const {body,meta}=await read(base,path,headers)
    rows.push(meta)
    if (meta.etag) meta.revalidate=(await read(base,path,{...headers,'if-none-match':meta.etag})).meta.status
    if(name==='after'){
      assert.equal(meta.status,200)
      assert.ok(meta.etag)
      assert.equal(meta.revalidate,304)
      if(/\/assets\/|\/responsive\//.test(path))assert.match(meta.cache,/immutable/)
      if(path.startsWith('/san-pham/'))assert.match(meta.type,/text\/html/)
      assert.equal(meta.codec,/\/fonts\/|\/responsive\//.test(path)?'identity':codec)
      if(original)assert.ok(original.equals(body),path)
      original=body
    }
   }
 }
 }catch(err){if(name!=='live')throw err;rows.push({error:err.message})}
 console.log(name,rows.length)
 if(!stage)fs.writeFileSync('reports/phase61/headers.json',JSON.stringify(report,null,1))
}
