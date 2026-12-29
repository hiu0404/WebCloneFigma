export const installationNewsPath = '/tin-tuc?chu-de=lap-dat'
export const installationNewsHeading = 'Hình ảnh lắp đặt và bàn giao thiết bị'
export const installationNewsDescription = 'Xem các bài viết và hình ảnh Ecolink đã công bố về lắp đặt, bàn giao và hướng dẫn sử dụng thiết bị.'

function normalizeNewsSearch(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLocaleLowerCase('vi').trim()
}

export function filterNewsListing(articles, params) {
  const installations = params.get('chu-de') === 'lap-dat'
  const categoryParam = params.get('category')
  const category = articles.some(article => article.category === categoryParam) ? categoryParam : null
  const query = normalizeNewsSearch(params.get('q') || '')
  return articles.filter(article => {
    if (installations && !/\b(?:lap dat|ban giao)\b/.test(normalizeNewsSearch(article.title))) return false
    if (category && article.category !== category) return false
    return !query || normalizeNewsSearch(`${article.title} ${article.category} ${article.excerpt}`).includes(query)
  })
}

export function newsListingHref(page, params = new URLSearchParams()) {
  const next = new URLSearchParams(params)
  if (page > 1) next.set('page', String(page))
  else next.delete('page')
  const query = next.toString()
  return query ? '/tin-tuc?' + query : '/tin-tuc'
}
