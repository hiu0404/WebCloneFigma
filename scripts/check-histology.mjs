import assert from 'node:assert/strict'
import { pathologyOnly, histologyOnly, histologyPath, histologyTitle, histologyFilterUrl, visibleEquipment, histologyNote } from '../src/data/forensicHistology.js'
import { escapeSeoHtml } from '../server/public-seo.js'
import { publicCategoryPath } from '../src/lib/publicCategoryPaths.js'

const base = new URL(process.argv[2])
async function read(path) {
  const response = await fetch(new URL(path, base), { redirect: 'error', signal: AbortSignal.timeout(18000) })
  assert.equal(response.status, 200, path)
  return response.text()
}

const categories = JSON.parse(await read('/api/categories'))
const equipment = visibleEquipment(JSON.parse(await read('/api/products')), categories)
const products = equipment.filter(p => !pathologyOnly(p))
const html = await read(histologyPath)
assert.ok(html.includes('<h1>' + histologyTitle + '</h1>'))
const links = source => {
  const section = source.match(/aria-label="Sản phẩm trong danh mục">([\s\S]*?)<\/section>/)?.[1] || ''
  return [...section.matchAll(/<a href="(\/(?:san-pham|khang-the)\/[^"]+)"/g)].map(m=>m[1]).sort()
}
const snapshot=JSON.parse(html.match(/id="product-placements">(.*?)<\/script>/)?.[1] || '{}')
const assigned=(sector,slug='all')=>(snapshot[sector]?.cards || []).filter(c=>c.slugs.includes(slug)).map(c=>c.href)

assert.equal(links(html).length, products.length+assigned("histology").length)
const path = item => '/san-pham/' + encodeURIComponent(item.slug)
const pathology = equipment.filter(p => !histologyOnly(p))
const excluded = products.filter(histologyOnly)
assert.equal(excluded.length, 7)
const pathologyExclusive = equipment.filter(pathologyOnly)
assert.equal(pathologyExclusive.filter(p => p.equipmentScope !== 'pathology').length, 4)
assert.equal(pathologyExclusive.filter(p => p.equipmentScope === 'pathology').length, 5)
assert.deepEqual(links(html), [...products.map(path),...assigned("histology")].sort())
for (const p of pathologyExclusive) {
  assert.ok(pathology.includes(p))
  const detail = await read(path(p))
  assert.ok(detail.includes('"path":"/giai-phau-benh"'), p.title)
}
const root = await read('/giai-phau-benh')
assert.deepEqual(links(root), [...pathology.map(path),...assigned("equipment")].sort())
for (const p of excluded) {
  const detail = await read(path(p))
  assert.ok(detail.includes('href="' + histologyPath + '"') || detail.includes('"path":"' + histologyPath + '"'), p.title)
}
console.log('PATHOLOGY_OK',pathology.length,'HISTOLOGY_ONLY',excluded.length)
const groups = categories.find(c => c.slug === 'equipment')?.children || []
for (const product of products) {
  assert.ok(links(html).includes(path(product)), product.title)
  if (histologyNote(product)) assert.ok(html.includes(escapeSeoHtml(histologyNote(product))), product.title)
}
for (const group of groups.filter(c => c.status === 'active')) {
  if (equipment.some(p => p.categorySlug === group.slug)) {
    const category = await read(publicCategoryPath('/giai-phau-benh/' + group.slug))
    for (const item of excluded) assert.equal(links(category).includes(path(item)),assigned('equipment',group.slug).includes(path(item)),item.slug)
    for (const item of pathology.filter(p => p.categorySlug === group.slug)) assert.ok(links(category).includes(path(item)), item.slug)
    if (!pathology.some(p => p.categorySlug === group.slug)) assert.ok(category.includes('category-guide'), group.slug)
  }
  const filtered = await read(histologyFilterUrl(group.slug))
  assert.deepEqual(links(filtered), [...products.filter(p => p.categorySlug === group.slug).map(path),...assigned('histology',group.slug)].sort(), group.slug)
}
for (const page of ['/', '/san-pham']) assert.ok((await read(page)).includes('href="' + histologyPath + '"'), page)
assert.ok((await read('/sitemap.xml')).includes(histologyPath + '</loc>'))
console.log('HISTOLOGY_OK', products.length, 'NOTES', products.filter(histologyNote).length)
