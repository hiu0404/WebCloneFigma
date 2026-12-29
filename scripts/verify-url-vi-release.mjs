import assert from 'node:assert/strict'
import fs from 'node:fs'
import { catalogLookups } from '../src/data/catalogLookup.js'
import { publicLink } from '../src/lib/publicLinks.js'

const read = file => JSON.parse(fs.readFileSync(file, 'utf8'))
const approved = read(new URL('../reports/url-vi/verification.json', import.meta.url))
const [baselineFile, auditFile, previewFile] = process.argv.slice(2)
const baseline = read(baselineFile)
const { base, pages, summary } = read(auditFile)
assert.ok(base === 'https://eco-link.vn' || /^http:\/\/127\.0\.0\.1:\d+$/.test(base))
const migrations = new Map(approved.redirects.map(({before,after})=>[before,after]))
assert.equal(migrations.size, 15)
const byPath = new Map(pages.map(page=>[page.path,page]))
const expected = Object.keys(baseline).map(url=>migrations.get(url) || url)
assert.equal(new Set(expected).size,expected.length)
assert.deepEqual([...byPath.keys()].sort(),expected.sort(),'Unexpected sitemap URL change')
assert.equal(summary.findings,0)
assert.equal(pages.filter(page=>page.type==='product').length,57)
assert.equal(pages.filter(page=>page.type==='article').length,46)
for (const page of pages) {
  assert.equal(page.canonical,base+page.path,page.path)
  assert.ok(page.title && page.description && page.h1,page.path)
  for (const link of page.links) {
    const url = new URL(link,base)
    if (url.origin !== base && url.origin !== 'https://eco-link.vn') continue
    const path = url.pathname + url.search
    assert.equal(publicLink(path),path,page.path + ' links to legacy URL ' + path)
  }
}
if (previewFile) {
  const preview = read(previewFile)
  const permitted = new Set(read(new URL('../reports/url-vi/reviewed-revisions.json', import.meta.url)).changed)
  assert.deepEqual(preview.removed,[])
  for (const destination of migrations.values()) assert.ok(preview.changed.includes(destination),destination)
  for (const path of preview.changed) assert.ok(permitted.has(path),'Unexpected content revision ' + path)
}

async function get(path) {
  assert.match(path,/^\/(?!\/)/)
  return fetch(new URL(path,base),{redirect:'manual',signal:AbortSignal.timeout(18000)})
}

const redirects = new Map([...migrations, ...approved.groups.map(({before,after})=>[before,after])])
for (const alias of approved.aliases) {
  if (alias.proposed.status===301) redirects.set(alias.x,alias.proposed.path)
}
for (const alias of ['TissueProcessing','Scaning','Immunohistochemistry','DyeingMachine','CuttingMachine',
  'Casting','TissueTension','LaminatingMachine','LaserSlide','AntibodiesPage','BrandPage','PICC',
  'GiamDinhTaiLieuChuVietTienTem','GiamDinhTruyenThongCoHocSungDan','GiamDinhKhoaHocKyThuatHinhSu']) {
  const path='/'+alias
  redirects.set(path,publicLink(path))
}
for (const [source,target] of redirects) {
  assert.notEqual(target,source)
  const response=await get(source)
  assert.equal(response.status,301,source)
  assert.equal(new URL(response.headers.get('location'),base).href,base+target,source)
  await response.body?.cancel()
  const destination=await get(target)
  assert.equal(destination.status,200,target)
  await destination.body?.cancel()
}
for (const path of Object.keys(catalogLookups)) {
  const response=await get(path)
  assert.equal(response.status,200,path)
  assert.match(response.headers.get('x-robots-tag') || '',/noindex/i,path)
  assert.ok(!byPath.has(path),path)
  await response.body?.cancel()
}
const unknown=await get('/giai-phau-benh/danh-muc-khong-ton-tai')
assert.equal(unknown.status,404)
await unknown.body?.cancel()
console.log('URL_VI_PUBLIC_OK',pages.length,'MIGRATED',migrations.size,'DIRECT_301',redirects.size,'LOOKUPS',Object.keys(catalogLookups).length)
