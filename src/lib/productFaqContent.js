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
  if (product.editorial?.suppressFaq) return []
  if (Array.isArray(product.faqs) && product.faqs.length) {
    return normalizeProductFaqs(product.faqs).filter((item) => item.enabled)
  }
  const title = String(product.title || product.name || '').trim()
  const faqs = []
  const description = String(product.shortDescription || product.description || '').trim()
  const model = product.model || product.sku || title
  if (description) faqs.push({ question: title + ' dùng để làm gì?', answer: description })
  // Only quote a labelled catalog fact. No assumptions about compatibility or performance.
  const fields = [
    [/^Công nghệ in$/, ' sử dụng công nghệ in nào?'],
    [/^Dữ liệu in$/, ' có thể in những loại dữ liệu nào?'],
    [/^(Tốc độ hãng công bố|Tốc độ tối đa hãng công bố|Tốc độ tham khảo)$/, ' có tốc độ công bố bao nhiêu?'],
    [/^(Kết nối|Tích hợp)$/, ' có những kết nối và tính năng tích hợp nào?'],
    [/^(Vật liệu|Chất liệu|Thành phần|Vật liệu buồng|Vật liệu thân)$/, ' có chất liệu hoặc thành phần gì?'],
    [/^(Kích thước.*|Độ dày|Khối lượng|Trọng lượng|Chiều cao buồng)$/, ' có thông số kích thước và khối lượng nào?'],
    [/^(Kiểu lỗ|Mặt ghi thông tin|Dạng buồng|Vách ngăn|Kiểu thiết bị|Cấu tạo|Điều khiển)$/, ' có đặc điểm cấu tạo nào?'],
    [/^(Kiểu kính|Loại kính|Nền tảng kính hiển vi|Nền tảng|Dòng thiết bị)$/, ' thuộc dòng kính nào?'],
    [/^(Độ phóng đại.*|Độ phân giải.*|Vật kính|Hệ quang học|Khoảng cách làm việc|Mâm vật kính|Tỷ số zoom)$/, ' có thông số quang học nào?'],
    [/^(Lấy nét|Bàn mẫu|Cảm biến camera|Phần mềm.*|Chế độ ghi ảnh)$/, ' hỗ trợ quan sát và ghi ảnh như thế nào?'],
    [/^(Nguồn sáng.*|Huỳnh quang|Chiếu sáng.*|Phương pháp (tương phản|quan sát).*|Bước sóng laser|Loại laser)$/, ' có đặc điểm gì về nguồn sáng hoặc phương pháp quan sát?'],
    [/^(Mateo (TL|FL)|DMi8 [MCA]|DM4 B|DM6 B)$/, ' có những khác biệt gì giữa các cấu hình?'],
    [/^(Đóng gói|Quy cách|Quy cách đóng gói|Mã hàng và cách đóng gói)$/, ' có quy cách cung cấp nào?'],
    [/^(Số bể|Sức chứa.*|Dung tích.*|Giá chứa lam|Khay nạp|Bồn paraffin)$/, ' có sức chứa bao nhiêu?'],
    [/^(Lưu lượng hút|Vận tốc dòng khí.*)$/, ' có thông số hút khí nào?'],
    [/^(Nhiệt độ.*|Điểm làm lạnh.*)$/, ' có thông số nhiệt độ nào?'],
    [/^(Mã hãng|Mã sản phẩm)$/, ' có mã đặt hàng nào theo danh mục?'],
    [/^(Nạp lam|Nhận diện lam|Khổ lam|Chế độ ảnh|Chế độ quét)$/, ' có đặc điểm gì khi quét lam?'],
    [/^(Phương thức|Dạng dán|Vật tư tương thích)$/, ' sử dụng phương thức và vật tư dán lam nào?'],
  ]
  const lines = String(product.specs || '').split(/\r?\n/).map(s=>s.trim())
  for (const [pattern,suffix] of fields) {
    const facts = lines.filter(line => line.includes(':') && pattern.test(line.split(':')[0].trim()) && line.split(':')[1].trim())
    if (facts.length) faqs.push({ question:model + suffix, answer:facts.join('\n') })
  }
  if (product.brand && faqs.length < 5) faqs.push({
    question: model + ' của hãng nào?',
    answer: title + ' thuộc hãng ' + product.brand + (product.origin ? ', xuất xứ ' + product.origin : '') + '.',
  })
  return faqs
}
