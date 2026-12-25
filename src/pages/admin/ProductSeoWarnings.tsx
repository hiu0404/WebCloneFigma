import { buildProductHeading, buildProductSeoTitle } from '../../lib/productSeoSchema.js'
import styles from './ProductSeoWarnings.module.css'

type Item = { id: string; name?: string; title?: string; slug?: string; seoTitle?: string; seoName?: string; sku?: string; model?: string; brand?: string }
type Value = { id: string; name?: string; title?: string; slug?: string; seoTitle?: string; seoName?: string; sku?: string; model?: string; brand?: string;
  imageUrl?: string; shortDescription?: string; specs?: string; manufacturerUrl?: string; pdfUrl?: string;
  faqs?: { question?: string; answer?: string; enabled?: boolean }[] }

export function ProductSeoWarnings({ value, items }: { value: Value; items: Item[] }) {
  const title = (value.title || value.name || '').trim()
  const warnings = []
  if (!title) warnings.push('Thiếu tên sản phẩm.')
  if (!value.shortDescription?.trim()) warnings.push('Thiếu mô tả ngắn.')
  if (!value.imageUrl?.trim()) warnings.push('Chưa có ảnh sản phẩm.')
  if (!value.specs?.trim()) warnings.push('Chưa có thông số kỹ thuật được xác minh.')
  if (!value.pdfUrl?.trim() && !value.manufacturerUrl?.trim()) warnings.push('Chưa có tài liệu hoặc nguồn hãng.')
  if (!value.faqs?.length || !value.faqs?.some((faq) => faq.enabled !== false && faq.question?.trim() && faq.answer?.trim())) warnings.push(value.faqs?.length ? 'Không có FAQ riêng đang hiển thị.' : 'Chưa nhập FAQ riêng cho sản phẩm.')
  const normalizedTitle = buildProductSeoTitle(title, value.seoTitle, value.model || value.sku, value.brand, value.seoName).toLocaleLowerCase('vi')
  if (normalizedTitle && items.some((item) => item.id !== value.id
    && buildProductSeoTitle(item.title || item.name || '', item.seoTitle, item.model || item.sku, item.brand, item.seoName).toLocaleLowerCase('vi') === normalizedTitle)) {
    warnings.push('SEO Title trùng với sản phẩm khác trong nhóm này.')
  }
  const heading = buildProductHeading(title, value.model || value.sku, value.brand, value.seoName).toLocaleLowerCase('vi')
  if (heading && items.some((item) => item.id !== value.id
    && buildProductHeading(item.title || item.name || '', item.model || item.sku, item.brand, item.seoName).toLocaleLowerCase('vi') === heading)) {
    warnings.push('Tên SEO / H1 trùng với sản phẩm khác trong nhóm này.')
  }
  const slug = value.slug?.trim().toLowerCase()
  if (slug && items.some((item) => item.id !== value.id && item.slug?.trim().toLowerCase() === slug)) {
    warnings.push('Slug trùng với sản phẩm khác trong nhóm này.')
  }
  if (warnings.length === 0) return null
  return <aside className={styles.hints} aria-label="Lưu ý nội dung SEO">
    <strong>Lưu ý trước khi xuất bản</strong>
    <ul>{warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>
  </aside>
}
