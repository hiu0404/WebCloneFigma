import assert from 'node:assert/strict'
import test from 'node:test'
import { filterNewsListing, installationNewsHeading, newsListingHref } from '../src/lib/newsListing.js'
import { renderCategoryInitialHtml, renderNewsIndexInitialHtml, renderNewsInitialHtml, renderProductInitialHtml, renderStaticInitialHtml, resolvePublicCategorySeo } from './public-seo.js'
import { verifiedProductContent, withVerifiedProductContent } from './verified-product-content.js'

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

test('category initial HTML links to active product pages and escapes catalog text', () => {
  const html = renderCategoryInitialHtml('Kính hiển vi', 'Xem model', [
    { href: '/san-pham/kinh-hien-vi-dao-nguoc-dm-ilm', name: 'Kính <DM ILM>' },
    { href: 'https://example.com/outside', name: 'Không thuộc danh mục' },
  ])
  assert.match(html, /href="\/san-pham\/kinh-hien-vi-dao-nguoc-dm-ilm"/)
  assert.match(html, /Kính &lt;DM ILM&gt;/)
  assert.doesNotMatch(html, /example\.com/)
  const withCategories = renderCategoryInitialHtml('Thiết bị giải phẫu bệnh', 'Xem nhóm thiết bị', [], [
    { href: '/giai-phau-benh/tissue-processing', name: 'Máy xử lý mô' },
    { href: 'javascript:alert(1)', name: 'Không an toàn' },
  ])
  assert.match(withCategories, /href="\/giai-phau-benh\/tissue-processing"/)
  assert.doesNotMatch(withCategories, /javascript:/)
})

test('static fallback exposes public content without JavaScript and escapes names', () => {
  const home = renderStaticInitialHtml('/', 'Ecolink | Ecolink', 'Thiết bị khoa học', {
    products: [{ href: '/san-pham/may-xu-ly-mo', name: 'Máy <B-PRO450>' }],
    articles: [{ href: '/tin-tuc/bai-viet', name: 'Bài viết mới' }],
  })
  assert.match(home, /<h1>ECOLINK - Giải pháp công nghệ/)
  assert.match(home, /href="\/san-pham\/may-xu-ly-mo"/)
  assert.match(home, /Máy &lt;B-PRO450&gt;/)
  assert.match(home, /href="\/tin-tuc\/bai-viet"/)
  assert.match(home, /href="\/gioi-thieu"/)
  assert.match(home, /href="\/chinh-sach-bao-mat"/)
  const panel = renderStaticInitialHtml('/khang-the/khang-the-vitro/benh-ly-than-kinh', 'Bệnh lý thần kinh | Ecolink', 'Dấu ấn thần kinh', {
    antibodyNames: ['CD56/NCAM-1 (123C3)', '<script>alert(1)</script>'],
  })
  assert.match(panel, /CD56\/NCAM-1 \(123C3\)/)
  assert.doesNotMatch(panel, /<script>/)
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
  const related = renderNewsInitialHtml({ title: 'Máy xử lý mô', relatedProductUrl: 'https://eco-link.vn/san-pham/b-pro450' })
  assert.match(related, /href="\/san-pham\/b-pro450"/)
  const unrelated = renderNewsInitialHtml({ title: 'Tin', relatedProductUrl: 'https://example.com/other' })
  assert.doesNotMatch(unrelated, /example\.com/)
})

test('news index HTML exposes published article links and escapes titles', () => {
  const html = renderNewsIndexInitialHtml([
    { status: 'published', slug: 'thong-bao-y-te', title: 'Thông báo <Ecolink>', category: 'Thiết bị y tế', excerpt: 'Nội dung công khai', publishedAt: '2026-12-24' },
    { status: 'draft', slug: 'nhap', title: 'Bản nháp', excerpt: 'Chưa đăng' },
  ])
  assert.match(html, /<h1>Tin tức và cập nhật từ Ecolink<\/h1>/)
  assert.match(html, /href="\/tin-tuc\/thong-bao-y-te"/)
  assert.match(html, /Thông báo &lt;Ecolink&gt;/)
  assert.doesNotMatch(html, /Bản nháp/)
})

test('news pagination exposes different article links and crawlable navigation', () => {
  const articles = Array.from({ length: 13 }, (_, index) => ({
    status: 'published', slug: `bai-${index + 1}`, title: `Bài ${index + 1}`, excerpt: `Nội dung ${index + 1}`,
  }))
  const first = renderNewsIndexInitialHtml(articles)
  const second = renderNewsIndexInitialHtml(articles, 2)
  const third = renderNewsIndexInitialHtml(articles, 3)
  assert.match(first, /href="\/tin-tuc\?page=2"/)
  assert.doesNotMatch(first, /href="\/tin-tuc\/bai-7"/)
  assert.match(second, /href="\/tin-tuc\/bai-7"/)
  assert.match(second, /href="\/tin-tuc\?page=3"/)
  assert.match(third, /href="\/tin-tuc\/bai-13"/)
  assert.doesNotMatch(third, /href="\/tin-tuc\?page=4"/)
})

test('the installation listing exposes the same filtered articles and pagination without JavaScript', () => {
  const articles = [
    { status:'published', slug:'ban-giao-leica', title:'Ecolink bàn giao kính hiển vi Leica', category:'Tin tức' },
    { status:'published', slug:'trimming-tech', title:'Cách chọn bàn phẫu tích Trimming Tech', category:'Thiết bị' },
    { status:'published', slug:'lap-dat-b-pro450', title:'Lắp đặt máy xử lý mô B-PRO450', category:'Tin Ecolink' },
  ]
  const params = new URLSearchParams('chu-de=lap-dat')
  const results = filterNewsListing(articles, params)
  assert.deepEqual(results.map(article => article.slug), ['ban-giao-leica', 'lap-dat-b-pro450'])
  assert.equal(newsListingHref(1, params), '/tin-tuc?chu-de=lap-dat')
  const html = renderNewsIndexInitialHtml(results, 2, 1, {
    heading: installationNewsHeading,
    pageHref: page => newsListingHref(page, params),
  })
  assert.match(html, /Hình ảnh lắp đặt và bàn giao thiết bị - Trang 2/)
  assert.match(html, /href="\/tin-tuc\?chu-de=lap-dat&amp;page=2"/)
  assert.match(html, /href="\/tin-tuc\/lap-dat-b-pro450"/)
  assert.doesNotMatch(html, /ban-giao-leica|trimming-tech/)
})

test('notice HTML exposes the original PDF link safely', () => {
  const html = renderNewsInitialHtml({
    title: 'Thông báo thu hồi',
    excerpt: 'Thông tin hành chính',
    content: 'Không phải thu hồi sản phẩm vì lý do chất lượng.',
    attachmentUrl: '/notices/2412-2026-tb-ecolink.pdf',
  })
  assert.match(html, /href="\/notices\/2412-2026-tb-ecolink\.pdf"/)
  assert.match(html, /Không phải thu hồi sản phẩm/)
  const unsafe = renderNewsInitialHtml({ title: 'Tin', content: '', attachmentUrl: 'javascript:alert(1)' })
  assert.doesNotMatch(unsafe, /javascript:/)
})

test('product HTML exposes verified details and escapes untrusted text', () => {
  const enriched = withVerifiedProductContent({ id: 'i7cozpddj7xf', name: 'HEALTHPORT MINIMAX', model: 'MINIMAX', shortDescription: '<script>bad</script>' })
  const html = renderProductInitialHtml(enriched)
  assert.match(html, /Plan 1 Health/)
  assert.match(html, /21 × 16 mm/)
  assert.match(html, /Xem thông tin hãng/)
  assert.match(html, /&lt;script&gt;bad&lt;\/script&gt;/)
  assert.doesNotMatch(html, /<script>/)
  const edited = withVerifiedProductContent({ id: 'i7cozpddj7xf', specs: 'Thông số do quản trị viên xác nhận' })
  assert.equal(edited.specs, 'Thông số do quản trị viên xác nhận')
})

test('initial product HTML exposes the installed product photo selected for search', () => {
  const html = renderProductInitialHtml({
    name: 'Bàn phẫu tích bệnh phẩm',
    imageUrl: '/uploads/products/trimming-small.jpg',
    installationPhotos: [{ url: '/uploads/products/trimming-installed.png' }],
  })
  assert.match(html, /src="\/uploads\/products\/trimming-small\.jpg"/)
  assert.match(html, /src="https:\/\/eco-link\.vn\/uploads\/products\/trimming-installed\.png"/)
  assert.match(html, /fetchpriority="high"/)
  assert.match(html, /loading="lazy"/)
})

test('product fallback exposes factual FAQ and relevant internal links', () => {
  const html = renderProductInitialHtml({ name: 'Máy xử lý mô', brand: 'Bio-Optica', description: 'Xử lý mẫu mô.', pdfUrl: '' }, 'https://eco-link.vn', {
    products: [{ href: '/san-pham/ban-phau-tich-benh-pham', name: 'Bàn phẫu tích bệnh phẩm' }],
    articles: [{ href: '/tin-tuc/lap-dat-may-xu-ly-mo', name: 'Lắp đặt máy xử lý mô' }],
  })
  assert.match(html, /Máy xử lý mô dùng để làm gì\?/)
  assert.match(html, /Xử lý mẫu mô\./)
  assert.match(html, /href="\/san-pham\/ban-phau-tich-benh-pham"/)
  assert.match(html, /href="\/tin-tuc\/lap-dat-may-xu-ly-mo"/)
  assert.doesNotMatch(html, /price|aggregateRating|reviewCount/)
})

test('initial product heading includes verified model and brand', () => {
  const html = renderProductInitialHtml({ name: 'Máy xử lý mô', model: 'B-PRO450', brand: 'Bio-Optica' })
  assert.match(html, /<h1>Máy xử lý mô B-PRO450 – Bio-Optica<\/h1>/)
})

test('custom product FAQ appears in initial HTML and hidden answers do not', () => {
  const html = renderProductInitialHtml({ name: 'Máy in lam US-100', faqs: [
    { question: 'Có kết nối LIS?', answer: 'Vui lòng đối chiếu cấu hình được cung cấp.', enabled: true },
    { question: 'Thông tin nội bộ', answer: 'Không công bố', enabled: false },
  ] })
  assert.match(html, /Có kết nối LIS\?/)
  assert.match(html, /Vui lòng đối chiếu cấu hình được cung cấp\./)
  assert.doesNotMatch(html, /Không công bố/)
  assert.doesNotMatch(html, /Làm thế nào để yêu cầu báo giá\?/)
})

test('manufacturer fallbacks have usable source links and never replace catalog edits', () => {
  assert.ok(Object.keys(verifiedProductContent).length >= 18)
  for (const [id, entry] of Object.entries(verifiedProductContent)) {
    assert.match(entry.manufacturerUrl, /^https:\/\//, id)
    if (entry.specs) assert.ok(entry.specs.length > 30, id)
    const original = { id, brand: 'Hãng đã xác nhận', specs: 'Thông số đã xác nhận', highlights: ['Điểm đã xác nhận'] }
    const merged = withVerifiedProductContent(original)
    assert.equal(merged.brand, original.brand)
    assert.equal(merged.specs, original.specs)
    assert.equal(merged.highlights, original.highlights)
  }
})

test('manufacturer product sources fill only missing model and source fields', () => {
  const catalog = withVerifiedProductContent({ id: 'esa97g9i6in7', name: 'Máy xử lý mô', brand: 'Bio-Optica' })
  assert.equal(catalog.model, 'B-PRO450')
  assert.match(catalog.manufacturerUrl, /^https:\/\/landing\.bio-optica\.it\//)
  assert.match(renderProductInitialHtml(catalog), /B-PRO450 có theo dõi thuốc thử không\?/)
  const edited = withVerifiedProductContent({ id: 'esa97g9i6in7', model: 'Model do Ecolink xác nhận', manufacturerUrl: 'https://example.com/manual' })
  assert.equal(edited.model, 'Model do Ecolink xác nhận')
  assert.equal(edited.manufacturerUrl, 'https://example.com/manual')
})

test('verified manufacturer FAQs have sources and never replace catalog FAQs', () => {
  for (const id of ['esa97g9i6in7', 'beuvhzwx91j1', 'kbog7oe1kd5r', '167ag83tli52']) {
    const entry = verifiedProductContent[id]
    assert.equal(entry.faqs.length, 5, id)
    for (const faq of entry.faqs) {
      assert.ok(faq.question && faq.answer, id)
      assert.match(faq.sourceUrl, /^https:\/\//, id)
    }
    const original = { id, name: 'Sản phẩm', faqs: [{ question: 'Câu hỏi Ecolink', answer: 'Trả lời Ecolink', enabled: true }] }
    assert.equal(withVerifiedProductContent(original).faqs, original.faqs)
    const html = renderProductInitialHtml(withVerifiedProductContent({ id, name: 'Sản phẩm' }))
    assert.match(html, /Nguồn tham khảo/)
  }
})

test('category HTML exposes one trail, escaped labels and one heading before React', () => {
  const trail = [
    { label: 'Trang chủ', to: '/' },
    { label: 'Kính hiển vi', to: '/kinh-hien-vi' },
    { label: 'Mẫu <A> & B' },
  ]
  const html = renderCategoryInitialHtml('Kính hiển vi Leica', 'Mô tả', [], [], null, '', [], false, true, trail)
  assert.equal(html.match(/<h1>/g)?.length, 1)
  assert.equal(html.match(/<nav /g)?.length, 1)
  assert.ok(html.includes('<nav aria-label="Breadcrumb"><a href="/">Trang chủ</a> / <a href="/kinh-hien-vi">Kính hiển vi</a> / <span aria-current="page">Mẫu &lt;A&gt; &amp; B</span></nav>'))
  assert.ok(html.includes('<h1>Kính hiển vi Leica</h1>'))
})
