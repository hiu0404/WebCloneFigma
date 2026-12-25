import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  buildProductSeoDescription,
  productSeoImageUrls,
  buildProductSeoSchema,
  buildProductSeoTitle,
  buildProductHeading,
} from './productSeoSchema.js'

const baseProduct = {
  name: 'Máy xử lý mô',
  slug: 'may-xu-ly-mo',
  seoDescription: 'Máy xử lý mô cho phòng xét nghiệm giải phẫu bệnh.',
  brand: 'Bio-Optica',
  sku: 'B-PRO450',
}

test('quote-only equipment identifies its main product image without an invented offer or review', () => {
  const schema = buildProductSeoSchema({ ...baseProduct, imageUrl: '/uploads/products/bpro450.jpg', price: 'Liên hệ báo giá' }, 'https://eco-link.vn')
  assert.equal(schema['@graph'][0]['@type'], 'WebPage')
  assert.equal(schema['@graph'][0].url, 'https://eco-link.vn/san-pham/may-xu-ly-mo')
  assert.deepEqual(schema['@graph'][0].primaryImageOfPage, { '@type': 'ImageObject', url: 'https://eco-link.vn/uploads/products/bpro450.jpg' })
  assert.deepEqual(schema['@graph'][0].mainEntity, { '@id': 'https://eco-link.vn/san-pham/may-xu-ly-mo#product' })
  assert.deepEqual(schema['@graph'][0].isPartOf, { '@id': 'https://eco-link.vn/#website' })
  assert.equal(schema['@graph'][1]['@type'], 'Product')
  assert.deepEqual(schema['@graph'][1].image, ['https://eco-link.vn/uploads/products/bpro450.jpg'])
  assert.equal(schema['@graph'][1].sku, 'B-PRO450')
  assert.equal(buildProductSeoSchema({ ...baseProduct, model: 'B-PRO450' }, 'https://eco-link.vn')['@graph'][1].model, 'B-PRO450')
  assert.deepEqual(schema['@graph'][1].brand, { '@type': 'Brand', name: 'Bio-Optica' })
  assert.equal(schema['@graph'][0].offers, undefined)
  assert.equal(schema['@graph'][1].offers, undefined)
  assert.equal(schema['@graph'][0].aggregateRating, undefined)
  assert.equal(schema['@graph'][1].aggregateRating, undefined)
})

test('installation photos are preferred while the original product image remains discoverable', () => {
  const product = {
    ...baseProduct,
    imageUrl: '/uploads/products/bpro450-small.jpg',
    imageUrls: ['/uploads/products/bpro450-side.jpg'],
    installationPhotos: [
      { url: '/uploads/products/bpro450-installed.png', caption: 'B-PRO450 tại phòng xét nghiệm' },
      { url: '/uploads/products/bpro450-installed.png' },
    ],
  }
  const images = productSeoImageUrls(product, 'https://eco-link.vn')
  assert.deepEqual(images, [
    'https://eco-link.vn/uploads/products/bpro450-installed.png',
    'https://eco-link.vn/uploads/products/bpro450-small.jpg',
    'https://eco-link.vn/uploads/products/bpro450-side.jpg',
  ])
  const schema = buildProductSeoSchema(product, 'https://eco-link.vn')
  assert.equal(schema['@graph'][0].primaryImageOfPage.url, images[0])
  assert.deepEqual(schema['@graph'][1].image, images)
})

test('a stored price does not become an offer when the page does not show a price', () => {
  const schema = buildProductSeoSchema({ ...baseProduct, price: '1.200.000 đ' }, 'https://eco-link.vn')
  assert.equal(schema['@graph'][0]['@type'], 'WebPage')
  assert.equal(schema['@graph'][0].offers, undefined)
})

test('fallback metadata names the product and preserves explicitly entered SEO copy', () => {
  assert.equal(buildProductSeoTitle('Máy xử lý mô', '', 'B-PRO450', 'Bio-Optica'), 'Máy xử lý mô B-PRO450 – Bio-Optica | Ecolink')
  assert.equal(buildProductSeoDescription('Lam kính PCI', 'Ứng dụng trong nhuộm IHC.', ''), 'Lam kính PCI: Ứng dụng trong nhuộm IHC.')
  assert.equal(buildProductSeoDescription('Lam kính PCI', 'Ứng dụng trong nhuộm IHC.', 'Mô tả SEO riêng'), 'Mô tả SEO riêng')
})

test('product heading uses verified model and brand without repeating them', () => {
  assert.equal(buildProductHeading('Máy xử lý mô', 'B-PRO450', 'Bio-Optica'), 'Máy xử lý mô B-PRO450 – Bio-Optica')
  assert.equal(buildProductHeading('Máy xử lý mô B-PRO450 Bio-Optica', 'B-PRO450', 'Bio-Optica'), 'Máy xử lý mô B-PRO450 Bio-Optica')
  const graph = buildProductSeoSchema({ ...baseProduct, model: 'B-PRO450' }, 'https://eco-link.vn')['@graph']
  assert.equal(graph[0].name, 'Máy xử lý mô B-PRO450 – Bio-Optica')
  assert.equal(graph[1].name, graph[0].name)
})

test('product naming handles partial models, punctuation, case and explicit SEO names', () => {
  const name = 'Máy nhuộm hóa mô miễn dịch tự động VitroStainer'
  const expected = 'Máy nhuộm hóa mô miễn dịch tự động VitroStainer 42 – Vitro Master Diagnóstica'
  assert.equal(buildProductHeading(name, 'VitroStainer 42', 'Vitro Master Diagnóstica'), expected)
  assert.equal(buildProductSeoTitle(name, '', 'VitroStainer 42', 'Vitro Master Diagnóstica'), `${expected} | Ecolink`)
  assert.equal(buildProductHeading('Máy quét TissueScope™ LE120', 'tissuescope LE120', 'Huron Technologies'), 'Máy quét TissueScope™ LE120 – Huron Technologies')
  assert.equal(buildProductHeading('Máy xử lý mô B-PRO450', 'B PRO450', 'BIO–OPTICA'), 'Máy xử lý mô B-PRO450 – BIO–OPTICA')
  assert.equal(buildProductHeading('Máy in US-100 – CITOTEST®', 'US-100', 'Citotest'), 'Máy in US-100 – CITOTEST®')
  assert.equal(buildProductHeading('Kính hiển vi Leica LMD7', 'LMD7', 'Leica Microsystems'), 'Kính hiển vi Leica LMD7')
  assert.equal(buildProductHeading('Máy dán lamen IPI Pathomat', 'IPI Pathomat', 'IPI – Island Polymer Industries'), 'Máy dán lamen IPI Pathomat')
  assert.equal(buildProductHeading(name, 'VitroStainer 42', 'Vitro Master Diagnóstica', 'Tên SEO đã duyệt'), 'Tên SEO đã duyệt')
  assert.equal(buildProductSeoTitle(name, '', 'VitroStainer 42', 'Vitro Master Diagnóstica', 'Tên SEO đã duyệt'), 'Tên SEO đã duyệt | Ecolink')
  const graph = buildProductSeoSchema({ ...baseProduct, seoName: 'Máy xử lý mô Bio-Optica B-PRO450' }, 'https://eco-link.vn')['@graph']
  assert.equal(graph[0].name, 'Máy xử lý mô Bio-Optica B-PRO450')
  assert.equal(graph[1].name, graph[0].name)
})

test('joined and partial codes retain their commercial form', () => {
  assert.equal(buildProductHeading('Máy BPRO450', 'B-PRO450'), 'Máy BPRO450')
  assert.equal(buildProductHeading('Máy B', 'B-PRO450'), 'Máy B-PRO450')
  assert.equal(buildProductHeading('Máy US100', 'US-100'), 'Máy US100')
  assert.equal(buildProductHeading('Máy VitroStainer®', 'VitroStainer 42'), 'Máy VitroStainer® 42')
})
