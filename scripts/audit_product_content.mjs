// Read-only inventory of factual content gaps on active product pages.
// node scripts/audit_product_content.mjs [base URL] [--json path] [--csv path]
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

const args = process.argv.slice(2)
const base = (args[0]?.startsWith('http') ? args.shift() : 'https://eco-link.vn').replace(/\/$/, '')
const output = (flag) => { const index = args.indexOf(flag); return index < 0 ? '' : args[index + 1] || '' }
const headers = { 'User-Agent': 'EcolinkProductContentAudit/1.0' }
const gaps = []
const products = []
const fields = [
  ['brand', 'Thương hiệu hoặc hãng sản xuất'],
  ['model', 'Model hoặc SKU'],
  ['description', 'Mô tả chi tiết và ứng dụng đã kiểm chứng'],
  ['specs', 'Thông số kỹ thuật theo tài liệu hãng'],
  ['image', 'Ảnh sản phẩm có quyền sử dụng'],
  ['pdfUrl', 'Tài liệu kỹ thuật chính hãng'],
  ['manufacturerUrl', 'Nguồn tham khảo chính hãng'],
  ['faqs', 'FAQ riêng cho model đã xác minh'],
]
const has = (value) => typeof value === 'string' ? Boolean(value.trim()) : Array.isArray(value) && value.length > 0
const escapeCsv = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`

async function fetchText(path) {
  const response = await fetch(`${base}${path}`, { headers, signal: AbortSignal.timeout(20000) })
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`)
  return response.text()
}

async function main() {
  const sitemap = await fetchText('/sitemap.xml')
  const paths = [...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)]
    .map((match) => new URL(match[1]).pathname).filter((path) => path.startsWith('/san-pham/'))
  for (let index = 0; index < paths.length; index += 8) {
    await Promise.all(paths.slice(index, index + 8).map(async (path) => {
      const slug = path.split('/').at(-1)
      try {
        const response = await fetch(`${base}/api/public/products/${slug}`, { headers, signal: AbortSignal.timeout(20000) })
        if (!response.ok) {
          gaps.push({ url: `${base}${path}`, product: '', type: '', field: 'api', recommendation: 'Kiểm tra API công khai của sản phẩm.', details: `HTTP ${response.status}` })
          return
        }
        const item = await response.json()
        const name = item.name || item.title || ''
        const image = item.imageUrl || item.installationPhotos?.[0]?.url || item.imageUrls?.[0]
        const values = { ...item, model: item.model || item.sku, image }
        const missing = fields.filter(([field]) => !has(values[field])).map(([field, label]) => {
          gaps.push({ url: `${base}${path}`, product: name, type: item.type || '', field, recommendation: `Đối chiếu và bổ sung ${label.toLowerCase()} nếu phù hợp.`, details: '' })
          return field
        })
        products.push({ url: `${base}${path}`, name, type: item.type || '', missing })
      } catch (error) {
        gaps.push({ url: `${base}${path}`, product: '', type: '', field: 'request', recommendation: 'Kiểm tra kết nối và API công khai.', details: String(error) })
      }
    }))
  }
  products.sort((a, b) => a.url.localeCompare(b.url))
  gaps.sort((a, b) => a.url.localeCompare(b.url) || a.field.localeCompare(b.field))
  const summary = { products: products.length, gaps: gaps.length,
    byField: Object.fromEntries(fields.map(([field]) => [field, gaps.filter((gap) => gap.field === field).length])) }
  const report = { base, generatedAt: new Date().toISOString(), summary, gaps, products }
  const json = output('--json')
  const csv = output('--csv')
  if (json) { await mkdir(dirname(json), { recursive: true }); await writeFile(json, JSON.stringify(report, null, 2), 'utf8') }
  if (csv) {
    await mkdir(dirname(csv), { recursive: true })
    await writeFile(csv, ['URL,Sản phẩm,Loại,Trường còn thiếu,Đề xuất,Chi tiết',
      ...gaps.map((gap) => [gap.url, gap.product, gap.type, gap.field, gap.recommendation, gap.details].map(escapeCsv).join(','))].join('\n'), 'utf8')
  }
  console.log(`Products: ${summary.products}; content gaps: ${summary.gaps}`)
  console.log(JSON.stringify(summary.byField))
}

await main()
