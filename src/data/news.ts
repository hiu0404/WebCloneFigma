import { publicLink } from '../lib/publicLinks'
import type { Editorial, Relations } from '../lib/editorial'
export type NewsStatus = 'draft' | 'published'

export type NewsArticle = {
  editorial?: Editorial
  related?: Relations
  id: string
  slug: string
  title: string
  category: string
  excerpt: string
  content: string
  imageUrl: string
  sourceUrl: string
  attachmentUrl?: string
  attachmentPreviewUrl?: string
  relatedProductUrl: string
  linkUrl: string
  status: NewsStatus
  publishedAt: string
  featured: boolean
  createdAt: number
  updatedAt: number
}

export type NewsInput = Pick<NewsArticle,
  'editorial' | 'slug' | 'title' | 'category' | 'excerpt' | 'content' | 'imageUrl' |
  'sourceUrl' | 'attachmentUrl' | 'attachmentPreviewUrl' | 'relatedProductUrl' | 'linkUrl' | 'status' | 'publishedAt' | 'featured'
>

export function newsHref(article: NewsArticle): string {
  const path = `/tin-tuc/${article.slug}`
  const url = article.linkUrl && publicLink(article.linkUrl)
  return url && url !== 'https://eco-link.vn' + path ? url : path
}

export function newsDate(date: string): string {
  const [year, month, day] = date.split('-')
  return year && month && day ? `${day}/${month}/${year}` : date
}
