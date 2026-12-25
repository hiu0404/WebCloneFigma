import { productSeoImageUrls } from '../src/lib/productSeoSchema.js'

const categoryBases = {
  '/giai-phau-benh': 'equipment',
  '/vat-tu-tieu-hao': 'consumables',
  '/hoa-chat': 'chemicals',
  '/khang-the': 'antibodies',
  '/giam-dinh-hinh-su': 'forensic-science',
  '/hoi-suc-tich-cuc': 'intensive-care',
}

export function escapeSeoHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
  })[char])
}

function categoryDescription(category) {
  return (String(category.description || '').replace(/\s+/g, ' ').trim()
    || `Danh mục ${category.label} tại Ecolink. Xem các sản phẩm đang được giới thiệu.`).slice(0, 160)
}

export function resolvePublicCategorySeo(pathname, categories, microscopeCategories) {
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length < 2 || parts.length > 3) return null
  const base = `/${parts[0]}`

  if (base === '/kinh-hien-vi') {
    const active = microscopeCategories.filter((item) => item.status === 'active')
    const parent = active.find((item) => item.slug === parts[1] && !item.parentSlug)
    if (parts.length === 3) {
      const child = active.find((item) => item.slug === parts[2] && item.parentSlug === parts[1])
      if (child && parent) return { title: `${child.label} | Ecolink`, description: categoryDescription(child) }
      return { redirect: parent ? `${base}/${parent.slug}` : base }
    }
    if (parent) return { title: `${parent.label} | Ecolink`, description: categoryDescription(parent) }
    return { redirect: base }
  }

  const parentSlug = categoryBases[base]
  if (!parentSlug || parts.length !== 2) return null
  // This route has its own product-specific content and metadata.
  if (pathname === '/khang-the/khang-the-vitro') return null
  const parent = categories.find((item) => item.slug === parentSlug && item.status === 'active')
  const child = parent?.children?.find((item) => item.slug === parts[1] && item.status === 'active')
  if (!child) return { redirect: base }
  if (pathname === '/giai-phau-benh/laminating-machine') return {
    title: 'Máy dán lamen tự động cho giải phẫu bệnh, vi thể | Ecolink',
    description: 'Tìm máy dán lamen, máy dán lam kính tự động cho giải phẫu bệnh và giám định vi thể. Xem model, cách chọn theo số lam mỗi ca và yêu cầu tư vấn.',
  }
  return { title: `${child.label} | Ecolink`, description: categoryDescription(child) }
}

function newsContentHtml(content) {
  const blocks = String(content || '').split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean)
  return blocks.map((block) => {
    if (/^!\[[^\]]*\]\([^)]+\)$/.test(block)) return ''
    if (block.startsWith('## ')) return `<h2>${escapeSeoHtml(block.slice(3))}</h2>`
    const lines = block.split('\n')
    if (lines.every((line) => line.startsWith('- '))) {
      return `<ul>${lines.map((line) => `<li>${escapeSeoHtml(line.slice(2))}</li>`).join('')}</ul>`
    }
    return `<p>${escapeSeoHtml(block)}</p>`
  }).join('')
}

// Initial HTML contains the same public article text that React displays after loading.
// React replaces this markup when the client application starts.
export function renderNewsInitialHtml(article) {
  const pdf = String(article.attachmentUrl || '')
  const attachment = (pdf.startsWith('/') && !pdf.startsWith('//')) || /^https:\/\//i.test(pdf)
    ? `<p><a href="${escapeSeoHtml(pdf)}">Tải thông báo đính kèm (PDF)</a></p>` : ''
  return `<main class="seo-initial-article" style="max-width:960px;margin:32px auto;padding:0 24px;line-height:1.7"><nav><a href="/">Trang chủ</a> › <a href="/tin-tuc">Tin tức</a></nav><article><h1>${escapeSeoHtml(article.title)}</h1><p>${escapeSeoHtml(article.excerpt)}</p>${newsContentHtml(article.content)}${attachment}</article></main>`
}

export function renderNewsIndexInitialHtml(articles, requestedPage = 1, pageSize = 6) {
  const published = (Array.isArray(articles) ? articles : [])
    .filter((article) => article?.status === 'published' && article?.slug && article?.title)
  const totalPages = Math.max(1, Math.ceil(published.length / pageSize))
  const page = Math.min(Math.max(Number(requestedPage) || 1, 1), totalPages)
  const cards = published.slice((page - 1) * pageSize, page * pageSize)
    .map((article) => `<article style="padding:20px 0;border-bottom:1px solid #dbe7ed"><p>${escapeSeoHtml(article.category || 'Tin tức')} · ${escapeSeoHtml(article.publishedAt || '')}</p><h2><a href="/tin-tuc/${encodeURIComponent(article.slug)}">${escapeSeoHtml(article.title)}</a></h2><p>${escapeSeoHtml(article.excerpt || '')}</p></article>`)
    .join('')
  const pageHref = (value) => value === 1 ? '/tin-tuc' : `/tin-tuc?page=${value}`
  const pagination = totalPages > 1
    ? `<nav aria-label="Phân trang tin tức" style="display:flex;gap:20px;margin-top:24px">${page > 1 ? `<a href="${pageHref(page - 1)}">Trang trước</a>` : ''}${page < totalPages ? `<a href="${pageHref(page + 1)}">Trang sau</a>` : ''}</nav>` : ''
  return `<main class="seo-initial-news" style="max-width:1100px;margin:32px auto;padding:0 24px;line-height:1.7"><nav><a href="/">Trang chủ</a> › Tin tức</nav><h1>Tin tức và cập nhật từ Ecolink${page > 1 ? ` - Trang ${page}` : ''}</h1><p>Thông tin về thiết bị, sản phẩm và giải pháp do Ecolink giới thiệu.</p><section aria-label="Bài viết trang ${page}">${cards}</section>${pagination}</main>`
}

// The client replaces this public content after loading. It keeps the model and
// description available to crawlers before JavaScript or API requests complete.
export function renderProductInitialHtml(product, siteUrl = 'https://eco-link.vn') {
  const title = escapeSeoHtml(product.name)
  const summary = escapeSeoHtml(product.shortDescription || product.seoDescription || '')
  const description = newsContentHtml(product.description || '')
  const model = product.sku || product.model
  const image = String(product.imageUrl || '').trim()
  const safeImage = (image.startsWith('/') && !image.startsWith('//')) || /^https:\/\//i.test(image) ? image : ''
  const preferredImage = productSeoImageUrls(product, siteUrl)[0] || ''
  const additionalImage = preferredImage && preferredImage !== new URL(safeImage || '/', siteUrl).href ? preferredImage : ''
  const manufacturerUrl = String(product.manufacturerUrl || '').trim()
  const safeManufacturerUrl = /^https:\/\//i.test(manufacturerUrl) ? manufacturerUrl : ''
  const highlights = Array.isArray(product.highlights) ? product.highlights.filter(Boolean) : []
  const specs = String(product.specs || '').split('\n').map((line) => line.trim()).filter(Boolean)
  const identity = [product.brand, product.origin].filter(Boolean).map(escapeSeoHtml).join(' · ')
  return `<main class="seo-initial-product" style="max-width:960px;margin:32px auto;padding:0 24px;line-height:1.7"><nav><a href="/">Trang chủ</a> › <a href="/san-pham">Sản phẩm</a></nav><article><h1>${title}</h1>${model ? `<p>Model: ${escapeSeoHtml(model)}</p>` : ''}${identity ? `<p>${identity}</p>` : ''}${safeImage ? `<img src="${escapeSeoHtml(safeImage)}" alt="${title}" style="display:block;max-width:360px;max-height:280px;object-fit:contain" fetchpriority="high">` : ''}${summary ? `<p>${summary}</p>` : ''}${highlights.length ? `<h2>Điểm nổi bật</h2><ul>${highlights.map((item) => `<li>${escapeSeoHtml(item)}</li>`).join('')}</ul>` : ''}${description ? `<h2>Mô tả sản phẩm</h2>${description}` : ''}${specs.length ? `<h2>Thông số kỹ thuật</h2><ul>${specs.map((line) => `<li>${escapeSeoHtml(line)}</li>`).join('')}</ul>` : ''}${additionalImage ? `<h2>Hình ảnh lắp đặt thực tế</h2><img src="${escapeSeoHtml(additionalImage)}" alt="${title} tại vị trí lắp đặt" style="display:block;max-width:360px;max-height:280px;object-fit:contain" loading="lazy">` : ''}${safeManufacturerUrl ? `<p><a href="${escapeSeoHtml(safeManufacturerUrl)}" rel="noopener noreferrer">Thông tin từ nhà sản xuất</a></p>` : ''}</article><p><a href="/lien-he">Liên hệ tư vấn và yêu cầu báo giá</a></p></main>`
}

export function renderCategoryInitialHtml(title, description, products = []) {
  const links = (Array.isArray(products) ? products : [])
    .filter((product) => product?.name && /^\/(?:san-pham|khang-the)\/[^/]/.test(product.href || ''))
    .map((product) => `<li><a href="${escapeSeoHtml(product.href)}">${escapeSeoHtml(product.name)}</a></li>`)
    .join('')
  return `<main class="seo-initial-category" style="max-width:960px;margin:32px auto;padding:0 24px;line-height:1.7"><nav><a href="/">Trang chủ</a> › <a href="/san-pham">Sản phẩm</a></nav><h1>${escapeSeoHtml(title)}</h1><p>${escapeSeoHtml(description)}</p>${links ? `<section aria-label="Sản phẩm trong danh mục"><h2>Sản phẩm</h2><ul>${links}</ul></section>` : ''}</main>`
}
