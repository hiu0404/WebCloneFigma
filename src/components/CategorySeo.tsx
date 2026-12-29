import { cmsCategoryPath } from '../lib/publicCategoryPaths'
import { breadcrumbSchema } from '../lib/publicSeo'
import { useLocation } from 'react-router-dom'
import pageDescriptions from '../data/pageDescriptions.json'
import { categorySnippets } from '../data/category-snippets'
import { SeoHead } from './SeoHead'
import { SITE_NAME } from '../lib/seo'
import type { BreadcrumbItem } from './Breadcrumb'
import { categoryLandingCopy } from '../data/categoryLandingCopy'

type Props = { title: string; description?: string; canonical: string; image?: string; breadcrumbs: BreadcrumbItem[]; noindex?: boolean }

function categorySeoDescription(title: string, description?: string) {
  return (description?.replace(/\s+/g, ' ').trim() || `Danh mục ${title} tại Ecolink. Xem các sản phẩm đang được giới thiệu.`).slice(0, 160)
}

export function CategorySeo({ title, description, canonical, image, breadcrumbs, noindex }: Props) {
  // Keep the server metadata while the child category request is in flight.
  const { pathname } = useLocation()
  if (pathname.startsWith(canonical + '/') && pathname !== canonical + '/') return null
  const contentPath = cmsCategoryPath(canonical)
  const landing = categoryLandingCopy[contentPath]
  const fullTitle = landing?.seoTitle || `${title} | ${SITE_NAME}`
  const text = landing?.description || pageDescriptions[contentPath as keyof typeof pageDescriptions] || categorySeoDescription(title, description?.trim() || categorySnippets[contentPath])
  const site = typeof window === 'undefined' ? 'https://eco-link.vn' : window.location.origin
  return <SeoHead title={fullTitle} description={text} canonical={canonical} image={image} robots={noindex ? 'noindex,follow' : undefined} jsonLd={{
    '@context': 'https://schema.org', '@graph': [{
      '@type':'CollectionPage', '@id':site + canonical, name:title, url:site+canonical, isPartOf:{'@id':site+'/#website'},
    }, breadcrumbSchema(site, canonical, breadcrumbs)],
  }} />
}
