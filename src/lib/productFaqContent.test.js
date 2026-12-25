import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeProductFaqs, productFaqs } from './productFaqContent.js'

test('custom FAQs keep order, filter incomplete entries and respect visibility', () => {
  const faqs = normalizeProductFaqs([
    { question: '  Có kết nối LIS? ', answer: 'Có, theo cấu hình đã xác nhận.', enabled: true },
    { question: 'Công suất?', answer: 'Xem tài liệu hãng.', enabled: false },
    { question: 'Chưa có câu trả lời', answer: '' },
  ])
  assert.equal(faqs.length, 2)
  assert.deepEqual(productFaqs({ title: 'Model A', faqs }), [
    { question: 'Có kết nối LIS?', answer: 'Có, theo cấu hình đã xác nhận.', enabled: true },
  ])
  assert.deepEqual(productFaqs({ title: 'Model A', faqs: [{ question: 'Ẩn', answer: 'Không công bố', enabled: false }] }), [])
})

test('products without custom FAQ use catalog-derived answers only', () => {
  const faqs = productFaqs({ title: 'Model A', shortDescription: 'Xử lý mô bệnh phẩm.', brand: 'Bio-Optica' })
  assert.match(faqs[0].answer, /Xử lý mô bệnh phẩm/)
  assert.ok(faqs.some((item) => item.answer.includes('Bio-Optica')))
  assert.ok(faqs.every((item) => !item.answer.includes('lam/giờ')))
})

test('FAQ source URLs are kept for editorial review but unsafe URLs are dropped', () => {
  const items = normalizeProductFaqs([
    { question: 'Công suất?', answer: 'Theo tài liệu hãng.', sourceUrl: 'https://example.com/catalog.pdf' },
    { question: 'LIS?', answer: 'Cần xác minh.', sourceUrl: 'javascript:alert(1)', enabled: false },
  ])
  assert.equal(items[0].sourceUrl, 'https://example.com/catalog.pdf')
  assert.equal(items[1].sourceUrl, undefined)
})

test('catalog answers quote only existing labelled facts and respect a manual opt-out', () => {
  const item = { name:'Thiết bị', model:'X20', specs:'Dung tích: 3 L\nChưa rõ: 45\nNhiệt độ: ' }
  assert.deepEqual(productFaqs(item).map(f=>f.answer), ['Dung tích: 3 L'])
  assert.deepEqual(productFaqs({...item, editorial:{suppressFaq:true}}), [])
})
