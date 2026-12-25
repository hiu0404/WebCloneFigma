// Admin answers are manually reviewed. Empty entries do not become public copy.
export function normalizeProductFaqs(value) {
  if (!Array.isArray(value)) return []
  return value.slice(0, 20).map((item) => ({
    question: String(item?.question || '').replace(/\s+/g, ' ').trim().slice(0, 240),
    answer: String(item?.answer || '').trim().slice(0, 4000),
    enabled: item?.enabled !== false,
    ...(typeof item?.sourceUrl === 'string' && /^https:\/\/[^\s]+$/i.test(item.sourceUrl.trim())
      ? { sourceUrl: item.sourceUrl.trim().slice(0, 1000) } : {}),
  })).filter((item) => item.question && item.answer)
}

// Fallback answers use only catalog fields and the existing quote/document flow.
export function productFaqs(product) {
  if (Array.isArray(product.faqs) && product.faqs.length) {
    return normalizeProductFaqs(product.faqs).filter((item) => item.enabled)
  }
  const title = String(product.title || product.name || '').trim()
  const faqs = []
  const description = String(product.description || product.shortDescription || '').trim()
  if (description) faqs.push({ question: `${title} dùng để làm gì?`, answer: description })
  if (product.specs?.trim()) faqs.push({
    question: 'Tôi có thể xem thông số kỹ thuật ở đâu?',
    answer: 'Bạn chọn mục “Thông số kỹ thuật” ngay phía trên để xem thông tin của sản phẩm.',
  })
  if (product.brand) faqs.push({
    question: 'Sản phẩm này của hãng nào?',
    answer: `${title} thuộc hãng ${product.brand}${product.origin ? `, xuất xứ ${product.origin}` : ''}.`,
  })
  faqs.push({
    question: 'Làm thế nào để yêu cầu báo giá?',
    answer: 'Bạn chọn “Yêu cầu báo giá” ở phần thông tin sản phẩm, điền nhu cầu và thông tin liên hệ. Ecolink sẽ phản hồi trực tiếp.',
  })
  faqs.push({
    question: 'Tôi có thể nhận tài liệu kỹ thuật của sản phẩm không?',
    answer: product.pdfUrl
      ? 'Bạn có thể tải tài liệu bằng nút “Tải tài liệu kỹ thuật” ở phần thông tin sản phẩm.'
      : 'Bạn chọn “Yêu cầu tài liệu” ở phần thông tin sản phẩm để liên hệ Ecolink.',
  })
  faqs.push({
    question: 'Tôi cần tư vấn thêm thì liên hệ bằng cách nào?',
    answer: 'Bạn gửi câu hỏi bằng biểu mẫu bên dưới hoặc gọi hotline 0812 119 668 để được Ecolink tư vấn.',
  })
  return faqs
}
