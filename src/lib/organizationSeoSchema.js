export function buildOrganizationSeoSchema(siteUrl = 'https://eco-link.vn') {
  const origin = new URL(siteUrl).origin
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${origin}/#organization`,
    name: 'Ecolink',
    legalName: 'Công ty Cổ phần Đầu tư và Phát triển ECOLINK',
    url: origin,
    logo: `${origin}/assetsFull/logo-trang%203.png`,
    email: 'info.ecolinkvn@gmail.com',
    telephone: '+84812119668',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Số 67, Ngõ 281, Phố Đội Cấn',
      addressLocality: 'Hà Nội',
      addressCountry: 'VN',
    },
  }
}

export function buildWebsiteSeoSchema(siteUrl = 'https://eco-link.vn') {
  const origin = new URL(siteUrl).origin
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: 'Ecolink',
    url: `${origin}/`,
    inLanguage: 'vi-VN',
    publisher: { '@id': `${origin}/#organization` },
  }
}
