import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const {chromium} = await import(process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH).href : 'playwright-core')
const [input,prefix]=process.argv.slice(2)
const {pages,base}=JSON.parse(fs.readFileSync(input))
const browser=await chromium.launch({channel:'chrome',headless:true})
const targets=['/','/giai-phau-benh/laminating-machine','/san-pham/may-xu-ly-mo','/san-pham/kinh-hien-vi-vi-phau-laser-leica-lmd6','/tin-tuc/tram-nhuom-dan-lam-tu-dong-aus240-cvr909-plus','/gioi-thieu','/dich-vu-ho-tro','/khang-the/khang-the-vitro/benh-truyen-nhiem','/hoa-chat/nhuom-thuong-quy','/phase4-404-test']
const results=[]
try{
 for(const width of [390,360,1366]){
 const context=await browser.newContext({viewport:{width,height:width===1366?768:844},isMobile:width<500,hasTouch:width<500})
 for(const path of targets){
 const page=await context.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 try{
 await page.addInitScript(()=>{window.metrics={cls:0,lcp:null};new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.metrics.cls+=e.value}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>window.metrics.lcp=l.getEntries().at(-1)?.startTime).observe({type:'largest-contentful-paint',buffered:true})})
 const res=await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:20000})
 await page.waitForTimeout(650)
 const consent=page.getByRole('button',{name:'Từ chối',exact:true})
 if(await consent.isVisible())await consent.click()
 const outcome=await page.evaluate(()=>({h1:[...document.querySelectorAll('h1')].map(n=>n.textContent.trim()), canonical:document.querySelector('link[rel=canonical]')?.href,title:document.title,overflow:document.documentElement.scrollWidth>innerWidth+1,faq:[...document.querySelectorAll('details summary')].map(n=>n.textContent.trim()),tables:[...document.querySelectorAll('caption')].map(n=>n.textContent),brokenImages:[...document.images].filter(i=>i.complete&&i.currentSrc&&!i.naturalWidth).map(i=>i.currentSrc),...window.metrics}))
 if(path.endsWith('laminating-machine')){
   await page.screenshot({path:prefix+'-'+width+'.png',fullPage:true,timeout:12000})
   if(width===390)fs.writeFileSync(prefix+'-coverslippers.html',await res.text())
 }
 if(await page.locator('details summary').count()){
   const q=page.locator('details summary').first();await q.focus();await page.keyboard.press('Enter')
   outcome.faqKeyboard=await q.evaluate(n=>n.parentElement.open)
 }
 results.push({path,width,http:res.status(),errors,...outcome})
 }catch(e){results.push({path,width,error:String(e).slice(0,280)})}
 await page.close()
 }
 await context.close()
 }
 const off=await browser.newContext({javaScriptEnabled:false})
 const p=await off.newPage()
 for(const path of targets.slice(0,-1)){
 const res=await p.goto(base+path,{waitUntil:'domcontentloaded'})
 results.push({path,javascript:false,http:res.status(),h1:await p.locator('h1').allTextContents(),contentChars:(await p.locator('main').first().innerText()).length,tables:await p.locator('caption').allTextContents()})
 }
}finally{await browser.close();fs.writeFileSync(prefix+'-browser.json',JSON.stringify(results,null,2))}
console.log('Browser cases',results.length,'errors',results.filter(r=>r.error||r.errors?.length||r.overflow||r.faqKeyboard===false).length)
