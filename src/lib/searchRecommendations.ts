import { normalizeSiteSearch } from './siteSearch'

const featuredTerms = ['US-100', 'UC-600', 'VX504', 'VitroStainer 42']

export function selectSearchRecommendations<T extends { id: string; imageUrl?: string }>(
  items: T[],
  fields: (item: T) => string[],
): T[] {
  const available = items.filter((item) => !!item.imageUrl)
  return featuredTerms.flatMap((term) => {
    const normalizedTerm = normalizeSiteSearch(term)
    const match = available.find((item) => fields(item).some((field) => normalizeSiteSearch(field) === normalizedTerm))
    return match ? [match] : []
  })
}
