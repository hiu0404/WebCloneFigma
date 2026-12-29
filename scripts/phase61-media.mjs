import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
const trial='tmp/p61/optimized/'
const sharp=createRequire(path.resolve(trial,'scripts/media/package.json'))('sharp')
const dist=trial+'dist/'
const files=JSON.parse(fs.readFileSync('tmp/p61/inventory.json'))
const digest=b=>createHash('sha256').update(b).digest('hex')
const index=JSON.parse(fs.readFileSync(dist+'.variants.json'))
const stats={uploads:0,svg:0,wrapperBytes:0,rasterBytes:0,formats:{},variants:0,unique:0,extraBytes:0,svgWithVariants:0}
const ids=new Set(),details=[]
for(const file of fs.readdirSync(trial+'public/uploads',{recursive:true})){
  const src='public/uploads/'+file
  if(!fs.statSync(trial+src).isFile())continue
  assert.equal(digest(fs.readFileSync(trial+src)),digest(fs.readFileSync('tmp/p6/final/'+src)))
  stats.uploads++
}
for(const name of ['products','news','brands','microscopes','forensic-products','picc-products','categories','microscope-categories']){
  const key='server/data/'+name+'.json'
  assert.equal(digest(fs.readFileSync(trial+key)),digest(fs.readFileSync('tmp/p6/final/'+key)))
}
for(const file of files){
  const {url,width,height,variants=[]}=file
  if(file.svg && file.skip!=='vector'){
    const svg=fs.readFileSync(dist+url,'utf8')
    const payloads=[...svg.matchAll(/data:image\/([\w+-]+);base64,([A-Za-z0-9+/=]+)/g)]
    assert.ok(payloads.length,url)
    const mime=payloads.map(x=>x[1]).join(',')
    const bytes=payloads.reduce((n,x)=>n+Buffer.byteLength(x[2],'base64'),0)
    stats.svg++;stats.wrapperBytes+=file.bytes;stats.rasterBytes+=bytes
    stats.formats[mime]=(stats.formats[mime]||0)+1
    if(variants.length)stats.svgWithVariants++
    details.push({url,mime,bytes,svg:file.bytes,alternatives:variants.map(([w,,n])=>[w,n]),skip:file.skip})
  }
  if(!index[url])continue
  assert.equal(index[url].digest,digest(fs.readFileSync(dist+url)))
  for(const [w,name,size] of variants){
    const payload=fs.readFileSync(dist+'responsive/'+name)
    assert.equal(digest(payload),name.split('.')[0])
    assert.equal(payload.length,size)
    assert.ok(size<file.bytes)
    const info=await sharp(payload,{animated:true}).metadata()
    assert.equal(info.width,w)
    assert.ok(Math.abs((info.pageHeight||info.height)-height*w/width)<=1,url)
    if(file.animation)assert.deepEqual({loop:info.loop,pages:info.pages,delay:info.delay},file.animation)
    stats.variants++
    if (!ids.has(name)){ids.add(name);stats.extraBytes+=size}
  }
}
stats.unique=ids.size
assert.equal(stats.svg,fs.readdirSync(dist,{recursive:true}).filter(f=>/\.svg$/i.test(f)&&fs.readFileSync(dist+f,'utf8').includes('base64,')).length)
console.log(stats)
fs.writeFileSync('reports/phase61/media.json',JSON.stringify({stats,details,assets:files.filter(i=>i.variants?.length).map(({url,width,height,bytes,variants,animation})=>({url,width,height,bytes,variants:variants.map(([w,,n])=>[w,n]),animation}))},null,1)+'\n')
