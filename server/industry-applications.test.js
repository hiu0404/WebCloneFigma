import test from 'node:test'
import assert from 'node:assert/strict'
import { placementPlan, updatePlacement, syncPlacements } from './placements.js'
import { industryGroups } from './industry-applications.js'

const active = { status:'active' }
const categories = ['equipment','chemicals','consumables'].map(slug=>({slug,...active}))
const sample = {type:'product',id:'hb7dhxb3cotn',href:'/san-pham/mayer-hematoxylin',
  name:'Mayer hematoxylin',parentCategorySlug:'chemicals',...active}
const plan = (saved,product=sample)=>placementPlan([product],categories,[],saved)
const change = (p,action,payload)=>updatePlacement(p,{revision:p.admin.revision,action,...payload})
const defaultGroup = industryGroups.find(g=>g.ids.includes(sample.id))
const key = 'product:'+sample.id

test('industry defaults have unique keys, memberships and labels within each sector',()=>{
  assert.equal(new Set(industryGroups.map(g=>g.key)).size,30)
  assert.equal(new Set(industryGroups.map(g=>g.sector)).size,7)
  assert.equal(new Set(industryGroups.map(g=>g.sector+g.label)).size,30)
  assert.equal(new Set(industryGroups.flatMap(g=>g.ids.map(id=>g.key+id))).size,57)
})
test('read-only defaults preserve previous CMS settings and allow overrides, resets and permanent deletion',()=>{
  const data={version:1,rows:{[key]:{href:sample.href,targets:['consumables'],add:[],remove:[]}},groups:[]}
  const original=structuredClone(data)
  const p=plan(data)
  assert.deepEqual(data,original)
  assert.deepEqual(p.admin.items[0].targets,['consumables'])
  assert.deepEqual(p.admin.items[0].apps,[defaultGroup.key])
  assert.equal(change(p,'delete',defaultGroup).status,400)
  const rename=change(p,'rename',{key:defaultGroup.key,label:'Tên riêng'}).next
  assert.deepEqual(rename.rows,original.rows)
  const renamed=plan(rename)
  assert.equal(renamed.views.chemicals.groups[0].label,'Tên riêng')
  const hidden=plan(change(renamed,'toggle',defaultGroup).next)
  assert.equal(hidden.views.chemicals.groups.length,0)
  assert.equal(hidden.admin.items[0].apps.length,1)
  const cleared=plan(change(renamed,'assign',{key,apps:[],targets:['consumables']}).next)
  assert.equal(cleared.views.chemicals.groups.length,0)
  assert.equal(plan(change(cleared,'reset',{key}).next).views.chemicals.groups.length,1)
  const deleted=plan(change(cleared,'delete',defaultGroup).next)
  assert.equal(plan(change(deleted,'reset',{key}).next).views.chemicals.groups.length,0)
})
test('reviewed applications never follow a different URL, sector, profile or hidden product',()=>{
  for (const variant of [{href:'/other'},{parentCategorySlug:'consumables'},{type:'picc'},{id:'other'},
    {status:'hidden'},{editorial:{noindex:true}}]) {
    const p=plan(undefined,{...sample,...variant})
    assert.ok(Object.values(p.views).every(v=>!v.groups.length && !v.cards.length))
  }
  const custom={sector:'chemicals',key:'app-11111111-1111-4111-8111-111111111111',label:defaultGroup.label,hidden:false}
  const p=plan({version:1,rows:{},groups:[custom]})
  assert.equal(p.admin.groups.filter(g=>g.sector==='chemicals').length,1)
  assert.equal(p.views.chemicals.groups.length,0)
})
test('default groups respect pathology-only and histology-only placement',()=>{
  for(const [id,slug,scope,sector] of [
    ['mkkxn56lp8qp','ban-phau-tich-benh-pham',undefined,'histology'],
    ['qm9oxfszc4j2','be-cang-mo-tron-wb100','pathology','equipment'],
  ]){
    const p=plan(undefined,{...sample,id,href:'/san-pham/'+slug,parentCategorySlug:'equipment',equipmentScope:scope})
    assert.equal(p.views[sector].groups.length,1)
    assert.equal(Object.values(p.views).flatMap(v=>v.groups).length,1)
  }
})

test('a verified product rename retains reviewed industry membership, a reused ID alone does not',()=>{
  const before=plan()
  const renamed={...sample,href:'/san-pham/new-name'}
  const unverified=plan(undefined,renamed)
  assert.deepEqual(unverified.admin.items[0].apps,[])
  const after=plan(syncPlacements(before,unverified,key,false),renamed)
  assert.deepEqual(after.admin.items[0].apps,before.admin.items[0].apps)
  assert.equal(after.views.chemicals.groups[0].links[0].href,renamed.href)
})
