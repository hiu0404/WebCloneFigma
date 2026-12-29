import { publicCode } from './catalogDisplay.js'
// Keep the schema used in server-rendered HTML and client navigation identical.
// Prices are not displayed on the detail page, so this page is not a public offer.

export function buildProductSeoTitle(name, customTitle, sku, brand, customName) {
  if (String(customTitle ?? '').trim()) return String(customTitle).trim()
  return `${buildProductHeading(name, sku, brand, customName)} | Ecolink`
}

function tokens(value) {
  return [...String(value || '').matchAll(/[\p{L}\p{N}]+/gu)]
    .map((match) => ({ text: match[0].normalize('NFKC').toLocaleLowerCase('vi'), start: match.index }))
}

function containsTokens(haystack, needle) {
  if (!needle.length) return false
  const target = needle.map(part => part.text).join('')
  return haystack.some((_, index) => {
    let value = ''
    for (const token of haystack.slice(index)) {
      value += token.text
      if (value === target) return true
      if (!target.startsWith(value)) break
    }
    return false
  })
}

export function buildProductHeading(name, model, brand, customName) {
  if (String(customName || '').trim()) return String(customName).trim()
  const heading = String(name || '').trim()
  const identifier = publicCode(model)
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
    const partial = nameTokens.at(-1)?.text
    const compact = modelTokens.map(t=>t.text).join('')
    if (shared) {
      const suffix = identifier.slice(modelTokens[shared].start)
      const separator = identifier.slice(0, modelTokens[shared].start).match(/[-–—/]+$/)?.[0] || ' '
      withModel = heading + separator + suffix
    }
    else if (partial?.length >= 4 && compact.startsWith(partial) && /^\d/.test(compact.slice(partial.length)))
      withModel = heading.slice(0, nameTokens.at(-1).start) + identifier
    else withModel = (heading + ' ' + identifier).trim()
  }
  const headingTokens = tokens(withModel)
  const makerTokens = tokens(maker)
  const brandWord = makerTokens[0]?.text || ''
  const brandWordIsDistinctive = brandWord.length >= 4 || /^[A-Z]{2,4}\b/.test(maker)
  const alreadyNamed = containsTokens(headingTokens, makerTokens)
    || (brandWordIsDistinctive && containsTokens(headingTokens, makerTokens.slice(0, 1)))
  return maker && !alreadyNamed ? `${withModel} – ${maker}` : withModel
}

function conciseDescription(text) {
  if (text.length <= 160) return text
  const cut = text.slice(0, 159)
  const sentence = cut.match(/^(.{70,}[.!?])\s/u)
  if (sentence) return sentence[1]
  const words = cut.replace(/\s+\S*$/u, '').replace(/[\s,;:–-]+$/u, '')
  return (words === cut ? cut.replace(/[\uD800-\uDBFF]$/, '') : words) + '…'
}

export function buildProductSeoDescription(name, description, customDescription) {
  const custom = String(customDescription || '').replace(/\s+/g, ' ').trim()
  if (custom) return conciseDescription(custom)
  const productName = String(name || '').trim()
  const detail = String(description || '').replace(/\s+/g, ' ').trim()
  if (!detail) return conciseDescription(`Thông tin sản phẩm ${productName} tại Ecolink.`)
  const prefix = productName && !detail.toLocaleLowerCase('vi').includes(productName.toLocaleLowerCase('vi'))
    ? `${productName}: ` : ''
  return conciseDescription(prefix + detail)
}

export function productSeoImageUrls(product, siteUrl) {
  const installationPhotos = Array.isArray(product.installationPhotos)
    ? product.installationPhotos.map((photo) => photo?.url)
    : []
  const candidates = [
    ...(product.guide ? [product.imageUrl] : []),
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
    name: breadcrumbs.at(-1)?.name === product.name ? product.name : heading,
    description: product.seoDescription,
    url: canonical,
    mainEntityOfPage: { '@id': canonical },
    ...(image ? { image: images } : {}),
    ...(product.guide ? {
      manufacturer: { '@type':'Organization', name:product.guide.manufacturer },
      category: product.guide.category,
      ...(product.guide.mpn ? { mpn:product.guide.mpn } : {}),
      additionalProperty: product.guide.specs.slice(2).map(([name,value]) => ({ '@type':'PropertyValue', name, value })),
    } : {}),
    ...((!product.guide || product.guide.includeSku) && publicCode(product.sku) ? { sku: publicCode(product.sku) } : {}),
    ...(publicCode(product.model) ? { model: publicCode(product.model) } : {}),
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
