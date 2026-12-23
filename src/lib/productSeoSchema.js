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

export function buildProductSeoSchema(product, siteUrl, breadcrumbs = []) {
  const canonical = new URL(product.canonicalPath || `/san-pham/${encodeURIComponent(product.slug)}`, siteUrl).href
  const image = product.imageUrl ? new URL(product.imageUrl, siteUrl).href : undefined
  const page = {
    '@type': 'WebPage',
    '@id': canonical,
    name: product.name,
    description: product.seoDescription,
    url: canonical,
    mainEntity: { '@id': `${canonical}#product` },
    ...(image ? { primaryImageOfPage: { '@type': 'ImageObject', url: image } } : {}),
  }
  const productEntity = {
    '@type': 'Product',
    '@id': `${canonical}#product`,
    name: product.name,
    description: product.seoDescription,
    url: canonical,
    mainEntityOfPage: { '@id': canonical },
    ...(image ? { image: [image] } : {}),
    ...(product.sku ? { sku: product.sku } : {}),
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
