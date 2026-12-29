const phase61=process.argv.includes('--phase61')
import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright-core')
const env=process.argv[2],dir=(phase61?'reports/phase61/seo/':'reports/phase6/')
const {pages,unlisted}=JSON.parse(fs.readFileSync(dir+env+'.json'))
const base={before:(phase61?'http://127.0.0.1:19662':'http://127.0.0.1:19660'),after:(phase61?'http://127.0.0.1:19663':'http://127.0.0.1:19662')}[env]
if(!base)throw Error('local only')
const browser=await chromium.launch({channel:'chrome',headless:true})
const sample=new Set(['/','/tin-tuc','/giai-phau-benh/laminating-machine','/hoa-chat/nhuom-thuong-quy',...Object.keys(pages).filter(p=>/ban-phau-tich-benh-pham$|may-xu-ly-mo$|uc-160$|us-100$|uc-600$|dm4-b-dm6-b$|benh-truyen-nhiem$|cvr909|b-print-c|vitrostainer$|lmd[67]$|tissuescope-le$|fs-c-fs-m$|\?page=/.test(p)),...fs.readFileSync(dir+'history.csv','utf8').split('\n').filter(s=>s.includes('cat16')).map(s=>s.split(',')[0]),...unlisted.filter(s=>s.includes('?nhom='))])
const retry=process.argv.includes('--retry')
const rows=retry ? JSON.parse(fs.readFileSync(dir+env+'-browser.json')).filter(r=>!r.error&&!r.errors.length&&!(process.argv.includes('--news')&&r.path.startsWith('/tin-tuc')&&!r.path.startsWith('/tin-tuc/'))) : []
const context=await browser.newContext({locale:'vi-VN',reducedMotion:'reduce'})
await context.route('**/*',r=>r.request().url().startsWith(base+'/')&&r.request().method()==='GET'?r.continue():r.abort())
const tt='/san-pham/ban-phau-tich-benh-pham'
const jobs=[]
for(const width of [390,1366,360,768])for(const path of width===390?[...new Set([...sample,...Object.keys(pages)])]:sample)if(!rows.some(r=>r.width===width&&r.path===path))jobs.push({width,path})
const start=await context.newPage()
await start.goto(base+'/')
const dismiss=start.getByRole('button',{name:'Từ chối',exact:true})
if(phase61)await dismiss.waitFor({state:'visible',timeout:12000})
if(await dismiss.isVisible()){
 await dismiss.click()
 await dismiss.waitFor({state:'hidden'})
}
await start.close()
async function worker(){
 const page=await context.newPage()
 page.setDefaultTimeout(3600)
 while(jobs.length){
 const {width,path}=jobs.shift(),row={width,path}
 try{
 await page.setViewportSize({width,height:width>=768?940:844})
 const res=await page.goto(base+path,{waitUntil:'load',timeout:18000})
 row.status=res.status()
 await page.waitForSelector('h1',{timeout:5000})
 await page.waitForLoadState('networkidle',{timeout:6000}).catch(()=>{})
 if (path.includes('?nhom=')) {
   row.filter=await page.locator('#product-list h2').innerText()
   row.filteredUrl=page.url()
 }
 const consent=page.getByRole('button',{name:'Từ chối',exact:true})
 if(await consent.isVisible())await consent.click()
 await page.evaluate(()=>document.fonts.ready)
 const info=await page.evaluate(()=>{
  const q=s=>document.querySelector(s),qa=s=>Array.from(document.querySelectorAll(s)),norm=s=>s?.replace(/\s+/gu,' ').trim()
  const graph=o=>Array.isArray(o)?o.flatMap(graph):o?[...(o['@type']?[o]:[]),...graph(o['@graph'])]:[]
  const g=qa('script[type="application/ld+json"]').flatMap(t=>graph(JSON.parse(t.textContent)))
  const img=q('main img[fetchpriority=high]')||q('main img')
  const anchors=qa('main a[href]').map(a=>a.href)
  return {canonical:q('link[rel=canonical]')?.href,h1:qa('h1').map(x=>norm(x.textContent)),title:norm(document.title),description:q('meta[name=description]')?.content,overflow:document.documentElement.scrollWidth-innerWidth,types:g.map(i=>i['@type']),model:g.find(i=>i['@type']==='Product')?.model||'',primary:img?.src,selected:img?.currentSrc,validCandidate:!img||img.src===img.currentSrc||img.srcset.split(',').some(x=>new URL(x.trim().split(/\s+/)[0],document.baseURI).href===img.currentSrc),natural:img?.naturalWidth,faq:qa('main details summary').length,anchors,pdf:qa('main a[href]').filter(a=>/Tải tài liệu|Catalogue Citotest/.test(a.innerText)).map(x=>norm(x.innerText)),tables:qa('main table').length,call:qa('a[href^="tel:"]').filter(a=>getComputedStyle(a).position==='fixed').length}
 })
 const ref=pages[path]
 const norm=t=>t?.replace(/\s+/gu,' ').trim()
 row.errors=[]
 if(path.includes('?nhom=') && (row.filteredUrl!==base+path||row.filter==='Danh sách thiết bị'))row.errors.push('filter')
 if(info.overflow>1)row.errors.push('overflow')
 if(info.canonical!==base+path.split('?nhom')[0])row.errors.push('canonical')
 if(info.h1.length!==1)row.errors.push('H1 count')
 if(ref){
 if(norm(ref.title)!==info.title)row.errors.push('title')
 if(norm(ref.h1[0])!==info.h1[0])row.errors.push('H1')
 if(norm(ref.desc)!==norm(info.description))row.errors.push('description')
 for(const t of ['Product','Article','BreadcrumbList','FAQPage'])if(info.types.filter(x=>x===t).length!==ref.types.filter(x=>x===t).length)row.errors.push(t)
 if(ref.primary){
 if(ref.primary!==info.primary||!info.validCandidate||!info.natural)row.errors.push('image')
 if(ref.model!==info.model)row.errors.push('model')
 if(!Object.keys(ref.pdf).every(x=>info.anchors.includes(x)))row.errors.push('PDF')
 if(info.faq){
 const s=page.locator('main details summary').first()
 await s.focus()
 const opened=()=>s.evaluate(e=>e.parentElement.open)
 const old=await opened()
 await page.keyboard.press('Enter')
 const mid=await opened()
 await page.keyboard.press('Space')
 if(old===mid||await opened()!==old)row.errors.push('keyboard')
 }else row.errors.push('FAQ')
 }
 if(ref.related.some(x=>!info.anchors.includes(base+x)))row.errors.push('relation')
 }
 delete info.anchors
 Object.assign(row,info)
 if(path===tt||width===390&&['/tin-tuc?page=8','/san-pham/may-in-ma-vach-cassette-uc-160','/giai-phau-benh/laminating-machine','/khang-the/khang-the-vitro/benh-truyen-nhiem'].includes(path)){
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
 await page.screenshot({path:dir+env+'-'+width+'-'+path.split('/').at(-1).replace('?','-')+'.jpg',quality:76})
 }
 }catch(e){row.error=String(e).slice(0,180)}
 rows.push(row)
 if(rows.length%20===0)fs.writeFileSync(dir+env+'-browser.json',JSON.stringify(rows))
 }
 await page.close()
}
try{await Promise.all([worker(),worker(),worker()])}finally{
 fs.writeFileSync(dir+env+'-browser.json',JSON.stringify(rows,null,1))
 console.log(env,rows.length,rows.filter(r=>r.error||r.errors.length).length)
 await browser.close()
}
