import fs from 'node:fs'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
const [base,fixture,out,mode]=process.argv.slice(2)
const d=JSON.parse(fs.readFileSync(fixture))
assert.equal(base,d.base)
const previous=mode==='before'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright-core')
const browser=await chromium.launch({channel:'chrome',headless:true})
const report={base,metrics:[],pages:[],anchors:[],errors:[]}
fs.mkdirSync(out,{recursive:true})
try{
  for(const width of [390,1440,360,768]){
    const page=await browser.newPage({viewport:{width,height:width===1440?1000:860},locale:'vi-VN',reducedMotion:'reduce'})
    page.on('pageerror',e=>report.errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))report.errors.push(r.status()+' '+r.url())})
    page.setDefaultTimeout(8000)
    const cards=page.locator('main a[href^="/san-pham/"]:has(h3)')
    async function go(row){
      const r=await page.goto(base+row.path,{waitUntil:'load'})
      assert.equal(r.status(),200)
      assert.equal(r.request().redirectedFrom(),null)
      await page.waitForSelector('main:not([class^=seo-initial]) h1')
      if (row.urls && row!==d.categories.forensicSubgroup) await cards.first().waitFor()
      const decline=page.getByRole('button',{name:'Từ chối',exact:true})
      if(await decline.isVisible())await decline.click()
      await page.evaluate(()=>document.fonts.ready)
      await page.waitForTimeout(180)
    }
    const snap=name=>page.screenshot({path:out+'/'+name+'-'+width+'.png'})
    for(const [key,row] of Object.entries(d.categories)){
      if (key.startsWith('forensic')) continue
      await go(row)
      const metric=await page.evaluate(()=>{
        const res=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
        return {requests:res.length,bytes:res.reduce((s,r)=>s+r.transferSize,0),
          top:Math.round(document.querySelector('main a:has(h3)').getBoundingClientRect().top),
          api:res.filter(r=>r.name.includes('/api/microscopes')).length,overflow:document.documentElement.scrollWidth-innerWidth}
      })
      report.metrics.push({width,key,...metric})
      assert.equal(metric.api,1)
      assert.ok(metric.overflow<=1)
      if(previous)continue
      const hrefs=await cards.evaluateAll(rows=>rows.map(el=>el.getAttribute('href')))
      assert.deepEqual(hrefs,row.urls,key+' order')
      assert.ok((await page.locator('main').innerText()).includes(row.urls.length+' kết quả'))
      const state=await page.evaluate(()=>{
        const all=s=>Array.from(document.querySelectorAll(s))
        const g=all('script[type="application/ld+json"]').flatMap(e=>{const j=JSON.parse(e.textContent);return j['@graph']||j})
        return {title:all('title').map(x=>x.textContent),h1:all('h1').map(x=>x.textContent),
          description:all('meta[name=description]').map(x=>x.content),url:all('link[rel=canonical]').map(x=>x.href),
          list:g.filter(n=>n['@type']==='CollectionPage').map(n=>n.mainEntity.itemListElement.map(x=>new URL(x.url).pathname)),
          crumbs:g.filter(n=>n['@type']==='BreadcrumbList').map(n=>n.itemListElement),
          noindex:all('meta[name=robots]').some(n=>/noindex/i.test(n.content)),
          meta:['title','description','image'].every(k=>all('meta[name="twitter:'+k+'"]').length===1 &&
            all('meta[name="twitter:'+k+'"]')[0].content===all('meta[property="og:'+k+'"]')[0].content)}
      })
      assert.deepEqual(state,{title:[row.title],h1:[row.h1],url:[base+row.path],description:[row.description],list:[hrefs],crumbs:[row.crumbs],noindex:false,meta:true})
      if(key==='all'){
        assert.ok((await cards.filter({hasText:'THUNDER'}).locator('dd').first().innerText()).includes('THUNDER Imager Cell'))
        await page.locator('.scope-quick').evaluate(e=>e.scrollIntoView({block:'center'}))
        await snap('overview')
        await page.evaluate(()=>window.scrollTo(0,0))
        const burger=page.locator('[aria-label="Mở menu"]')
        const mobileMenu=await burger.isVisible()
        if(mobileMenu){
          await burger.click()
          await page.locator('[aria-controls=mobile-product-menu]').click()
        }else await page.locator('nav a[href="/san-pham"]').first().hover()
        const menu=page.locator('#mobile-product-menu')
        await menu.locator('a[href="/kinh-hien-vi"]').waitFor()
        assert.deepEqual(await menu.locator('a').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),[
          '/giai-phau-benh','/giam-dinh-vi-the-phap-y','/giam-dinh-hinh-su','/kinh-hien-vi',
          '/vat-tu-tieu-hao','/hoa-chat','/khang-the','/hoi-suc-tich-cuc'
        ])
        await page.waitForTimeout(300)
        await snap('menu')
        if(mobileMenu) await page.getByRole('button',{name:'Đóng menu'}).click()
        else await page.mouse.move(0,0)
        for(const [id,count] of [['ung-dung-giam-dinh-hinh-su',1],['ung-dung-vi-phau-laser',2]]){
          const link=page.locator('.scope-quick a[href$="#'+id+'"]')
          assert.ok((await link.textContent()).includes('('+count+')'))
          await link.click()
          await page.waitForTimeout(450)
          const target=page.locator('#'+id)
          await target.waitFor()
          assert.equal(await target.locator('a').count(),count)
          const top=await target.evaluate(e=>{const r=e.querySelector('h3').getBoundingClientRect()
            return e.contains(document.elementFromPoint(r.left+8,r.top+8))?r.top:-1})
          assert.ok(top>0,'anchor covered '+id+' '+width+' '+top)
          report.anchors.push({width,id,top})
          await snap(id)
        }
        await page.goBack()
        await page.waitForSelector('#ung-dung-giam-dinh-hinh-su:target')
        await page.goForward()
        await page.waitForSelector('#ung-dung-vi-phau-laser:target')
        await page.reload()
        await page.waitForSelector('main:not(.seo-initial-category) details[open] #ung-dung-vi-phau-laser')
        await page.locator('.scope-quick a[href$="#ung-dung-vi-phau-laser"]').click()
        await page.locator('.scope-quick a[href$="#ky-thuat-tu-dong-hoa"]').click()
        await page.waitForSelector('#ky-thuat-tu-dong-hoa[open] a')
        await page.locator('.scope-quick a[href$="#danh-sach-kinh"]').click()
        await cards.first().waitFor()
        const sidebar=page.locator('#product-group-microscopes')
        for (const k of ['optical','upright','inverted','stereo','digital']) {
          const group=d.categories[k]
          const count=await sidebar.locator('a[href="'+group.path+'"]').textContent()
          assert.ok(count.includes('('+group.urls.length+')'),k+' count')
        }
        for(const k of ['all','forensicSubgroup']){
          const p=d.products.find(x=>x.key==='K01')
          if(k!=='all')await go(d.categories[k])
          const source=k==='all'?cards.filter({hasText:'FS C'}):page.locator('main a[href="'+p.path+'"]')
          await source.first().click()
          await page.waitForFunction(h1=>document.querySelector('h1')?.textContent===h1,p.h1)
          assert.equal(page.url(),base+p.path)
        }
      }
      if(key==='digital'||key==='inverted'){
        if(key==='digital'){
          await cards.first().evaluate(e=>e.scrollIntoView({block:'center'}))
          await page.waitForTimeout(350)
          await snap('digital')
        }
        await cards.filter({hasText:'Mateo'}).click()
        await page.waitForFunction(h1=>document.querySelector('h1')?.textContent===h1,d.products.find(x=>x.key==='K06').h1)
        assert.equal(page.url(),base+d.products.find(x=>x.key==='K06').path)
      }
    }
    if(!previous&&width===390)for(const row of d.products){
      await go(row)
      const info=await page.evaluate(()=>{
        const nodes=[...document.querySelectorAll('script[type="application/ld+json"]')].flatMap(el=>{const j=JSON.parse(el.textContent);return j['@graph']||j})
        const meta=k=>document.querySelector('meta[name="twitter:'+k+'"]')?.content
        return {product:nodes.filter(p=>p['@type']==='Product'),crumbs:nodes.filter(p=>p['@type']==='BreadcrumbList').map(p=>p.itemListElement),
          twitter:[meta('title'),meta('description'),meta('image')]}
      })
      assert.deepEqual(info.product,[row.product])
      assert.deepEqual(info.crumbs,[row.crumbs])
      assert.deepEqual(info.twitter,[row.title,row.description,row.product.image[0]])
      if(row.key==='K09')assert.match(await page.locator('main').innerText(),/Model: THUNDER Imager Cell/)
      report.pages.push(row.path)
    }
    console.log('VIEWPORT_OK',width)
    await page.close()
  }
  assert.deepEqual(report.errors,[])
}finally{
  fs.writeFileSync(out+'/result.json',JSON.stringify(report,null,2))
  await browser.close()
}
