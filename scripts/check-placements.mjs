import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

// Executed only by the disposable authenticated test harness.
export async function checkPlacements({base,cookie,dataDir,request,send,restart}) {
  assert.match(base,/^http:\/\/127\.0\.0\.1:18752$/)
  assert.ok(fs.existsSync(path.join(dataDir,'../../.leica-disposable')))
  const url='/api/admin/placements'
  const originals=()=>['products','forensic-products','picc-products','microscopes','categories','microscope-categories']
    .map(k=>fs.readFileSync(path.join(dataDir,k+'.json'),'utf8'))
  const files=originals()
  const sitemap=async()=>[...(await (await request('/sitemap.xml')).text()).matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]).sort()
  const before=await sitemap()
  const load=async()=>{
    const res=await request(url,{headers:{cookie}})
    assert.equal(res.status,200)
    return res.json()
  }
  assert.equal((await request(url)).status,401)
  assert.equal((await send(url,{})).status,401)
  let data=await load()
  console.log('PLACEMENT_CATALOG',data.areas.length,data.items.length,data.items.filter(i=>i.visible).length,
    data.groups.length,data.groups.reduce((n,g)=>n+g.count,0))
  assert.equal(data.areas.length,8)
  assert.equal(data.items.length,files.slice(0,4).reduce((n,f)=>n+JSON.parse(f).length,0))
  assert.equal(data.groups.length,40)
  assert.equal(data.groups.filter(g=>g.builtin).length,10)
  assert.equal(data.groups.filter(g=>!g.builtin).reduce((n,g)=>n+g.count,0),57)
  for (const area of data.areas) assert.ok(data.groups.some(g=>g.sector===area.key && g.count))
  assert.equal(data.items.filter(i=>i.visible).length,65)
  assert.equal(data.groups.filter(g=>g.builtin).reduce((n,g)=>n+g.count,0),28)
  const save=async(payload,status=200)=>{
    const res=await send(url,{revision:data.revision,...payload},cookie)
    assert.equal(res.status,status,(await res.clone().text()).slice(0,100))
    if (status===200) data=await res.json()
  }
  const seed=data.groups.find(g=>g.sector==='chemicals')
  const member=data.items.find(i=>i.apps.includes(seed.key))
  const publicGroups=async()=> (await (await request('/api/public/placements')).json()).chemicals.groups
  const ownGroup=async()=> (await publicGroups()).find(g=>g.anchor===seed.key)
  await save({action:'delete',key:seed.key},400)
  await save({action:'rename',key:seed.key,label:'Kiểm thử nhóm H&E'})
  assert.equal((await ownGroup()).label,'Kiểm thử nhóm H&E')
  await save({action:'toggle',key:seed.key})
  assert.equal(await ownGroup(),undefined)
  await save({action:'toggle',key:seed.key})
  await save({action:'rename',key:seed.key,label:seed.label})
  await save({action:'assign',key:member.key,targets:member.targets,apps:member.apps.filter(k=>k!==seed.key)})
  assert.ok(!(await ownGroup()).links.some(l=>l.href===member.href))
  await save({action:'reset',key:member.key})
  assert.ok((await ownGroup()).links.some(l=>l.href===member.href))
  console.log('INDUSTRY_ADMIN_DEFAULTS_OK')
  const find=()=>data.items.find(i=>i.model==='DMi1')
  const {key,href,inherited}=find()
  const old=data.revision
  const label='Nhóm thử nghiệm riêng'
  await save({action:'create',sector:'equipment',label})
  const group=data.groups.at(-1)
  await save({action:'reset',key,revision:old},409)
  await save({action:'create',sector:'equipment',label:'<script>'},400)
  await save({action:'assign',key,targets:[],apps:[group.key]},400)
  await save({action:'assign',key,targets:['bad'],apps:[]},400)
  const paths=['/giai-phau-benh','/giam-dinh-vi-the-phap-y','/giam-dinh-hinh-su','/kinh-hien-vi',
    '/vat-tu-tieu-hao','/hoa-chat','/khang-the','/hoi-suc-tich-cuc']
  const targets=data.areas.filter(a=>a.key!=='microscopes').map(a=>a.key)
  const digital=data.areas.find(a=>a.key==='microscopes').choices.find(c=>c.slug==='digital-microscopes').key
  targets.push(digital,data.areas.find(a=>a.key==='antibodies').choices.find(c=>c.slug==='khang-the-vitro').key)
  const vitro='/khang-the/khang-the-vitro'
  await save({action:'assign',key,targets,apps:[...inherited,group.key]})
  await save({action:'delete',key:group.key},400)
  await restart()
  data=await load()
  assert.deepEqual(find().targets,targets)
  assert.deepEqual(find().apps,[...inherited,group.key])
  assert.deepEqual(await sitemap(),before)
  for (const route of [...paths,vitro,'/kinh-hien-vi/kinh-hien-vi-ky-thuat-so']) {
    const html=await (await request(route)).text()
    const list=JSON.parse(html.match(/id="ecolink-collection">(.+?)<\/script>/)[1]).mainEntity
    assert.equal(list.itemListElement.filter(i=>i.url.endsWith(href)).length,1,route)
    assert.equal(html.includes('<h3>'+label+'</h3>'),route===paths[0],route)
  }
  const snapshot=path.join(dataDir,'../../placements-before.json')
  const run=(script,...args)=>execFileSync(process.execPath,['scripts/'+script+'.mjs',base,...args],{stdio:'inherit'})
  run('check-histology')
  run('verify-leica',snapshot)
  run('verify-leica',snapshot+'.after',snapshot)
  if(process.env.PLAYWRIGHT_MODULE) {
    const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_MODULE).href)
    const browser=await chromium.launch({channel:'chrome',headless:true})
    try {
      const context=await browser.newContext()
      const [name,value]=cookie.split('=')
      await context.addCookies([{name,value,url:base}])
      const page=await context.newPage()
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      page.setDefaultTimeout(10000)
      for (const width of [1366,375]) {
        await page.setViewportSize({width,height:850})
        await page.goto(base+'/admin/placements')
        const button=name=>page.getByRole('button',{name,exact:true})
        const expectSaved=()=>page.getByText('Đã lưu thay đổi.').waitFor()
        await button('Quản lý nhóm ứng dụng').click()
        const fresh='Ứng dụng thử '+width
        await page.getByLabel('Tên nhóm mới').fill(fresh)
        await button('Tạo nhóm').click()
        await expectSaved()
        const row=page.locator('strong').filter({hasText:fresh}).locator('..')
        await row.getByRole('button',{name:'Đổi tên'}).click()
        await page.getByLabel('Đổi tên nhóm').fill(fresh+' mới')
        await button('Lưu tên nhóm').click()
        await expectSaved()
        await row.getByRole('button',{name:'Ẩn nhóm'}).click()
        await row.getByRole('button',{name:'Hiện nhóm'}).waitFor()
        page.once('dialog',dialog=>dialog.accept())
        await row.getByRole('button',{name:'Xóa'}).click()
        await row.waitFor({state:'detached'})
        await button('Gán danh mục').click()
        await page.getByRole('searchbox').fill('dmi 1')
        await page.locator('select').first().selectOption(key)
        await page.getByRole('button',{name:/Giải phẫu bệnh/}).click()
        const checkbox=page.getByRole('checkbox',{name:label})
        assert.equal(await checkbox.isChecked(),true)
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
        await page.screenshot({path:path.join(dataDir,'../../admin-'+width+'.png'),fullPage:true})
        await checkbox.uncheck()
        await page.getByRole('button',{name:'Lưu phân loại'}).click()
        await page.getByText('Đã lưu thay đổi.').waitFor()
        assert.ok(!(await load()).items.find(i=>i.key===key).apps.includes(group.key))
        await checkbox.check()
        await page.getByRole('button',{name:'Lưu phân loại'}).click()
        await page.getByText('Đã lưu thay đổi.').waitFor()
        for (const route of paths) {
          await page.goto(base+route)
          const card=page.locator('[class*="productgrid"] a[href="'+href+'"]')
          await card.first().waitFor()
          assert.equal(await card.count(),1,route)
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route)
          assert.equal(await page.locator('.microscope-apps h3').filter({hasText:label}).count(),route===paths[0]?1:0)
        }
        await page.goto(base+vitro,{waitUntil:'domcontentloaded'})
        await page.locator('#vitro-panels a[href="'+href+'"]').waitFor()
        console.log('PLACEMENT_BROWSER_OK',width,paths.length)
      }
      assert.deepEqual(errors,[])
    } finally {await browser.close()}
  }
  data=await load()
  await save({action:'toggle',key:group.key})
  assert.ok(!(await (await request(paths[0])).text()).includes(label))
  await save({action:'reset',key})
  await save({action:'delete',key:group.key})
  assert.deepEqual(find().targets,[])
  assert.deepEqual(await sitemap(),before)
  assert.deepEqual(originals(),files)
  console.log('PLACEMENT_AUTH_RESTART_RESET_OK',before.length)
}
