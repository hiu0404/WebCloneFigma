import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH).href : 'playwright-core')
const {base,pages}=JSON.parse(fs.readFileSync('reports/seo-phase5/local-after.json','utf8'))
assert.match(base,/^http:\/\/127\.0\.0\.1:\d+$/)
const browser=await chromium.launch({channel:'chrome',headless:true})
const out=[]
try{
for(const width of [360,390,768,1366]){
 const ctx=await browser.newContext({viewport:{width,height:844},isMobile:width<500})
 const tab=await ctx.newPage()
 tab.setDefaultTimeout(8500)
 await ctx.route('**/*',r=>r.request().method()==='GET'&&r.request().url().startsWith(base+'/')?r.continue():r.abort())
 for(const p of pages.filter(q=>q.url.endsWith('/benh-truyen-nhiem')||q.products.length&&/dm4-b-dm6|vitrostainer|eosin-y-|mayer-|harris-|papanicolaou-|periodic-acid|thuoc-thu-schiff/.test(q.url))){
  const row={width,path:new URL(p.url).pathname}
  out.push(row)
  try{
   await tab.goto(p.url,{waitUntil:'domcontentloaded'})
   await tab.locator('header input[type=search]').first().waitFor({state:'attached'})
   const consent=tab.getByRole('button',{name:'Từ chối',exact:true})
   if(await consent.isVisible())await consent.click()
   if(!p.products.length){
    const q=tab.getByRole('button',{name:/Yêu cầu tư vấn và báo giá nhóm này/})
    await q.focus()
    await tab.keyboard.press('Enter')
    await tab.locator('textarea,input[type=tel]').first().waitFor()
    row.dialog=true
    row.wrongPdf=await tab.locator('a[href*="Panel-Enfermedades"]').count()
    assert.equal(row.wrongPdf,0)
   }else{
    const pdf=tab.locator('main a[href="'+p.pdf+'"]').first()
    await pdf.waitFor()
    row.download=await pdf.innerText()
    const item=await tab.evaluate(()=>[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(el=>{const v=JSON.parse(el.textContent);return v['@graph']||[v]}).filter(v=>v['@type']==='Product'))
    assert.equal(item.length,1)
    row.model=item[0].model||null
    row.sku=item[0].sku||null
    assert.equal(row.model,p.products[0].model)
    assert.equal(row.sku,p.products[0].sku)
    assert.equal(item[0].url,p.url)
    assert.equal(item[0].name,p.h1[0])
    if(p.url.includes('dm4-b'))assert.match(row.download,/51,7 MB/)
   }
  }catch(e){row.error=e.message.slice(0,170)}
 }
 await ctx.close()
}
}finally{await browser.close()}
fs.writeFileSync('reports/seo-phase5/spot.json',JSON.stringify(out,null,1))
const bad=out.filter(r=>r.error)
console.log(out.length,bad.length,bad.slice(0,2))
if(bad.length)process.exitCode=1
