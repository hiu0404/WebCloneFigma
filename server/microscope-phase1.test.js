import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {scopeList,scopeModel,scopeSeo} from '../src/lib/microscopeCatalog.js'
import {applicationGroups,leica,scopeNavigation} from './leica.js'

const fixture=JSON.parse(fs.readFileSync(new URL('../scripts/microscope-expected.json',import.meta.url)))
const slug=key=>key==='digital'?'digital-microscopes':fixture.categoryPaths[key].split('/').at(-1)
const categories=[{slug:'light-microscopes',status:'active'},...['upright','inverted','stereo','digital']
  .map(k=>({slug:slug(k),status:'active',parentSlug:k==='digital'?undefined:'light-microscopes'}))]
const row=ref=>{
  const source=fixture.products.find(p=>p.ref===ref)
  const primary=Object.keys(fixture.primary).find(k=>fixture.primary[k].includes(ref))
  const identity=[...leica.values()].find(r=>r.path===source.path)
  return {...identity,categorySlug:slug(primary),status:'active',name:source.cardName,type:ref==='K01'?'forensic':'microscope'}
}
const scopes=fixture.products.slice(1).map(p=>row(p.ref))
const comparison=[row('K01')]
test('primary categories and secondary placement preserve the canonical union',()=>{
  const all=scopeList([...scopes,scopes[0]],comparison,categories)
  assert.equal(all.length,15)
  for(const k of ['upright','inverted','stereo','digital']){
    assert.deepEqual(scopeList(scopes,comparison,categories,slug(k)).map(r=>r.ref),
      [...fixture.primary[k],...(fixture.additional[k]||[])])
  }
  assert.equal(scopeList(scopes,comparison,categories,'light-microscopes').length,13)
  assert.equal(scopeModel(row('K09')),'THUNDER Imager Cell')
  assert.equal(scopeModel({...row('K09'),model:'updated'}),'updated')
  assert.equal(scopeSeo(fixture.categoryPaths.all,[...all,{brand:'Other'}]),undefined)
})
test('inactive parent or source, unpublished products and colliding local IDs',()=>{
  const hidden=categories.map(c=>c.slug==='light-microscopes'?{...c,status:'hidden'}:c)
  assert.deepEqual(scopeList(scopes,comparison,hidden).map(p=>p.ref),['K12','K01'])
  const active=scopeList(scopes.map(p=>p.ref==='K06'?{...p,status:'hidden'}:p),[],categories)
  assert.ok(!active.some(p=>p.ref==='K06'))
  assert.equal(scopeNavigation(applicationGroups(active)).quick.length,1)
  assert.equal(scopeList([{...scopes[0],id:comparison[0].id}],comparison,categories).length,2)
  assert.deepEqual(applicationGroups([{...comparison[0],type:'microscope'}]),[])
})
test('exact application pairs, conditional badges and independent automation links',()=>{
  const groups=applicationGroups(scopeList(scopes,comparison,categories))
  const pairs=groups.flatMap(g=>g.links.map(link=>[g.anchor,link.href]))
  assert.deepEqual(pairs,fixture.applications.flatMap(g=>g.items.map(i=>[g.anchor,row(i.ref).path])))
  for(const [a,r] of fixture.previousPairs)assert.ok(pairs.some(([b,p])=>a===b&&p===row(r).path))
  assert.deepEqual(groups[3].links.filter(l=>l.badge).map(l=>l.href),['K08','K02','K03'].map(r=>row(r).path))
  assert.equal(groups[3].links[0].name,fixture.applications[3].items[0].linkLabel)
  const {quick,techniques}=scopeNavigation(groups)
  assert.deepEqual(quick.map(q=>q.count),[1,2])
  assert.deepEqual(techniques.map(t=>t.href),['K04','K09'].map(r=>row(r).path))
})
