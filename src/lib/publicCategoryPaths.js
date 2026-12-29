// Public slugs. CMS IDs and category slugs remain stable for products and saved guides.
export const equipmentPublicSlugs = Object.freeze({
  "trimmingtech": "ban-phau-tich-benh-pham",
  "tissue-processing": "may-xu-ly-mo-benh-pham",
  "tissue-tension": "be-cang-mo",
  "casting": "may-duc-mo-benh-pham",
  "drying-table": "ban-say-tieu-ban",
  "immunohistochemistry": "may-nhuom-hoa-mo-mien-dich",
  "laminating-machine": "may-dan-lamen-tu-dong",
  "laser-cassette": "may-in-cassette",
  "scaning": "may-quet-tieu-ban-ky-thuat-so",
  "cutting-machine": "may-cat-lat-mo",
  "dyeing-machine": "may-nhuom-tieu-ban"
})

const microscopePublicSlugs = Object.freeze({
  'light-microscopes': 'kinh-hien-vi-quang-hoc',
  'digital-microscopes': 'kinh-hien-vi-ky-thuat-so',
})

function categoryPath(path, inverse) {
  const match = /^(\/[^/?#]+)\/([^/?#]+)(.*)$/.exec(path)
  if (!match) return path
  const [, base, slug, rest] = match
  const slugs = base === '/giai-phau-benh' ? equipmentPublicSlugs
    : base === '/kinh-hien-vi' ? microscopePublicSlugs : null
  if (!slugs || (base === '/giai-phau-benh' && rest.startsWith('/'))) return path
  const mapped = inverse
    ? Object.keys(slugs).find(key => slugs[key] === slug)
    : Object.hasOwn(slugs, slug) ? slugs[slug] : undefined
  return mapped ? base + '/' + mapped + rest : path
}

export function publicCategoryPath(path) {
  return categoryPath(path, false)
}

export function cmsCategoryPath(path) {
  return categoryPath(path, true)
}

export function cmsEquipmentSlug(slug) {
  return Object.keys(equipmentPublicSlugs).find(key => equipmentPublicSlugs[key] === slug) || slug
}

export function publicEquipmentSlug(slug) {
  return Object.hasOwn(equipmentPublicSlugs, slug) ? equipmentPublicSlugs[slug] : slug
}
