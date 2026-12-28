import { readFileSync } from 'node:fs'

const editions = JSON.parse(readFileSync(new URL('./news-editions.json', import.meta.url), 'utf8'))

// Apply to public reads only. Editorial fields, the headline and the body remain CMS-owned.
export function publicEdition(article) {
  if (!article || !Object.hasOwn(editions, article.slug)) return article
  const entry = editions[article.slug]
  if (entry.id !== article.id) return article
  const editorial = { ...article.editorial }
  const result = { ...article, editorial }
  if (entry.image && article.imageUrl === entry.originalImage) {
    result.imageUrl = entry.image
    if (editorial.ogImage === entry.originalImage) editorial.ogImage = entry.image
  }
  if (entry.title === article.title && !editorial.heading) {
    if (entry.seoTitle && !editorial.seoTitle) editorial.seoTitle = entry.seoTitle
    if (entry.seoDescription && !editorial.seoDescription && entry.excerpt === article.excerpt) {
      editorial.seoDescription = entry.seoDescription
    }
  }
  return result
}
