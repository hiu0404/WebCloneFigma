import test from 'node:test'
import assert from 'node:assert/strict'
import { histologyNote, visibleEquipment, histologyPath, histologyFilterUrl } from '../src/data/forensicHistology.js'
import { renderCategoryInitialHtml } from './public-seo.js'

test('Both views follow equipment visibility, including new equipment and hidden subcategories', () => {
  const parent = { slug: 'equipment', children: [{slug: 'new'}, {slug: 'old', status: 'hidden'}] }
  const active = { category: 'equipment', categorySlug: 'new' }
  const products = [active, {...active, status: 'hidden'}, {...active, status: 'draft'},
    {...active, categorySlug: 'old'}, {...active, parentCategorySlug: 'consumables'}]
  assert.deepEqual(visibleEquipment(products, [parent]), [active])
  assert.deepEqual(visibleEquipment(products, [{ ...parent, status: 'hidden' }]), [])
  assert.equal(histologyFilterUrl('a & b'), histologyPath + '?nhom=a%20%26%20b')
})

test('Forensic copy can be replaced or cleared independently of product descriptions', () => {
  const item = { id: 'esa97g9i6in7', description: 'Giải phẫu bệnh' }
  assert.match(histologyNote(item), /B-PRO450/)
  assert.equal(histologyNote({ ...item, histologyNote: '' }), '')
  assert.equal(histologyNote({ ...item, histologyNote: 'Mẫu mô' }), 'Mẫu mô')
  assert.equal(histologyNote({ id: 'new' }), '')
  assert.equal(item.description, 'Giải phẫu bệnh')
})

test('Server renders escaped notes with original product links', () => {
  const html = renderCategoryInitialHtml('Vi thể', 'Pháp y', [{href:'/san-pham/a',name:'A',note:'<b>&'}])
  assert.ok(html.includes('href="/san-pham/a"'))
  assert.ok(html.includes('&lt;b&gt;&amp;'))
})
