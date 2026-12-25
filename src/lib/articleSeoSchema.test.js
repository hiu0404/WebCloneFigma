import assert from 'node:assert/strict'
import test from 'node:test'
import { buildArticleSeoSchema } from './articleSeoSchema.js'
import { buildOrganizationSeoSchema } from './organizationSeoSchema.js'

test('article and organization schema agree on the published identity and canonical URL', () => {
  const organization = buildOrganizationSeoSchema('https://eco-link.vn')
  const schema = buildArticleSeoSchema({
    slug: 'may-xu-ly-mo', title: 'Máy xử lý mô Bio-Optica', excerpt: 'Thông tin lắp đặt',
    category: 'Giải phẫu bệnh', publishedAt: '2026-12-20', createdAt: Date.parse('2026-12-20T00:00:00Z'),
    imageUrl: '/uploads/news/b-pro450.png', sourceUrl: 'https://www.bio-optica.it/',
  }, 'https://eco-link.vn')
  assert.equal(organization['@id'], 'https://eco-link.vn/#organization')
  assert.equal(schema['@graph'][0].publisher['@id'], organization['@id'])
  assert.equal(schema['@graph'][0].mainEntityOfPage['@id'], 'https://eco-link.vn/tin-tuc/may-xu-ly-mo')
  assert.equal(schema['@graph'][0].image, 'https://eco-link.vn/uploads/news/b-pro450.png')
  assert.equal(schema['@graph'][1].itemListElement[2].item, 'https://eco-link.vn/tin-tuc/may-xu-ly-mo')
})

test('article schema omits unverified image and unsafe citation', () => {
  const schema = buildArticleSeoSchema({ slug: 'thong-bao', title: 'Thông báo', excerpt: 'Nội dung', category: 'Thông báo', sourceUrl: 'javascript:alert(1)' })
  assert.equal(schema['@graph'][0].image, undefined)
  assert.equal(schema['@graph'][0].citation, undefined)
})
