import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const origin=process.argv[2]
assert.match(origin,/^(?:https:\/\/eco-link\.vn|http:\/\/127\.0\.0\.1:\d+)$/)
async function get(path,status=200) {
  const res=await fetch(origin+path,{redirect:'manual',signal:AbortSignal.timeout(20000)})
  assert.equal(res.status,status,path)
  return res.text()
}
const html=await get('/admin/placements')
assert.match(html,/<meta name="robots" content="noindex/)
assert.ok(!html.includes('id="product-placements"'))
const index=html.match(/src="(\/assets\/index-[\w-]+\.js)"/)?.[1]
assert.ok(index)
const chunk=(await get(index)).match(/PlacementManager-[\w-]+\.js/)?.[0]
assert.ok(chunk)
const route='/assets/'+chunk
assert.ok(readFileSync('dist'+route,'utf8')===await get(route),'Admin chunk differs from local build')
const auth=JSON.parse(await get('/api/admin/placements',origin.startsWith('https:')?401:503))
assert.ok(auth.error && !auth.items)
const publicData=JSON.parse(await get('/api/public/placements'))
for(const view of Object.values(publicData)) {
  assert.ok(Array.isArray(view.cards) && Array.isArray(view.groups))
  assert.ok(view.cards.every(c=>/^\/(san-pham|khang-the)\//.test(c.href)))
}
console.log('ADMIN_PLACEMENTS_ROUTE_OK',origin,chunk)
