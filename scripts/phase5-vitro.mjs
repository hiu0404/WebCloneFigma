import fs from 'node:fs'
import {pathToFileURL} from 'node:url'
const {chromium}=await import(process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH).href : 'playwright-core')
const browser=await chromium.launch({channel:'chrome',headless:true})
try {
 const p=await browser.newPage()
 await p.route('**/*',r=>['vitro.bio','www.vitro.bio'].includes(new URL(r.request().url()).hostname)&&r.request().resourceType()==='document'?r.continue():r.abort())
 const url='https://vitro.bio/en/anatomical-pathology-instrumentation-vitrostainer/'
 const resp=await p.goto(url,{waitUntil:'domcontentloaded',timeout:24000})
 const out={url,at:new Date(),status:resp.status(),title:await p.title(),match:/vitrostainer/i.test(await p.locator('body').innerText())}
 fs.writeFileSync('reports/seo-phase5/vitro-browser.json',JSON.stringify(out,null,2))
 console.log(out)
}finally{await browser.close()}
