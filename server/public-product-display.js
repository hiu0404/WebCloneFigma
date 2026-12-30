import { buildProductSeoTitle } from '../src/lib/productSeoSchema.js'
import { readFileSync } from 'node:fs'

// Apply reviewed wording only to the original text. Never edit CMS records, URLs or document links.
const copy = JSON.parse(readFileSync(new URL('./product-display-copy.json', import.meta.url), 'utf8'))
const orderField = /^(?:mã (?:máy|hàng|hãng|sản phẩm|phụ kiện|vật tư|đặt hàng|ref)|sku|mpn|ref|udi-di)$/iu
// Set10-10 lists these as CODE. Citotest EM 102 and EM 109 are model families.
const supplyModels = new Set(['10-10','10-30','10-42'])
const groups = {
  'Mã hoặc tên bộ': ['Mặt bàn','Vệ sinh','Bồn thu','Vệ sinh bàn','Xử lý sự cố','Lọc khí','Đánh dấu mô'],
  'Mã tùy chọn': ['Xử lý chất thải','Đèn UV','Bảo quản dao','Khăn giấy','Ghi hình'],
  'Mã sản phẩm': ['Bồn bên trái','Bồn bên phải'],
  'Mã phụ kiện': ['Nguồn dự phòng','Hút hơi','Mẫu khổ lớn','Đọc mã vạch'],
  'Mã hàng': ['Dung dịch cố định','Nước','Cồn','Dung môi','Thu gom paraffin','Lọc khí','Paraffin'],
}

function wording(value) {
  return typeof value === 'string' && Object.hasOwn(copy, value) ? copy[value] : value
}

function displayBlock(block) {
  const key = block.columns?.[0]
  if (block.heading === 'Mã đặt hàng Bio-Optica') return [] // Volumes are already listed in the specs.
  if (Object.hasOwn(groups, key)) {
    const labels = groups[key]
    return [{ ...block, columns: ['Hạng mục',block.columns[1]],
      rows: block.rows.map((row,i) => [labels[i] || String(i+1), row[1]]) }]
  }
  return [block]
}

function displayPairs(pairs) {
  return pairs.filter(([label]) => !orderField.test(label))
}

function displayGuide(guide) {
  const result = { ...guide, includeSku:false, facts:displayPairs(guide.facts), specs:displayPairs(guide.specs),
    sections:guide.sections.map(section=>({ ...section, blocks:section.blocks.flatMap(displayBlock) })) }
  delete result.mpn
  if (result.facts.length < guide.facts.length && guide.mpn === '40-100-200') result.facts.unshift(['Model','B-PRO450'])
  return result
}

const immutable = new Set(['id','slug','canonicalPath','categorySlug','parentCategorySlug','legacySlugs','imageSizes','sku','mpn'])
function displayText(data) {
  if (typeof data === 'string') return /^(?:\/|https?:\/\/|#)/.test(data) ? data : wording(data)
  if (Array.isArray(data)) return data.map(displayText)
  if (!data || typeof data !== 'object') return data
  return Object.fromEntries(Object.entries(data).map(([key,value])=>[key, immutable.has(key) ? value : displayText(value)]))
}

export function displayFaqs(faqs) {
  return faqs.map(f => ({...f,question:wording(f.question),answer:wording(f.answer)}))
}

// The same projection feeds the public API, embedded detail, SSR and React schema.
export function publicProductDisplay(product, managed=false) {
  const item = { ...product }
  delete item.sku
  delete item.mpn
  if (supplyModels.has(item.model)) delete item.model
  // Legacy list titles fall back to SKU. Rebuild only auto-generated detail titles.
  if (!item.model && (product.model || product.sku) &&
      item.seoTitle === buildProductSeoTitle(item.name, '', product.model || product.sku, item.brand, item.seoName)) {
    item.seoTitle = buildProductSeoTitle(item.name, '', '', item.brand, item.seoName)
  }
  if (item.guide) item.guide = displayGuide(item.guide)
  const result = managed ? item : displayText(item)
  if (result.guide) {
    if (['EM 102','EM 109'].includes(result.model) && result.brand?.toLowerCase() === 'citotest') {
      result.guide.specs = result.guide.specs.map(([label,value]) =>
        [label, label === 'Dòng sản phẩm tham chiếu' ? result.brand + ' ' + result.model : value])
      if (!result.guide.facts.some(([label])=>label==='Model')) result.guide.facts.push(['Model', result.model])
    }
    result.specs = result.guide.specs.map(pair=>pair.join(': ')).join('\n')
    result.description = result.guide.sections.flatMap(s=>[s.title,...s.blocks.flatMap(b=>[b.heading,b.text])]).filter(Boolean).join('\n\n')
  } else if (result.specs) {
    result.specs = result.specs.split(/\r?\n/).filter(line=>!orderField.test(line.split(':')[0].trim())).map(s=>managed?s:wording(s)).join('\n')
  }
  return result
}
