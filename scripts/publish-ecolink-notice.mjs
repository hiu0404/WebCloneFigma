import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createNewsStore } from '../server/news.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pdfPath = path.join(root, 'public', 'notices', '2412-2026-tb-ecolink.pdf')
const previewPath = path.join(root, 'public', 'notices', '2412-2026-tb-ecolink-preview.png')
const newsPath = path.join(root, 'server', 'data', 'news.json')
const slug = 'thong-bao-thu-hoi-ban-cong-bo-tieu-chuan-ap-dung-thiet-bi-y-te-loai-a'

if (!fs.existsSync(pdfPath)) throw new Error(`Không tìm thấy PDF: ${pdfPath}`)
if (!fs.existsSync(previewPath)) throw new Error(`Không tìm thấy ảnh xem trước: ${previewPath}`)
if (!fs.existsSync(newsPath)) throw new Error(`Không tìm thấy dữ liệu tin tức: ${newsPath}`)

const news = createNewsStore(newsPath)
const existing = news.list().find((item) => item.slug === slug)
if (existing) {
  if (existing.attachmentUrl === '/notices/2412-2026-tb-ecolink.pdf' && !existing.attachmentPreviewUrl) {
    news.save({ ...existing, attachmentPreviewUrl: '/notices/2412-2026-tb-ecolink-preview.png' }, existing.id)
    console.log(`Đã bổ sung ảnh xem trước PDF: /tin-tuc/${slug}`)
    process.exit(0)
  }
  console.log(`Bài viết đã tồn tại (${existing.status}): /tin-tuc/${slug}`)
  process.exit(0)
}

const article = news.save({
  slug,
  title: 'Thông báo về việc thu hồi các Bản công bố tiêu chuẩn áp dụng đối với thiết bị y tế loại A',
  category: 'Thiết bị y tế',
  excerpt: 'Ecolink thông báo tự nguyện thu hồi sáu số công bố tiêu chuẩn áp dụng thiết bị y tế loại A để sắp xếp lại hồ sơ. Đây là cập nhật hành chính, không phải thu hồi sản phẩm do chất lượng hay an toàn.',
  content: `Thông báo số 2412/2026/TB-ECOLINK ngày 24/12/2026 của Công ty Cổ phần Đầu tư và Phát triển Ecolink gửi Quý khách hàng.

Nhằm tinh gọn dữ liệu quản lý và sắp xếp lại danh mục sản phẩm theo kế hoạch kinh doanh, Ecolink đã thực hiện thủ tục tự nguyện thu hồi trên Hệ thống dịch vụ công trực tuyến quản lý thiết bị y tế đối với các số công bố tiêu chuẩn áp dụng thiết bị y tế loại A sau (cùng các bản kết quả phân loại liên quan): 230001075/PCBA-HN, 260000474/PCBA-HN, 260002081/PCBA-HN, 250002405/PCBA-HN, 240000076/PCBA-HN và 250000124/PCBA-HN.

## Phạm vi và lưu ý áp dụng

- Kể từ ngày thu hồi được ghi nhận đối với từng số công bố nêu trên, các số công bố cùng bản kết quả phân loại liên quan chấm dứt hiệu lực; không sử dụng cho hoạt động nhập khẩu mới, chào thầu hoặc đưa ra lưu thông mới.
- Thông báo này cập nhật tình trạng hành chính của hồ sơ công bố, không phải thông báo thu hồi sản phẩm, hàng hóa vì lý do chất lượng hay an toàn.
- Đối với sản phẩm, lô hàng đã nhập khẩu và cung ứng hợp pháp trước thời điểm thu hồi (nếu có), Ecolink tiếp tục thực hiện trách nhiệm bảo hành, hỗ trợ kỹ thuật, hậu mãi và truy xuất nguồn gốc theo quy định.
- Hoạt động cung ứng đối với thiết bị y tế thuộc các số công bố và số đăng ký lưu hành khác đang còn hiệu lực của Ecolink diễn ra bình thường.

Mọi yêu cầu tra cứu thông tin liên quan, Quý khách hàng và Đối tác vui lòng liên hệ Phòng Pháp lý, Công ty Cổ phần Đầu tư và Phát triển Ecolink. Điện thoại: 0812 119 668. Email: info.ecolinkvn@gmail.com.

Nội dung đầy đủ, chữ ký và dấu của công ty có trong file PDF đính kèm bên dưới.`,
  imageUrl: '',
  sourceUrl: '',
  attachmentUrl: '/notices/2412-2026-tb-ecolink.pdf',
  attachmentPreviewUrl: '/notices/2412-2026-tb-ecolink-preview.png',
  relatedProductUrl: '',
  linkUrl: '',
  status: 'published',
  publishedAt: '2026-12-24',
  featured: false,
})

console.log(`Đã đăng: /tin-tuc/${article.slug}`)
