export type Editorial = {
  noindex?: boolean
  imageAlt?: string
  ogImage?: string
  suppressFaq?: boolean
  disableSuggestions?: boolean
  productIds?: string[]
  articleIds?: string[]
  author?: string
  authorRole?: string
  reviewer?: string
  reviewerRole?: string
  heading?: string
  seoTitle?: string
  seoDescription?: string
}

type RelatedLink = { id: string; name: string; href: string; imageUrl?: string }
export type Relations = { categories?: RelatedLink[]; products: RelatedLink[]; articles: RelatedLink[] }
