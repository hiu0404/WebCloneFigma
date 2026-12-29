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
}

// Google still shows this former product URL. Its indexed description names
// IPI Pathoslide, which now has a dedicated canonical product page.
const legacyProductPages = {
  '/san-pham/eosin-y-alcoholic-solution-0-5': '/san-pham/dung-dich-eosin-y-trong-con-0-5',
  '/san-pham/benh-truyen-nhiem': '/khang-the/khang-the-vitro/benh-truyen-nhiem',
  '/san-pham/benh-ly-phoi-va-mang-phoi': '/khang-the/khang-the-vitro/benh-ly-phoi-mang-phoi',
  '/san-pham/may-dan-lamen-tu-dong-product-qz22b9zwuw5h': '/san-pham/may-dan-lamen-tung-lam-ipi-pathoslide',
}

export function publicProductSlug(slug) {
  if (slug === 'eosin-y-alcoholic-solution-0-5') return 'dung-dich-eosin-y-trong-con-0-5'
  return slug
}

function legacyPublicPath(pathname) {
  const legacyProduct = legacyProductPages[pathname.toLowerCase()]
  if (legacyProduct) return legacyProduct
  const segments = pathname.split('/').filter(Boolean)
  const base = Object.hasOwn(legacyPublicBases, segments[0]?.toLowerCase()) ? legacyPublicBases[segments[0].toLowerCase()] : null
  if (base) return `${base}${segments.length > 1 ? `/${segments.slice(1).join('/')}` : ''}`
  return segments.length === 1 ? (Object.hasOwn(legacyCategoryPages, segments[0]?.toLowerCase()) ? legacyCategoryPages[segments[0].toLowerCase()] : null) : null
}

export function publicLink(href) {
  const parsed = /^(https?:\/\/(?:www\.)?eco-link\.vn)?(\/(?!\/)[^?#]*)(\?[^#]*)?(#.*)?$/i.exec(href)
  if (!parsed) return href
  const [, origin, pathname, query = '', hash = ''] = parsed
  const clean = pathname.replace(/\/+$/, '') || '/'
  const path = publicCategoryPath(legacyPublicPath(clean) || clean)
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
