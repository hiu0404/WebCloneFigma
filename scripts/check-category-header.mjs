// Use a production build with an isolated copy of the public catalogue.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'

const [base, report, out] = process.argv.slice(2)
assert.match(base, /^http:\/\/127\.0\.0\.1:\d+$/)
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href)
const pages = JSON.parse(fs.readFileSync(report)).pages.filter(p=>p.schema.includes('CollectionPage'))
assert.equal(pages.filter(p=>p.path.startsWith('/kinh-hien-vi')).length,6)
fs.mkdirSync(out,{recursive:true})
const rows=[], failures=[]
const browser = await chromium.launch({channel:'chrome'})
const snapshot = () => {
  const one = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]
  const nav = one('main nav[aria-label="Breadcrumb"]')
  const heading = one('main h1')
  const json = all('script[type="application/ld+json"]').flatMap(s=>{
    const entity = JSON.parse(s.textContent)
    return entity['@graph'] || entity
  })
  const trail = json.filter(v=>v['@type']==='BreadcrumbList')
  const header = one('header')?.getBoundingClientRect().bottom || 0
  const breadcrumbs = nav ? [...nav.querySelectorAll('a,span[aria-current]')].map(a=>[a.textContent.trim(),a.pathname || location.pathname]) : []
  return {
    h1:all('h1').map(h=>h.textContent.trim()), title:document.title,
    description:one('meta[name="description"]')?.content,
    canonical:all('link[rel="canonical"]').map(a=>a.href),
    og:one('meta[property="og:title"]')?.content,
    trails:all('nav[aria-label="Breadcrumb"]').length, breadcrumbs,
    schema:trail.map(t=>t.itemListElement.map(i=>[i.name,new URL(i.item).pathname])),
    count:json.filter(e=>e['@type']==='CollectionPage').length,
    overflow:document.documentElement.scrollWidth-innerWidth,
    covered:Math.min(heading?.getBoundingClientRect().top,nav?.getBoundingClientRect().top)<header-1,
    duplicate:all('main h2').some(h=>h.textContent.trim()===heading?.textContent.trim()),
    noindex:!!one('meta[name="robots"]')?.content.includes('noindex')
  }
}
function check(ref,width,step,state) {
  const {h1,title,description,canonical,og,trails,breadcrumbs,schema,count,overflow,covered,duplicate,noindex}=state
  const errors=[]
  if (h1.length!==1 || h1[0]!==ref.h1 || duplicate) errors.push('H1')
  if (title!==ref.title || description!==ref.description || og!==ref.title) errors.push('meta')
  if (canonical.length!==1 || canonical[0]!==base+ref.path || noindex) errors.push('canonical')
  if (trails!==1 || !breadcrumbs.length || JSON.stringify([breadcrumbs])!==JSON.stringify(schema) || count!==1) errors.push('breadcrumb/schema')
  if (overflow>1 || covered) errors.push('layout')
  rows.push({path:ref.path,width,step,errors,...state})
  if(errors.length)failures.push([ref.path,width,step,errors])
}
try {
  for (const width of [390,1366,320,768]) {
    const context=await browser.newContext({viewport:{width,height:900},locale:'vi-VN',isMobile:width<1024,hasTouch:width<1024,reducedMotion:'reduce'})
    const page=await context.newPage()
    page.on('pageerror',e=>failures.push([page.url(),e.message]))
    page.setDefaultTimeout(8000)
    await page.route('**/*',r=>r.request().method()==='GET' && r.request().url().startsWith(base+'/') ? r.continue() : r.abort())
    for(const ref of pages) {
      const leica=ref.path.startsWith('/kinh-hien-vi')
      let release
      const gate=new Promise(resolve=>{release=resolve})
      const catalog='**/api/microscopes?view=catalog'
      if(leica)await page.route(catalog,async route=>{await gate;await route.continue()})
      const response=await page.goto(base+ref.path,{waitUntil:'domcontentloaded'})
      assert.equal(response.status(),200)
      if(width===390) {
        const raw=await context.newPage()
        await raw.route('**/*',route=>route.request().resourceType()==='script'?route.abort():route.fallback())
        await raw.goto(base+ref.path,{waitUntil:'domcontentloaded'})
        check(ref,width,'html',await raw.evaluate(snapshot))
        await raw.close()
      }
      await page.waitForSelector('main:not(.seo-initial-category) h1')
      if(leica){
        await page.getByText('Đang tải kính hiển vi...', {exact:true}).waitFor()
        check(ref,width,'waiting',await page.evaluate(snapshot))
        release()
        await page.waitForSelector('main [class*="productgrid"] a')
        await page.unroute(catalog)
      }
      await page.waitForLoadState('load')
      const decline = page.getByRole('button',{name:'Từ chối',exact:true})
      if (await decline.isVisible()) await decline.click()
      await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
      check(ref,width,'react',await page.evaluate(snapshot))
      if(['/kinh-hien-vi','/hoa-chat','/giam-dinh-hinh-su/giam-dinh-truyen-thong-co-hoc-sung-dan'].includes(ref.path)){
        await page.screenshot({path:out+'/'+width+ref.path.replaceAll('/','-')+'.png'})
      }
    }
    if(width===390){
      await page.route('**/api/microscopes?view=catalog',r=>r.fulfill({status:503,body:'unavailable'}))
      const ref=pages.find(x=>x.path==='/kinh-hien-vi')
      await page.goto(base+ref.path)
      await page.locator('main [role="alert"]').waitFor()
      check(ref,width,'offline-catalog',await page.evaluate(snapshot))
    }
    await context.close()
    console.log(width,rows.length,failures.length)
  }
  assert.deepEqual(failures,[])
  console.log('CATEGORY_HEADERS_OK',pages.length,rows.length)
} finally {
  fs.writeFileSync(out+'/results.json',JSON.stringify({rows,failures},null,2))
  await browser.close()
}
