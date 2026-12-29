// Independent acceptance fixture transcribed from the phase 1 brief, not the CMS mapping.
import fs from 'node:fs'
import assert from 'node:assert/strict'
const [base,output,mode] = process.argv.slice(2)
assert.match(base,/^(?:https:\/\/eco-link\.vn|http:\/\/127\.0\.0\.1:\d+)$/)
const previous=mode==='before'
const d=JSON.parse(fs.readFileSync(new URL('./microscope-expected.json',import.meta.url)))
const pathOf=ref=>d.products.find(x=>x.ref===ref).path
const expected={...d.primary,all:d.products.map(p=>p.ref),optical:[...d.primary.upright,...d.primary.inverted,...d.primary.stereo],
  digital:[...d.primary.digital,...(previous?[]:d.additional.digital)]}
const result={base,time:new Date().toISOString(),categories:{},products:[]}
const clean=s=>s.replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#39;',"'").trim()
const only=(html,re)=>{const hits=[...html.matchAll(re)];assert.equal(hits.length,1,String(re));return clean(hits[0][1])}
async function get(path) {
  const res=await fetch(base+path,{redirect:'manual',signal:AbortSignal.timeout(30000)})
  assert.equal(res.status,200,path)
  assert.doesNotMatch(res.headers.get('x-robots-tag')||'',/noindex/i)
  return res.text()
}
const xml=await get('/sitemap.xml')
const paths=re=>[...xml.matchAll(re)].map(m=>clean(m[1]).replace(base,d.origin)).sort()
result.urls=paths(/<loc>([^<]+)<\/loc>/g)
result.images=paths(/<image:loc>([^<]+)<\/image:loc>/g)
assert.equal(new Set(result.urls).size,result.urls.length)
for (const [key,path] of [...Object.entries(d.categoryPaths),...d.products.map(p=>[p.ref,p.path])]) {
  assert.ok(result.urls.includes(d.origin+path))
  const html=await get(path)
  assert.doesNotMatch(html,/<meta name="robots" content="[^"]*noindex/i)
  const canonical=only(html,/<link rel="canonical" href="([^"]+)"/g)
  assert.equal(canonical,base+path)
  const title=only(html,/<title>(.*?)<\/title>/gs)
  const description=only(html,/<meta name="description" content="([^"]+)"/g)
  const h1=only(html,/<h1\b[^>]*>(.*?)<\/h1>/gs).replace(/<[^>]+>/g,'')
  const graph=[...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].flatMap(m=>{
    const p=JSON.parse(m[1]);return p['@graph']||p
  })
  const one=type=>{const a=graph.filter(p=>p['@type']===type);assert.equal(a.length,1,type);return a[0]}
  const crumbs=one('BreadcrumbList').itemListElement
  assert.equal(crumbs.at(-1).item,canonical)
  if(!key.startsWith('forensic')){
    const og=k=>only(html,new RegExp('<meta property="og:'+k+'" content="([^"]+)"','g'))
    assert.deepEqual([og('title'),og('description'),og('url')],[title,description,canonical])
    if(!previous)for(const k of ['title','description','image'])assert.equal(only(html,new RegExp('<meta name="twitter:'+k+'" content="([^"]+)"','g')),og(k))
  }
  if(key.startsWith('K')){
    const p=d.products.find(x=>x.ref===key)
    const product=one('Product')
    const detail=JSON.parse(html.match(/<script[^>]*id="ecolink-detail"[^>]*>(.*?)<\/script>/s)[1])
    assert.deepEqual([product.name,h1,title,description],[p.cardName,p.h1,p.seoTitle+' | Ecolink',p.metaDescription])
    assert.equal(product.url,canonical)
    assert.equal(crumbs.at(-2).item,base+d.categoryPaths[Object.keys(d.primary).find(k=>d.primary[k].includes(key))])
    if(key==='K09'&&!previous)assert.match(html,/>Model: THUNDER Imager Cell</)
    result.products.push({key,id:detail.id,path,canonical,h1,title,description,product,crumbs})
    continue
  }
  const list=one('CollectionPage').mainEntity
  const urls=list.itemListElement.map(x=>new URL(x.url).pathname)
  assert.equal(new Set(urls).size,urls.length)
  const section=only(html,/aria-label="Sản phẩm trong danh mục">(.*?)<\/section>/gs)
  assert.deepEqual([...section.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]),urls)
  if(key.startsWith('forensic')) assert.ok(urls.includes(pathOf('K01')))
  else {
    assert.deepEqual([...urls].sort(),expected[key].map(pathOf).sort())
    if(!previous){
      const [heading,t,desc]=d.seo[key]
      assert.deepEqual([h1,title,description],[heading,t+' | Ecolink',desc])
      assert.equal(list.numberOfItems,urls.length)
      assert.ok(section.includes(urls.length+' kết quả'))
    }
  }
  result.categories[key]={path,h1,title,description,urls,crumbs}
  if(key==='all'){
    const pairs=[]
    for(const g of d.applications){
      const block=html.split('id="'+g.anchor+'">')
      if(previous && block.length===1)continue
      assert.equal(block.length,2,g.anchor)
      const group=block[1].split('</section>')[0]
      const links=[...group.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(m=>[m[1],clean(m[2])])
      pairs.push(...links.map(([url])=>[g.anchor,d.products.find(p=>p.path===url).ref]))
      if(previous)continue
      assert.deepEqual(links,g.items.map(i=>[pathOf(i.ref),i.linkLabel||d.products.find(p=>p.ref===i.ref).cardName]))
      for(const i of g.items.filter(i=>i.requiresEvidence))assert.ok(group.split('href="'+pathOf(i.ref)+'"')[1].split('</li>')[0].includes(i.scope))
    }
    assert.equal(pairs.length,previous?17:28)
    assert.equal(new Set(pairs.map(pair=>pair[1])).size,15)
    for(const old of d.previousPairs)assert.ok(pairs.some(([a,r])=>a===old[0]&&r===old[1]))
    if(!previous){
      for (const {anchor} of d.conditionalApplications)assert.ok(!html.includes(anchor))
      const tech=only(html,/id="ky-thuat-tu-dong-hoa"[^>]*>(.*?)<\/details>/gs)
      assert.deepEqual([...tech.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]),d.shortcuts[2].refs.map(pathOf))
      assert.equal(tech.split('Tùy phiên bản và cấu hình').length,3)
    }
    result.pairs=pairs
  }
}
if(mode && !previous){
  const old=JSON.parse(fs.readFileSync(mode,'utf8'))
  assert.deepEqual(result.urls,old.urls,'sitemap URLs')
  assert.deepEqual(result.images,old.images,'sitemap image locations')
  const normalize=(row,host)=>JSON.parse(JSON.stringify(row).replaceAll(host,d.origin))
  assert.deepEqual(normalize(result.products,base),normalize(old.products,old.base),'product identity/SEO')
  for (const [key,row] of Object.entries(result.categories)) {
    assert.deepEqual(normalize(row.crumbs,base),normalize(old.categories[key].crumbs,old.base),key+' breadcrumb')
  }
}
fs.writeFileSync(output,JSON.stringify(result,null,2))
console.log('MICROSCOPE_HTTP_OK',result.products.length,Object.keys(result.categories).length,result.pairs.length)
