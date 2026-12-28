export type SeoArticleInput = {
  editorial?: import('./editorial').Editorial
  slug: string
  title: string
  excerpt: string
  category: string
  publishedAt?: string
  publicModifiedAt?: string | null
  createdAt?: number
  updatedAt?: number
  imageUrl?: string
  attachmentUrl?: string
  attachmentPreviewUrl?: string
  sourceUrl?: string
}

export function attachmentPreview(article: SeoArticleInput): string | undefined
export function buildArticleSeoSchema(article: SeoArticleInput, siteUrl?: string): Record<string, unknown>
