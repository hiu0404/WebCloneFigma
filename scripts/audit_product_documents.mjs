// Read-only inventory of technical documents linked by public product records.
// node scripts/audit_product_documents.mjs [base URL] [--json path] [--csv path]
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

const args = process.argv.slice(2)
const base = (args[0]?.startsWith('http') ? args.shift() : 'https://eco-link.vn').replace(/\/$/, '')
const output = (flag) => { const index = args.indexOf(flag); return index < 0 ? '' : args[index + 1] || '' }
const headers = { 'User-Agent': 'EcolinkDocumentAudit/1.0' }
const check = async (url) => {
  try {
    const response = await fetch(url, { method: 'HEAD', redirect: 'follow', headers, signal: AbortSignal.timeout(15000) })
    return { status: response.status, finalUrl: response.url, contentType: response.headers.get('content-type') || '', note: response.status === 405 || response.status === 403 ? 'HEAD bị chặn; cần mở thủ công' : '' }
  } catch (error) { return { status: 0, finalUrl: '', contentType: '', note: String(error) } }
}
const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`

async function main() {
  const sitemap = await fetch(`${base}/sitemap.xml`, { headers, signal: AbortSignal.timeout(20000) })
  if (!sitemap.ok) throw new Error(`Sitemap HTTP ${sitemap.status}`)
  const xml = await sitemap.text()
  const paths = [...xml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>/g)]
    .map((match) => new URL(match[1]).pathname).filter((path) => path.startsWith('/san-pham/'))
  const records = []
  for (let index = 0; index < paths.length; index += 8) {
    await Promise.all(paths.slice(index, index + 8).map(async (path) => {
      const productUrl = `${base}${path}`
      try {
        const response = await fetch(`${base}/api/public/products/${encodeURIComponent(path.split('/').at(-1))}`, { headers, signal: AbortSignal.timeout(20000) })
        if (!response.ok) { records.push({ productUrl, name: '', documentUrl: '', status: response.status, note: 'Không đọc được API sản phẩm' }); return }
        const product = await response.json()
        const documentUrl = String(product.pdfUrl || '').trim()
        if (!documentUrl) { records.push({ productUrl, name: product.name || product.title, model: product.model || product.sku || '', documentUrl: '', status: '', note: 'Chưa có tài liệu; cần đối chiếu với hãng' }); return }
        const url = new URL(documentUrl, base)
        if (!['http:', 'https:'].includes(url.protocol)) { records.push({ productUrl, name: product.name || product.title, model: product.model || product.sku || '', documentUrl, status: '', note: 'URL tài liệu không hợp lệ' }); return }
        const checked = await check(url.href)
        records.push({ productUrl, name: product.name || product.title, model: product.model || product.sku || '', documentUrl: url.href, ...checked })
      } catch (error) { records.push({ productUrl, name: '', documentUrl: '', status: 0, note: String(error) }) }
    }))
  }
  records.sort((a, b) => a.productUrl.localeCompare(b.productUrl))
  const summary = { products: records.length, missingDocuments: records.filter((item) => !item.documentUrl).length,
    inaccessibleByHead: records.filter((item) => item.documentUrl && item.status !== 200).length }
  const report = { base, generatedAt: new Date().toISOString(), summary, records,
    limitation: 'HTTP HEAD không xác minh được model, phiên bản, bản quyền hoặc khả năng tải bằng trình duyệt. Những mục này cần kiểm tra thủ công.' }
  const json = output('--json')
  const csv = output('--csv')
  if (json) { await mkdir(dirname(json), { recursive: true }); await writeFile(json, JSON.stringify(report, null, 2), 'utf8') }
  if (csv) { await mkdir(dirname(csv), { recursive: true }); await writeFile(csv, [
    'URL sản phẩm,Tên,Model,URL tài liệu,HTTP HEAD,URL cuối,Content-Type,Lưu ý',
    ...records.map((item) => [item.productUrl, item.name, item.model, item.documentUrl, item.status, item.finalUrl, item.contentType, item.note].map(csvCell).join(',')),
  ].join('\n'), 'utf8') }
  console.log(JSON.stringify(summary))
}

await main()
