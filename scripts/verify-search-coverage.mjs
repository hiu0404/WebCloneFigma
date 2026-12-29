import assert from 'node:assert/strict'

const base = new URL(process.argv[2])
assert.ok(base.origin === 'https://eco-link.vn' || (base.protocol === 'http:' && base.hostname === '127.0.0.1'))
const request = (path) => fetch(new URL(path, base), { redirect: 'manual', signal: AbortSignal.timeout(20000) })

const sitemap = await request('/sitemap.xml')
assert.equal(sitemap.status, 200)
const locs = new Set([...((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g))].map((item) => item[1]))
const redirects = [
  ['/thiet-bi-da-trien-khai', '/tin-tuc?chu-de=lap-dat', false],
  ['/PICC5FR2N', '/hoi-suc-tich-cuc/picc-5fr-2n', false],
  ['/san-pham/ihc-if-cish-fish-product-kvns9yu4lmqy', '/san-pham/may-nhuom-hoa-mo-mien-dich-tu-dong-vitrostainer', true],
  ['/san-pham/may-dan-lamen-tu-dong-product-beuvhzwx91j1', '/san-pham/may-dan-lamen-tu-dong-ipi-pathomat', true],
  ['/product-category/giam-dinh-khoa-hoc-ktqs/thiet-bi-giam-dinh-tai-lieu-chu-viet-tien-tem/', '/giam-dinh-hinh-su/giam-dinh-tai-lieu-chu-viet-tien-tem', false],
  ['/product-category/giai-phau-benh-vi-the-phap-y/thiet-bi-phan-tich-benh-pham/', '/giam-dinh-vi-the-phap-y', true],
  ['/?s=leica', '/tim-kiem?q=leica', false],
]
for (const [source, target, indexable] of redirects) {
  const response = await request(source)
  assert.equal(response.status, 301, source)
  assert.equal(new URL(response.headers.get('location'), base).href, new URL(target, base).href, source)
  assert.ok(!locs.has(new URL(source, base).href), source)
  await response.body?.cancel()
  const destination = await request(target)
  assert.equal(destination.status, 200, target)
  assert.equal(/noindex/i.test(destination.headers.get('x-robots-tag') || ''), !indexable, target)
  assert.equal(locs.has(new URL(target, base).href), indexable, target)
  const html = await destination.text()
  if (indexable) assert.ok(html.includes(`<link rel="canonical" href="${new URL(target, base).href}">`), target)
  if (source === '/thiet-bi-da-trien-khai') {
    assert.match(html, /<h1>Hình ảnh lắp đặt và bàn giao thiết bị<\/h1>/)
    assert.match(html, /<h2><a href="\/tin-tuc\/[^"]+">[^<]*(?:lắp đặt|bàn giao)/i)
  }
}

const gone = ['/comments/feed/', '/?wc-ajax=%%endpoint%%&elementor_page_id=65', '/?s=%7Bsearch_term_string%7D']
for (const path of gone) {
  const response = await request(path)
  assert.equal(response.status, 410, path)
  assert.match(response.headers.get('x-robots-tag') || '', /noindex/i, path)
  await response.body?.cancel()
}
console.log('SEARCH_COVERAGE_OK', 'DIRECT_301', redirects.length, 'RETIRED_410', gone.length, 'SITEMAP', locs.size)
