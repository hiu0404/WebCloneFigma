// Keep the schema used in server-rendered HTML and client navigation identical.
// Prices are not displayed on the detail page, so this page is not a public offer.

export function buildProductSeoTitle(name, customTitle, sku, brand) {
  if (String(customTitle ?? '').trim()) return String(customTitle).trim()
  const parts = [String(name ?? '').trim()]
  for (const value of [sku, brand]) {
    const text = String(value ?? '').trim()
    if (text && !parts.join(' ').toLocaleLowerCase('vi').includes(text.toLocaleLowerCase('vi'))) parts.push(text)
  }
  return `${parts.filter(Boolean).join(' ')} | Ecolink`
}

export function buildProductHeading(name, model, brand) {
  const heading = String(name || '').trim()
  const identifier = String(model || '').trim()
  const maker = String(brand || '').trim()
  const has = (value, text) => text.toLocaleLowerCase('vi').includes(value.toLocaleLowerCase('vi'))
  const withModel = identifier && !has(identifier, heading) ? `${heading} ${identifier}` : heading
  return maker && !has(maker, withModel) ? `${withModel} – ${maker}` : withModel
}

export function buildProductSeoDescription(name, description, customDescription) {
  const custom = String(customDescription || '').replace(/\s+/g, ' ').trim()
  if (custom) return custom.slice(0, 160)
  const productName = String(name || '').trim()
  const detail = String(description || '').replace(/\s+/g, ' ').trim()
  if (!detail) return `Thông tin sản phẩm ${productName} tại Ecolink.`.slice(0, 160)
  const prefix = productName && !detail.toLocaleLowerCase('vi').includes(productName.toLocaleLowerCase('vi'))
    ? `${productName}: ` : ''
  return `${prefix}${detail}`.slice(0, 160)
}

export function productSeoImageUrls(product, siteUrl) {
  const installationPhotos = Array.isArray(product.installationPhotos)
    ? product.installationPhotos.map((photo) => photo?.url)
    : []
  const candidates = [
    ...installationPhotos,
    product.imageUrl,
    ...(Array.isArray(product.imageUrls) ? product.imageUrls : []),
  ]
  return [...new Set(candidates.flatMap((value) => {
    if (typeof value !== 'string' || !value.trim()) return []
    try {
      const url = new URL(value.trim(), siteUrl)
      return ['https:', 'http:'].includes(url.protocol) ? [url.href] : []
    } catch { return [] }
  }))]
}

export function buildProductSeoSchema(product, siteUrl, breadcrumbs = []) {
  const canonical = new URL(product.canonicalPath || `/san-pham/${encodeURIComponent(product.slug)}`, siteUrl).href
  const heading = buildProductHeading(product.name, product.model || product.sku, product.brand)
  const images = productSeoImageUrls(product, siteUrl)
  const image = images[0]
  const page = {
    '@type': 'WebPage',
    '@id': canonical,
    name: heading,
    description: product.seoDescription,
    url: canonical,
    mainEntity: { '@id': `${canonical}#product` },
    isPartOf: { '@id': `${new URL(siteUrl).origin}/#website` },
    ...(image ? { primaryImageOfPage: { '@type': 'ImageObject', url: image } } : {}),
  }
  const productEntity = {
    '@type': 'Product',
    '@id': `${canonical}#product`,
    name: heading,
    description: product.seoDescription,
    url: canonical,
    mainEntityOfPage: { '@id': canonical },
    ...(image ? { image: images } : {}),
    ...(product.sku ? { sku: product.sku } : {}),
    ...(product.model ? { model: product.model } : {}),
    ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : {}),
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      page,
      productEntity,
      ...(breadcrumbs.length ? [{
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: item.name,
          item: new URL(item.path, siteUrl).href,
        })),
      }] : []),
    ],
  }
}
