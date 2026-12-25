// Keep the schema used in server-rendered HTML and client navigation identical.
// Prices are not displayed on the detail page, so this page is not a public offer.

export function buildProductSeoTitle(name, customTitle, sku, brand, customName) {
  if (String(customTitle ?? '').trim()) return String(customTitle).trim()
  return `${buildProductHeading(name, sku, brand, customName)} | Ecolink`
}

function tokens(value) {
  return [...String(value || '').replace(/[®™]/g, '').normalize('NFKC').toLocaleLowerCase('vi').matchAll(/[\p{L}\p{N}]+/gu)]
    .map((match) => ({ text: match[0], start: match.index }))
}

function containsTokens(haystack, needle) {
  if (!needle.length) return false
  return haystack.some((_, index) => needle.every((part, offset) => haystack[index + offset]?.text === part.text))
}

export function buildProductHeading(name, model, brand, customName) {
  if (String(customName || '').trim()) return String(customName).trim()
  const heading = String(name || '').trim()
  const identifier = String(model || '').trim()
  const maker = String(brand || '').trim()
  const nameTokens = tokens(heading)
  const modelTokens = tokens(identifier)
  let withModel = heading
  if (modelTokens.length && !containsTokens(nameTokens, modelTokens)) {
    let shared = 0
    for (let count = Math.min(nameTokens.length, modelTokens.length); count > 0; count -= 1) {
      if (nameTokens.slice(-count).every((part, index) => part.text === modelTokens[index].text)) {
        shared = count
        break
      }
    }
    const suffix = shared ? identifier.slice(modelTokens[shared].start) : identifier
    withModel = `${heading} ${suffix}`.trim()
  }
  const headingTokens = tokens(withModel)
  const makerTokens = tokens(maker)
  const brandWord = makerTokens[0]?.text || ''
  const brandWordIsDistinctive = brandWord.length >= 4 || /^[A-Z]{2,4}\b/.test(maker)
  const alreadyNamed = containsTokens(headingTokens, makerTokens)
    || (brandWordIsDistinctive && containsTokens(headingTokens, makerTokens.slice(0, 1)))
  return maker && !alreadyNamed ? `${withModel} – ${maker}` : withModel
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
  const heading = buildProductHeading(product.name, product.model || product.sku, product.brand, product.seoName)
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
