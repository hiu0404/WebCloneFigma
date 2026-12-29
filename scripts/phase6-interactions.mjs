const phase61=process.argv.includes('--phase61')
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright-core')
const b=await chromium.launch({channel:'chrome',headless:true}),base=(phase61?'http://127.0.0.1:19663':'http://127.0.0.1:19662'),dir=(phase61?'reports/phase61/seo/':'reports/phase6/')
const report={chrome:b.version(),steps:[]}
try{
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 await p.route('**/*',r=>r.request().url().startsWith(base+'/')&&r.request().method()==='GET'?r.continue():r.abort())
 p.setDefaultTimeout(8000)
 const goto=async path=>{await p.goto(base+path,{waitUntil:'networkidle'});const c=p.getByRole('button',{name:'Từ chối',exact:true});if(await c.isVisible())await c.click()}
 const check=async path=>{
  await p.waitForURL(base+path)
  await p.waitForLoadState('networkidle')
  await p.waitForTimeout(400)
  const r=await p.evaluate(()=>({canonical:document.querySelector('link[rel=canonical]')?.href,h1:document.querySelectorAll('h1').length,ids:Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(e=>e.id),url:location.href}))
  report.steps.push(r)
  assert.equal(r.canonical,base+path)
  assert.equal(r.h1,1)
  assert.equal(new Set(r.ids.filter(Boolean)).size,r.ids.filter(Boolean).length)
 }
 await goto('/tin-tuc')
 const link=p.locator('main a[href="/tin-tuc?page=8"]').first()
 await link.focus();await p.keyboard.press('Enter');await check('/tin-tuc?page=8')
 const a=p.locator('main a[href^="/tin-tuc/"]').first(),href=await a.getAttribute('href')
 await a.click();await check(href);await p.goBack();await check('/tin-tuc?page=8')
 await goto('/san-pham/may-xu-ly-mo')
 report.tables=await p.locator('main table').evaluateAll(ts=>ts.map(t=>{
  t.scrollIntoView({block:'center',behavior:'instant'})
  const r=t.getBoundingClientRect(),x=Math.min(r.right-5,innerWidth-10),y=Math.min(r.bottom-5,innerHeight-10)
  return {inside:t.contains(document.elementFromPoint(x,y)),width:r.width,available:t.parentElement.clientWidth,scroll:getComputedStyle(t.parentElement).overflowX}
 }))
 await p.screenshot({path:dir+'after-table.jpg',quality:77})
 const data=JSON.parse(fs.readFileSync(dir+'after.json')).pages
 const cards=Object.values(data).filter(r=>r.og&&r.og.startsWith(base+'/'))
 await p.setViewportSize({width:1000,height:750})
 report.preview=await p.evaluate(async cards=>{
  const failures=[]
  for(const url of new Set(cards.map(r=>r.og))){
   const img=new Image();img.src=url
   try{await img.decode()}catch{failures.push(url)}
  }
  document.body.replaceChildren()
  Object.assign(document.body.style,{display:'grid',gridTemplateColumns:'repeat(2,1fr)',background:'#f1f5fa',gap:'15px',padding:'24px'})
  for(const r of [cards.find(a=>a.url.endsWith('ban-phau-tich-benh-pham')),cards.find(a=>a.url.endsWith('uc-160')),cards.find(a=>a.og.endsWith('.svg')),cards[0]]){
   const el=document.createElement('div'),img=new Image(),heading=document.createElement('h3')
   el.style='background:white;padding:12px';img.style='width:100%;height:220px;object-fit:contain';img.src=r.og
   await img.decode();heading.textContent=r.title;el.append(img,heading);document.body.append(el)
  }
  return {failures,cards:cards.length,unique:new Set(cards.map(r=>r.og)).size}
 },cards.map(({og,url,title})=>({og,url,title})))
 await p.screenshot({path:dir+'share-preview.jpg',quality:78})
}finally{fs.writeFileSync(dir+'interactions.json',JSON.stringify(report,null,2));await b.close()}
