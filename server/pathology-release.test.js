import assert from 'node:assert/strict'
import test from 'node:test'
import {publish, targets} from '../scripts/pathology-release.mjs'
import {catalogProfile} from './catalog-guides.js'
import {pathologyOnly} from '../src/data/forensicHistology.js'
const records = targets.map(([model,slug,categorySlug,image,doc,title],i)=>{
  const pdfUrl='https://bio-optica.it/ftp/Sito/technical_datasheet/'+doc+'.pdf'
  return {id:'fixture'+i,model,slug,categorySlug,category:'equipment',title,brand:'Bio-Optica',
    status:'draft',imageUrl:'/uploads/products/'+image,pdfUrl,description:'Một\n\nHai\n\nBa',
    shortDescription:title,seoTitle:title,seoDescription:title, specs:'A: B\nC: D',
    faqs:[{sourceUrl:pdfUrl},{sourceUrl:pdfUrl}],canonicalPath:'/san-pham/'+slug}
})
test('publish only the reviewed drafts and link camera to active benches',()=>{
  const old={id:'keep',slug:'keep',status:'draft'}
  const list=publish([...records,old])
  assert.equal(list.at(-1),old)
  assert.equal(list.filter(pathologyOnly).length,5)
  assert.ok(records.every(p=>p.status==='draft'))
  for(const p of list.slice(0,5)){
    const {guide}=catalogProfile(p,list)
    assert.equal(guide.specs.length,4)
    assert.ok(guide.mobileContact)
    assert.equal(guide.sections.flatMap(s=>s.blocks).filter(b=>b.links).flatMap(b=>b.links).filter(([url])=>url.startsWith('/san-pham/')).length,p.categorySlug==='trimmingtech'?2:0)
  }
  assert.throws(()=>publish(list))
  assert.throws(()=>publish([...records,records[0]]))
  assert.throws(()=>publish(records.slice(1)))
  assert.throws(()=>publish(records.map((p,i)=>i?p:{...p,imageUrl:'/other'})))
})
