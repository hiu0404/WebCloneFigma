import test from 'node:test'
import assert from 'node:assert/strict'
import { placementPlan, updatePlacement, syncPlacements, placementUsesCategory } from './placements.js'
import { leica } from './leica.js'

const active={status:'active'}
const category=(id,children=[])=>({id,slug:id,label:id,...active,children})
const categories=['equipment','forensic-science','antibodies','intensive-care','chemicals','consumables']
  .map(s=>category(s,[category('first'),category('second',[category('deep')])]))
const scopes=[category('light'),category('digital-microscopes'),{...category('kinh-hien-vi-dao-nguoc'),parentSlug:'light'}]
const item={type:'product',id:'one',href:'/san-pham/original',name:'Test',categorySlug:'first',parentCategorySlug:'chemicals',...active}
const plan=(data,items=[item])=>placementPlan(items,categories,scopes,data)
const change=(p,action,body={})=>updatePlacement(p,{revision:p.admin.revision,action,...body})
const assign=(p,targets,apps=[])=>change(p,'assign',{key:p.admin.items[0].key,targets,apps})

test('multi-category placements are additive and deduplicated within ancestors',()=>{
  const p=plan()
  const next=assign(p,['equipment:first','equipment:second','chemicals:second','intensive-care:deep']).next
  const {views,admin}=plan(next)
  assert.equal(admin.areas.length,8)
  assert.deepEqual(views.equipment.cards.map(c=>c.slugs),[['all','first','second']])
  assert.deepEqual(views.chemicals.cards[0].slugs,['second'])
  assert.equal(views.histology.cards.length,0)
  assert.deepEqual(views['intensive-care'].cards[0].slugs,['all','second','deep'])
  assert.equal(views.equipment.cards[0].href,item.href)
  assert.deepEqual(change(plan(next),'reset',{key:'product:one'}).next.rows,{})
})

test('industry groups enforce isolation, visibility, unique labels and deletion guards',()=>{
  const create={sector:'chemicals',label:'  Nhuộm   mô '}
  const p=plan(change(plan(),'create',create).next)
  const g=p.admin.groups.at(-1)
  assert.equal(g.label,'Nhuộm mô')
  assert.equal(change(p,'create',create).status,400)
  assert.ok(change(p,'create',{...create,sector:'histology'}).next)
  const q=plan(assign(p,[],[g.key]).next)
  assert.deepEqual(q.views.chemicals.groups[0].links,[{href:item.href,name:item.name}])
  assert.equal(change(q,'delete',g).status,400)
  const hidden=plan(change(q,'toggle',{key:g.key}).next)
  assert.equal(hidden.views.chemicals.groups.length,0)
  assert.deepEqual(hidden.admin.items[0].apps,[g.key])
  assert.equal(change(p,'rename',{key:g.key,label:'</script>'}).status,400)
  assert.equal(change(p,'rename',{key:g.key,label:'ABC'}).next.groups[0].label,'ABC')
  assert.deepEqual(change(p,'delete',{key:g.key}).next.groups,[])
})

test('invalid, stale or unauthorized writes do not change rows',()=>{
  const p=plan()
  for (const targets of [['chemicals:first'],['bad'],['equipment','equipment'],['__proto__'],null])
    assert.equal(assign(p,targets).status,400)
  assert.equal(assign(p,[],[p.admin.groups[0].key]).status,400)
  assert.equal(change(p,'delete',{key:p.admin.groups[0].key}).status,400)
  assert.equal(change(p,'reset',{revision:'old'}).status,409)
  assert.throws(()=>plan({version:1,groups:[],rows:{foo:1}}))
  assert.deepEqual(p.saved.rows,{})
})

test('hidden, deleted and reused records cannot expose content or inherit stale assignments',()=>{
  const next=assign(plan(),['equipment']).next
  for (const items of [[],[{...item,status:'hidden'}],[{...item,editorial:{noindex:true}}],[{...item,href:'/other'}],[{...item,type:'microscope'}]])
    assert.equal(plan(next,items).views.equipment.cards.length,0)
})

test('reviewed microscope memberships keep variant restrictions and support removal and reset',()=>{
  const items=[...leica.values()].map(p=>({...p,...active,categorySlug:'kinh-hien-vi-dao-nguoc',type:'microscope',parentCategorySlug:'microscopes',href:p.path}))
  const p=plan(undefined,items)
  assert.equal(p.admin.groups.length,10)
  const mateo=p.admin.items.find(i=>i.key.endsWith('jopto8gur3t4'))
  assert.equal(mateo.targets.length,1)
  const next=change(p,'assign',{key:mateo.key,targets:[],apps:[]}).next
  const view=plan(next,items).views.microscopes
  assert.equal(view.excludeDigital,'jopto8gur3t4')
  assert.ok(!view.groups.flatMap(g=>g.links).some(l=>l.href===mateo.href))
  const dmi=p.admin.items.find(i=>i.model==='DMi1')
  assert.equal(change(p,'assign',{key:dmi.key,targets:[],apps:['ung-dung-huynh-quang']}).status,400)
})

test('intentional rename keeps targets, deletion releases groups and stale links require review',()=>{
  const p=plan(change(plan(),'create',{sector:'equipment',label:'Demo'}).next)
  const group=p.admin.groups.at(-1)
  const key='product:one'
  const original=plan(assign(p,['equipment:second'],[group.key]).next)
  const renamed=[{...item,href:'/san-pham/new'}]
  const stale=plan(original.saved,renamed)
  assert.equal(stale.admin.unresolved.length,1)
  assert.deepEqual(change(stale,'reset',{key}).next.rows,{})
  const moved=plan(syncPlacements(original,stale,key,false),renamed)
  assert.equal(moved.views.equipment.groups[0].links[0].href,renamed[0].href)
  assert.equal(placementUsesCategory(moved.saved,'equipment','second'),true)
  const orphan=plan(moved.saved,[])
  assert.equal(change(orphan,'delete',{key:group.key}).status,400)
  assert.deepEqual(change(orphan,'discard',{key}).next.rows,{})
  const deleted=plan(syncPlacements(moved,orphan,key,true),[])
  assert.deepEqual(deleted.saved.rows,{})
  assert.equal(change(deleted,'delete',{key:group.key}).next.groups.length,0)
  assert.equal(syncPlacements(orphan,moved,key,false),undefined)
})
