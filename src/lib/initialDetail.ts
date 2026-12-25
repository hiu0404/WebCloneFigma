// Only a direct page load has initial data. A different SPA route always uses its API.
export function initialDetail<T>(kind: 'article' | 'product' | 'category-guide', slug?: string): T | null {
  const element = document.getElementById('ecolink-detail')
  if (!element || !slug || element.dataset.kind !== kind) return null
  try {
    const data = JSON.parse(element.textContent || '')
    return data.slug === slug ? data as T : null
  } catch { return null }
}
