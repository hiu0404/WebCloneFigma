import assert from 'node:assert/strict'
import test from 'node:test'
import { renderNewsInitialHtml, resolvePublicCategorySeo } from './public-seo.js'

const categories = [
  { slug: 'equipment', status: 'active', children: [
    { slug: 'tissue-processing', label: 'Máy xử lý mô bệnh phẩm', description: 'Thiết bị xử lý mô.', status: 'active' },
    { slug: 'laminating-machine', label: 'Máy dán lamen tự động', status: 'active' },
  ] },
  { slug: 'antibodies', status: 'active', children: [
    { slug: 'khang-the-vitro', label: 'Kháng thể Vitro', status: 'active' },
  ] },
]
const microscopes = [
  { slug: 'light-microscopes', label: 'Kính hiển vi quang học', status: 'active' },
  { slug: 'dao-nguoc', parentSlug: 'light-microscopes', label: 'Kính hiển vi đảo ngược', status: 'active' },
]

test('category pages have distinct server-side metadata; retired paths redirect', () => {
  assert.deepEqual(resolvePublicCategorySeo('/giai-phau-benh/tissue-processing', categories, microscopes), {
    title: 'Máy xử lý mô bệnh phẩm | Ecolink', description: 'Thiết bị xử lý mô.',
  })
  assert.deepEqual(resolvePublicCategorySeo('/giai-phau-benh/laminating-machine', categories, microscopes), {
    title: 'Máy dán lamen tự động cho giải phẫu bệnh, vi thể | Ecolink',
    description: 'Tìm máy dán lamen, máy dán lam kính tự động cho giải phẫu bệnh và giám định vi thể. Xem model, cách chọn theo số lam mỗi ca và yêu cầu tư vấn.',
  })
  assert.deepEqual(resolvePublicCategorySeo('/giai-phau-benh/may-in-lam-kinh', categories, microscopes), {
    redirect: '/giai-phau-benh',
  })
  assert.deepEqual(resolvePublicCategorySeo('/kinh-hien-vi/light-microscopes/kinh-hien-vi-dao-nguoc', categories, microscopes), {
    redirect: '/kinh-hien-vi/light-microscopes',
  })
  assert.equal(resolvePublicCategorySeo('/khang-the/khang-the-vitro', categories, microscopes), null)
  assert.equal(resolvePublicCategorySeo('/khang-the/khang-the-vitro/benh-ly-than-kinh', categories, microscopes), null)
})

test('initial article HTML exposes unique content without rendering admin HTML', () => {
  const html = renderNewsInitialHtml({
    title: 'EMO-FIX <script>alert(1)</script>',
    excerpt: 'Dung dịch cố định mô tạo máu',
    content: '## Ứng dụng\n\nKhông chứa muối thủy ngân.\n\n- Mô tạo máu\n- Tủy xương',
  })
  assert.match(html, /<h1>EMO-FIX &lt;script&gt;alert\(1\)&lt;\/script&gt;<\/h1>/)
  assert.match(html, /<p>Không chứa muối thủy ngân\.<\/p>/)
  assert.match(html, /<li>Tủy xương<\/li>/)
  assert.doesNotMatch(html, /<script>/)
})
