import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE?pathToFileURL(process.env.PLAYWRIGHT_MODULE).href:'playwright-core')
const [base,dir,mode]=process.argv.slice(2)
assert.match(base,/^(?:https:\/\/eco-link\.vn|http:\/\/127\.0\.0\.1:\d+)$/)
const {products,applications}=JSON.parse(fs.readFileSync(new URL('../server/leica-approved.json',import.meta.url)))
const byRef=key=>products.find(p=>p.ref===key)
const browser=await chromium.launch({channel:'chrome',headless:true})
const report={time:new Date().toISOString(),base,chrome:browser.version(),errors:[],screens:[],pages:[],search:[]}
fs.mkdirSync(dir,{recursive:true})
try{
  const page=await browser.newPage({locale:'vi-VN',reducedMotion:'reduce'})
  page.setDefaultTimeout(6500)
  let requests=[]
  page.on('pageerror',err=>report.errors.push(err.message))
  page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
  page.on('request',r=>{if(r.url().includes('/api/'))requests.push(new URL(r.url()).pathname)})
  page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base))report.errors.push(r.status()+' '+r.url())})
  await page.route('**/*',r=>r.request().method()==='GET'?r.continue():r.abort())
  const go=async path=>{
    requests=[]
    const response=await page.goto(base+path,{waitUntil:'domcontentloaded',timeout:20000})
    assert.equal(response.status(),200)
    assert.equal(response.request().redirectedFrom(),null)
    await page.waitForSelector('main:not([class^=seo-initial]) h1,main:not([class^=seo-initial]) [role=search]')
    const reject=page.getByRole('button',{name:'Từ chối',exact:true})
    if(await reject.isVisible())await reject.click()
    await page.evaluate(()=>document.fonts.ready)
  }
  const fit=async label=>{
    const excess=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
    assert.ok(excess<=1,label+' overflow '+excess)
  }
  const check=async (p,via='GET')=>{
    await page.waitForFunction(([title,h1])=>document.title===title && document.querySelector('main:not([class^=seo-initial]) h1')?.textContent===h1,[p.seoTitle+' | Ecolink',p.h1])
    const info=await page.evaluate(()=>{
      const all=s=>[...document.querySelectorAll(s)]
      const nodes=all('script[type="application/ld+json"]').flatMap(s=>{const t=JSON.parse(s.textContent);return t['@graph']||t})
      return {title:all('title').map(el=>el.textContent),h1:all('h1').map(el=>el.textContent.trim()),
        description:all('meta[name=description]').map(el=>el.content),canonical:all('link[rel=canonical]').map(el=>el.href),
        og:['title','description','url','image'].map(k=>document.querySelector('meta[property="og:'+k+'"]')?.content),
        crumb:document.querySelector('nav[aria-label=Breadcrumb] [aria-current=page]')?.textContent,
        headings:all('h3').map(x=>x.textContent),products:nodes.filter(n=>n['@type']==='Product'),
        trail:nodes.filter(n=>n['@type']==='BreadcrumbList').map(n=>n.itemListElement.at(-1).name),
        robots:document.querySelector('meta[name=robots]')?.content||''}
    })
    const url=base+p.path
    assert.deepEqual(info.title,[p.seoTitle+' | Ecolink'])
    assert.deepEqual(info.h1,[p.h1])
    assert.deepEqual(info.canonical,[url])
    assert.deepEqual(info.description,[p.metaDescription])
    assert.deepEqual(info.og.slice(0,3),[info.title[0],p.metaDescription,url])
    assert.equal(info.crumb,p.cardName)
    assert.deepEqual(info.trail,[p.cardName])
    assert.doesNotMatch(info.robots,/noindex/i)
    assert.equal(info.products.length,1)
    const entity=info.products[0]
    assert.deepEqual([entity.name,entity.url,entity.description,entity.image[0]],[p.cardName,url,p.metaDescription,info.og[3]])
    assert.equal(entity.model,JSON.parse(fs.readFileSync(new URL('../server/catalog-guides.json',import.meta.url)))[p.path.split('/').pop()].model)
    for(const text of p.variantHeadings)assert.equal(info.headings.filter(x=>x===text).length,1)
    await page.waitForFunction(()=>document.querySelector('main img[fetchpriority=high]')?.naturalWidth>0)
    await fit(p.ref)
    await page.getByRole('button',{name:'Yêu cầu báo giá',exact:true}).first().click()
    assert.equal(await page.locator('[role=dialog] p strong').first().textContent(),p.cardName)
    await page.keyboard.press('Escape')
    await page.locator('[role=dialog]').waitFor({state:'hidden'})
    report.pages.push({path:p.path,via,width:page.viewportSize().width,model:entity.model,quote:p.cardName,canonical:url})
  }
  for(const width of [1440,390,360,768]){
    await page.setViewportSize({width,height:width===1440?1020:880})
    await go('/kinh-hien-vi')
    const cards=page.locator('main a[href^="/san-pham/"]:has(h3)')
    await cards.first().waitFor()
    await fit('catalog '+width)
    const names=await cards.evaluateAll(els=>els.map(e=>[e.getAttribute('href'),e.querySelector('h3').textContent]))
    if(mode!=='before'){
      for(const p of products)assert.deepEqual(names.filter(([url])=>url===p.path),[[p.path,p.cardName]])
      const links=await page.locator('.microscope-apps section').evaluateAll(groups=>groups.map(g=>[g.id,g.querySelector('h3').textContent,
        [...g.querySelectorAll('a')].map(a=>[a.getAttribute('href'),a.textContent])]))
      assert.deepEqual(links,applications.map(g=>[g.anchor,g.label,g.items.map(i=>[byRef(i.ref).path,i.scope==='Chỉ Mateo FL'?'Leica Mateo FL – Kính hiển vi huỳnh quang nuôi cấy tế bào':byRef(i.ref).cardName])]))
      assert.equal(await page.locator('.microscope-apps a').count(),28)
      if(!await page.locator('.microscope-apps a').first().isVisible())await page.locator('.microscope-apps summary').click()
      const first=page.locator('.microscope-apps a').first()
      await first.focus()
      await page.keyboard.press('Tab')
      assert.equal(await page.locator('.microscope-apps a:focus').getAttribute('href'),byRef('K03').path)
      await page.keyboard.press('Tab')
      await page.locator('.microscope-apps h2').scrollIntoViewIfNeeded()
      await page.locator('.microscope-apps').screenshot({path:dir+'/groups-'+width+'.png'})
    }
    report.screens.push({width,cards:names.length,requests})
    assert.equal(requests.filter(s=>s==='/api/microscopes').length,1)
    await page.evaluate(()=>window.scrollTo(0,0))
    await page.screenshot({path:dir+'/catalog-'+width+'.png',fullPage:true})
    if(mode==='before')continue
    for(const p of products){
      await go(p.path)
      await check(p)
    }
  }
  if(mode!=='before'){
    await page.setViewportSize({width:1440,height:960})
    await go(byRef('K07').path)
    await page.reload({waitUntil:'domcontentloaded'})
    await check(byRef('K07'),'reload')
    await page.locator('main a[href="'+byRef('K05').path+'"]:has(span)').last().click()
    await check(byRef('K05'),'SPA')
    await page.goBack()
    await check(byRef('K07'),'back')
    await go('/giam-dinh-hinh-su/giam-dinh-truyen-thong-co-hoc-sung-dan')
    await page.locator('main a[href="'+byRef('K01').path+'"]').first().waitFor()
    for(const [term,refs] of Object.entries({'sung dan':['K01'],FSC:['K01'],'FS M':['K01'],THUNDER:['K09'],'kinh hien vi ky thuat so':['K06','K12'],'FS C':['K01'],'kim tương':['K04','K05'],'vi phẫu laser':['K14','K15'],'soi ngược':['K05','K07','K08'],'dao nguoc':['K05','K07','K08'],'DM ILM':['K05'],'DM IL LED':['K08'],'kinh hien vi thang dung DM500':['K10'],'Kính hiển vi vi phẫu cắt laser Leica LMD6':['K14']})){
      await go('/tim-kiem?q='+encodeURIComponent(term))
      for(const ref of refs)await page.locator('main a[href="'+byRef(ref).path+'"]').first().waitFor()
      if(term.startsWith('DM IL'))assert.equal(await page.locator('main a[href="'+byRef(term==='DM ILM'?'K08':'K05').path+'"]').count(),0)
      report.search.push(term)
    }
    const input=page.locator('input[name=query]').first()
    for (const [ref,phrase] of [
      ['K02','Kính hiển vi dùng để đọc tiêu bản mô bệnh học'],
      ['K10','Kính hiển vi sinh học dùng trong giảng dạy'],
    ]) {
      const target=byRef(ref)
      for(const term of [phrase,phrase.normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d').toLowerCase()]){
        await input.fill(term)
        const first=page.locator('#header-search-results button strong').first()
        await first.waitFor()
        assert.equal(await first.textContent(),target.cardName,term)
        for (const width of [1440,360,390]) {
          await page.setViewportSize({width,height:900})
          await go('/tim-kiem?q='+encodeURIComponent(term))
          const result=page.locator('main section[aria-label="Kết quả Thiết bị"] a').first()
          await result.waitFor()
          assert.equal(await result.getAttribute('href'),target.path,term)
          await fit(term)
        }
        await page.setViewportSize({width:1440,height:960})
        report.search.push(term)
      }
      await go('/kinh-hien-vi/kinh-hien-vi-quang-hoc/kinh-hien-vi-thang-dung')
      await page.getByRole('link',{name:phrase+' – Leica '+target.modelLabel,exact:true}).click()
      await check(target,'guide')
      await page.locator('main #lua-chon').getByText(phrase,{exact:false}).first().waitFor()
    }
    await input.fill('FSC')
    await page.locator('#header-search-results strong').filter({hasText:byRef('K01').cardName}).first().waitFor()
    report.suggestion=true
    for(const path of ['/san-pham/may-xu-ly-mo','/san-pham/ban-phau-tich-benh-pham']){
      await go(path)
      await fit(path)
      assert.equal(await page.locator('main h1').count(),1)
    }
  }
  assert.deepEqual([...new Set(report.errors)],[])
  console.log('BROWSER_OK',report.screens,report.pages.length,report.search)
}finally{
  fs.writeFileSync(dir+'/browser.json',JSON.stringify(report,null,2))
  await browser.close()
}
