import { scopeNavigation } from './leica.js'
import { scopeModel } from '../src/lib/microscopeCatalog.js'
import { cmsCategoryPath } from '../src/lib/publicCategoryPaths.js'
import fs from 'node:fs'
import { attachmentPreview } from '../src/lib/articleSeoSchema.js'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MicroscopeApplications } from '../src/lib/MicroscopeApplications.js'
import { GuideHeading, ProductGuide } from '../src/lib/ProductGuide.js'
import { PrivacySections } from '../src/data/privacyContent.js'
import { histologyPath, histologyLabel } from '../src/data/forensicHistology.js'
import { categorySnippets } from '../src/data/category-snippets.js'
import { newsPages, documentLabel } from '../src/lib/catalogDisplay.js'
import { buildProductHeading, productSeoImageUrls } from '../src/lib/productSeoSchema.js'
import { productFaqs } from '../src/lib/productFaqContent.js'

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

function categoryDescription(category, path) {
  return (String(category.description || '').replace(/\s+/g, ' ').trim()
    || categorySnippets[path] || `Danh mục ${category.label} tại Ecolink. Xem các sản phẩm đang được giới thiệu.`).slice(0, 160)
}

export function resolvePublicCategorySeo(pathname, categories, microscopeCategories) {
  pathname = cmsCategoryPath(pathname)
  const parts = pathname.split('/').filter(Boolean)
  if (parts.length < 2 || parts.length > 3) return null
  const base = `/${parts[0]}`

  if (base === '/kinh-hien-vi') {
    const active = microscopeCategories.filter((item) => item.status === 'active')
    const parent = active.find((item) => item.slug === parts[1] && !item.parentSlug)
    if (parts.length === 3) {
      const child = active.find((item) => item.slug === parts[2] && item.parentSlug === parts[1])
      if (child && parent) return { title: `${child.label} | Ecolink`, description: categoryDescription(child, pathname) }
      return { redirect: parent ? `${base}/${parent.slug}` : base }
    }
    if (parent) return { title: `${parent.label} | Ecolink`, description: categoryDescription(parent, pathname) }
    return { redirect: base }
  }

  const parentSlug = categoryBases[base]
  if (!parentSlug || parts.length !== 2) return null
  // This route has its own product-specific content and metadata.
  if (pathname === '/khang-the/khang-the-vitro') return null
  const parent = categories.find((item) => item.slug === parentSlug && item.status === 'active')
  const child = parent?.children?.find((item) => item.slug === parts[1] && item.status === 'active')
  if (!child && parentSlug === 'intensive-care') {
    const nested = parent?.children?.filter(c=>c.status === 'active').flatMap(c=>c.children || [])
      .find(c=>c.slug === parts[1] && c.status === 'active')
    if (nested) return { title: nested.label + ' | Ecolink', description:categoryDescription(nested, pathname) }
  }
  if (!child) return { redirect: base }
  if (pathname === '/giai-phau-benh/laminating-machine') return {
    title: 'Máy dán lamen tự động cho giải phẫu bệnh, vi thể | Ecolink',
    description: 'Tìm máy dán lamen, máy dán lam kính tự động cho giải phẫu bệnh và giám định vi thể. Xem model, cách chọn theo số lam mỗi ca và yêu cầu tư vấn.',
  }
  return { title: `${child.label} | Ecolink`, description: categoryDescription(child, pathname) }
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
  const preview = attachmentPreview(article)
  const previewHtml = /^\/(?!\/)/.test(preview || '') ? `<img src="${escapeSeoHtml(preview)}" loading="lazy" style="max-width:100%;height:auto" alt="${escapeSeoHtml(article.title)}">` : ''
  const attachment = (pdf.startsWith('/') && !pdf.startsWith('//')) || /^https:\/\//i.test(pdf)
    ? `<p><a href="${escapeSeoHtml(pdf)}">Tải thông báo đính kèm (PDF)${previewHtml}</a></p>` : ''
  const related = String(article.relatedProductUrl || '')
  const relatedPath = related.startsWith('/') && !related.startsWith('//') ? related
    : related.startsWith('https://eco-link.vn/') ? new URL(related).pathname : ''
  const productLink = /^\/(?:san-pham|giai-phau-benh|kinh-hien-vi|hoa-chat|vat-tu-tieu-hao|khang-the|hoi-suc-tich-cuc|giam-dinh-hinh-su)\/[^/]/.test(relatedPath)
    ? `<p><a href="${escapeSeoHtml(relatedPath)}">Xem sản phẩm liên quan</a></p>` : ''
  const links = [...(article.related?.categories || []), ...(article.related?.products || []), ...(article.related?.articles || [])]
    .map(link=>'<p><a href="' + escapeSeoHtml(link.href) + '">' + escapeSeoHtml(link.name) + '</a></p>').join('')
  const fields = article.editorial || {}
  const byline = [fields.author || 'Ecolink', fields.authorRole, fields.reviewer && 'Kiểm duyệt kỹ thuật – ' + fields.reviewer, fields.reviewerRole, article.publishedAt].filter(Boolean).map(escapeSeoHtml).join(' · ')
  const source = /^https:\/\//i.test(article.sourceUrl) ? '<a href="' + escapeSeoHtml(article.sourceUrl) + '">Nguồn tham khảo</a>' : ''
  const photo = /^(?:\/(?!\/)|https:\/\/)/i.test(article.imageUrl) ? '<img style="display:block;width:100%;aspect-ratio:16/9;object-fit:contain" src="' + escapeSeoHtml(article.imageUrl) + '" alt="' + escapeSeoHtml(fields.imageAlt || article.title) + '">' : ''
  return `<main class="seo-initial-article" style="max-width:960px;margin:32px auto;padding:0 24px;line-height:1.7"><nav><a href="/">Trang chủ</a> › <a href="/tin-tuc">Tin tức</a></nav><article><h1>${escapeSeoHtml(fields.heading || article.title)}</h1><p>${byline}</p>${article.attachmentUrl ? '' : '<p>' + escapeSeoHtml(article.excerpt) + '</p>'}${photo}${newsContentHtml(article.content)}${productLink}${links}${source}${attachment}</article></main>`
}

function thumbnail(src, alt) {
  return /^(?:\/(?!\/)|https?:\/\/)/i.test(src || '')
    ? '<img width="76" height="54" loading="lazy" style="vertical-align:middle;object-fit:contain;margin-right:8px" alt="'+escapeSeoHtml(alt)+'" src="'+escapeSeoHtml(src)+'">' : ''
}

export function renderNewsIndexInitialHtml(articles, requestedPage = 1, pageSize = 6, {
  heading = 'Tin tức và cập nhật từ Ecolink',
  intro = 'Thông tin về thiết bị, sản phẩm và giải pháp do Ecolink giới thiệu.',
  pageHref = (value) => value === 1 ? '/tin-tuc' : `/tin-tuc?page=${value}`,
} = {}) {
  const published = (Array.isArray(articles) ? articles : [])
    .filter((article) => article?.status === 'published' && article?.slug && article?.title)
  const totalPages = Math.max(1, Math.ceil(published.length / pageSize))
  const page = Math.min(Math.max(Number(requestedPage) || 1, 1), totalPages)
  const cards = published.slice((page - 1) * pageSize, page * pageSize)
    .map((article) => `<article style="padding:20px 0;border-bottom:1px solid #dbe7ed"><p>${thumbnail(article.imageUrl || attachmentPreview(article), article.editorial?.imageAlt?.trim() || article.title)}${escapeSeoHtml(article.category || 'Tin tức')} · ${escapeSeoHtml(article.publishedAt || '')}</p><h2><a href="/tin-tuc/${encodeURIComponent(article.slug)}">${escapeSeoHtml(article.title)}</a></h2><p>${escapeSeoHtml(article.excerpt || '')}</p></article>`)
    .join('')
  const href = (value) => escapeSeoHtml(pageHref(value))
  const pagination = totalPages > 1
    ? `<nav aria-label="Phân trang tin tức" style="display:flex;flex-wrap:wrap;gap:14px;margin-top:24px">${page > 1 ? `<a href="${href(page - 1)}">Trang trước</a>` : ''}${newsPages(page,totalPages).map(n=>'<a href="'+href(n)+'" aria-label="Trang '+n+'"'+(n===page?' aria-current="page"':'')+'>'+n+'</a>').join('')}${page < totalPages ? `<a href="${href(page + 1)}">Trang sau</a>` : ''}</nav>` : ''
  return `<main class="seo-initial-news" style="max-width:1100px;margin:32px auto;padding:0 24px;line-height:1.7"><nav><a href="/">Trang chủ</a> › Tin tức</nav><h1>${escapeSeoHtml(heading)}${page > 1 ? ` - Trang ${page}` : ''}</h1><p>${escapeSeoHtml(intro)}</p><section aria-label="Bài viết trang ${page}">${cards || '<p>Không tìm thấy bài viết phù hợp.</p>'}</section>${pagination}</main>`
}

// The client replaces this public content after loading. It keeps the model and
// description available to crawlers before JavaScript or API requests complete.
export function renderProductInitialHtml(product, siteUrl = 'https://eco-link.vn', related = {}) {
  const heading = buildProductHeading(product.name, product.model || product.sku, product.brand, product.seoName)
  const title = escapeSeoHtml(heading)
  const displayTitle = product.guide && product.model?.includes('-')
    ? renderToStaticMarkup(createElement(GuideHeading, { title:heading })) : title
  const summary = escapeSeoHtml(product.shortDescription || product.seoDescription || '')
  const profile = product.guide && renderToStaticMarkup(createElement(ProductGuide, { guide:product.guide, contact }))
  const description = !profile && newsContentHtml(product.description || '')
  const model = scopeModel(product) || product.sku
  const breadcrumbs = (product.breadcrumbs || [{name:'Trang chủ',path:'/'},{name:'Sản phẩm',path:'/san-pham'}])
    .filter(c=>c.path !== product.canonicalPath).map(c=>'<a href="' + escapeSeoHtml(c.path) + '">' + escapeSeoHtml(c.name) + '</a>').join(' › ')
  const pdf = /^(?:\/(?!\/)|https:\/\/)/i.test(product.pdfUrl) ? '<p><a href="' + escapeSeoHtml(product.pdfUrl) + '">' + documentLabel(product.pdfUrl) + '</a></p>' : ''
  const image = String(product.imageUrl || '').trim()
  const safeImage = (image.startsWith('/') && !image.startsWith('//')) || /^https:\/\//i.test(image) ? image : ''
  const preferredImage = productSeoImageUrls(product, siteUrl)[0] || ''
  const size = product.imageSizes?.[safeImage]
  const dimensions = size ? ` width="${size[0]}" height="${size[1]}"` : ''
  const photos = profile && product.installationPhotos?.filter(photo => /^\/(?![/\\])/.test(photo.url)).map(photo => {
    const [width,height] = product.imageSizes?.[photo.url] || []
    return createElement('img', { key:photo.url, src:photo.url, width, height, loading:'lazy', alt:photo.caption || title })
  })
  const gallery = photos?.length ? renderToStaticMarkup(createElement('section', { className:'guide-photos' },
    createElement('h2',null,'Hình ảnh lắp đặt thực tế'), ...photos)) : ''
  const additionalImage = preferredImage && preferredImage !== new URL(safeImage || '/', siteUrl).href ? preferredImage : ''
  const manufacturerUrl = String(product.manufacturerUrl || '').trim()
  const safeManufacturerUrl = manufacturerUrl !== product.pdfUrl && /^https:\/\//i.test(manufacturerUrl) ? manufacturerUrl : ''
  const highlights = Array.isArray(product.highlights) ? product.highlights.filter(Boolean) : []
  const specs = String(product.specs || '').split('\n').map((line) => line.trim()).filter(Boolean)
  const identity = [product.brand, product.origin].filter(Boolean).map(escapeSeoHtml).join(' · ')
  const faqs = productFaqs(product).map((item) => {
    const sourceUrl = typeof item.sourceUrl === 'string' && /^https:\/\/[^\s]+$/i.test(item.sourceUrl) ? item.sourceUrl : ''
    return `<div><h3>${escapeSeoHtml(item.question)}</h3><p>${escapeSeoHtml(item.answer)}${sourceUrl ? ` <a href="${escapeSeoHtml(sourceUrl)}" rel="noopener noreferrer">Nguồn tham khảo</a>` : ''}</p></div>`
  }).join('')
  const relatedProducts = (related.products || []).filter((item) => item?.name && /^\/san-pham\/[^/]/.test(item.href || ''))
    .map((item) => `<li><a href="${escapeSeoHtml(item.href)}">${item.featured ? thumbnail(item.image, item.alt?.trim() || item.name) : ''}${escapeSeoHtml(item.name)}</a></li>`).join('')
  const relatedArticles = (related.articles || []).filter((item) => item?.name && /^\/tin-tuc\/[^/]/.test(item.href || ''))
    .map((item) => `<li><a href="${escapeSeoHtml(item.href)}">${escapeSeoHtml(item.name)}</a></li>`).join('')
  return `<main class="seo-initial-product" style="max-width:960px;margin:32px auto;padding:0 24px;line-height:1.7"><nav>${breadcrumbs} › ${heading !== product.name && product.breadcrumbs?.at(-1)?.name === product.name ? escapeSeoHtml(product.name) : displayTitle}</nav><article><h1>${displayTitle}</h1>${model ? `<p>${product.model ? 'Model' : product.category === 'chemicals' ? 'Mã REF' : 'Mã sản phẩm'}: ${escapeSeoHtml(model)}</p>` : ''}${identity ? `<p>${identity}</p>` : ''}${safeImage ? `<img src="${escapeSeoHtml(safeImage)}" alt="${escapeSeoHtml(product.editorial?.imageAlt) || title}"${dimensions} style="${size ? "height:auto;" : ""}display:block;max-width:min(100%,360px);max-height:280px;object-fit:contain" fetchpriority="high">` : ''}${summary ? `<p>${summary}</p>` : ''}${profile ? '<p><a href="/lien-he">Yêu cầu báo giá</a></p>' : ''}${highlights.length ? `<h2>Điểm nổi bật</h2><ul>${highlights.map((item) => `<li>${escapeSeoHtml(item)}</li>`).join('')}</ul>` : ''}${description ? `<h2>Mô tả sản phẩm</h2>${description}` : ''}${profile || ''}${!profile && specs.length ? `<h2>Thông số kỹ thuật</h2><ul>${specs.map((line) => `<li>${escapeSeoHtml(line)}</li>`).join('')}</ul>` : ''}${gallery}${additionalImage ? `<h2>Hình ảnh lắp đặt thực tế</h2><img src="${escapeSeoHtml(additionalImage)}" alt="${title} tại vị trí lắp đặt" style="display:block;max-width:min(100%,360px);max-height:280px;object-fit:contain" loading="lazy">` : ''}${pdf}${safeManufacturerUrl ? `<p><a href="${escapeSeoHtml(safeManufacturerUrl)}" rel="noopener noreferrer">Xem thông tin hãng</a></p>` : ''}${faqs ? `<section><h2>Câu hỏi thường gặp</h2>${faqs}</section>` : ''}${relatedProducts ? `<section><h2>Sản phẩm liên quan</h2><ul>${relatedProducts}</ul></section>` : ''}${relatedArticles ? `<section><h2>Bài viết liên quan</h2><ul>${relatedArticles}</ul></section>` : ''}</article><p><a href="/lien-he">Liên hệ tư vấn và yêu cầu báo giá</a></p></main>`
}

export function renderBuyingGuide(guide) {
  if (!guide) return ''
  const link = ({href,label}) => /^(?:\/(?![/\\])|https:\/\/)/i.test(href)
    ? `<a href="${escapeSeoHtml(href)}">${escapeSeoHtml(label)}</a>` : escapeSeoHtml(label)
  const compare = guide.comparison
  const table = compare ? `<div role="region" tabindex="0" aria-label="${escapeSeoHtml(compare.caption)}" style="overflow:auto"><table><caption>${escapeSeoHtml(compare.caption)}</caption><thead><tr><th scope="col">Tiêu chí</th>${compare.columns.map(col => `<th scope="col">${link(col)}</th>`).join('')}</tr></thead><tbody>${compare.rows.map(([label,...cells]) =>
    `<tr><th scope="row">${escapeSeoHtml(label)}</th>${cells.map(c => `<td>${escapeSeoHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : ''
  return `<section><h2>${escapeSeoHtml(guide.heading)}</h2><p>${escapeSeoHtml(guide.intro)}</p>${(guide.points || []).map(v => `<p>${escapeSeoHtml(v)}</p>`).join('')}${table}${(guide.faqs || []).map(faq => `<details><summary>${escapeSeoHtml(faq.question)}</summary><p>${escapeSeoHtml(faq.answer)}</p></details>`).join('')}<ul>${guide.links.map(l => `<li>${link(l)}</li>`).join('')}</ul></section>`
}

export function renderCategoryInitialHtml(title, description, products = [], categories = [], guide = null, dossier = '', groups = [], scope = false, generic = false, trail = []) {
  // Use the same hierarchy for accessible links and BreadcrumbList.
  const crumbs = trail.length ? trail : [{ label: 'Trang chủ', to: '/' }, { label: title }]
  const breadcrumb = crumbs.map(({ label, to }, index) => {
    const name = escapeSeoHtml(label)
    const link = index < crumbs.length - 1 && /^\/(?!\/)/.test(to || '')
    return link ? `<a href="${escapeSeoHtml(to)}">${name}</a>` : `<span aria-current="page">${name}</span>`
  }).join(' / ')
  const links = (Array.isArray(products) ? products : [])
    .filter((product) => product?.name && /^\/(?:san-pham|khang-the)\/[^/]/.test(product.href || ''))
    .map((product) => `<li><a href="${escapeSeoHtml(product.href)}">${escapeSeoHtml(product.name)}</a>${product.model ? ` · Model ${escapeSeoHtml(product.model)}` : product.code ? ` · ${product.chemical?'Mã REF':'Mã sản phẩm'} ${escapeSeoHtml(product.code)}` : ''}${product.note ? '<p>' + escapeSeoHtml(product.note) + '</p>' : ''}</li>`)
    .join('')
  const categoryLinks = (Array.isArray(categories) ? categories : [])
    .filter((category) => category?.name && /^\/(?:giai-phau-benh|giam-dinh-vi-the-phap-y|vat-tu-tieu-hao|hoa-chat|khang-the|giam-dinh-hinh-su|hoi-suc-tich-cuc|kinh-hien-vi)\b/.test(category.href || ''))
    .map((category) => `<li><a href="${escapeSeoHtml(category.href)}">${escapeSeoHtml(category.name)}</a></li>`).join('')
  return `<main class="seo-initial-category" style="max-width:960px;margin:32px auto;padding:0 24px;line-height:1.7"><nav aria-label="Breadcrumb">${breadcrumb}</nav><h1>${escapeSeoHtml(title)}</h1><p>${escapeSeoHtml(description)}</p>${dossier}${renderToStaticMarkup(createElement(MicroscopeApplications,{groups,generic,...(generic?{}:scopeNavigation(groups))}))}${categoryLinks ? `<section aria-label="Danh mục con"><h2>Danh mục</h2><ul>${categoryLinks}</ul></section>` : ''}${links ? `<section aria-label="Sản phẩm trong danh mục"><h2>Danh sách sản phẩm</h2>${scope ? '<p>'+products.length+' kết quả</p>' : ''}<ul>${links}</ul></section>` : ''}${renderBuyingGuide(guide)}${links ? '<p><a href="/san-pham">Xem tất cả sản phẩm</a></p>' : ''}</main>`
}

// Visible HTML fallback for public routes that otherwise ship only a client-side shell.
// React replaces it after loading; the same public links and copy remain usable without JS.
const privacyHtml = renderToStaticMarkup(createElement(PrivacySections))
const { companyContact: contact, faqs } = JSON.parse(fs.readFileSync(new URL('../src/data/contactContent.json', import.meta.url), 'utf8'))
const contactLinks = `<a href="mailto:${escapeSeoHtml(contact.email)}">${escapeSeoHtml(contact.email)}</a> · <a href="${escapeSeoHtml(contact.phoneHref)}">${escapeSeoHtml(contact.phoneDisplay)}</a>`
const contactHtml = `<section><h2>${escapeSeoHtml(contact.legalName)}</h2>
  <p>Trụ sở chính: ${escapeSeoHtml(contact.hanoiHeadquarters)}</p>
  <p>Văn phòng Hà Nội: ${escapeSeoHtml(contact.hanoiOffice)}</p>
  <p>Văn phòng TP. Hồ Chí Minh: ${escapeSeoHtml(contact.hoChiMinhOffice)}</p>
  <p>${contactLinks}</p></section><section><h2>Câu hỏi thường gặp</h2>
  ${faqs.map(({question, answer}) => `<h3>${escapeSeoHtml(question)}</h3><p>${escapeSeoHtml(answer)}</p>`).join('')}</section>`

function brandHtml(brand) {
  const name = escapeSeoHtml(brand.name)
  const website = /^https?:\/\//i.test(brand.url) ? `<a href="${escapeSeoHtml(brand.url)}">${name}</a>` : name
  const logo = /^\/(?:uploads|assetsFull)\//.test(brand.imageUrl)
    ? `<img src="${escapeSeoHtml(brand.imageUrl)}" alt="${name}" width="120" loading="lazy">` : ''
  const country = brand.country ? ` · ${escapeSeoHtml(brand.country)}` : ''
  const summary = brand.description ? `<p>${escapeSeoHtml(brand.description)}</p>` : ''
  return `<li>${logo}${website}${country}${summary}</li>`
}

export function featuredLinks(items, limit) {
  return [...(items || [])].sort((a,b) => Number(!!b.featured) - Number(!!a.featured)).slice(0, limit)
}

export function renderStaticInitialHtml(pathName, title, description, options = {}) {
  const heading = options.heading || (pathName === '/'
    ? 'ECOLINK - Giải pháp công nghệ tiên tiến cho khoa học, y tế và an ninh'
    : title.replace(/\s*\|\s*Ecolink$/i, ''))
  const linkList = (items) => items.filter((item) => item?.name && /^\/(?!\/)[^?#]*$/.test(item.href || ''))
    .map((item) => `<li><a href="${escapeSeoHtml(item.href)}">${escapeSeoHtml(item.name)}</a></li>`).join('')
  const categories = linkList([
    { href: '/giai-phau-benh', name: 'Thiết bị giải phẫu bệnh' },
    { href: histologyPath, name: histologyLabel },
    { href: '/kinh-hien-vi', name: 'Kính hiển vi' },
    { href: '/giam-dinh-hinh-su', name: 'Giám định hình sự' },
    { href: '/vat-tu-tieu-hao', name: 'Vật tư tiêu hao' },
    { href: '/hoa-chat', name: 'Hóa chất' },
    { href: '/khang-the', name: 'Kháng thể' },
    { href: '/hoi-suc-tich-cuc', name: 'Đường tiếp cận mạch máu' },
  ])
  const products = linkList(featuredLinks(options.products, 12))
  const articles = linkList(featuredLinks(options.articles, 6))
  const policies = (options.policies || []).filter(({href}) => /^\/chinh-sach\/[a-z0-9-]+$/.test(href))
    .map(({href, name, summary}) => `<li><a href="${escapeSeoHtml(href)}">${escapeSeoHtml(name)}</a><p>${escapeSeoHtml(summary || '')}</p></li>`).join('')
  const coreLinks = linkList([
    { href: '/gioi-thieu', name: 'Giới thiệu Ecolink' },
    { href: '/hang-dai-dien', name: 'Hãng đại diện' },
    { href: '/dich-vu-ho-tro', name: 'Dịch vụ hỗ trợ' },
    { href: '/tin-tuc', name: 'Tin tức' },
    { href: '/chinh-sach', name: 'Chính sách và điều khoản' },
    { href: '/chinh-sach-bao-mat', name: 'Chính sách bảo mật' },
  ])
  const brands = (options.brands || []).filter((brand) => brand?.name)
    .map(brandHtml).join('')
  const antibodyNames = (options.antibodyNames || []).filter((name) => typeof name === 'string' && name.trim())
    .map((name) => `<li>${escapeSeoHtml(name)}</li>`).join('')
  const panelLinks = linkList(options.panelLinks || [])
  const policySections = (options.policy?.sections || []).map((section, index) => {
    const paragraphs = (section.paragraphs || []).map((paragraph) => `<p>${escapeSeoHtml(paragraph)}</p>`).join('')
    const points = (section.points || []).map((point) => `<li>${escapeSeoHtml(point)}</li>`).join('')
    return `<section><h2>${index + 1}. ${escapeSeoHtml(section.heading)}</h2>${paragraphs}${points ? `<ul>${points}</ul>` : ''}</section>`
  }).join('')
  const panel = options.panel
  const pdf = antibodyNames && /^https:\/\/vitro\.bio\//.test(panel?.pdf)
    ? `<p><a href="${escapeSeoHtml(panel.pdf)}">Xem PDF Vitro</a> · <a href="/khang-the/khang-the-vitro">Tất cả nhóm kháng thể Vitro</a></p>` : ''
  const business = {
    '/lien-he': contactHtml,
    '/chinh-sach-bao-mat': privacyHtml + '<p><a href="/chinh-sach">Xem các chính sách và điều khoản khác</a></p>',
    '/gioi-thieu': '<section><h2>Lĩnh vực hoạt động</h2><p>Ecolink cung cấp thiết bị, hóa chất và giải pháp công nghệ cho khoa học, y tế và an ninh tại Việt Nam.</p><ul>' + categories + '</ul></section>',
    '/dich-vu-ho-tro': '<section><h2>Gửi yêu cầu hỗ trợ thiết bị</h2><p>Liên hệ qua điện thoại, email hoặc biểu mẫu. Khi gửi yêu cầu, cung cấp tên thiết bị, model và vấn đề cần hỗ trợ để Ecolink trao đổi phương án phù hợp.</p><h2>Nội dung hỗ trợ</h2><ul><li>Tư vấn giải pháp và cấu hình</li><li>Lắp đặt và hướng dẫn sử dụng</li><li>Trao đổi kế hoạch bảo trì và tiếp nhận sự cố</li><li>Đào tạo và tư vấn vật tư, hóa chất</li></ul></section>',
    '/khang-the/khang-the-vitro/benh-truyen-nhiem': '<section><h2>Danh sách đang chờ xác minh</h2><p>PDF liên kết từ nhóm này trên trang Vitro hiển thị một panel khác. Ecolink tiếp nhận yêu cầu đối chiếu theo tên kháng thể, clone và quy cách.</p><p><a href="/khang-the/khang-the-vitro">Tất cả nhóm kháng thể Vitro</a> · <a href="https://vitro.bio/en/anatomical-pathology-reagent/anatomical-pathology-immunohistochemistry-reagents-antibodies/">Xem trang nhóm của Vitro</a></p></section>',
  }
  const sections = [
    panel ? `<p>${escapeSeoHtml(panel.description)}</p>${pdf}` : '',
    panel && antibodyNames ? '' : business[pathName] || '',
    pathName === '/' && categories ? `<section><h2>Danh mục sản phẩm</h2><ul>${categories}</ul></section>` : '',
    pathName === '/' && coreLinks ? `<section><h2>Thông tin Ecolink</h2><ul>${coreLinks}</ul></section>` : '',
    pathName === '/' && products ? `<section><h2>Sản phẩm tại Ecolink</h2><ul>${products}</ul></section>` : '',
    pathName === '/' && articles ? `<section><h2>Tin tức và cập nhật</h2><ul>${articles}</ul></section>` : '',
    pathName === '/hang-dai-dien' && brands ? `<section><h2>Các hãng được giới thiệu</h2><ul>${brands}</ul></section>` : '',
    pathName === '/chinh-sach' && policies ? `<section><h2>Chính sách và điều khoản</h2><ul><li><a href="/chinh-sach-bao-mat">Chính sách bảo mật</a><p>Cách Ecolink xử lý và bảo vệ thông tin khách hàng.</p></li>${policies}</ul></section>` : '',
    pathName === '/khang-the/khang-the-vitro' && panelLinks ? `<section><h2>Các nhóm kháng thể</h2><ul>${panelLinks}</ul></section>` : '',
    antibodyNames ? `<section><h2>Danh sách kháng thể theo tài liệu hãng</h2><ul>${antibodyNames}</ul></section>` : '',
    policySections,
    policySections ? `<aside><h2>Cần trao đổi thêm?</h2><p>${contactLinks}</p><a href="/chinh-sach">Xem tất cả chính sách</a></aside>` : '',
  ].filter(Boolean).join('')
  return `<main class="seo-initial-static" style="max-width:960px;margin:32px auto;padding:0 24px;line-height:1.7"><nav><a href="/">Trang chủ</a>${pathName === '/' ? '' : ` › ${escapeSeoHtml(heading)}`}</nav><h1>${escapeSeoHtml(heading)}</h1><p>${escapeSeoHtml(description)}</p>${sections}${pathName !== '/lien-he' ? '<p><a href="/lien-he">Liên hệ Ecolink để được tư vấn</a></p>' : ''}</main>`
}
