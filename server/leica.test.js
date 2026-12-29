import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {leica,applicationGroups,variantBlocks} from './leica.js'
import {plan} from '../scripts/leica-update.mjs'
import {microscopeTerms,matchesSiteSearch} from '../src/lib/siteSearch.js'
const baseline=JSON.parse(fs.readFileSync(new URL('../scripts/leica-baseline.json',import.meta.url)))
function data(){
  const records={microscopes:[],'forensic-products':[]}
  for(const row of leica.values()){
    const {id,model,brand,slug,previousCard}=row
    const {source,categorySlug,seoDescription,seoTitle}=baseline[id]
    records[source].push({id,model,brand,slug,name:previousCard,categorySlug,seoTitle,seoDescription,status:'active'})
  }
  return records
}
test('Leica updates only approved fields, preserving identities, later edits and slug collisions',()=>{
  const records=data()
  const old=structuredClone(records)
  const result=plan(records)
  assert.equal(result.changes.length,59)
  assert.deepEqual(result.conflicts,[])
  assert.ok(result.changes.every(c=>['name','seoTitle','seoName','seoDescription'].includes(c.key)))
  assert.deepEqual(plan(records),{changes:[],conflicts:[]})
  old.microscopes[0].seoDescription='CMS edit'
  old.microscopes[1].brand='Other'
  old.microscopes.push({...old.microscopes[2],id:'other'})
  assert.equal(plan(old).conflicts.length,3)
  assert.equal(old.microscopes[0].seoDescription,'CMS edit')
  assert.ok(old.microscopes[0].seoName)
  assert.ok(!old.microscopes[1].seoName && !old.microscopes[2].seoName)
})
test('Leica groups reference each active product at most once and separate Mateo FL',()=>{
  const records=data()
  plan(records)
  const items=Object.values(records).flat()
  const groups=applicationGroups(items)
  assert.deepEqual(groups.map(g=>g.links.length),[2,3,3,2,2,2,1,2])
  assert.equal(new Set(groups.flatMap(g=>g.links.map(l=>l.href))).size,15)
  assert.equal(items.flatMap(variantBlocks).length,9)
  assert.match(groups[2].links[2].name,/Mateo TL và FL/)
  assert.doesNotMatch(groups[3].links[0].name,/TL/)
  assert.equal(groups[2].links[2].href,groups[3].links[0].href)
  records['forensic-products'][0].status='hidden'
  assert.equal(applicationGroups(items).length,7)
})
test('Old names and exact model searches still find the intended Leica record',()=>{
  const records=data()
  plan(records)
  const items=Object.values(records).flat()
  for(const item of items)assert.ok(matchesSiteSearch(leica.get(item.id).previousCard,microscopeTerms(item)),item.name)
  const models=q=>items.filter(i=>matchesSiteSearch(q,microscopeTerms(i))).map(i=>i.model).sort()
  assert.deepEqual(models('DM ILM'),['DM ILM'])
  assert.deepEqual(models('DM IL LED'),['DM IL LED'])
  assert.deepEqual(models('FSC'),['FS C & FS M'])
  assert.deepEqual(models('kim tuong'),['DM ILM','DMi8 M/C/A'])
  assert.deepEqual(models('vi phau laser'),['LMD6','LMD7'])
  assert.deepEqual(models('soi ngược'),models('dao nguoc'))
})
