import fs from 'node:fs'
import assert from 'node:assert/strict'
const [base,file,before]=process.argv.slice(2)
assert.match(base,/^(?:https:\/\/eco-link\.vn|http:\/\/127\.0\.0\.1:\d+)$/)
const read=name=>JSON.parse(fs.readFileSync(new URL(name,import.meta.url)))
const {products,applications,catalogPath}=read('../server/leica-approved.json')
const identities=read('../server/catalog-guides.json')
const baseline=read('./leica-baseline.json')
const prior=before && JSON.parse(fs.readFileSync(before))
const searches = new Map([
  ['K02','Kính hiển vi dùng để đọc tiêu bản mô bệnh học'],
  ['K10','Kính hiển vi sinh học dùng trong giảng dạy'],
])
const norm=s=>s.replaceAll('&amp;','&').replaceAll('&#39;',"'").replaceAll('&quot;','"').replace(/\s+/g,' ').trim()
const one=(html,re)=>{
  const m=[...html.matchAll(re)]
  assert.equal(m.length,1,String(re))
  return norm(m[0][1])
}
async function get(path) {
  const r=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(25000)})
  assert.equal(r.status,200,path)
  if (!path.startsWith('/api/')) assert.doesNotMatch(r.headers.get('x-robots-tag')||'',/noindex/i,path)
  return r.text()
}
const xml=await get('/sitemap.xml')
const paths=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>new URL(m[1]).pathname+new URL(m[1]).search).sort()
assert.equal(new Set(paths).size,paths.length)
if(prior)assert.deepEqual(paths,prior.paths)
const catalog=await get(catalogPath)
const configured = catalog.includes('id="product-placements"')
// Compare the effective groups even when the predecessor used only defaults.
const groups = JSON.parse(await get('/api/microscopes?view=catalog')).groups
if (prior) assert.deepEqual(groups,prior.groups,'Public application groups changed during deploy')
const forensic='/giam-dinh-hinh-su/giam-dinh-truyen-thong-co-hoc-sung-dan'
for (const path of paths.filter(x=>x.startsWith(catalogPath+'/')||x===forensic||x==='/giam-dinh-hinh-su')) {
  const html=await get(path)
  assert.equal(one(html,/<link rel="canonical" href="([^"]+)"/g),base+path)
  if(path===forensic)assert.ok(html.includes('href="'+products.find(p=>p.ref==='K01').path+'"'))
}
const rows=[]
const api={}
for(const source of ['microscopes','forensic-products'])api[source]=JSON.parse(await get('/api/'+source))
assert.equal(new Set(products.map(p=>p.path)).size,15)
for(const p of products){
  const {path}=p
  assert.ok(paths.includes(path),path)
  const body=await get(path)
  assert.doesNotMatch(body,/<meta name="robots"[^>]*noindex/i)
  const detail=JSON.parse(body.match(/id="ecolink-detail"[^>]*>(.*?)<\/script>/s)[1])
  const {id,brand,model}=identities[path.split('/').at(-1)]
  const {source,categorySlug}=baseline[id]
  const found=api[source].filter(x=>x.id===id && x.slug===detail.slug)
  assert.equal(found.length,1,path)
  assert.deepEqual([detail.id,detail.canonicalPath,detail.model,detail.brand,detail.categorySlug],[id,path,model,brand,categorySlug])
  assert.equal(found[0].name,detail.name)
  const cardName=detail.name
  const canonical=one(body,/<link rel="canonical" href="([^"]+)"/g)
  const h1=one(body,/<h1\b[^>]*>(.*?)<\/h1>/gs).replace(/<[^>]+>/g,'')
  const title=one(body,/<title>(.*?)<\/title>/gs)
  const description=one(body,/<meta name="description" content="([^"]*)"/g)
  assert.equal(canonical,base+path)
  const graph=[...body.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap(m=>{
    const data=JSON.parse(m[1]);return data['@graph']||data
  })
  const entities=graph.filter(x=>x['@type']==='Product')
  assert.equal(entities.length,1)
  const product=entities[0]
  const crumbs=graph.find(x=>x['@type']==='BreadcrumbList').itemListElement
  const group=applications.filter(g=>g.items.some(x=>x.ref===p.ref)).map(g=>g.label)
  const row={path,id,source,categorySlug,slug:detail.slug,model,cardName,h1,title,description,canonical,status:200,
    robots:body.match(/<meta name="robots" content="([^"]*)"/)?.[1]||'index (default)',product,crumbs,group,
    image:one(body,/<meta property="og:image" content="([^"]+)"/g),pdf:detail.pdfUrl,photos:detail.installationPhotos,
    faq:detail.faqs,manufacturer:detail.manufacturerUrl,images:detail.imageUrls}
  if(prior){
    if (searches.has(p.ref)) {
      const section = one(body, /<section id="lua-chon">(.*?)<\/section>/gs)
      assert.ok(section.toLowerCase().includes(searches.get(p.ref).toLowerCase()),path)
      assert.equal(found[0].seoName,p.h1,'Search API heading '+path)
    }
    assert.deepEqual([cardName,h1,title,description],[p.cardName,p.h1,p.seoTitle+' | Ecolink',p.metaDescription],path)
    assert.equal(one(body,/<meta property="og:title" content="([^"]*)"/g),title)
    assert.equal(one(body,/<meta property="og:description" content="([^"]*)"/g),description)
    assert.equal(one(body,/<meta property="og:url" content="([^"]*)"/g),canonical)
    assert.deepEqual([product.name,product.description,product.url,product.model,crumbs.at(-1).name],[cardName,description,canonical,model,cardName])
    const old=prior.rows.find(o=>o.path===path)
    const stable=({product,crumbs,image,images,photos,faq,pdf,manufacturer})=>JSON.stringify({
      ...product,name:null,description:null,crumbs:crumbs.map(c=>c.item),image,images,photos,faq,pdf,manufacturer
    }).replaceAll(base,'https://eco-link.vn')
    assert.deepEqual(JSON.parse(stable(row)),JSON.parse(stable(old)),path+' identity, documents, images, FAQ')
    for(const heading of p.variantHeadings)assert.equal(body.split('>'+heading+'</h3>').length,2,heading)
    const list=catalog.match(/aria-label="Sản phẩm trong danh mục">(.*?)<\/section>/s)[1]
    assert.equal(norm(list).split('href="'+path+'">'+cardName+'</a>').length,2,path)
  }
  rows.push(row)
}
if(prior){
  const upright = await get('/kinh-hien-vi/kinh-hien-vi-quang-hoc/kinh-hien-vi-thang-dung')
  for (const [ref,term] of searches) {
    const p = products.find(item=>item.ref===ref)
    assert.ok(upright.includes('<a href="'+p.path+'">'+term+' – Leica '+p.modelLabel+'</a>'),term)
  }
  console.log('H1_SEARCH_VERIFIED',searches.size)
  if (configured) {
    const sections=[...catalog.matchAll(/<section id="((?:app-|ung-dung-)[^"]+)"><h3>(.*?)<\/h3>(.*?)<\/section>/gs)]
    assert.deepEqual(sections.map(m=>[m[1],norm(m[2]),[...m[3].matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(a=>[a[1],norm(a[2])])]),
      groups.map(g=>[g.anchor,norm(g.label),g.links.map(l=>[l.href,norm(l.name)])]))
    for (const g of groups) {
      assert.ok(g.links.length && g.links.every(l=>paths.includes(l.href)))
      assert.equal(new Set(g.links.map(l=>l.href)).size,g.links.length)
    }
  } else {
    const block=catalog.match(/<section class="microscope-apps".*?<\/div><\/details><\/section>/s)[0]
    assert.equal((block.match(/<h3>/g)||[]).length,10)
    assert.equal((block.match(/<a href=/g)||[]).length,28)
    assert.ok(block.includes('>Chọn kính hiển vi theo ứng dụng</h2>'))
    for(const group of applications){
      const html=block.split('id="'+group.anchor+'">')[1].split('</section>')[0]
      assert.ok(html.startsWith('<h3>'+group.label+'</h3>'))
      const actual=[...html.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(m=>[m[1],norm(m[2])])
      const expected=group.items.map(item=>{
        const p=products.find(p=>p.ref===item.ref)
        return [p.path,item.scope==='Chỉ Mateo FL'?'Leica Mateo FL – Kính hiển vi huỳnh quang nuôi cấy tế bào':p.cardName]
      })
      assert.deepEqual(actual,expected)
    }
  }
}
fs.writeFileSync(file,JSON.stringify({time:new Date().toISOString(),base,paths,rows,groups},null,2))
console.log(prior?'LEICA_VERIFIED 15 PAGES 60 FIELDS '+(groups?.length??10)+' GROUPS '+(groups?.flatMap(g=>g.links).length??28)+' LINKS':'LEICA_BEFORE 15',paths.length)
