import { matchesSiteSearch } from './siteSearch'

const featuredTerms = ['B-PRO450', 'VX504', 'Ivesta 3']

export function selectSearchRecommendations<T extends { id: string; imageUrl?: string }>(
  items: T[],
  history: string[],
  fields: (item: T) => string[],
): T[] {
  const available = items.filter((item) => !!item.imageUrl)
  const selected: T[] = []

  for (const term of [...history.slice(0, 2), ...featuredTerms]) {
    const match = available.find((item) =>
      !selected.some((chosen) => chosen.id === item.id) && matchesSiteSearch(term, ...fields(item)),
    )
    if (match) selected.push(match)
    if (selected.length === 3) return selected
  }

  for (const item of available) {
    if (!selected.some((chosen) => chosen.id === item.id)) selected.push(item)
    if (selected.length === 3) break
  }
  return selected
}
