import test from 'node:test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {revisionStore} from './public-revisions.js'
import assert from 'node:assert/strict'
import {validTime, fingerprint, revise, digest} from './public-revisions.js'
import {renderNewsIndexInitialHtml,renderCategoryInitialHtml,renderProductInitialHtml} from './public-seo.js'
import {phase5Guides} from '../src/data/phase5-guides.js'
import {resolveBuyingGuide} from '../src/data/category-buying-guides.js'
import {validateGuide} from './guide-editor.js'
import {publicCode, newsPages, documentLabel} from '../src/lib/catalogDisplay.js'
import {correctPublicCatalog} from './phase4-catalog.js'

test('W3C date precision, invalid calendar values, UTC and future',()=>{
  const now=Date.parse('2025-12-11T12:00:00Z')
  for(const t of [undefined,null,'','broken','2024-02-30','2025-12-12',now+1,'2025-01-01T12:10:00'])assert.equal(validTime(t,now),null)
  assert.equal(validTime('2024-02-29',now),'2024-02-29')
  assert.equal(validTime('2025-12-11T19:00:00+07:00',now),'2025-12-11T12:00:00.000Z')
})
test('publication, repeat, fine-grained same-day revision, move, hide and restore',()=>{
  const a={key:'product:a',url:'/a',hash:'1'},b={key:'article:b',url:'/b',hash:'2',initial:'2023-04-11'}
  const t=Date.parse('2025-01-01T01:00:00Z')
  const original=revise(null,[a,b])
  assert.equal(original[a.key].modified,null)
  const published=revise(original,[{...a,hash:'3'},b],t)
  assert.deepEqual(revise(published,[{...a,hash:'3'},b],t+1),published)
  const moved=revise(published,[{...a,url:'/c',hash:'3'},b],t+2)
  assert.notEqual(moved[a.key].modified,published[a.key].modified)
  assert.deepEqual(moved[b.key],original[b.key])
  const hidden=revise(moved,[b],t+3)
  assert.equal(hidden[a.key],undefined)
  assert.equal(revise(hidden,[a,b],t+4)[a.key].modified,new Date(t+4).toISOString())
})
test('ignore asset build, counters, whitespace, key order and mechanical dateModified',()=>{
  const page=(v,graph)=>'<script type="application/ld+json">'+JSON.stringify(graph)+'</script><script src="'+v+'"></script><main class="'+v+'">x '+v.trim()+' y</main>'
  const first=page('1',{name:'A',dateModified:1,model:'X'})
  assert.equal(fingerprint(first),fingerprint(page(' 1 ',{model:'X',name:'A',dateModified:2})))
  assert.notEqual(fingerprint(first),fingerprint(page('1',{name:'A',model:'Y'})))
  assert.equal(digest({x:' a  b ',y:1}),digest({y:1,x:'a b'}))
})
test('real product rendering responds independently to FAQ, PDF, image and model',()=>{
  const vit={name:'VitroStainer 42',model:'VitroStainer 42',canonicalPath:'/san-pham/vitro',faqs:[{question:'Hỏi?',answer:'A',enabled:true}]}
  const dm={name:'DM4 B / DM6 B',pdfUrl:'https://example.test/old.pdf'}
  const hash=p=>fingerprint(renderProductInitialHtml(p))
  for(const [p,patch] of [[vit,{faqs:[{question:'Hỏi?',answer:'B',enabled:true}]}],[dm,{pdfUrl:'https://example.test/new.pdf'}],[dm,{imageUrl:'/uploads/demo.jpg'}],[vit,{model:'Different'}]])assert.notEqual(hash(p),hash({...p,...patch}))
  assert.equal(hash(vit),hash({...vit,views:999,updatedAt:1}))
  assert.match(documentLabel('https://downloads.leica-microsystems.com/DM4%20B/Brochure%20or%20Flyer/DM4%20B-DM6%20B%20Brochure_EN.pdf'),/51,7 MB/)
})
test('seven chemical cards, placeholders and pre-existing model exception',()=>{
  for(const x of ['–',' Đang cập nhật… ','-','N/A',undefined,'','  '])assert.equal(publicCode(x),'')
  const chem=correctPublicCatalog({id:'chem',sku:'REF-8',model:'N/A'})
  assert.equal(chem.model,undefined)
  assert.equal(correctPublicCatalog({id:'kvns9yu4lmqy',sku:'VitroStainer 42'}).model,'VitroStainer 42')
  const html=renderCategoryInitialHtml('a','b',Array.from({length:7},(_,i)=>({href:'/san-pham/p'+i,name:'Mẫu '+i,code:i===0?chem.sku:null,chemical:true})))
  assert.match(html,/Mã REF REF-8/)
  assert.doesNotMatch(html,/Model|Đang cập nhật/)
  assert.equal(html.match(/href="\/san-pham\/p\d"/g).length,7)
})
test('page 1 canonical, grouping, current, ordering, draft and dynamic page 8',()=>{
  const news=Array.from({length:42},(_,i)=>({title:'Sample '+i,slug:'sample-'+i,status:'published'}))
  const hash=a=>fingerprint(renderNewsIndexInitialHtml(a,2))
  assert.equal(hash(news),hash([{...news[0],status:'draft'},...news]))
  assert.notEqual(hash(news),hash([news[0],...news]))
  const html=renderNewsIndexInitialHtml([...news,news[0]],2)
  assert.match(html,/href="\/tin-tuc\?page=8"/)
  assert.doesNotMatch(html,/\?page=1"/)
  assert.equal(html.match(/aria-current="page"/g).length,1)
  assert.deepEqual(newsPages(11,44),[1,9,10,11,12,13,44])
  const items=['a','b'].map(name=>({name,href:'/san-pham/'+name}))
  const group=()=>fingerprint(renderCategoryInitialHtml('Danh mục','',items))
  const old=group()
  items.reverse()
  assert.notEqual(group(),old)
})
test('16 distinct visible guides, contact, FAQ, editor links, invalid targets and escape',()=>{
  const guides=Object.keys(phase5Guides)
  assert.equal(guides.length,16)
  assert.equal(new Set(Object.values(phase5Guides).map(g=>g.heading)).size,16)
  for(const path of guides){
    const g=resolveBuyingGuide(path,[],[])
    assert.ok(g.points.length>=2 && g.intro && g.faqs.length)
    assert.match(renderCategoryInitialHtml('x','y',[],[],g),/href="\/lien-he"/)
  }
  const route=guides[0], guide=phase5Guides[route]
  const validate=href=>validateGuide({...guide,links:[{href,label:'<script>bad</script>'}]},route,new Set([route,'/ok']),{products:[{id:2,canonicalPath:'/ok'}],articles:[]})
  for(const v of [route,'/invalid','javascript:alert(1)','//other','https://name@example.net/'])assert.throws(()=>validate(v))
  assert.equal(validate('/ok').links[0].productId,2)
  assert.doesNotMatch(renderCategoryInitialHtml('a','b',[],[],validate('https://example.test/')),/<script>/)
})

test('two independent worker processes serialize ledger transactions',async()=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'ecolink-p5-'))
  const uri=new URL('./public-revisions.js',import.meta.url).href
  const code=[
    'import {revisionStore} from '+JSON.stringify(uri),
    'const store=revisionStore(process.argv[1])',
    'store.exclusive(()=>{const old=store.read(); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,75);store.save({...old,[process.argv[2]]:1})})',
  ].join('\n')
  try{
    await Promise.all(['one','two'].map(key=>promisify(execFile)(process.execPath,['--input-type=module','-e',code,dir,key])))
    assert.deepEqual(revisionStore(dir).read(),{one:1,two:1})
  } finally {
    fs.rmSync(path.join(dir,'public-revisions.json'),{force:true})
    fs.rmdirSync(dir)
  }
})
