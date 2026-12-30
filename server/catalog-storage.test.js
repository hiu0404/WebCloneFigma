import assert from 'node:assert/strict'
import { test } from 'node:test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { catalogStorage } from './catalog-storage.js'
import { createNewsStore } from './news.js'
import { categoryRoutes } from './category-routes.js'
import { catalogMutations, catalogError } from './catalog-mutations.js'
import { revisionStore } from './public-revisions.js'
import express from 'express'

function fixture(t) {
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'catalog-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const file=name=>path.join(dir,name+'.json')
  const put=(name,value)=>fs.writeFileSync(file(name),JSON.stringify(value))
  const store=catalogStorage(dir)
  const row=slug=>({id:slug,label:slug,slug,children:[],status:'active'})
  put('categories',[{...row('equipment'),children:[row('one')]},{...row('forensic-science'),children:[row('two')]}])
  put('products',[{id:'x',title:'X',categorySlug:'one',parentCategorySlug:'equipment'}])
  put('forensic-products',[{id:'f',name:'F',categorySlug:'two',extra:'preserved'}])
  return {dir,file,put,store}
}

test('malformed files and duplicate IDs stop writes, valid empty arrays remain valid',t=>{
  const {file,store,put}=fixture(t)
  store.begin()
  for (const invalid of ['','{bad','{}','[null]','[{"id":"x","title":"X"},{"id":"x","title":"Y"}]']) {
    fs.writeFileSync(file('products'),invalid)
    assert.throws(()=>store.read(file('products')))
    assert.throws(()=>store.write(file('products'),[]))
    assert.equal(fs.readFileSync(file('products'),'utf8'),invalid)
  }
  put('products',[])
  assert.deepEqual(store.read(file('products')),[])
  assert.throws(()=>store.read(file('brands')))
  fs.writeFileSync(file('news'),'{')
  assert.throws(()=>createNewsStore(file('news')).save({title:'A',category:'A',excerpt:'A'}))
  assert.equal(fs.readFileSync(file('news'),'utf8'),'{')
})

test('interrupted transaction restores exact bytes, never overwrites subsequent edits',t=>{
  const {dir,file,put,store}=fixture(t)
  const journal=path.join(dir,'.catalog-transaction.json')
  const before=fs.readFileSync(file('products'),'utf8')
  const after=createHash('sha256').update('[]').digest('hex')
  fs.writeFileSync(journal,JSON.stringify([{name:'products',before,after}]))
  put('products',[{id:'new',title:'New'}])
  assert.throws(()=>store.recover())
  assert.equal(store.read(file('products'))[0].id,'new')
  put('products',[])
  store.recover()
  assert.equal(fs.readFileSync(file('products'),'utf8'),before)
  assert.equal(fs.existsSync(journal),false)
})

test('failed publication of the second file rolls back the first',t=>{
  const {file,store}=fixture(t)
  store.begin()
  store.write(file('products'),[])
  store.write(file('forensic-products'),[])
  const rename=fs.renameSync
  t.mock.method(fs,'renameSync',(src,dst)=>{
    if (dst===file('forensic-products')) throw Error('disk error')
    return rename(src,dst)
  })
  assert.throws(()=>store.commit(),/disk error/)
  store.abort()
  assert.equal(store.read(file('products'))[0].id,'x')
  assert.equal(store.read(file('forensic-products'))[0].id,'f')
})

async function api(t) {
  const {dir,file,put,store}=fixture(t)
  const app=express()
  app.use(express.json())
  const requireAdminApi=(_req,_res,next)=>next()
  let fail=false
  app.use(catalogMutations({store,dir,revisions:revisionStore(dir),requireAdminApi,
    versions:before=>{if (before && fail) throw Error('render failed'); return []},
    invalidate(){}}))
  categoryRoutes(app,{store,dataDir:dir,requireAdminApi,publicCategoryBases:{equipment:'/equipment','forensic-science':'/science'},
    readCategories:()=>store.read(file('categories')),writeCategories:rows=>store.write(file('categories'),rows),
    normalizeProductCategoryFields:x=>x,productsFile:file('products'),forensicProductsFile:file('forensic-products'),
    placementsFile:file('product-placements'),guideFile:file('category-guides'),defaultCategories:[],catalogLookups:{}})
  app.use(catalogError)
  const server=app.listen(0,'127.0.0.1')
  await new Promise(resolve=>server.once('listening',resolve))
  t.after(()=>server.close())
  const request=(body,version,tail='')=>fetch('http://127.0.0.1:'+server.address().port+'/api/categories'+tail,{
    method:tail?'DELETE':body?'POST':'GET',
    headers:{'Content-Type':'application/json','X-Catalog-Version':version||'read'},body:JSON.stringify(body),
  })
  const version=async()=>(await request()).headers.get('X-Catalog-Version')
  return {request,version,put,get:key=>store.read(file(key)),fail:()=>{fail=true}}
}

test('duplicate create, implicit upsert, old version and deleting a placement target are rejected',async t=>{
  const {request,version,put,get}=await api(t)
  const token=await version()
  const input={slug:'one',label:'New',parentId:'forensic-science'}
  for(const extra of [{action:'create'},{action:'create',id:'one'},{id:'one'},{action:'edit',id:'one'}])
    assert.equal((await request({...input,...extra},token)).status,409)
  assert.equal(get('products')[0].parentCategorySlug,'equipment')
  const add={...input,action:'create',slug:'new'}
  const res=await request(add,token)
  assert.equal(res.status,200)
  const {id}=(await res.json())[1].children.at(-1)
  assert.notEqual(id,'new')
  assert.equal((await request({...add,slug:'other'},token)).status,409)
  put('product-placements',{rows:{x:{targets:['forensic-science:'+id]}}})
  assert.equal((await request(undefined,await version(),'/'+id)).status,409)
  put('product-placements',{rows:{}})
  assert.equal((await request(undefined,await version(),'/'+id)).status,200)
  assert.equal((await request(add,await version())).status,200)
  assert.notEqual(get('categories')[1].children.at(-1).id,id)
})

test('forensic rename migrates products and flattens redirects, failed SEO render publishes nothing',async t=>{
  const {request,version,get,fail}=await api(t)
  const edit=async slug=>request({action:'edit',id:'two',parentId:'forensic-science',label:'Test',slug},await version())
  for (const slug of ['renamed','final']) assert.equal((await edit(slug)).status,200)
  assert.deepEqual(get('forensic-products'),[{id:'f',name:'F',categorySlug:'final',extra:'preserved'}])
  assert.deepEqual(get('category-redirects'),{'/science/two':'/science/final','/science/renamed':'/science/final'})
  assert.equal((await edit('two')).status,409)
  fail()
  assert.equal((await edit('failed')).status,503)
  assert.equal(get('categories')[1].children[0].slug,'final')
  assert.equal(get('forensic-products')[0].categorySlug,'final')
  assert.equal(get('category-redirects')['/science/two'],'/science/final')
})

test('existing parent and child with the same ID are readable but cannot be changed by an ambiguous request',async t=>{
  const {put,get,request,version}=await api(t)
  const category={id:'legacy',slug:'legacy',label:'Legacy',children:[]}
  const original=[{...category,children:[category]}]
  put('categories',original)
  const token=await version()
  assert.ok(token)
  assert.equal((await request({...category,action:'edit',label:'Changed'},token)).status,409)
  assert.equal((await request(undefined,token,'/legacy')).status,409)
  assert.deepEqual(get('categories'),original)
})
