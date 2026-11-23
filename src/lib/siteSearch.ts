export function normalizeSiteSearch(value: string): string {
  return value.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLocaleLowerCase('vi')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function matchesSiteSearch(query: string, ...fields: Array<string | undefined>): boolean {
  const normalizedQuery = normalizeSiteSearch(query)
  if (!normalizedQuery) return true
  const haystack = normalizeSiteSearch(fields.filter(Boolean).join(' '))
  const compact = haystack.replace(/ /g, '')
  return normalizedQuery.split(/\s+/).every((term) => haystack.includes(term) || compact.includes(term))
}
