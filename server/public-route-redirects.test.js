import assert from 'node:assert/strict'
import { test } from 'node:test'
import { legacyPublicRedirect, retiredPublicRoute } from './public-route-redirects.js'
import { cmsCategoryPath, publicCategoryPath } from '../src/lib/publicCategoryPaths.js'
import { publicLink } from '../src/lib/publicLinks.js'

test('old public category links keep their matching destination', () => {
  assert.equal(legacyPublicRedirect('/EquipmentPage'), '/giai-phau-benh')
  assert.equal(legacyPublicRedirect('/EquipmentPage/tissue-processing'), '/giai-phau-benh/may-xu-ly-mo-benh-pham')
  assert.equal(legacyPublicRedirect('/MicroscopePage/light-microscopes/upright'), '/kinh-hien-vi/kinh-hien-vi-quang-hoc/upright')
  assert.equal(legacyPublicRedirect('/ChemicalsPage/reagents'), '/hoa-chat/reagents')
  assert.equal(legacyPublicRedirect('/ContactPage'), '/lien-he')
  assert.equal(legacyPublicRedirect('/SupportService'), '/dich-vu-ho-tro')
  assert.equal(legacyPublicRedirect('/BrandPage'), '/hang-dai-dien')
  assert.equal(legacyPublicRedirect('/Trimmingtech'), '/giai-phau-benh/ban-phau-tich-benh-pham')
  assert.equal(legacyPublicRedirect('/GiamDinhADN'), '/giam-dinh-hinh-su/giam-dinh-adn')
  assert.equal(legacyPublicRedirect('/admin/products'), null)
  assert.equal(legacyPublicRedirect('/san-pham/example'), null)
  assert.equal(
    legacyPublicRedirect('/san-pham/may-dan-lamen-tu-dong-product-qz22b9zwuw5h'),
    '/san-pham/may-dan-lamen-tung-lam-ipi-pathoslide',
  )
})

test('legacy URLs reported by Search Console use the matching replacements', () => {
  assert.equal(legacyPublicRedirect('/PICC5FR2N'), '/hoi-suc-tich-cuc/picc-5fr-2n')
  assert.equal(legacyPublicRedirect('/san-pham/ihc-if-cish-fish-product-kvns9yu4lmqy'), '/san-pham/may-nhuom-hoa-mo-mien-dich-tu-dong-vitrostainer')
  assert.equal(legacyPublicRedirect('/san-pham/may-dan-lamen-tu-dong-product-beuvhzwx91j1'), '/san-pham/may-dan-lamen-tu-dong-ipi-pathomat')
  assert.equal(legacyPublicRedirect('/product-category/giam-dinh-khoa-hoc-ktqs/thiet-bi-giam-dinh-tai-lieu-chu-viet-tien-tem/'), '/giam-dinh-hinh-su/giam-dinh-tai-lieu-chu-viet-tien-tem')
  assert.equal(legacyPublicRedirect('/product-category/giai-phau-benh-vi-the-phap-y/thiet-bi-phan-tich-benh-pham/'), '/giam-dinh-vi-the-phap-y')
})

test('retired WordPress endpoints stay out of the index and preserve real search queries', () => {
  const route = (path, query = '') => retiredPublicRoute(path, new URLSearchParams(query))
  assert.deepEqual(route('/', 'wc-ajax=%%endpoint%%&elementor_page_id=65'), { status: 410 })
  assert.deepEqual(route('/', 's=%7Bsearch_term_string%7D'), { status: 410 })
  assert.deepEqual(route('/comments/feed/'), { status: 410 })
  assert.deepEqual(route('/thiet-bi-da-trien-khai/'), { status: 301, target: '/tin-tuc?chu-de=lap-dat' })
  assert.deepEqual(route('/thiet-bi-da-trien-khai/unknown-installation'), { status: 410 })
  assert.deepEqual(route('/', 's=lap+dat'), { status: 301, target: '/tim-kiem?q=lap+dat' })
  assert.equal(route('/', 'utm_source=test'), null)
  assert.equal(route('/tim-kiem', 'q=leica'), null)
})

test('catalog paths are reversible without changing product slugs or external links', () => {
  const before = '/kinh-hien-vi/light-microscopes/kinh-hien-vi-soi-noi'
  const after = '/kinh-hien-vi/kinh-hien-vi-quang-hoc/kinh-hien-vi-soi-noi'
  assert.equal(publicCategoryPath(before), after)
  assert.equal(cmsCategoryPath(after), before)
  assert.equal(legacyPublicRedirect(after), null)
  assert.equal(publicLink('/san-pham/ban-phau-tich-trimming-tech-150'), '/san-pham/ban-phau-tich-trimming-tech-150')
  assert.equal(publicLink('/san-pham/eosin-y-alcoholic-solution-0-5'), '/san-pham/dung-dich-eosin-y-trong-con-0-5')
  assert.equal(publicLink('https://vendor.example/giai-phau-benh/trimmingtech'), 'https://vendor.example/giai-phau-benh/trimmingtech')
  assert.equal(legacyPublicRedirect('//vendor.example/'), null)
  assert.equal(legacyPublicRedirect('/constructor'), null)
  assert.equal(legacyPublicRedirect('/Trimmingtech/?utm_source=test'), '/giai-phau-benh/ban-phau-tich-benh-pham?utm_source=test')
  assert.equal(legacyPublicRedirect('/PICC/picc-3f-1n'), '/hoi-suc-tich-cuc/picc-3f-1n')
  assert.equal(legacyPublicRedirect('/GiamDinhKhoaHocKyThuatHinhSu/giam-dinh-tai-lieu-chu-viet-tien-tem'), '/giam-dinh-hinh-su/giam-dinh-tai-lieu-chu-viet-tien-tem')
  assert.equal(legacyPublicRedirect('/giam-dinh-vi-the-phap-y?nhom=trimmingtech'), '/giam-dinh-vi-the-phap-y?nhom=ban-phau-tich-benh-pham')
})
