import fs from 'node:fs'

const defaults = JSON.parse(fs.readFileSync(new URL('./catalog-document-defaults.json', import.meta.url)))
const pathomatSlug = 'may-dan-lamen-tu-dong-ipi-pathomat'
const pathomatOldPdf = 'https://casaalvarez.com/wp-content/uploads/2025/04/IPI-Pathomat-brochure-English_.pdf'
export const pathomatFlyer = 'https://www.lifem.eu/_soubory/produkty_dokumenty/IPI_Pathomat_Flyer%20English_2023_1_%20print%20version.pdf'

// Exact matches for the old published copy. Admin edits keep their own answers and citations.
const pathomatAnswers = new Map([
  ['Brochure của Island Polymer giới thiệu IPI Pathotape là màng phủ dùng với Pathomat. Cần xác nhận đúng loại màng và dung môi theo cấu hình máy được cung cấp.',
   'Flyer của Island Polymer Industries ghi IPI Pathotape là màng phủ dành cho Pathomat. Hãy đối chiếu quy cách cuộn màng với cấu hình báo giá.'],
  ['Brochure của hãng nêu khả năng xử lý tối đa bốn khay, tổng cộng 120 lam trong 12 phút ở điều kiện nêu trong tài liệu; hiệu suất thực tế phụ thuộc quy trình vận hành.',
   'Flyer của Island Polymer Industries ghi tối đa bốn khay và 120 lam trong một chu trình liên tục 10 phút. Thời gian thực tế phụ thuộc cấu hình và quy trình.'],
  ['Theo brochure của hãng, máy hỗ trợ khay 20 và 30 lam của nhiều nhà sản xuất, với chương trình dán phủ cấu hình theo loại khay. Cần kiểm tra tương thích khay cụ thể trước khi đặt máy.',
   'Flyer IPI liệt kê khay 20 hoặc 30 lam và các tùy chọn tương thích theo yêu cầu. Cần xác nhận mã khay cụ thể trước khi đặt máy.'],
  ['Brochure mô tả bộ lọc than hoạt tính nhằm giảm phát tán hơi dung môi. Phương án thông khí và bảo trì cần được xác nhận khi lắp đặt.',
   'Flyer IPI mô tả bộ lọc than hoạt tính cho khí thải. Cần xác nhận phương án thông khí và bảo trì theo cấu hình lắp đặt.'],
])

function updatePathomat(record) {
  const next = { ...record }
  if (!record.pdfUrl || record.pdfUrl === pathomatOldPdf) next.pdfUrl = pathomatFlyer
  if (Array.isArray(record.faqs)) next.faqs = record.faqs.map(faq => {
    const answer = pathomatAnswers.get(faq.answer)
    return answer && (!faq.sourceUrl || faq.sourceUrl === pathomatOldPdf) ? { ...faq, answer, sourceUrl: pathomatFlyer } : faq
  })
  return next
}

export function matchesReviewedIdentifier(record, identifier) {
  const entry = defaults[record.id]
  if (!entry || record.slug !== entry.slug || record.manufacturerUrl !== entry.manufacturerUrl) return false
  return Boolean(identifier && (entry.model === identifier || entry.sku === identifier))
}

export function withDocumentDefaults(record) {
  if (record.id === 'beuvhzwx91j1' && record.slug === pathomatSlug && record.model === 'IPI Pathomat') {
    return updatePathomat(record)
  }
  const entry = defaults[record.id]
  if (!entry || record.slug !== entry.slug || record.manufacturerUrl !== entry.manufacturerUrl) return record
  const expected = entry.expectedModel || entry.model
  if (record.model && expected && record.model !== expected) return record
  if (entry.expectedModel && (record.model || record.sku) !== entry.expectedModel) return record
  const result = { ...record }
  if (!record.pdfUrl && entry.pdfUrl) result.pdfUrl = entry.pdfUrl
  if (!record.model && !record.sku && entry.model) result.model = entry.model
  if (!record.model && !record.sku && entry.sku) result.sku = entry.sku
  return result
}
