import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { productProfile } from './product-profile.js'

const data=JSON.parse(readFileSync(new URL('./catalog-guides.json',import.meta.url),'utf8'))
test('Each reviewed edition has its own selection criteria, identity and related paths',()=>{
  assert.equal(Object.keys(data).length,50)
  for(const key of ['id','heading','example','request','review']) {
    assert.equal(new Set(Object.values(data).map(e=>e[key])).size,50,key)
  }
  for(const [slug,e] of Object.entries(data)){
    assert.match(e.review,/^[a-f0-9]{64}$/)
    assert.equal(e.criteria.length,2)
    for(const pair of e.criteria) assert.ok(pair.length===2&&pair.every(Boolean))
    for(const path of e.related){
      assert.notEqual(path,slug)
      assert.ok(Object.hasOwn(data,path)||path==='may-xu-ly-mo')
    }
    const changed={slug,id:e.id,name:e.name,brand:e.brand,model:e.model,sku:e.sku,description:'Thay đổi từ quản trị',specs:'Mã: REF'}
    assert.equal(productProfile(changed),changed)
    assert.equal(productProfile({...changed,id:'replacement'}).guide,undefined)
  }
})
test('Chemical packaging is linked to specific references with no invented universal SKU',()=>{
  const list=Object.values(data).filter(e=>e.family==='reagent')
  assert.equal(list.length,7)
  const codes=list.flatMap(e=>e.packs.map(([code])=>code))
  assert.equal(new Set(codes).size,12)
  assert.ok(codes.includes('05-05030/L') && codes.includes('05-20001/250'))
})
