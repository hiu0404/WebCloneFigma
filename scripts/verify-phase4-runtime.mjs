// Integration test on a disposable directory containing a build and seeded catalog.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { randomBytes } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import { spawn } from 'node:child_process'
import { encryptString, generateRecoveryCodes, generateTotpSecret, hashRecoveryCodes, hashSecret } from '../server/admin-security.js'

const root = path.resolve(process.argv[2] || '.')
const staging = path.resolve('tmp')
assert.ok(path.dirname(root) === staging, 'Use a disposable folder directly below tmp')
const base = 'http://127.0.0.1:8296'
const dataDir = path.join(root, 'server/data')
const authFile = path.join(dataDir, 'admin-auth.json')
const email = 'phase4-test@example.test'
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
  env:{...process.env,NODE_ENV:'production',API_PORT:'8296',SITE_URL:base,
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
  const second = await send('/api/admin/login/totp',{challengeId:(await login.json()).challengeId,code:recovery[0]})
  assert.equal(second.status,200)
  const cookie = second.headers.get('set-cookie').split(';')[0]
  const rows = await (await request('/api/products',{headers:{cookie}})).json()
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
  await stop()
  app=start()
  await waitForApp()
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
