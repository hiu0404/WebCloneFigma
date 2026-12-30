// Run with PLAYWRIGHT_MODULE pointing to playwright-core/index.mjs.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
const { chromium } = await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href)
const [base,dir]=process.argv.slice(2)
assert.match(base,/^http:\/\/127\.0\.0\.1:\d+$/)
fs.mkdirSync(dir,{recursive:true})
const xml=await (await fetch(base+'/sitemap.xml')).text()
const sectors=['/giai-phau-benh','/giam-dinh-vi-the-phap-y','/giam-dinh-hinh-su','/vat-tu-tieu-hao','/hoa-chat','/khang-the','/hoi-suc-tich-cuc']
const paths=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname).filter(path=>
  /^\/(vat-tu-tieu-hao|hoa-chat|khang-the|giam-dinh-hinh-su|hoi-suc-tich-cuc)(\/[^/]+)?$/.test(path)&&path!=='/khang-the/khang-the-vitro')
assert.equal(paths.length,14)
const rows=[],errors=[]
const browser=await chromium.launch({channel:'chrome',headless:true})
try {
  const page=await browser.newPage({locale:'vi-VN',reducedMotion:'reduce',isMobile:true,hasTouch:true})
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(10000)
  for(const width of [390,360,320,768,1024,1366]) {
    await page.setViewportSize({width,height:844})
    for(const path of [...new Set([...paths,...sectors])]) {
      const res=await page.goto(base+path,{waitUntil:'domcontentloaded'})
      assert.equal(res.status(),200)
      await page.waitForSelector('main [class*="productgrid"] a')
      const cookie=page.getByRole('button',{name:'Từ chối',exact:true})
      if(await cookie.isVisible())await cookie.click()
      await page.evaluate(async()=>{await document.fonts.ready;scrollTo({top:0,behavior:'instant'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
      const row=await page.evaluate(()=>{
        const get=s=>document.querySelector(s).getBoundingClientRect()
        const header=get('header').bottom
        const hero=get('[data-category-header] h1')
        const trail=get('nav[aria-label="Breadcrumb"]')
        const crumb=trail.top
        const h1=get('h1').top
        const benefit=get('main [class*="benefitItem"]').top
        const links=s=>[...document.querySelectorAll(s)].map(a=>a.pathname)
        return {header,crumbEnd:trail.bottom,
          headings:document.querySelectorAll('h1').length,
          trails:document.querySelectorAll('nav[aria-label="Breadcrumb"]').length,hero:hero.top,heroEnd:hero.bottom,crumb,h1,benefit,overflow:document.documentElement.scrollWidth-innerWidth,
          canonical:new URL(document.querySelector('link[rel=canonical]').href).pathname,
          cards:links('main [class*="productgrid"] a'),apps:links('.microscope-apps section a')}
      })
      const issues=[]
      if (Math.min(row.h1,row.crumb,row.benefit,row.hero)<row.header-1)issues.push('header')
      if (row.crumbEnd>row.hero+1 || row.heroEnd>row.benefit+1) issues.push('banner')
      if (row.headings!==1 || row.trails!==1) issues.push('duplicate heading/trail')
      if (row.canonical!==path || row.overflow>1) issues.push('canonical/overflow')
      if (new Set(row.cards).size!==row.cards.length) issues.push('duplicates')
      if (sectors.includes(path)) {
        if(JSON.stringify([...new Set(row.apps)].sort())!==JSON.stringify([...row.cards].sort())) issues.push('missing group links')
        const summary=page.locator('.microscope-apps summary')
        if (!(await page.locator('.microscope-apps details').evaluate(d=>d.open))) await summary.click()
        await page.locator('.microscope-apps section a').first().waitFor()
        if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)) issues.push('open overflow')
      } else if(row.apps.length) issues.push('groups on subcategory')
      rows.push({width,path,...row,issues})
      if (width===390 || (width===1366 && sectors.includes(path)) || issues.length) {
        await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
        await page.screenshot({path:dir+'/'+width+path.replaceAll('/','-')+'.png'})
      }
    }
    console.log('WIDTH',width,rows.filter(r=>r.width===width && r.issues.length).map(r=>[r.path,r.issues]))
  }
  assert.deepEqual(errors,[])
  assert.equal(rows.filter(r=>r.issues.length).length,0)
  console.log('INDUSTRY_LAYOUT_OK',rows.length)
} finally {
  fs.writeFileSync(dir+'/results.json',JSON.stringify(rows,null,2))
  await browser.close()
}
