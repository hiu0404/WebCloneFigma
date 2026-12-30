import { testSender } from './catalog-test-request.mjs'
// Integration test on a disposable directory containing a build and seeded catalog.
import {pathToFileURL} from 'node:url'
import {validChanges} from '../server/content-editor.js'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { randomBytes } from 'node:crypto'
import { spawn } from 'node:child_process'
import { encryptString, generateRecoveryCodes, generateTotpSecret, hashRecoveryCodes, hashSecret } from '../server/admin-security.js'

const root = path.resolve(process.argv[2] || '.')
const staging = path.resolve('tmp')
assert.ok(path.dirname(root) === staging, 'Use a disposable folder directly below tmp')
const base = 'http://127.0.0.1:18752'
assert.ok(!fs.lstatSync(root).isSymbolicLink())
const dataDir = path.join(root, 'server/data')
assert.ok(fs.existsSync(path.join(root,'.leica-disposable')))
assert.equal(fs.realpathSync(dataDir),dataDir)
const authFile = path.join(dataDir, 'admin-auth.json')
const email = 'leica-test@example.test'
const password = randomBytes(24).toString('base64url')
const encryption = randomBytes(32).toString('base64url')
const jwt = randomBytes(48).toString('base64url')
const recovery = generateRecoveryCodes(1)
const fixture = {version:2,email,passwordHash:hashSecret(password),
  totp:{encryptedSecret:encryptString(generateTotpSecret(),encryption)},recoveryCodes:hashRecoveryCodes(recovery)}
fs.writeFileSync(authFile,JSON.stringify(fixture),{flag:'wx',mode:0o600})

const start = () => spawn(process.execPath,[path.join(root,'server/index.js')],{
  env:{...process.env,NODE_ENV:'production',API_HOST:'127.0.0.1',API_PORT:'18752',SITE_URL:base,
    ADMIN_SECRET_ENCRYPTION_KEY:encryption,ADMIN_JWT_SECRET:jwt},
  stdio:['ignore','ignore','inherit'],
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
const request = (url, options) => fetch(base+url, {...options,headers:{...options?.headers,connection:'close'},signal:AbortSignal.timeout(20000)})
const send = testSender(request)
try {
  await waitForApp()
  assert.equal((await request('/api/admin/me')).status,401)
  const login = await send('/api/admin/login/start',{email,password})
  assert.equal(login.status,200)
  const loginReply = await send('/api/admin/login/totp',{challengeId:(await login.json()).challengeId,code:recovery[0]})
  assert.equal(loginReply.status,200)
  const cookie = loginReply.headers.get('set-cookie').split(';')[0]
  const url='/api/admin/product-content'
  const get=async key=>{
    const r=await request(url+(key?'?key='+encodeURIComponent(key):''),{headers:{cookie}})
    assert.equal(r.status,200)
    return r.json()
  }
  const put=(record,changes)=>send(url,{key:record.key,revision:record.revision,changes},cookie,'PUT')
  const sitemap=async()=>[...(await (await request('/sitemap.xml')).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname).sort()
  assert.equal((await request(url)).status,401)
  const before=await sitemap()
  const links=new Set(before)
  const list=await get()
  const records=[]
  for(const {key} of list){
    const data=await get(key)
    records.push(data)
    for(const [name,value] of Object.entries(data.fields)){
      assert.ok(validChanges(key,{[name]:value},links),key+' '+name)
    }
  }
  console.log('ADMIN_READ_OK',list.length,records.filter(r=>r.fields.guide).length,records.filter(r=>r.fields.panel).length)
  const product=records.find(r=>r.key==='product:esa97g9i6in7')
  const pathName=list.find(r=>r.key===product.key).href
  assert.equal((await put(product,{slug:'new'})).status,400)
  assert.equal((await put(product,{imageUrl:'//bad.example/x.webp'})).status,400)
  const guide=structuredClone(product.fields.guide)
  guide.sections[0].title='Tiêu đề thử nghiệm'
  const changes={guide,productName:'Kiểm tra tên máy',seoName:'Kiểm tra H1',imageUrl:records[0].fields.slides[0].image,faqs:[]}
  const saved=await put(product,changes)
  assert.equal(saved.status,200,await saved.text())
  assert.equal((await put(product,changes)).status,409)
  const panel=records.find(r=>r.fields.panel)
  const panelPath=list.find(x=>x.key===panel.key).href
  assert.equal((await put(panel,{panel:{...panel.fields.panel,title:'Tên nhóm thử nghiệm'}})).status,200)
  assert.ok((await (await request(panelPath)).text()).includes('Tên nhóm thử nghiệm'))
  const home=records[0]
  assert.equal((await put(home,{slides:home.fields.slides.slice().reverse()})).status,200)
  assert.equal((await (await request('/api/public/product-slides')).json())[0].image,home.fields.slides[1].image)
  await stop();app=start();await waitForApp()
  const fields=(await get(product.key)).fields
  assert.equal(fields.productName,changes.productName)
  assert.equal(fields.imageUrl,changes.imageUrl)
  assert.equal(fields.faqs.length,0)
  assert.ok(fields.suppressFaq)
  const html=await (await request(pathName)).text()
  for(const token of [changes.seoName,guide.sections[0].title,changes.imageUrl])assert.ok(html.includes(token),token)
  assert.deepEqual(await sitemap(),before)
  console.log('ADMIN_WRITE_RELOAD_OK',before.length)
  if(process.env.PLAYWRIGHT_MODULE){
    const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href)
    const browser=await chromium.launch({channel:'chrome',headless:true})
    try{
      const page=await browser.newPage()
      page.on('pageerror',e=>console.log('PAGE_ERROR',e.message))
      const i=cookie.indexOf('=')
      await page.context().addCookies([{url:base,name:cookie.slice(0,i),value:cookie.slice(i+1)}])
      for(const width of [1366,375]){
        await page.setViewportSize({width,height:840})
        await page.goto(base+'/admin/product-content')
        await page.locator('select').first().selectOption(product.key,{timeout:10000})
        await page.getByText('Ảnh đại diện, ảnh phụ và ảnh lắp đặt').waitFor({timeout:10000})
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
        if(width===375){
          await page.locator('input[type=file]').first().setInputFiles(path.join(root,'public/uploads/product-covers/HT540.webp'))
          await page.getByText(/Đã tải ảnh/).waitFor({timeout:10000})
          await page.getByText('Lưu nội dung',{exact:true}).click()
          await page.getByText(/Đã lưu nội dung/).waitFor({timeout:20000})
          assert.match((await get(product.key)).fields.imageUrl,/^\/uploads\/products\//)
        }
        await page.goto(base+pathName)
        await page.getByText(changes.seoName,{exact:true}).first().waitFor({timeout:10000})
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
        console.log('CMS_BROWSER_OK',width)
      }
    }finally{await browser.close()}
  }
}finally{
  await stop()
  fs.unlinkSync(authFile)
}
