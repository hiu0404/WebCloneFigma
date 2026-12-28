import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import {phase5Guides} from '../src/data/phase5-guides.js'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH).href : 'playwright-core')
const base=process.argv[2]
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(base))throw Error('loopback only')
const browser=await chromium.launch({channel:'chrome',headless:true})
const rows=[]
const save=()=>fs.writeFileSync('reports/seo-phase5/interactions.json',JSON.stringify(rows,null,1))
try{
 for(const width of [360,390,768,1366]){
  for(const javaScriptEnabled of [false,true]){
   const ctx=await browser.newContext({viewport:{width,height:840},javaScriptEnabled,isMobile:width<500})
   await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')||r.request().url().startsWith('data:')?r.continue():r.abort())
   const tab=await ctx.newPage()
   tab.setDefaultTimeout(6000)
   for(const path of [...Object.keys(phase5Guides),'/hoa-chat/nhuom-thuong-quy','/giai-phau-benh/laminating-machine','/khang-the/khang-the-vitro/benh-truyen-nhiem']){
    const entry={width,javaScriptEnabled,path}
    rows.push(entry)
    try{
     await tab.goto(base+path,{waitUntil:'domcontentloaded',timeout:14000})
     if(javaScriptEnabled){
      await tab.locator('header input[type=search]').first().waitFor({state:'attached'})
      const consent=tab.getByRole('button',{name:'Từ chối',exact:true})
      if(await consent.isVisible())await consent.click()
     }
     const g=phase5Guides[path]
     if(g){
      await tab.getByText(g.heading,{exact:true}).first().waitFor()
      const summary=tab.locator('main summary').first()
      await summary.focus()
      await tab.keyboard.press('Enter')
      entry.open=await summary.evaluate(e=>e.parentElement.open)
      entry.content=(await tab.locator('main').textContent()).includes(g.points[0])
      entry.oneHeading=(await tab.getByText(g.heading,{exact:true}).count())===1
     }
     if(path.includes('nhuom-thuong')){
      await tab.locator('main a[href*="schiff-reagent"]').first().waitFor()
      const text=await tab.locator('main').innerText()
      entry.refs=(text.match(/Mã REF/gi)||[]).length
      entry.fake=/Model\s*:?\s*(?:Đang cập nhật|05-)/i.test(text)
     }
     if(path.includes('laminating')){
      const table=tab.locator('main table').first()
      await table.waitFor()
      entry.table=await table.evaluate(t=>[t.parentElement.clientWidth,t.parentElement.scrollWidth,getComputedStyle(t.parentElement).overflowX])
     }
     if(path.includes('truyen-nhiem')){
      entry.panel=(await tab.locator('main a[href*="Enfermedades"]').count())===0
      entry.contact=await tab.locator('main a[href="/lien-he"]').count()
     }
     entry.overflow=await tab.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)
    }catch(e){entry.error=e.message.slice(0,160)}
    save()
   }
   if(javaScriptEnabled){
    const row={width,action:'menu, search and return to category'}
    rows.push(row)
    try{
     const menu=tab.getByRole('button',{name:'Mở menu',exact:true})
     if(await menu.isVisible()){
      await menu.focus()
      await tab.keyboard.press('Enter')
      await tab.getByRole('button',{name:'Đóng menu',exact:true}).click()
      row.menu='keyboard'
     }else row.menu='desktop'
     const search=tab.locator('header input[type=search]').first()
     await search.fill('Mayer')
     await search.press('Enter')
     await tab.waitForURL('**/tim-kiem?**')
     const result=tab.locator('main a[href*="/mayer-hematoxylin"]').first()
     await result.waitFor()
     row.search=await result.getAttribute('href')
     await result.click()
     await tab.locator('main h1').filter({hasText:/Mayer/i}).waitFor()
     await tab.waitForTimeout(350)
     row.product=await tab.evaluate(()=>({canonical:[...document.querySelectorAll('link[rel=canonical]')].map(e=>e.href),h1:document.querySelectorAll('h1').length,types:[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>{const j=JSON.parse(s.textContent);return (j['@graph']||[j]).map(x=>x['@type'])})}))
     assert.equal(row.product.types.filter(t=>t==='Product').length,1)
    }catch(e){row.error=e.message.slice(0,160)}
    save()
   }
   await ctx.close()
  }
 }
}finally{await browser.close()}
const failures=rows.filter(r=>r.error||r.overflow||r.open===false||r.fake||r.oneHeading===false||r.content===false||r.refs!==undefined&&r.refs!==2||r.panel===false)
console.log(rows.length,failures.length,failures.slice(0,3))
if(failures.length)process.exitCode=1
