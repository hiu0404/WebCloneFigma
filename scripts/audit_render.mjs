// Optional Playwright dependency, installed separately from the application.
import { writeFile, readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
const { chromium } = await import(process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH).href : 'playwright-core')
const [input, output, mode] = process.argv.slice(2)
const { pages } = JSON.parse(await readFile(input, 'utf8'))
const browser = await chromium.launch({channel: 'chrome', headless: true})
const rows = []
const samples = ['/', '/giai-phau-benh', '/san-pham/may-xu-ly-mo', pages.find(p=>p.type==='article' && /b-pro450/i.test(p.h1))?.path]
async function measure(p, mobile) {
  const page = await browser.newPage({viewport: mobile ? {width:390,height:844} : {width:1366,height:768}, isMobile:mobile, hasTouch:mobile})
  const row = {path:p.path, mobile}
  try {
    await page.addInitScript(()=>{
      window.vitals={lcpMs:null,cls:0}
      new PerformanceObserver(l=>{window.vitals.lcpMs=Math.round(l.getEntries().at(-1).startTime)}).observe({type:'largest-contentful-paint', buffered:true})
      new PerformanceObserver(l=>{for (const entry of l.getEntries()) if (!entry.hadRecentInput) window.vitals.cls+=entry.value}).observe({type:'layout-shift', buffered:true})
    })
    if(mode==='all') await page.route('**/*',route=>{
      if(['image','media','font'].includes(route.request().resourceType)) return route.abort()
      return route.continue()
    })
    const res = await page.goto(p.url,{waitUntil:'domcontentloaded', timeout:20000})
    row.http=res.status()
    row.compression=res.headers()['content-encoding']||'none'
    await page.waitForSelector('#root h1:not(.seo-initial-product h1, .seo-initial-article h1, .seo-initial-category h1, .seo-initial-static h1, .seo-initial-news h1)',{state:'attached',timeout:4500}).catch(()=>{})
    await page.waitForTimeout(mode==='all'?350:1800)
    Object.assign(row,await page.evaluate(()=>{
      const nav=performance.getEntriesByType('navigation')[0]
      const resources=performance.getEntriesByType('resource')
      const kb=re=>Math.round(resources.filter(x=>re.test(x.name)).reduce((a,x)=>a+x.encodedBodySize,0)/1024)
      return {...window.vitals,cls:+window.vitals.cls.toFixed(4),ttfbMs:Math.round(nav.responseStart),jsKiB:kb(/\.js($|\?)/),cssKiB:kb(/\.css($|\?)/),imagesKiB:kb(/\.(webp|jpe?g|png|gif|svg|avif)($|\?)/i),
        h1:Array.from(document.querySelectorAll('h1'),n=>n.textContent.trim()),canonical:document.querySelector('link[rel=canonical]')?.href,title:document.title,
        faq:Array.from(document.querySelectorAll('details summary span:nth-child(2)'),n=>n.textContent.trim()),links:Array.from(document.links,n=>n.href),
        overflow:document.documentElement.scrollWidth>innerWidth+1,
        schema:Array.from(document.querySelectorAll('script[type="application/ld+json"]')).flatMap(n=>{const d=JSON.parse(n.textContent);return(d['@graph']||[d]).map(o=>o['@type'])})}
    }))
    row.differences=[]
    if(row.h1.length!==1 || row.h1[0]!==p.h1)row.differences.push('H1')
    if(row.canonical!==p.url)row.differences.push('canonical')
    if(p.schema?.some(type=>!row.schema.includes(type)))row.differences.push('schema')
    if(row.title!==p.title)row.differences.push('title')
    if(p.type==='product' && p.questions && JSON.stringify(row.faq)!==JSON.stringify(p.questions))row.differences.push('FAQ')
    if(['product','article'].includes(p.type)){
      row.missingLinks=p.links.filter(l=>!row.links.includes(l))
      if(row.missingLinks.length)row.differences.push('links')
    }
    if(mode==='all') for(const key of ['cls','ttfbMs','lcpMs','imagesKiB','jsKiB','cssKiB'])delete row[key]
    delete row.links
  }catch(e){row.error=String(e).slice(0,180)}
  finally{rows.push(row);await page.close()}
}
try {
  const targets=mode==='all'?pages:pages.filter(p=>samples.includes(p.path))
  const step=mode==='all'?3:1
  for(const mobile of mode==='all'?[false]:[false,true]){
    for(let i=0;i<targets.length;i+=step)await Promise.all(targets.slice(i,i+step).map(p=>measure(p,mobile)))
  }
  await writeFile(output,JSON.stringify(rows,null,2))
  if(rows.some(r=>r.error || r.differences?.length)) process.exitCode=1
  console.log({pages:rows.length,errors:rows.filter(r=>r.error).length,differences:rows.filter(r=>r.differences?.length).length})
}finally{await browser.close()}
