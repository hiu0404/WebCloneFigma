// The preview belongs exclusively to this published scan. A replacement PDF
// or an editor-provided preview takes precedence without changing CMS records.
export function attachmentPreview(article) {
  if (article.attachmentPreviewUrl) return article.attachmentPreviewUrl
  if (article.attachmentUrl === '/uploads/1798181125181_Scan_0012.pdf' &&
      article.slug === 'thong-bao-thu-hoi-ban-cong-bo-tieu-chuan-ap-dung-thiet-bi-y-te-loai-a') {
    return '/notices/2412-2026-scan-preview.png'
  }
}

export function buildArticleSeoSchema(article, siteUrl = 'https://eco-link.vn') {
  const origin = new URL(siteUrl).origin
  const canonical = `${origin}/tin-tuc/${encodeURIComponent(article.slug)}`
  const fields = article.editorial || {}
  const headline = fields.heading || article.title
  const person = (name, role) => ({ '@type':'Person', name, ...(role ? { jobTitle:role } : {}) })
  const published = /^\d{4}-\d{2}-\d{2}$/.test(String(article.publishedAt || ''))
    ? `${article.publishedAt}T00:00:00+07:00` : undefined
  const modifiedDate = new Date(article.publicModifiedAt || article.updatedAt || article.createdAt || article.publishedAt)
  const modified = Number.isNaN(modifiedDate.getTime()) ? undefined : modifiedDate.toISOString()
  let image
  const source = article.imageUrl || attachmentPreview(article) || fields.ogImage
  if (typeof source === 'string' && source.trim()) {
    try {
      const candidate = new URL(source, origin)
      if (['https:', 'http:'].includes(candidate.protocol)) image = candidate.href
    } catch { /* Articles without a valid image remain valid pages. */ }
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Article',
        '@id': `${canonical}#article`,
        headline,
        description: fields.seoDescription || article.excerpt,
        mainEntityOfPage: { '@id': canonical },
        url: canonical,
        inLanguage: 'vi-VN',
        articleSection: article.category,
        author: fields.author ? person(fields.author, fields.authorRole) : { '@type': 'Organization', '@id': `${origin}/#organization`, name: 'Ecolink' },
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
          { '@type': 'ListItem', position: 3, name: headline, item: canonical },
        ],
      },
      {
        '@type':'WebPage', '@id':canonical, url:canonical, name:headline,
        isPartOf:{ '@id': origin + '/#website' }, mainEntity:{ '@id': canonical + '#article' },
        ...(fields.reviewer ? { reviewedBy:person(fields.reviewer,fields.reviewerRole) } : {}),
      },
    ],
  }
}
