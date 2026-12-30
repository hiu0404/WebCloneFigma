import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {catalogStorage} from './catalog-storage.js'
import {contentStore} from './product-content.js'
import {initialSlides, validChanges} from './content-editor.js'

function fixture(t){
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ecolink-content-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const store=catalogStorage(dir)
  const cms=contentStore(store,dir)
  const raw={id:'one',imageUrl:'/uploads/original.jpg',title:'A',slug:'fixed'}
  const read=type=>{
    const item=cms.source(type,raw,x=>({...x,description:type}))
    const result=cms.project('detail',item,x=>({...x,imageUrl:'/images/old.webp'}))
    return JSON.parse(JSON.stringify(result))
  }
  const run=()=>cms.migrate(()=>({product:read('product'),picc:read('picc')}),initialSlides)
  function commit(op){
    store.begin()
    try{op();store.commit()}finally{store.abort()}
  }
  return {cms,store,raw,read,run,commit}
}
test('CMS captures independent layers and IDs, keeps source and survives repeated migration',t=>{
  const {cms,raw,read,run,commit}=fixture(t)
  const old=read('product')
  assert.equal(run().count,2)
  assert.deepEqual(old,read('product'))
  commit(()=>cms.save('product:one',{imageUrl:'/uploads/new.png',description:''}))
  assert.ok(run().existing)
  assert.equal(read('product').imageUrl,'/uploads/new.png')
  assert.equal(read('product').description,'')
  assert.equal(read('product').slug,'fixed')
  assert.equal(read('picc').description,'picc')
  assert.equal(raw.imageUrl,'/uploads/original.jpg')
  const late=cms.source('product',{id:'two'},()=>assert.fail('legacy fallback on new record'))
  assert.equal(late.description,undefined)
})
test('CMS abort and refused migration leave previous data intact',t=>{
  const {cms,run,store,read}=fixture(t)
  assert.throws(()=>cms.migrate(()=>({item:cms.load()?'changed':'old'}),initialSlides),/parity/)
  assert.ok(!fs.existsSync(cms.file))
  run()
  store.begin()
  cms.save('product:one',{imageUrl:'/uploads/other.png'})
  assert.equal(read('product').imageUrl,'/uploads/other.png')
  store.abort()
  assert.equal(read('product').imageUrl,'/images/old.webp')
})
test('editing a different field preserves the public image, replacing or deleting clears the overlay',t=>{
  const {cms,raw,read,run,commit}=fixture(t)
  run()
  commit(()=>cms.synchronize('product:one',raw,{...raw,title:'B'}))
  assert.equal(read('product').imageUrl,'/images/old.webp')
  commit(()=>cms.synchronize('product:one',raw,{...raw,imageUrl:'/new.png'}))
  assert.equal(read('product').imageUrl,raw.imageUrl)
  commit(()=>cms.synchronize('product:one',raw,null))
  assert.ok(!cms.load().rows['product:one'])
})
test('only safe media, confirmed internal links and structured product fields can be changed',()=>{
  const links=new Set(['/san-pham/may'])
  const valid=c=>validChanges('product:one',c,links,x=>x!=='/uploads/missing.png')
  for(const imageUrl of ['javascript:1','//elsewhere.com/a.jpg','/uploads/../a.jpg','/uploads/%2e%2e/a.jpg','/uploads/missing.png','/api/photo.png'])assert.ok(!valid({imageUrl}))
  for(const field of ['slug','id','status','canonicalPath','editorial','__proto__','category'])assert.ok(!valid({[field]:'x'}))
  const section={id:'a',title:'Mục',blocks:[{links:[['/san-pham/may','Xem máy']]}]}
  const guide={manufacturer:'A',category:'B',facts:[],specs:[],sections:[section]}
  assert.ok(valid({guide}))
  assert.ok(!valid({guide:{...guide,sections:[section,section]}}))
  section.blocks[0].links[0][0]='/not-listed'
  assert.ok(!valid({guide}))
  assert.ok(!valid({manufacturerUrl:'javascript:123'}))
  assert.ok(!validChanges('home',{slides:[]},links))
  assert.ok(validChanges('home',{slides:initialSlides},links))
})
