import assert from 'node:assert/strict'
import { industryGroups } from '../server/industry-applications.js'

// Opt-in rollout check, not a permanent constraint on later admin edits.
const origin=process.argv[2]
assert.match(origin,/^(?:https:\/\/eco-link\.vn|http:\/\/127\.0\.0\.1:\d+)$/)
const get=async path=>{
  const response=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(20000)})
  assert.equal(response.status,200,path)
  return response.text()
}
const paths={
  equipment:'/giai-phau-benh',histology:'/giam-dinh-vi-the-phap-y','forensic-science':'/giam-dinh-hinh-su',
  consumables:'/vat-tu-tieu-hao',chemicals:'/hoa-chat',antibodies:'/khang-the','intensive-care':'/hoi-suc-tich-cuc',
}
const views=JSON.parse(await get('/api/public/placements'))
const urls=new Set([...(await get('/sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname))
let assignments=0
const profiles=new Set()
for (const [sector,path] of Object.entries(paths)) {
  const html=await get(path)
  const groups=views[sector].groups
  const snapshot=JSON.parse(html.match(/id="product-placements">(.*?)<\/script>/s)[1])
  assert.deepEqual(snapshot[sector].groups,groups,path)
  const listing=JSON.parse(html.match(/id="ecolink-collection">(.*?)<\/script>/s)[1]).mainEntity
  const cards=new Set(listing.itemListElement.map(i=>new URL(i.url).pathname))
  assert.ok(html.includes('Chọn sản phẩm theo ứng dụng'),path)
  for(const def of industryGroups.filter(g=>g.sector===sector)) {
    const group=groups.find(g=>g.anchor===def.key)
    assert.ok(group,def.label)
    const links=group.links.map(l=>l.href)
    assert.equal(new Set(links).size,def.ids.length,def.label)
    assert.equal(links.length,def.ids.length,def.label)
    const section=html.split('<section id="'+group.anchor+'">')[1]?.split('</section>')[0]
    assert.ok(section?.includes('<h3>'+group.label.replaceAll('&','&amp;')+'</h3>'),def.label)
    assert.deepEqual([...section.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]),links)
    for (const href of links) {
      assert.ok(cards.has(href) && urls.has(href),path+' '+href)
      profiles.add(href)
      assignments++
    }
  }
}
assert.equal(assignments,57)
assert.equal(profiles.size,51)
console.log('INDUSTRY_GROUPS_OK',Object.keys(paths).length,'GROUPS',industryGroups.length,'LINKS',assignments,'PROFILES',profiles.size)
