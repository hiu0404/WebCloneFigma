import {phase5Guides} from './phase5-guides.js'
// Curated defaults. Product and article targets use catalog IDs.
const pathomat = { productId: 'beuvhzwx91j1', label: 'IPI Pathomat' }
const pathoslide = { productId: 'qz22b9zwuw5h', label: 'IPI Pathoslide' }
const pap = { articleId: 'c67180c1-0329-4a6d-952c-345805a01722', label: 'Chọn dung dịch và vật tư nhuộm Pap' }
const he = { articleId: 'e62f68b8-ff89-4848-ae25-3e2f97555bee', label: 'Dung dịch nhuộm H&E pha sẵn' }
const sourceIpi = { href: 'https://www.islandpolymer.com/copy-of-patho-products', label: 'Dòng thiết bị dán phim của IPI' }
export const buyingGuides = {
  ...phase5Guides,
  '/giai-phau-benh/laminating-machine': {
    heading: 'Máy dán lam kính là gì?',
    intro: 'Máy dán lam kính (coverslipper), thường gọi là máy dán lamen tự động, phủ lớp bảo vệ lên mẫu nằm trên lam kính sau nhuộm. Lam kính mang mẫu, còn lớp phủ là lá kính mỏng hoặc màng phim tùy công nghệ của máy.',
    points: [
      'Máy dùng lá kính đặt lamen thủy tinh lên mẫu với môi trường gắn tương thích. Máy dán phim dùng vật tư phủ dạng cuộn. Hãy đối chiếu kích thước lam, mã lá kính hoặc mã phim và dung dịch được hãng chấp thuận cho đúng model.',
      'Khi chọn máy, đối chiếu số lam cần hoàn thiện mỗi ca, cách nạp từng lam hoặc theo khay, không gian bố trí và khả năng bàn giao lam từ máy nhuộm sang bước quét.',
    ],
    comparison: {
      caption: 'So sánh hai máy dán phim IPI',
      columns: [pathomat, pathoslide],
      rows: [
        ['Cách nạp', 'Nạp theo khay', 'Nạp từng lam'],
        ['Vật tư phủ', 'Màng IPI Pathotape', 'Màng IPI Pathotape'],
        ['Năng suất', 'Xác nhận theo loại khay và cấu hình', 'Flyer ghi 6 giây xử lý mỗi lam'],
        ['Nhu cầu nên đối chiếu', 'Nhiều lam cần xử lý theo lô', 'Lượng lam thấp hoặc cần xử lý từng lam'],
      ],
    },
    faqs: [
      { question: 'Hai máy IPI này có dùng lá kính thủy tinh không?', answer: 'Pathomat và Pathoslide thuộc dòng máy dán màng phim. Nếu quy trình cần lá kính, hãy chọn cấu hình máy và vật tư được hãng xác nhận cho công nghệ đó.' },
      { question: 'Cần cung cấp gì để được tư vấn công suất?', answer: 'Hãy gửi số lam trung bình và cao điểm mỗi ca, loại khay đang dùng và thời gian cần hoàn tất. Đối chiếu tốc độ hãng theo đúng điều kiện công bố và tính cả thời gian nạp, lấy lam và thay vật tư.' },
      { question: 'Máy nhuộm và máy dán lamen có cùng chức năng không?', answer: 'Máy nhuộm thực hiện bước nhuộm, máy dán thực hiện bước phủ. Trong bài về hệ Bio-Optica, AUS240 Plus là máy nhuộm và CVR909 Plus là máy dán.' },
    ],
    links: [sourceIpi, {href:'https://bazar.lifem.cz/_soubory/produkty_dokumenty/IPI_Pathoslide_Flyer_English_Rev_22_02.pdf',label:'Flyer IPI Pathoslide'} , { articleId: '780057b7-7581-43cf-b5b5-c719bb3cbed2', label: 'Đọc về trạm nhuộm và dán lam AUS240 Plus/CVR909 Plus' }, { href: '/lien-he', label: 'Tư vấn cấu hình máy dán lam kính' }],
  },
  '/hoa-chat/nhuom-thuong-quy': {
    heading: 'Chọn hóa chất cho nhuộm thường quy',
    intro: 'Xác định quy trình đang dùng là H&E cho mô học hay Pap cho tế bào học. Đối chiếu mã hóa chất, dung tích và tài liệu hãng của từng quy cách trước khi đặt.',
    links: [pap, he],
  },
  '/giai-phau-benh/immunohistochemistry': {
    heading: 'Đối chiếu cấu hình máy nhuộm hóa mô miễn dịch',
    intro: 'Đối chiếu sức chứa lam với số lam mỗi lượt và khả năng chạy các quy trình khác nhau. Khi chuẩn bị báo giá, xác nhận mã hệ phát hiện, kháng thể và vật tư theo tài liệu hãng của cấu hình cụ thể.',
    links: [{productId:'kvns9yu4lmqy',label:'Thông số và FAQ VitroStainer 42'}, {href:'/khang-the/khang-the-vitro',label:'Tra cứu kháng thể Vitro theo nhóm'}],
  },
  '/giai-phau-benh/scaning': {
    heading: 'Chọn máy quét theo khổ lam và nhu cầu lưu ảnh',
    intro: 'Lập danh sách khổ lam, số lam mỗi ca và định dạng ảnh cần lưu trước khi so sánh. Sức chứa khay và tốc độ ở một vùng quét công bố là hai thông số khác nhau.',
    links: [{articleSlug:'so-sanh-tissuescope-iq-le-le120-may-quet-tieu-ban',label:'So sánh các model TissueScope iQ, LE và LE120'}],
  },
  '/giai-phau-benh/laser-cassette': {
    heading: 'Chọn máy in theo cassette đang dùng',
    intro: 'Đối chiếu bề mặt ghi, kiểu mã và mẫu cassette thực tế. Gửi một mẫu nhãn cùng yêu cầu tích hợp để kiểm tra khả năng đọc mã trong hệ thống hiện tại.',
    links: [{articleId:'c94a0cb3-2b1d-4142-875d-3f59b6523f75',label:'Tìm hiểu riêng về máy B-PRINT C của Bio-Optica'}, {href:'/vat-tu-tieu-hao/cassette',label:'Các loại cassette mô học'}],
  },
  '/giai-phau-benh/may-in-lam-kinh': {
    heading: 'Đối chiếu lam và mã trước khi chọn máy in',
    intro: 'Chuẩn bị mẫu lam, vùng ghi và loại mã cần đọc. Xác nhận công nghệ in và khả năng tương thích với bề mặt lam theo tài liệu đúng model.',
    links: [{productId:'167ag83tli52',label:'Chi tiết máy in lam kính US-100'},{href:'/vat-tu-tieu-hao/lam-kinh',label:'Danh mục lam kính'}],
  },
  '/kinh-hien-vi/light-microscopes': {
    heading: 'Chọn cấu hình kính hiển vi quang học',
    intro: 'Bắt đầu từ loại mẫu và phương pháp tương phản cần dùng. Xác nhận vật kính, kiểu bàn mẫu và tùy chọn ghi ảnh trong cấu hình báo giá.',
    links: [{href:'/kinh-hien-vi/digital-microscopes',label:'Xem nhóm kính hiển vi kỹ thuật số'}],
  },
  '/vat-tu-tieu-hao/cassette': {
    heading: 'Đối chiếu mẫu cassette trước khi đặt',
    intro: 'Kiểm tra kiểu lỗ, nắp, mặt in và quy cách đóng gói. Nếu dùng máy in tự động, xác nhận tương thích theo mã cassette, đặc biệt khi đổi loại nắp hoặc hình dạng lỗ.',
    links: [{articleSlug:'cassette-mo-hoc-citotest-co-nap-luu-y-khi-chon-cho-xu-ly-va-duc-mau',label:'Lưu ý khi chọn cassette mô học có nắp'}],
  },
}

export function resolveBuyingGuide(path, products, articles, introOverride, override) {
  const guide = override || buyingGuides[path]
  if (!guide) return null
  const resolve = ref => {
    if (ref.href) return ref
    const p = products.find(item => item.id === ref.productId)
    const a = articles.find(item => item.id === ref.articleId || (ref.articleSlug && item.slug === ref.articleSlug))
    const href = p?.canonicalPath || (a ? '/tin-tuc/' + encodeURIComponent(a.slug) : '')
    return href ? { href, label: ref.label } : null
  }
  const columns = guide.comparison?.columns.map(resolve)
  return {
    ...guide,
    intro: introOverride?.trim() || guide.intro,
    links: [...new Map(guide.links.map(resolve).filter(link => link && link.href !== path).map(link => [link.href,link])).values()],
    comparison: columns?.every(Boolean) ? { ...guide.comparison, columns } : undefined,
  }
}
