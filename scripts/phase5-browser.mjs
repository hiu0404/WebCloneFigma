import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const {chromium}=await import(process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH).href : 'playwright-core')
const [base,prefix]=process.argv.slice(2)
if(!/^http:\/\/127\.0\.0\.1:\d+$/.test(base))throw Error('Local fixtures only')
const paths=fs.readFileSync('reports/seo-phase5/history.csv','utf8').split(/\r?\n/).map(l=>l.split(',')[0])
const cats=paths.slice(paths.indexOf('/giai-phau-benh/trimmingtech'),paths.indexOf('/giai-phau-benh/drying-table')+1)
cats.push(...paths.filter(p=>/^\/vat-tu-tieu-hao\/[^/]+$/.test(p)&&!p.endsWith('/cassette')||/^\/(giam-dinh-hinh-su|hoi-suc-tich-cuc)\//.test(p)||/^\/kinh-hien-vi\/(digital|light-microscopes\/)/.test(p)))
const article=paths.find(p=>p.includes('khu-nuoc-mo')),product='/san-pham/may-xu-ly-mo',chem='/hoa-chat/nhuom-thuong-quy',ipi='/giai-phau-benh/laminating-machine',panel=paths.find(p=>p.endsWith('/benh-truyen-nhiem'))
const perf=['/',cats[1],ipi,chem,article,product]
const targets=[...new Set([...cats,...perf,panel,'/tin-tuc?page=3','/phase5-404',...paths.slice(paths.indexOf('/san-pham/mayer-hematoxylin'),paths.indexOf('/san-pham/mayer-hematoxylin')+7)])]
const browser=await chromium.launch({channel:'chrome',headless:true})
const rows=[]
try{
 for(const width of [390,1366,360,768]){
 const ctx=await browser.newContext({viewport:{width,height:width===1366?768:844},isMobile:width<500,hasTouch:width<500})
 await ctx.route('**/*',r=>r.request().url().startsWith(base+'/')||r.request().url().startsWith('data:')?r.continue():r.abort())
 const page=await ctx.newPage()
 page.setDefaultTimeout(4500)
 await page.addInitScript(()=>{window.metrics={cls:0,lcp:null};new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)window.metrics.cls+=e.value}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>window.metrics.lcp=l.getEntries().at(-1)?.startTime).observe({type:'largest-contentful-paint',buffered:true})})
 let row
 page.on('pageerror',e=>row.errors.push(e.message))
 for(const path of [...targets,...(width===390||width===1366?[...perf,...perf]:[])]){
 row={path,width,errors:[],category:cats.includes(path)}
 rows.push(row)
 try{
 const response=await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:16000})
 row.status=response.status()
 await page.waitForTimeout(600)
 if(cats.includes(path)&&prefix.includes('after'))await page.locator('main summary').first().waitFor({state:'attached'})
 const consent=page.getByRole('button',{name:'Từ chối',exact:true})
 if(await consent.isVisible())await consent.click()
 Object.assign(row,await page.evaluate(()=>({
 title:document.title,description:document.querySelector('meta[name=description]')?.content,robots:document.querySelector('meta[name=robots]')?.content,h1:[...document.querySelectorAll('h1')].map(e=>e.textContent),canonical:[...document.querySelectorAll('link[rel=canonical]')].map(e=>e.href),
 overflow:document.documentElement.scrollWidth>innerWidth+1,faq:[...document.querySelectorAll('main summary')].map(e=>e.textContent),
 placeholder:(document.body.innerText.match(/Model\s*:?\s*Đang cập nhật/gi)||[]).length,
 cards:[...new Set([...document.querySelectorAll('main a[href^="/san-pham/"]')].map(a=>a.pathname))],
 links:[...document.querySelectorAll('main a[href]')].map(a=>a.getAttribute('href')),schema:[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(s=>{const v=JSON.parse(s.textContent);return (v['@graph']||[v]).map(x=>x['@type'])}),
 current:document.querySelector('nav[aria-label*="Phân trang"] [aria-current]')?.textContent,search:!!document.querySelector('input[type=search]'),menu:!!document.querySelector('header,nav'),
 ...window.metrics,load:performance.getEntriesByType('navigation')[0].loadEventEnd
 })))
 if([chem,cats[1],ipi].includes(path)&&rows.filter(r=>r.width===width&&r.path===path).length===1)await page.screenshot({path:prefix+'-'+path.split('/').pop()+'-'+width+'.png',fullPage:true,timeout:12000})
 if(row.faq.length){const el=page.locator('main summary').first();await el.focus();await page.keyboard.press('Enter');row.keyboard=await el.evaluate(e=>e.parentElement.open)}
 if(path==='/tin-tuc?page=3'){await page.locator('nav[aria-label*="Phân trang"] a[aria-label="Trang 2"]').click();await page.waitForTimeout(200);row.spa=await page.evaluate(()=>[location.search,document.querySelectorAll('h1').length,document.querySelector('link[rel=canonical]')?.href])}
 }catch(e){row.errors.push(e.message.slice(0,160))}
 fs.writeFileSync(prefix+'-browser.json',JSON.stringify(rows,null,1))
 }
 await ctx.close()
 }
}finally{await browser.close()}
console.log(rows.length,rows.filter(r=>r.overflow||r.errors.length).map(r=>[r.path,r.width,r.errors]).slice(0,8))
