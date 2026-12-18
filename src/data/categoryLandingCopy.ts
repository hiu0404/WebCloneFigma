export const categoryLandingCopy: Record<string, {
  seoTitle: string
  description: string
  intro: string
  links: { label: string; to: string }[]
  guide?: { title: string; points: string[] }
}> = {
  '/giai-phau-benh': {
    seoTitle: 'Thiết bị giải phẫu bệnh: xử lý mô, nhuộm và quét tiêu bản | Ecolink',
    description: 'Khám phá thiết bị giải phẫu bệnh tại Ecolink: máy xử lý mô, nhuộm hóa mô miễn dịch, in mã vạch lam kính và quét tiêu bản. Xem model và yêu cầu báo giá.',
    intro: 'Tìm thiết bị theo từng bước của quy trình mô học, từ xử lý mẫu và nhận dạng lam đến nhuộm, quan sát và số hóa tiêu bản. Mỗi trang model có thông số, ứng dụng và kênh yêu cầu báo giá.',
    links: [
      { label: 'Máy xử lý mô B-PRO450', to: '/san-pham/may-xu-ly-mo' },
      { label: 'Máy in lam kính US-100', to: '/san-pham/may-in-ma-vach-lam-kinh-us-100' },
      { label: 'Máy nhuộm IHC VitroStainer 42', to: '/san-pham/may-nhuom-hoa-mo-mien-dich-tu-dong-vitrostainer' },
      { label: 'Máy quét tiêu bản VX504', to: '/san-pham/may-quet-tieu-ban-tu-dong-vx504' },
      { label: 'Máy dán lamen tự động', to: '/giai-phau-benh/laminating-machine' },
    ],
  },
  '/giai-phau-benh/laminating-machine': {
    seoTitle: 'Máy dán lamen tự động cho giải phẫu bệnh, vi thể | Ecolink',
    description: 'Tìm máy dán lamen, máy dán lam kính tự động cho giải phẫu bệnh và giám định vi thể. Xem model, cách chọn theo số lam mỗi ca và yêu cầu tư vấn.',
    intro: 'Máy dán lamen, còn được gọi là máy dán lam kính hoặc máy phủ lamen, hỗ trợ hoàn thiện tiêu bản sau nhuộm để quan sát và lưu trữ. Xem các model đang được Ecolink giới thiệu cho quy trình giải phẫu bệnh và giám định vi thể; đối chiếu cấu hình thực tế trước khi chọn mua.',
    links: [
      { label: 'Xem các model bên dưới', to: '/giai-phau-benh/laminating-machine#product-list' },
      { label: 'Máy dán lamen từng lam IPI Pathoslide', to: '/san-pham/may-dan-lamen-tung-lam-ipi-pathoslide' },
    ],
    guide: {
      title: 'Chọn máy dán lamen theo nhu cầu phòng xét nghiệm',
      points: [
        'Ước tính số lam kính cần hoàn thiện mỗi ca và mức tăng dự kiến để chọn công suất phù hợp; nếu cần xử lý lượng lớn, hãy yêu cầu thông số công suất của từng model.',
        'Kiểm tra kích thước lam kính, lamen và vật tư tương thích, cùng cách máy tích hợp vào các bước nhuộm và quét tiêu bản hiện có.',
        'Đối chiếu tài liệu hãng, yêu cầu lắp đặt, đào tạo và bảo trì. Không có một model “tốt nhất” cho mọi cơ sở; lựa chọn phụ thuộc quy trình và ngân sách.',
      ],
    },
  },
  '/kinh-hien-vi': {
    seoTitle: 'Kính hiển vi quang học, kỹ thuật số và soi nổi | Ecolink',
    description: 'Xem các dòng kính hiển vi quang học, kỹ thuật số và soi nổi tại Ecolink. So sánh model, ứng dụng và cấu hình trước khi gửi yêu cầu tư vấn.',
    intro: 'Chọn kính theo mẫu quan sát và mục đích sử dụng: tiêu bản mô học, đào tạo, nghiên cứu hoặc kiểm tra mẫu vật. Trang từng model nêu cấu hình và ứng dụng để hỗ trợ lựa chọn.',
    links: [
      { label: 'Kính hiển vi DM500', to: '/san-pham/kinh-hien-vi-thang-dung-dm500' },
      { label: 'Kính hiển vi Visoria B', to: '/san-pham/kinh-hien-vi-thang-dung-visoria-b' },
      { label: 'Xem các nhóm kính hiển vi', to: '/kinh-hien-vi/light-microscopes' },
    ],
  },
  '/hoa-chat': {
    seoTitle: 'Hóa chất mô học và tế bào học: H&E, PAP, PAS | Ecolink',
    description: 'Tìm hóa chất cho mô học và tế bào học tại Ecolink, gồm Hematoxylin, Eosin, PAP và thuốc thử PAS. Đối chiếu quy cách, tài liệu hãng và yêu cầu báo giá.',
    intro: 'Duyệt thuốc nhuộm và thuốc thử theo quy trình H&E, PAP hoặc nhuộm đặc biệt. Trước khi sử dụng, cần đối chiếu mã hàng, quy cách và hướng dẫn của nhà sản xuất với quy trình phòng xét nghiệm.',
    links: [
      { label: 'Mayer Hematoxylin', to: '/san-pham/mayer-hematoxylin' },
      { label: 'Eosin Y 0,5%', to: '/san-pham/eosin-y-alcoholic-solution-0-5' },
      { label: 'Papanicolaou EA50', to: '/san-pham/papanicolaou-ea50' },
    ],
  },
  '/vat-tu-tieu-hao': {
    seoTitle: 'Vật tư tiêu hao mô học: lam kính, cassette, lamen | Ecolink',
    description: 'Xem lam kính, cassette mô, lamen và vật tư tiêu hao phục vụ giải phẫu bệnh tại Ecolink. Kiểm tra model, tính tương thích và gửi yêu cầu báo giá.',
    intro: 'Tìm vật tư cho các bước nhận mẫu, xử lý mô, thu lát cắt và hoàn thiện tiêu bản. Khi chọn sản phẩm, hãy kiểm tra kích thước, mã hàng và khả năng tương thích với thiết bị đang sử dụng.',
    links: [
      { label: 'Lam kính tích điện dương PCI', to: '/san-pham/lam-kinh-tich-dien-duong-pci' },
      { label: 'Cassette mô có nắp', to: '/san-pham/casette-co-nap' },
      { label: 'Lamen phủ lam kính', to: '/san-pham/lamen-phu-lam-kinh' },
    ],
  },
  '/khang-the': {
    seoTitle: 'Kháng thể hóa mô miễn dịch Vitro theo nhóm bệnh lý | Ecolink',
    description: 'Tra cứu nhóm kháng thể hóa mô miễn dịch Vitro theo marker, clone và nhóm bệnh lý tại Ecolink. Đối chiếu tài liệu hãng và yêu cầu tư vấn từng kháng thể.',
    intro: 'Tra cứu kháng thể theo tên marker, clone hoặc nhóm bệnh lý. Thông tin danh mục giúp định hướng lựa chọn; mã hàng, quy cách và khả năng cung cấp được xác nhận khi báo giá.',
    links: [
      { label: 'Danh sách kháng thể Vitro', to: '/khang-the/khang-the-vitro' },
      { label: 'Nhóm bệnh lý mô lympho', to: '/khang-the/khang-the-vitro/benh-ly-mo-lympho' },
      { label: 'Nhóm bệnh lý mô mềm', to: '/khang-the/khang-the-vitro/benh-ly-mo-mem' },
    ],
  },
}
