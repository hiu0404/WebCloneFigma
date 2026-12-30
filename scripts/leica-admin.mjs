// Integration test on a disposable directory containing a build and seeded catalog.
import { checkPlacements } from './check-placements.mjs'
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
  const saved=[]
  for (const [route,model] of [['microscopes','DMi1'],['forensic-products','FS C & FS M']]){
    const url='/api/'+route
    const item=(await (await request(url,{headers:{cookie}})).json()).find(x=>x.model===model)
    assert.ok(item.seoName && item.seoTitle && item.seoDescription)
    const result=await send(url,{...item,slug:'attempt-to-regenerate'},cookie)
    assert.equal(result.status,200,await result.clone().text().then(s=>s.slice(0,80)))
    const after=await result.json()
    for(const k of ['id','slug','model','name','seoName','seoTitle','seoDescription','imageUrl'])assert.equal(item[k],after[k],k)
    saved.push(item)
  }
  const category = '/kinh-hien-vi/kinh-hien-vi-ky-thuat-so'
  async function verifyList(n) {
    const page=await (await request(category)).text()
    const list=JSON.parse(page.match(/id="ecolink-collection">(.+?)<\/script>/)[1]).mainEntity
    assert.equal(list.numberOfItems,n)
    assert.equal(new Set(list.itemListElement.map(x=>x.url)).size,n)
    assert.equal(list.itemListElement.filter(x=>x.url.endsWith('-mateo')).length,1)
  }
  await verifyList(2)
  for (const status of ['active','hidden','active','hidden']) {
    const response=await send('/api/microscopes',{id:'fixture-digital',name:'Fixture digital',slug:'fixture-digital',
      categorySlug:'digital-microscopes',brand:'Fixture',model:'Fixture',status},cookie)
    assert.equal(response.status,200)
    await verifyList(status==='active'?3:2)
  }
  await stop()
  app=start()
  await waitForApp()
  for (const item of saved){
    const detail=await (await request('/api/public/products/'+item.slug)).json()
    for(const k of ['id','slug','model','name','seoName','seoTitle','seoDescription'])assert.equal(item[k],detail[k],k)
    assert.ok(detail.guide && detail.faqs.length)
  }
  const catalog=await (await request('/api/microscopes?view=catalog')).json()
  assert.equal(catalog.groups.flatMap(g=>g.links).length,28)
  await verifyList(2)
  console.log('LEICA_ADMIN_RESTART_OK',saved.length)
  await checkPlacements({base,cookie,dataDir,request,send,restart:async()=>{
    await stop()
    app=start()
    await waitForApp()
  }})
} finally {
  await stop()
  fs.unlinkSync(authFile)
}
