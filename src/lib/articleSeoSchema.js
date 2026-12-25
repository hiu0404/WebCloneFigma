export function buildArticleSeoSchema(article, siteUrl = 'https://eco-link.vn') {
  const origin = new URL(siteUrl).origin
  const canonical = `${origin}/tin-tuc/${encodeURIComponent(article.slug)}`
  const published = /^\d{4}-\d{2}-\d{2}$/.test(String(article.publishedAt || ''))
    ? `${article.publishedAt}T00:00:00+07:00` : undefined
  const modifiedDate = new Date(article.updatedAt || article.createdAt || article.publishedAt)
  const modified = Number.isNaN(modifiedDate.getTime()) ? undefined : modifiedDate.toISOString()
  let image
  if (typeof article.imageUrl === 'string' && article.imageUrl.trim()) {
    try {
      const candidate = new URL(article.imageUrl, origin)
      if (['https:', 'http:'].includes(candidate.protocol)) image = candidate.href
    } catch { /* Articles without a valid image remain valid pages. */ }
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${canonical}#article`,
        headline: article.title,
        description: article.excerpt,
        mainEntityOfPage: { '@id': canonical },
        url: canonical,
        inLanguage: 'vi-VN',
        articleSection: article.category,
        author: { '@type': 'Organization', '@id': `${origin}/#organization`, name: 'Ecolink' },
        publisher: { '@type': 'Organization', '@id': `${origin}/#organization`, name: 'Ecolink' },
        ...(published ? { datePublished: published } : {}),
        ...(modified ? { dateModified: modified } : {}),
        ...(image ? { image } : {}),
        ...(article.sourceUrl && /^https?:\/\//i.test(article.sourceUrl) ? { citation: article.sourceUrl } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${canonical}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Tin tức', item: `${origin}/tin-tuc` },
          { '@type': 'ListItem', position: 3, name: article.title, item: canonical },
        ],
      },
    ],
  }
}
