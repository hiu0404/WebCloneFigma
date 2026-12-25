export type SeoArticleInput = {
  slug: string
  title: string
  excerpt: string
  category: string
  publishedAt?: string
  createdAt?: number
  updatedAt?: number
  imageUrl?: string
  sourceUrl?: string
}

export function buildArticleSeoSchema(article: SeoArticleInput, siteUrl?: string): Record<string, unknown>
