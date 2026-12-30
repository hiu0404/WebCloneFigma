import { publicCategoryPath, publicEquipmentSlug } from './publicCategoryPaths.js'

const legacyPublicBases = {
  equipmentpage: '/giai-phau-benh', giamdinhkhoahocthuathinhsu: '/giam-dinh-hinh-su',
  giamdinhkhoahockythuathinhsu: '/giam-dinh-hinh-su',
  microscopepage: '/kinh-hien-vi', chemicalspage: '/hoa-chat', antibodiespage: '/khang-the',
  picc: '/hoi-suc-tich-cuc', supportservice: '/dich-vu-ho-tro', contactpage: '/lien-he',
  brandpage: '/hang-dai-dien',
}

const legacyCategoryPages = {
  trimmingtech: '/giai-phau-benh/trimmingtech', tissueprocessing: '/giai-phau-benh/tissue-processing',
  scaning: '/giai-phau-benh/scaning', lasercassette: '/giai-phau-benh/laser-cassette',
  immunohistochemistry: '/giai-phau-benh/immunohistochemistry', dyeingmachine: '/giai-phau-benh/dyeing-machine',
  cuttingmachine: '/giai-phau-benh/cutting-machine', casting: '/giai-phau-benh/casting',
  dryingtable: '/giai-phau-benh/drying-table', tissuetension: '/giai-phau-benh/tissue-tension',
  laminatingmachine: '/giai-phau-benh/laminating-machine',
  giamdinhtruyenthongcohocsungdan: '/giam-dinh-hinh-su/giam-dinh-truyen-thong-co-hoc-sung-dan',
  giamdinhtailieuchuviettientem: '/giam-dinh-hinh-su/giam-dinh-tai-lieu-chu-viet-tien-tem',
  laserslide: '/giai-phau-benh/may-in-lam-kinh',
  giamdinhsinhhoc: '/giam-dinh-hinh-su/giam-dinh-sinh-hoc', giamdinhadn: '/giam-dinh-hinh-su/giam-dinh-adn',
  picc5fr2n: '/hoi-suc-tich-cuc/picc-5fr-2n',
}

const legacyExactPaths = {
  '/san-pham/eosin-y-alcoholic-solution-0-5': '/san-pham/dung-dich-eosin-y-trong-con-0-5',
  '/san-pham/benh-truyen-nhiem': '/khang-the/khang-the-vitro/benh-truyen-nhiem',
  '/san-pham/benh-ly-phoi-va-mang-phoi': '/khang-the/khang-the-vitro/benh-ly-phoi-mang-phoi',
  '/san-pham/may-dan-lamen-tu-dong-product-qz22b9zwuw5h': '/san-pham/may-dan-lamen-tung-lam-ipi-pathoslide',
  '/san-pham/may-dan-lamen-tu-dong-product-beuvhzwx91j1': '/san-pham/may-dan-lamen-tu-dong-ipi-pathomat',
  '/san-pham/ihc-if-cish-fish-product-kvns9yu4lmqy': '/san-pham/may-nhuom-hoa-mo-mien-dich-tu-dong-vitrostainer',
  '/product-category/giam-dinh-khoa-hoc-ktqs/thiet-bi-giam-dinh-tai-lieu-chu-viet-tien-tem': '/giam-dinh-hinh-su/giam-dinh-tai-lieu-chu-viet-tien-tem',
  '/product-category/giai-phau-benh-vi-the-phap-y/thiet-bi-phan-tich-benh-pham': '/giam-dinh-vi-the-phap-y',
}

export function publicProductSlug(slug) {
  if (slug === 'eosin-y-alcoholic-solution-0-5') return 'dung-dich-eosin-y-trong-con-0-5'
  return slug
}

function legacyPublicPath(pathname) {
  const exact = legacyExactPaths[pathname.toLowerCase()]
  if (exact) return exact
  const segments = pathname.split('/').filter(Boolean)
  const base = Object.hasOwn(legacyPublicBases, segments[0]?.toLowerCase()) ? legacyPublicBases[segments[0].toLowerCase()] : null
  if (base) return `${base}${segments.length > 1 ? `/${segments.slice(1).join('/')}` : ''}`
  return segments.length === 1 ? (Object.hasOwn(legacyCategoryPages, segments[0]?.toLowerCase()) ? legacyCategoryPages[segments[0].toLowerCase()] : null) : null
}

const categoryRedirects=typeof document==='undefined' ? {} :
  JSON.parse(document.getElementById('category-redirects')?.textContent || '{}')

export function publicLink(href) {
  const parsed = /^(https?:\/\/(?:www\.)?eco-link\.vn)?(\/(?!\/)[^?#]*)(\?[^#]*)?(#.*)?$/i.exec(href)
  if (!parsed) return href
  const [, origin, pathname, query = '', hash = ''] = parsed
  const clean = pathname.replace(/\/+$/, '') || '/'
  const original = publicCategoryPath(legacyPublicPath(clean) || clean)
  const path = categoryRedirects[original] || original
  let search = query
  if (path === '/giam-dinh-vi-the-phap-y' && query) {
    const params = new URLSearchParams(query)
    const group = params.get('nhom')
    if (group && publicEquipmentSlug(group) !== group) {
      params.set('nhom', publicEquipmentSlug(group))
      search = '?' + params.toString()
    }
  }
  return (origin ? 'https://eco-link.vn' : '') + path + search + hash
}
