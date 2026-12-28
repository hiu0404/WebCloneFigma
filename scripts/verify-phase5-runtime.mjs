// Integration test on a disposable directory containing a build and seeded catalog.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { randomBytes } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { spawn,execFileSync } from 'node:child_process'
import { encryptString, generateRecoveryCodes, generateTotpSecret, hashRecoveryCodes, hashSecret } from '../server/admin-security.js'

const root = path.resolve(process.argv[2] || '.')
const staging = path.resolve('tmp')
assert.ok(path.dirname(root) === staging, 'Use a disposable folder directly below tmp')
const base = 'http://127.0.0.1:8296'
const dataDir = path.join(root, 'server/data')
const authFile = path.join(dataDir, 'admin-auth.json')
const email = 'phase5-test@example.test'
const password = randomBytes(24).toString('base64url')
const encryption = randomBytes(32).toString('base64url')
const jwt = randomBytes(48).toString('base64url')
const recovery = generateRecoveryCodes(1)
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jP1sAAAAASUVORK5CYII=','base64')
const document = Buffer.from('%PDF-1.4\n1 0 obj <</Type/Catalog/Pages 2 0 R>> endobj\n2 0 obj <</Type/Pages/Count 0/Kids[]>> endobj\n%%EOF')
const fixture = {version:2,email,passwordHash:hashSecret(password),
  totp:{encryptedSecret:encryptString(generateTotpSecret(),encryption)},recoveryCodes:hashRecoveryCodes(recovery)}
fs.writeFileSync(authFile,JSON.stringify(fixture),{flag:'wx',mode:0o600})

const start = () => spawn(process.execPath,[path.join(root,'server/index.js')],{
  env:{...process.env,NODE_ENV:'production',API_HOST:'127.0.0.1',API_PORT:'8296',SITE_URL:base,
    ADMIN_SECRET_ENCRYPTION_KEY:encryption,ADMIN_JWT_SECRET:jwt},
  stdio:'ignore',
})
let app = start()
const waitForApp = async () => {
  for(let attempt=0;attempt<50;attempt++){
    if (app.exitCode !== null) throw Error('Local test server stopped')
    try { if((await fetch(base+'/robots.txt')).ok) return } catch {}
    await new Promise(resolve=>setTimeout(resolve,200))
  }
  throw Error('Local test server did not start')
}
const stop = async () => {
  if (app.exitCode !== null || app.signalCode) return
  const exited = new Promise(resolve => app.once('exit',resolve))
  app.kill()
  await exited
}
const request = (url, options) => fetch(base+url, {...options,signal:AbortSignal.timeout(10000)})
const send = (url, body, cookie) => request(url,{method:'POST',headers:{'Content-Type':'application/json',...(cookie?{cookie}:{})},body:JSON.stringify(body)})
try {
  await waitForApp()
  assert.equal((await request('/api/admin/me')).status,401)
  const login = await send('/api/admin/login/start',{email,password})
  assert.equal(login.status,200)
  const loginReply = await send('/api/admin/login/totp',{challengeId:(await login.json()).challengeId,code:recovery[0]})
  assert.equal(loginReply.status,200)
  const cookie = loginReply.headers.get('set-cookie').split(';')[0]
  const rows = await (await request('/api/products',{headers:{cookie}})).json()
  const xml=async()=> (await request('/sitemap.xml')).text()
  const pages=async()=>Object.fromEntries([...(await xml()).matchAll(/<url><loc>[^<]*?8296([^<]*)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?/g)].map(m=>[m[1],m[2]||'-']))
  const diff=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].filter(k=>a[k]!==b[k])
  const json=async(url,obj,method='PUT',status=200)=>{
    const reply=await request(url,{method,headers:{cookie,'Content-Type':'application/json'},body:JSON.stringify(obj)})
    assert.equal(reply.status,status,url)
    return reply.json()
  }
  const save=p=>json('/api/products',p,'POST')
  const initial=await pages()
  assert.equal(await xml(),await xml())
  assert.ok(Object.keys(initial).length>=157)
  const brands = await (await request('/api/brands')).json()
  const brand = brands.find(b => b.status === 'active')
  const edited = { ...brand, description: brand.description + ' (test)' }
  await json('/api/brands', edited, 'POST')
  const brandEdit = await pages()
  assert.deepEqual(diff(initial, brandEdit), ['/hang-dai-dien'])
  await json('/api/brands', edited, 'POST')
  assert.deepEqual(await pages(), brandEdit)
  await json('/api/brands', brand, 'POST')
  assert.deepEqual(diff(brandEdit, await pages()), ['/hang-dai-dien'])
  console.log('BRAND_LASTMOD_OK')
  const vit=rows.find(p=>p.id==='kvns9yu4lmqy')
  const chem=rows.find(p=>p.slug==='mayer-hematoxylin')
  // Release-only model change on disposable copy. No writes to the catalog.
  const moduleFile=path.join(root,'server/phase4-catalog.js')
  const original=fs.readFileSync(moduleFile,'utf8')
  const db=fs.readFileSync(path.join(dataDir,'products.json'),'utf8')
  const stage=action=>JSON.parse(execFileSync(process.execPath,[path.join(root,'server/index.js'),action],{cwd:root,env:{...process.env,API_HOST:'127.0.0.1',NODE_ENV:'production',SITE_URL:base}}).toString().trim())
  const snapshot=await xml()
  await stop()
  try{
    assert.deepEqual(stage('--preview').changed,[])
    // Source-only edits on the disposable site. Each preview must identify exactly
    // the visible page(s), without changing the persisted revision ledger.
    for (const [file, edit, expected] of [
      ['contactContent.json', data => { data.faqs[0].answer += ' (test)' }, ['/lien-he']],
      ['sitePolicies.json', data => { data[0].sections[0].paragraphs.push('Test') }, ['/chinh-sach/dieu-khoan-su-dung']],
      ['sitePolicies.json', data => { data[0].summary += ' (test)' }, ['/chinh-sach', '/chinh-sach/dieu-khoan-su-dung']],
      ['vitroPanels.json', data => { data[0].description += ' (test)' }, ['/khang-the/khang-the-vitro/benh-ly-than-kinh']],
      ['privacyContent.js', null, ['/chinh-sach-bao-mat']],
    ]) {
      const source = path.join(root, 'src/data', file)
      const saved = fs.readFileSync(source, 'utf8')
      try {
        if (edit) {
          const data = JSON.parse(saved)
          edit(data)
          fs.writeFileSync(source, JSON.stringify(data))
        } else {
          fs.writeFileSync(source, saved.replace('Website eco-link.vn', 'Test eco-link.vn'))
        }
        assert.deepEqual(stage('--preview').changed.sort(), expected.sort(), file)
      } finally { fs.writeFileSync(source, saved) }
    }
    assert.deepEqual(stage('--preview').changed, [])
    console.log('STATIC_LASTMOD_OK')
    fs.writeFileSync(moduleFile,original.replace('  return next\n}',"  if (item.id === 'kvns9yu4lmqy') next.model = 'P5-DEMO-MODEL'\n  return next\n}"))
    const preview=stage('--preview')
    assert.ok(preview.changed.includes('/san-pham/'+vit.slug))
    assert.deepEqual(stage('--activate'),preview)
    assert.deepEqual(stage('--activate').changed,[])
    app=start()
    await waitForApp()
    const demo=await (await request('/san-pham/'+vit.slug)).text()
    assert.ok(demo.includes('P5-DEMO-MODEL'))
    const graph=JSON.parse(demo.match(/data-ecolink-seo="true">(.*?)<\/script>/s)[1])
    assert.equal(graph['@graph'].find(e=>e['@type']==='Product').model,'P5-DEMO-MODEL')
    assert.notEqual(await xml(),snapshot)
    assert.equal(fs.readFileSync(path.join(dataDir,'products.json'),'utf8'),db)
    await stop()
    execFileSync(process.execPath,[path.join(root,'server/index.js'),'--rollback'],{cwd:root,env:{...process.env,NODE_ENV:'production',SITE_URL:base}})
    console.log('CODE_ONLY_MODEL_JSONLD',JSON.stringify(preview.changed))
  }finally{ fs.writeFileSync(moduleFile,original) }
  app=start()
  await waitForApp()
  assert.equal(await xml(),snapshot)
  const scopes=await (await request('/api/microscopes',{headers:{cookie}})).json()
  const dm=scopes.find(m=>m.slug.includes('dm4-b-dm6-b'))
  const beforePdf=await pages()
  await json('/api/microscopes',{...dm,pdfUrl:'/uploads/dm4b-demo.pdf'},'POST')
  const afterPdf=await pages()
  assert.deepEqual(diff(beforePdf,afterPdf),['/san-pham/'+dm.slug])
  assert.ok((await (await request('/san-pham/'+dm.slug)).text()).includes('dm4b-demo.pdf'))
  const photo='/uploads/phase5-image.png'
  await save({...vit, imageUrl:photo,imageUrls:[photo]})
  const afterPhoto=await pages()
  const photoDiff=diff(afterPdf,afterPhoto)
  assert.ok(photoDiff.includes('/san-pham/'+vit.slug))
  for(const url of photoDiff)assert.ok((await (await request(url)).text()).includes(photo),url)
  console.log('DM4_PDF_ONLY; IMAGE_ON',JSON.stringify(photoDiff))
  const first=await pages()
  const f={question:'Câu hỏi riêng?',answer:'Mẫu thử kiểm tra',enabled:true}
  await save({...vit,imageUrl:photo,imageUrls:[photo],faqs:[f]})
  const afterFaq=await pages()
  assert.deepEqual(diff(first,afterFaq),['/san-pham/'+vit.slug])
  await save({...vit,imageUrl:photo,imageUrls:[photo],faqs:[f]})
  assert.deepEqual(diff(afterFaq,await pages()),[])
  const docPath='/uploads/phase5-test.pdf'
  await Promise.all([save({...vit,imageUrl:photo,imageUrls:[photo],faqs:[{...f,answer:'Bản thứ hai'}]}),save({...chem,sku:'TEST-REF-123',pdfUrl:docPath})])
  const changed=await pages()
  assert.ok(changed['/san-pham/'+vit.slug]!==afterFaq['/san-pham/'+vit.slug])
  const chemical=await (await request('/san-pham/'+chem.slug)).text()
  assert.ok(!chemical.includes('TEST-REF-123') && chemical.includes(docPath))
  assert.ok(!chemical.includes('Mã REF'))
  assert.equal((await (await request('/api/products',{headers:{cookie}})).json()).find(p=>p.id===chem.id).sku, 'TEST-REF-123')
  console.log('FAQ_ONLY, NOOP, CONCURRENT_REF_PDF_OK')
  const route='/giai-phau-benh/tissue-processing'
  const endpoint='/api/admin/guides'
  const readGuide=async()=> (await (await request(endpoint,{headers:{cookie}})).json()).find(g=>g.route===route)
  const entry=await readGuide()
  const override={...entry,guide:{...entry.guide,heading:'Cấu hình thử <b>gốc</b>',links:[{label:'Tài liệu thử',href:'/san-pham/'+vit.slug}],faqs:[f]}}
  await json(endpoint,override)
  assert.deepEqual(diff(changed,await pages()),[route])
  await json(endpoint,override,'PUT',409)
  const current=await readGuide()
  assert.equal(current.guide.heading,override.guide.heading)
  await json(endpoint,{...current,guide:{...current.guide,links:[{label:'Bad',href:'javascript:x'}]}},'PUT',400)
  console.log('GUIDE_CAS_ESCAPE_400_409_OK')
  const beforeDraft=await pages()
  const news={title:'Tiêu đề nội bộ thử',slug:'phase5-test',category:'Tin tức',excerpt:'Kiểm tra',content:'Bài thử trên bản sao',status:'draft'}
  const created=await json('/api/admin/news',news,'POST',201)
  const editNews=n=>json('/api/admin/news/'+created.id,n)
  assert.deepEqual(diff(beforeDraft,await pages()),[])
  assert.equal((await request('/tin-tuc/'+news.slug)).status,404)
  const live={...news,status:'published'}
  await editNews(live)
  const checkArticle = async slug => {
    const url='/tin-tuc/'+slug
    const stamp=(await pages())[url]
    const detail=await (await request('/api/news/'+slug)).json()
    const html=await (await request(url)).text()
    const article=[...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
      .flatMap(m=>JSON.parse(m[1])['@graph']||[]).find(n=>n['@type']==='Article')
    assert.ok(stamp && stamp !== '-')
    assert.equal(detail.publicModifiedAt,stamp)
    assert.equal(article.dateModified,stamp)
    return stamp
  }
  const publishedStamp=await checkArticle(news.slug)
  await editNews(live)
  assert.equal(await checkArticle(news.slug),publishedStamp)
  await editNews({...live,content:'Nội dung bài viết đã thay đổi trên bản sao.'})
  assert.ok(Date.parse(await checkArticle(news.slug))>Date.parse(publishedStamp))
  const added=await pages()
  const pageCount = pages => Math.ceil(Object.keys(pages).filter(url => url.startsWith('/tin-tuc/')).length / 6)
  const pageUrls = pages => Object.keys(pages).filter(url => url.startsWith('/tin-tuc?page=')).sort()
  assert.ok(added['/tin-tuc/'+news.slug])
  assert.equal(pageUrls(added).length, pageCount(added) - 1)
  assert.ok(added['/tin-tuc?page=' + pageCount(added)])
  const moved={...live,slug:news.slug+'-2'}
  await editNews(moved)
  await checkArticle(moved.slug)
  const old=await request('/tin-tuc/'+news.slug,{redirect:'manual'})
  assert.equal(old.status,301)
  assert.ok(old.headers.get('location').endsWith('/tin-tuc/'+moved.slug))
  await editNews({...moved,status:'draft'})
  assert.equal((await request('/tin-tuc/'+moved.slug)).status,404)
  assert.deepEqual(pageUrls(await pages()), pageUrls(beforeDraft))
  await editNews(moved)
  assert.ok((await pages())['/tin-tuc/'+moved.slug])
  await checkArticle(moved.slug)
  console.log('ARTICLE_LASTMOD_SCHEMA_OK')
  console.log('DRAFT_PUBLISH_PAGINATION_MOVE_HIDE_RESTORE_OK')
  const product = rows.find(x=>x.id==='mkkxn56lp8qp')
  assert.ok(product)
  async function upload(url,bytes,mime,file){
    const body=new FormData()
    body.append('file',new Blob([bytes],{type:mime}),file)
    const res=await request(url,{method:'POST',headers:{cookie},body})
    assert.equal(res.status,200)
    return (await res.json()).url
  }
  const imageUrl=await upload('/api/products/upload-image',png,'image/png','phase4-fixture.png')
  const pdfUrl=await upload('/api/upload',document,'application/pdf','phase4-fixture.pdf')
  const model='PHASE4-TEST-007'
  const question='Câu hỏi xác minh nội dung vừa lưu?'
  const reply=await send('/api/products',{...product,imageUrl,pdfUrl,model,faqs:[{question,answer:'Dữ liệu thử cục bộ.',enabled:true}]},cookie)
  assert.equal(reply.status,200)
  const categories=await (await request('/api/categories')).json()
  const parent=categories.find(a=>a.slug==='equipment')
  const child=parent.children.find(a=>a.slug==='laminating-machine')
  const description='Nội dung quản trị dùng để kiểm thử danh mục.'
  assert.equal((await send('/api/categories',{...child,description,parentId:parent.id},cookie)).status,200)
  const checkpoint=await xml()
  await stop()
  app=start()
  await waitForApp()
  assert.equal(await xml(),checkpoint)
  assert.equal((await readGuide()).guide.heading,override.guide.heading)
  assert.ok((await (await request(route)).text()).includes('&lt;b&gt;gốc'))
  console.log('RESTART_XML_IDENTICAL_OK')
  const seoPath='/san-pham/'+product.slug
  const html=await (await request(seoPath)).text()
  for(const text of [model,question,imageUrl,pdfUrl])assert.ok(html.includes(text))
  const raw=html.match(/data-ecolink-seo="true">(.*?)<\/script>/s)?.[1]
  assert.equal(JSON.parse(raw)['@graph'].find(e=>e['@type']==='Product').model,model)
  const detail=await (await request('/api/public/products/'+product.slug)).json()
  assert.equal(detail.model,model)
  assert.equal(detail.imageUrl,imageUrl)
  assert.equal(detail.pdfUrl,pdfUrl)
  assert.equal(detail.faqs[0].question,question)
  const sitemap=await (await request('/sitemap.xml')).text()
  assert.ok(sitemap.includes(imageUrl))
  const guide=await (await request('/api/public/category-guide?path=%2Fgiai-phau-benh%2Flaminating-machine')).json()
  assert.equal(guide.intro,description)
  assert.ok((await (await request('/giai-phau-benh/laminating-machine')).text()).includes(description))
  assert.equal((await request(imageUrl)).headers.get('content-type'),'image/png')
  assert.equal((await request(pdfUrl)).headers.get('content-type'),'application/pdf')
  const quote = await send('/api/contact-messages',{name:'Tài khoản thử',phone:'0900000000',email,subject:'Kiểm tra',message:'Lưu trên bản thử cục bộ.',source:'product_question'})
  assert.ok(quote.ok,'Synthetic contact form')
  if(process.env.PLAYWRIGHT_PATH){
    const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_PATH).href)
    const browser=await chromium.launch({channel:'chrome',headless:true})
    try{
      const tab=await browser.newPage({viewport:{width:390,height:844},isMobile:true})
      await tab.goto(base+'/giai-phau-benh/tissue-processing')
      await tab.getByRole('heading',{name:override.guide.heading}).waitFor({timeout:12000})
      await tab.goto(base+'/hoa-chat/nhuom-thuong-quy')
      await tab.getByText('TEST-REF-123',{exact:true}).first().waitFor({timeout:12000})
      const route=await tab.goto(base+'/giai-phau-benh/laminating-machine',{waitUntil:'domcontentloaded'})
      assert.equal(route.status(),200)
      const consent=tab.getByRole('button',{name:'Từ chối',exact:true})
      await consent.waitFor({timeout:10000})
      await consent.click()
      await tab.getByRole('link',{name:'IPI Pathoslide',exact:true}).first().click({timeout:10000})
      await tab.waitForURL('**/san-pham/may-dan-lamen-tung-lam-ipi-pathoslide')
      assert.equal((await tab.reload()).status(),200)
      // Model was changed, so search by approved public product name.
      await tab.goto(base+'/tim-kiem?q=bàn+phẫu+tích',{waitUntil:'domcontentloaded'})
      await tab.locator('a[href="'+seoPath+'"]').first().waitFor({timeout:10000})
      await tab.goto(base+seoPath,{waitUntil:'domcontentloaded'})
      await tab.getByRole('heading',{name:new RegExp(model)}).waitFor({timeout:10000})
      const q=tab.getByText(question,{exact:true})
      await q.click()
      assert.ok(await tab.getByText('Dữ liệu thử cục bộ.',{exact:true}).isVisible())
      const photo=tab.locator('img[src="'+imageUrl+'"]').first()
      await photo.waitFor({timeout:10000})
      await photo.evaluate(img=>img.decode())
      const attachment=tab.locator('a[href="'+pdfUrl+'"]')
      assert.ok(await attachment.first().isVisible())
      const file=await tab.request.get(base+pdfUrl)
      assert.equal((await file.body()).subarray(0,5).toString(),'%PDF-')
    } finally {await browser.close()}
  }
  console.log('ADMIN_RUNTIME_OK')
} finally {
  await stop()
}
