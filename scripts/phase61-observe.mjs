import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright-core')
const browser=await chromium.launch({channel:'chrome',headless:true})
const dir='reports/phase61/'
const paths=JSON.parse(fs.readFileSync(dir+'before.json')).slice(0,11).map(x=>x.path)
const results=[]
try {
  for(const [env,port] of [['before',19662],['after',19663]]){
    const base='http://127.0.0.1:'+port
    for(const path of paths){
      const page=await browser.newPage({viewport:{width:412,height:823},deviceScaleFactor:1.75,isMobile:true,locale:'vi-VN'})
      await page.route('**/*',r=>r.request().url().startsWith(base+'/')&&r.request().method()==='GET'?r.continue():r.abort())
      await page.addInitScript(()=>{
        const m=window.timing={tasks:[],paints:[]}
        new PerformanceObserver(list=>{
          for(const e of list.getEntries())m.paints.push([e.startTime,e.element?.tagName,e.url])
        }).observe({type:'largest-contentful-paint',buffered:true})
        new PerformanceObserver(list=>{for(const e of list.getEntries())m.tasks.push([e.startTime,e.duration])}).observe({type:'longtask',buffered:true})
        const observer=new MutationObserver(()=>{
          if(!m.shell&&document.querySelector('header'))m.shell=performance.now()
          if(document.querySelector('header')&&document.querySelector('main')){
            m.reactMain=performance.now()
            observer.disconnect()
          }
        })
        observer.observe(document,{subtree:true,childList:true})
      })
      const response=await page.goto(base+path,{waitUntil:'networkidle'})
      assert.equal(response.status(),200)
      const timing=await page.evaluate(async()=>{
        await document.fonts.ready
        const n=performance.getEntriesByType('navigation')[0]
        const resources=performance.getEntriesByType('resource')
        const files=re=>resources.filter(x=>re.test(x.name)).map(x=>[new URL(x.name).pathname,x.startTime,x.responseEnd,x.transferSize])
        const main=document.querySelector('main img[fetchpriority="high"]')
        return {...window.timing,ttfb:n.responseStart,dom:n.domContentLoadedEventEnd,firstPaint:performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
          css:files(/\.css$/),entry:files(/index-[\w-]+\.js$/),fonts:files(/woff2$/),api:files(/\/api\//),dna:files(/dna-\d+\.webp/),
          primary:main&&[main.getAttribute('src'),main.currentSrc,main.naturalWidth,main.loading]}
      })
      results.push({env,path,...timing})
      if(env==='after'){
        if(timing.primary)assert.ok(timing.primary[2]&&timing.primary[3]!=='lazy',path)
        if(path==='/')assert.equal(timing.api.filter(r=>r[0]==='/api/products').length,1)
        if(path.endsWith('may-xu-ly-mo')){
          assert.ok(!timing.api.some(r=>r[0]==='/api/products'))
          const search=page.locator('header input[type=search]').first()
          await search.focus()
          await search.fill('B-PRO450')
          await page.locator('#header-search-results').getByText(/B-PRO450|Máy xử lý mô/i).first().waitFor({state:'attached',timeout:12000})
          timing.searchFound=true
        }
      }
      await page.close()
      fs.writeFileSync(dir+'observe.json',JSON.stringify(results,null,1))
    }
  }
  const page=await browser.newPage()
  await page.goto('http://127.0.0.1:19663/admin',{waitUntil:'networkidle'})
  assert.ok(await page.locator('input[type=password]').count())
  console.log('ADMIN_LOGIN_OK SEARCH_OK',results.length)
} finally {await browser.close()}
