import test from 'node:test'
import assert from 'node:assert/strict'
import { pathologyOnly, histologyOnly, histologyNote, visibleEquipment, histologyPath, histologyFilterUrl } from '../src/data/forensicHistology.js'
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

test('pathology filters exactly seven records, including LE but preserving LE120 and Pathomat', () => {
  const ids = ['mkkxn56lp8qp','esa97g9i6in7','hteisb71v0nc','7jmcy66xtmse','6ee8xhiah749','qz22b9zwuw5h','kbog7oe1kd5r']
  const rows = [...ids,'ia7ccxoa03z3','beuvhzwx91j1','new'].map(id=>({id, category:'equipment',categorySlug:'scaning'}))
  const visible = visibleEquipment(rows, [{slug:'equipment',children:[{slug:'scaning'}]}])
  assert.deepEqual(visible, rows)
  assert.deepEqual(visible.filter(histologyOnly).map(p=>p.id), ids)
})

test('histology excludes four exact records without excluding their siblings or future products', () => {
  const ids = ['beuvhzwx91j1','ia7ccxoa03z3','x5naegdv6pws','o25wyg9e0pjy']
  const shared = ['2i1pwglz90ka','c9lrs814ek2f','new']
  const items = [...ids, ...shared, 'qz22b9zwuw5h','kbog7oe1kd5r'].map(id => ({ id }))
  assert.deepEqual(items.filter(pathologyOnly).map(p=>p.id), ids)
  assert.deepEqual(items.filter(p=>!pathologyOnly(p) && !histologyOnly(p)).map(p=>p.id), shared)
  assert.ok(!items.some(p=>pathologyOnly(p) && histologyOnly(p)))
})

test('CMS pathology scope survives a rename without hiding other products in the same category', () => {
  const shared = {id:'shared', category:'equipment', categorySlug:'trimmingtech'}
  const specific = {...shared, id:'new', equipmentScope:'pathology'}
  const list = [{...specific, slug:'renamed'},shared]
  assert.deepEqual(list.filter(p=>!pathologyOnly(p)),[shared])
  assert.deepEqual(list.filter(p=>!histologyOnly(p)),list)
})
