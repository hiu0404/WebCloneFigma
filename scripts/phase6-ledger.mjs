const phase61=process.argv.includes('--phase61')
// Offline integration harness. Build two isolated releases under tmp/p6 first.
// No server listener, live login, cookies, credential files or production data directory.
import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
const root=path.resolve('tmp/p6'),out=path.resolve(phase61?'reports/phase61/seo/lastmod.json':'reports/phase6/lastmod.json')
const trial=fs.mkdtempSync(path.join(root,'ledger-'))
const env={...process.env,NODE_ENV:'production',SITE_URL:'https://eco-link.vn'}
Object.assign(process.env,{NODE_ENV:env.NODE_ENV,SITE_URL:env.SITE_URL})
for(const sub of ['server','src','dist','public/uploads'])fs.cpSync(path.join(root,'before',sub),path.join(trial,sub),{recursive:true,filter:f=>!/(?:admin-auth|contact-messages|admin-rate-limit)\.json$|\.env$/.test(f)})
const run=(...args)=>JSON.parse(execFileSync(process.execPath,['server/index.js',...args],{cwd:trial,env,encoding:'utf8'}).trim()||'null')
const json=name=>JSON.parse(fs.readFileSync(path.join(trial,'server/data/'+name+'.json')))
const digest=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const preview=()=>run('--preview')
const activate=()=>run('--activate',preview().token)
activate()
const old=json('public-revisions')
for(const sub of ['server','src','dist'])fs.cpSync(path.join(phase61?path.resolve('tmp/p61/optimized'):path.join(root,'final'),sub),path.join(trial,sub),{recursive:true,filter:f=>!f.endsWith(path.join('server','data'))})
const changed=activate(), repeat=preview()
assert.deepEqual(repeat.changed,[])
run('--rollback')
assert.deepEqual(json('public-revisions'),old)
assert.deepEqual(activate().changed,changed.changed)
const source=fs.readFileSync(path.join(trial,'server/index.js'),'utf8')
const file=path.join(trial,'server/offline-ledger.mjs')
// Exercise the actual handlers and revision middleware with an in-memory test principal.
// No requests to an admin endpoint and no listener. Guarded by the temporary fixture path.
assert.ok(trial.startsWith(root+path.sep+'ledger-'))
const start=source.indexOf('const action=process.argv[2]')
assert.ok(start>0)
fs.writeFileSync(file,source.slice(0,start).replace('return requireAdminApi(req,res,()=>revisions.exclusive(()=>{','return revisions.exclusive(()=>{').replace(/return next\(\)\s*\}\)\)\s*\}\)\s*app.get\('\/api\/admin\/guides'/,"return next()\n  })\n})\napp.get('/api/admin/guides'")+" \nexport {app,publicVersions}\n")
const {app,publicVersions}=await import(pathToFileURL(file))
const stack=app.router.stack
const gate=stack.find(l=>l.handle.toString().includes('const before = revisions.read()')).handle
function request(method,route,body,params={}){
  const handle=stack.find(l=>l.route?.path===route&&l.route.methods[method.toLowerCase()]).route.stack.at(-1).handle
  const req={method,path:route,body,params},res={statusCode:200,set(){return this},type(){return this},status(n){this.statusCode=n;return this},end(x){this.body=x},json(x){this.end(x)},send(x){this.end(x)}}
  if(method==='GET')handle(req,res)
  else gate(req,res,()=>handle(req,res))
  if(res.statusCode>=400)throw Error(JSON.stringify(res.body))
  return res.body
}
const tt='mkkxn56lp8qp',vitro='kvns9yu4lmqy'
const find=id=>json('products').find(x=>x.id===id)
const post=(id,changes={})=>request('POST','/api/products',{...find(id),...changes})
const cases=[]
const xmlReport=[]
const dif=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>a[k]!==b[k]).sort()
function snapshot(){
 const xml=request('GET','/sitemap.xml')
 const dates=Object.fromEntries([...xml.matchAll(/<url><loc>https:\/\/eco-link.vn([^<]+)<\/loc><lastmod>([^<]+)/g)].map(m=>[m[1],m[2]]))
 const hashes=Object.fromEntries(publicVersions().map(v=>[v.url,v.hash]))
 assert.equal(Object.keys(dates).length,Object.keys(hashes).length)
 fs.writeFileSync(path.join(trial,(cases.length+1)+'.xml'),xml)
 return {dates,hashes,xml}
}
let last=snapshot()
const baseline=last.dates
const baselineXml=digest(last.xml)
function step(label,fn,want){
 fn()
 const current=snapshot(),expected=want??dif(last.hashes,current.hashes),actual=dif(last.dates,current.dates)
 const ttImages=(current.xml.match(/<url><loc>https:\/\/eco-link.vn\/san-pham\/ban-phau-tich-benh-pham<\/loc>(.*?)<\/url>/s)?.[1]||'')
 const images=[...ttImages.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m=>m[1])
 if(['hidden','slug'].includes(label))assert.equal(images.length,0)
 if(label==='one image')assert.equal(images.length,1)
 if(label==='restore')assert.equal(images.length,11)
 if(label==='replace cover')assert.ok(images.length&&!images[0].includes('trimming-tech-130'))
 if(label==='reorder photos')assert.notDeepEqual(images,xmlReport.at(-1).images)
 assert.ok(!current.xml.includes('/san-pham/fixture</loc>'))
 xmlReport.push({label,images})
 const row={label,expected,actual,passed:JSON.stringify(expected)===JSON.stringify(actual),xml:digest(current.xml),delta:Object.fromEntries(actual.map(k=>[k,current.dates[k]??null]))}
 cases.push(row)
 console.log(label,row.passed,actual.length)
 last=current
 fs.writeFileSync(out,JSON.stringify({changed:{changed:changed.changed,removed:changed.removed},repeat:repeat.changed,rollback:true,baselineXml,baseline,cases,xmlReport},null,1))
}
step('read twice',()=>{},[])
step('unchanged',()=>post(tt),[])
step('internal field',()=>{post(tt,{privateTest:'not visible'});assert.ok(find(tt).updatedAt)},[])
step('reverse JSON keys',()=>request('POST','/api/products',Object.fromEntries(Object.entries(find(tt)).reverse())),[])
step('draft',()=>request('POST','/api/products',{id:'fixture',slug:'fixture',status:'draft',title:'Fixture',categorySlug:'trimmingtech',imageUrl:find(tt).imageUrl}),[])
step('delete draft',()=>request('DELETE','/api/products/:id',null,{id:'fixture'}),[])
for(const n of [1,2])step('FAQ '+n,()=>post(vitro,{faqs:[{question:'Fixture FAQ?',answer:'Fixture public answer '+n,enabled:true}]}),['/san-pham/'+find(vitro).slug])
step('PDF',()=>post(vitro,{pdfUrl:'https://example.org/fixture.pdf'}))
const copy=find(tt)
step('replace cover',()=>post(tt,{imageUrl:copy.installationPhotos[0].url}))
step('reorder photos',()=>post(tt,{installationPhotos:[...copy.installationPhotos].reverse()}))
step('one image',()=>post(tt,{installationPhotos:[],imageUrls:[]}))
step('model',()=>post(tt,{model:'Fixture M'}))
step('shared title',()=>post(tt,{title:'Fixture name'}))
step('slug',()=>post(tt,{slug:'fixture-name'}))
step('hidden',()=>post(tt,{status:'hidden'}))
step('restore',()=>post(tt,copy))
const news={...json('news')[0],id:undefined,slug:'trial-news',title:'Tin nội bộ thử nghiệm Phase 6',publishedAt:new Date().toISOString().slice(0,10)}
step('news pagination',()=>request('POST','/api/admin/news',news))
step('restart CLI',()=>assert.deepEqual(preview().changed,[]),[])
step('idempotent activate',()=>assert.deepEqual(activate().changed,[]),[])
assert.ok(cases.every(c=>c.passed))
