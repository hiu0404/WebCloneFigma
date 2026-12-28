export const vitroPath = '/khang-the/khang-the-vitro'
export const vitroDossier = 'https://vitro.bio/wp-content/uploads/2026/07/IHQ-ANTIBODIES-FOR-USE-IN-VITROSTAINER_compressed-1.pdf'

export function sharingImage(path) {
  return path === vitroPath || path.startsWith(vitroPath + '/') || path === '/khang-the'
    ? '/assetsFull/vitro-antibody-hero-leica.png'
    : '/assetsFull/ecolink-building.png'
}

export function breadcrumbSchema(site, path, items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(({ label, to }, i) => ({
      '@type': 'ListItem', position: i + 1, name: label, item: new URL(to || path, site).href,
    })),
  }
}

export function vitroTrail(title) {
  return [
    { label: 'Trang chủ', to: '/' },
    { label: 'Kháng thể', to: '/khang-the' },
    { label: 'Kháng thể Vitro', to: vitroPath },
    ...(title ? [{ label: title }] : []),
  ]
}
