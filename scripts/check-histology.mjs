import assert from 'node:assert/strict'
import { histologyPath, histologyTitle, histologyFilterUrl, visibleEquipment, histologyNote } from '../src/data/forensicHistology.js'
import { escapeSeoHtml } from '../server/public-seo.js'

const base = new URL(process.argv[2])
async function read(path) {
  const response = await fetch(new URL(path, base), { redirect: 'error', signal: AbortSignal.timeout(18000) })
  assert.equal(response.status, 200, path)
  return response.text()
}

const categories = JSON.parse(await read('/api/categories'))
const products = visibleEquipment(JSON.parse(await read('/api/products')), categories)
const html = await read(histologyPath)
assert.ok(html.includes('<h1>' + histologyTitle + '</h1>'))
const links = source => [...source.matchAll(/<a href="(\/san-pham\/[^"]+)"/g)].map(m => m[1]).sort()
assert.deepEqual(links(html), links(await read('/giai-phau-benh')))
assert.equal(links(html).length, products.length)
const path = item => '/san-pham/' + encodeURIComponent(item.slug)
const groups = categories.find(c => c.slug === 'equipment')?.children || []
for (const product of products) {
  assert.ok(links(html).includes(path(product)), product.title)
  if (histologyNote(product)) assert.ok(html.includes(escapeSeoHtml(histologyNote(product))), product.title)
}
for (const group of groups.filter(c => c.status === 'active')) {
  const filtered = await read(histologyFilterUrl(group.slug))
  assert.deepEqual(links(filtered), products.filter(p => p.categorySlug === group.slug).map(path).sort(), group.slug)
}
for (const page of ['/', '/san-pham']) assert.ok((await read(page)).includes('href="' + histologyPath + '"'), page)
assert.ok((await read('/sitemap.xml')).includes(histologyPath + '</loc>'))
console.log('HISTOLOGY_OK', products.length, 'NOTES', products.filter(histologyNote).length)
