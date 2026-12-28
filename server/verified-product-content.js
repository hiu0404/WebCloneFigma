// Manufacturer facts for catalog records whose original entry only had a summary.
// These are family-level specifications. Catheter, kit and ordering codes vary by configuration.
// Existing admin-entered values take precedence over these fallbacks.
export const verifiedProductContent = {
  'mkkxn56lp8qp': {
    manufacturerUrl: 'https://bio-optica.it/ftp/Sito/technical_datasheet/Trimmingtech130_en.pdf',
  },
  '6ee8xhiah749': {
    manufacturerUrl: 'https://bio-optica.it/ftp/Sito/technical_datasheet/PiastraCalda_en.pdf',
  },
  '7jmcy66xtmse': {
    manufacturerUrl: 'https://bio-optica.it/ftp/Sito/Manuali/eng/Bagno1770.pdf',
  },
  'nadf5ia2f5eu': {
    manufacturerUrl: 'https://bio-optica.it/ftp/Sito/technical_datasheet/Set10-10_en.pdf',
  },
  'rlxp45qtnhur': {
    manufacturerUrl: 'https://bio-optica.it/ftp/Sito/technical_datasheet/Set10-10_en.pdf',
  },
  '67k4r3zk9a23': {
    manufacturerUrl: 'https://bio-optica.it/ftp/Sito/technical_datasheet/Set10-10_en.pdf',
  },
  'hteisb71v0nc': {
    manufacturerUrl: 'https://bio-optica.it/ftp/Sito/technical_datasheet/Centralina_en.pdf',
  },
  'esa97g9i6in7': {
    model: 'B-PRO450',
    manufacturerUrl: 'https://landing.bio-optica.it/tissue-processor-b-pro450/',
    faqs: [
      { question: 'Máy xử lý mô B-PRO450 dùng trong công đoạn nào?', answer: 'Theo Bio-Optica, B-PRO450 là hệ thống xử lý mẫu mô học tự động, phục vụ các bước khử nước và thấm paraffin trước khi đúc khối mô.', sourceUrl: 'https://landing.bio-optica.it/tissue-processor-b-pro450/' },
      { question: 'B-PRO450 có theo dõi thuốc thử không?', answer: 'Nhà sản xuất công bố hệ thống nhận diện bình thuốc thử bằng RFID để hỗ trợ theo dõi thuốc thử và quy trình xử lý. Cấu hình triển khai cần được xác nhận theo tài liệu của model.', sourceUrl: 'https://landing.bio-optica.it/tissue-processor-b-pro450/' },
      { question: 'B-PRO450 có chế độ xử lý mẫu nhanh không?', answer: 'Bio-Optica giới thiệu cả quy trình xử lý thường quy và xử lý nhanh cho mẫu sinh thiết; thời gian cụ thể phụ thuộc mẫu và giao thức được chọn.', sourceUrl: 'https://landing.bio-optica.it/tissue-processor-b-pro450/' },
      { question: 'B-PRO450 có hỗ trợ kỹ thuật từ xa không?', answer: 'Theo Bio-Optica, thiết bị có bộ định tuyến tích hợp để hỗ trợ kỹ thuật từ xa. Kết nối thực tế cần được xác nhận khi triển khai tại cơ sở.', sourceUrl: 'https://landing.bio-optica.it/tissue-processor-b-pro450/' },
      { question: 'B-PRO450 xử lý thuốc thử và khí thải như thế nào?', answer: 'Nhà sản xuất mô tả bình thuốc thử nạp sẵn có RFID và bộ lọc than hoạt tính cho hơi thuốc thử. Cần đối chiếu cấu hình và vật tư thay thế của máy được cung cấp.', sourceUrl: 'https://landing.bio-optica.it/tissue-processor-b-pro450/' },
    ],
  },
  'beuvhzwx91j1': {
    model: 'IPI Pathomat',
    manufacturerUrl: 'https://www.islandpolymer.com/copy-of-patho-products',
    faqs: [
      { question: 'IPI Pathomat phù hợp với phòng xét nghiệm nào?', answer: 'Island Polymer giới thiệu Pathomat là máy dán màng phủ tiêu bản tự động cho phòng mô bệnh học có khối lượng tiêu bản lớn. Cần đối chiếu khay lam và quy trình vận hành với cấu hình dự kiến.', sourceUrl: 'https://www.islandpolymer.com/copy-of-patho-products' },
      { question: 'IPI Pathomat sử dụng loại vật tư phủ lam nào?', answer: 'Brochure của Island Polymer giới thiệu IPI Pathotape là màng phủ dùng với Pathomat. Cần xác nhận đúng loại màng và dung môi theo cấu hình máy được cung cấp.', sourceUrl: 'https://casaalvarez.com/wp-content/uploads/2025/04/IPI-Pathomat-brochure-English_.pdf' },
      { question: 'IPI Pathomat xử lý được bao nhiêu khay lam trong một lượt?', answer: 'Brochure của hãng nêu khả năng xử lý tối đa bốn khay, tổng cộng 120 lam trong 12 phút ở điều kiện nêu trong tài liệu; hiệu suất thực tế phụ thuộc quy trình vận hành.', sourceUrl: 'https://casaalvarez.com/wp-content/uploads/2025/04/IPI-Pathomat-brochure-English_.pdf' },
      { question: 'IPI Pathomat hỗ trợ khay 20 hay 30 lam?', answer: 'Theo brochure của hãng, máy hỗ trợ khay 20 và 30 lam của nhiều nhà sản xuất, với chương trình dán phủ cấu hình theo loại khay. Cần kiểm tra tương thích khay cụ thể trước khi đặt máy.', sourceUrl: 'https://casaalvarez.com/wp-content/uploads/2025/04/IPI-Pathomat-brochure-English_.pdf' },
      { question: 'IPI Pathomat có hệ thống lọc hơi dung môi không?', answer: 'Brochure mô tả bộ lọc than hoạt tính nhằm giảm phát tán hơi dung môi. Phương án thông khí và bảo trì cần được xác nhận khi lắp đặt.', sourceUrl: 'https://casaalvarez.com/wp-content/uploads/2025/04/IPI-Pathomat-brochure-English_.pdf' },
    ],
  },
  'qz22b9zwuw5h': {
    model: 'IPI Pathoslide',
    manufacturerUrl: 'https://www.islandpolymer.com/copy-of-patho-products',
    faqs: [
      { question: 'IPI Pathoslide khác Pathomat ở điểm nào?', answer: 'Theo Island Polymer, Pathoslide xử lý từng lam và phù hợp nơi có lượng mẫu thấp hoặc cần xử lý lát cắt tức thì; Pathomat là hệ thống tự động cho lượng tiêu bản lớn hơn.' },
      {"question": "IPI Pathoslide dùng màng phim hay lá kính phủ?", "answer": "Brochure của IPI mô tả Pathoslide dán màng phim IPI Pathotape lên từng lam.", "sourceUrl": "https://bazar.lifem.cz/_soubory/produkty_dokumenty/IPI_Pathoslide_Flyer_English_Rev_22_02.pdf"},
      {"question": "Pathoslide chạy theo khay hay từng lam?", "answer": "IPI giới thiệu Pathoslide là hệ thống tự động nạp từng lam, phù hợp để cân nhắc khi số lam cần phủ mỗi lượt ít.", "sourceUrl": "https://www.islandpolymer.com/copy-of-ipi-pathocut"},
    ],
  },
  'o25wyg9e0pjy': {
    model: 'TissueScope iQ',
    manufacturerUrl: 'https://www.hurontechnologies.com/tissuescope-iq/',
    faqs: [
      { question: 'TissueScope iQ chứa được bao nhiêu lam kính?', answer: 'Huron công bố sức chứa tối đa 400 lam tiêu chuẩn hoặc 200 lam khổ rộng trong năm cartridge. Sức chứa thực tế phụ thuộc cách phối hợp định dạng lam.' },
      {"question": "Mỗi cartridge của TissueScope iQ chứa bao nhiêu lam?", "answer": "Huron công bố mỗi cartridge chứa 80 lam tiêu chuẩn hoặc 40 lam khổ đôi. Có thể phối hợp cartridge hai cỡ trong cùng máy.", "sourceUrl": "https://www.hurontechnologies.com/wp-content/uploads/2025/12/2025_iQ_Brochure_RUO.pdf"},
      {"question": "Có cần máy chủ riêng để dựng và xem ảnh TissueScope iQ không?", "answer": "Brochure hãng liệt kê khả năng dựng và xem ảnh trực tiếp trên hệ thống. Tích hợp kho ảnh của đơn vị là phần cấu hình riêng.", "sourceUrl": "https://www.hurontechnologies.com/wp-content/uploads/2025/12/2025_iQ_Brochure_RUO.pdf"},
    ],
  },
  'kbog7oe1kd5r': {
    model: 'TissueScope LE',
    manufacturerUrl: 'https://www.hurontechnologies.com/tissuescope-le/',
    faqs: [
      { question: 'TissueScope LE quét được những cỡ lam nào?', answer: 'Huron công bố thiết bị quét tối đa 12 lam tiêu chuẩn 1 × 3 inch, tối đa 6 lam 2 × 3 inch hoặc một lam lớn đến 6 × 8 inch, tùy giá đỡ sử dụng.', sourceUrl: 'https://www.hurontechnologies.com/tissuescope-le/' },
      { question: 'TissueScope LE dùng chế độ quét sáng trường hay huỳnh quang?', answer: 'Trang thông số của Huron ghi chế độ tạo ảnh Brightfield cho TissueScope LE. Cần xác nhận model khác nếu quy trình yêu cầu huỳnh quang.', sourceUrl: 'https://www.hurontechnologies.com/tissuescope-le/' },
      { question: 'TissueScope LE có hỗ trợ quét Z-Stack không?', answer: 'Huron liệt kê tính năng quét Z-Stack trên trang sản phẩm TissueScope LE.', sourceUrl: 'https://www.hurontechnologies.com/tissuescope-le/' },
      { question: 'TissueScope LE có đọc mã vạch trên lam không?', answer: 'Theo Huron, thiết bị hỗ trợ quét mã vạch dựa trên hình ảnh. Cần thử với loại nhãn và quy trình quản lý lam của phòng xét nghiệm.', sourceUrl: 'https://www.hurontechnologies.com/tissuescope-le/' },
      { question: 'TissueScope LE xuất ảnh ở định dạng nào?', answer: 'Huron công bố định dạng ảnh BigTIFF dạng kim tự tháp và các tùy chọn xuất JPEG hoặc TIFF; lựa chọn định dạng cần đối chiếu với hệ thống lưu trữ đang dùng.', sourceUrl: 'https://www.hurontechnologies.com/tissuescope-le/' },
    ],
  },
  'ia7ccxoa03z3': {
    model: 'TissueScope LE120',
    manufacturerUrl: 'https://www.hurontechnologies.com/solutions/tissuescope-le120/',
    faqs: [
      { question: 'TissueScope LE120 quét liên tục được bao nhiêu lam?', answer: 'Huron công bố hệ thống có thể nạp để quét liên tục tối đa 120 lam sáng trường tiêu chuẩn; các khổ lam lớn hơn dùng cấu hình giá đỡ khác.' },
      {"question": "TissueScope LE120 có đọc mã vạch 2D không?", "answer": "Brochure LE120 ghi khả năng đọc mã vạch 1D và 2D dựa trên hình ảnh.", "sourceUrl": "https://www.hurontechnologies.com/wp-content/uploads/2025/12/2025_LE120_Brochure_RUO.pdf"},
      {"question": "LE120 có hỗ trợ quét nhiều lớp tiêu điểm không?", "answer": "Huron liệt kê khả năng cấu hình chế độ quét Z-Stack trên LE120.", "sourceUrl": "https://www.hurontechnologies.com/wp-content/uploads/2025/12/2025_LE120_Brochure_RUO.pdf"},
    ],
  },
  'kvns9yu4lmqy': {
    manufacturerUrl: 'https://vitro.bio/en/anatomical-pathology-instrumentation-vitrostainer/',
    faqs: [
      { question: 'VitroStainer 42 có bao nhiêu vị trí lam và thuốc thử?', answer: 'Theo Vitro, máy có 42 vị trí lam độc lập và 56 vị trí thuốc thử. Đây là sức chứa, không phải số lam xử lý mỗi giờ.', sourceUrl: 'https://vitro.bio/en/anatomical-pathology-instrumentation-vitrostainer/' },
      { question: 'Các lam trong cùng một lượt có phải dùng chung quy trình nhuộm không?', answer: 'Mỗi lam được xử lý độc lập. VitroStainer 42 có thể thực hiện đồng thời nhiều quy trình nhuộm khác nhau.', sourceUrl: 'https://vitro.bio/en/anatomical-pathology-instrumentation-vitrostainer/' },
      { question: 'VitroStainer 42 kiểm soát nhiệt độ thuốc thử bằng cách nào?', answer: 'Máy có tấm làm lạnh tích hợp để duy trì nhiệt độ thuốc thử trong quá trình làm việc.', sourceUrl: 'https://vitro.bio/en/anatomical-pathology-instrumentation-vitrostainer/' },
      { question: 'Máy có tự kiểm tra vật tư không?', answer: 'Vitro công bố chức năng kiểm tra tự động thuốc thử và vật tư tiêu hao trên VitroStainer 42.', sourceUrl: 'https://vitro.bio/en/anatomical-pathology-instrumentation-vitrostainer/' },
      { question: 'VitroStainer 42 có chức năng vệ sinh tự động không?', answer: 'Máy tích hợp chu trình vệ sinh tự động. Lịch bảo trì cụ thể cần đối chiếu với hướng dẫn của hãng cho thiết bị đã lắp đặt.', sourceUrl: 'https://vitro.bio/en/anatomical-pathology-instrumentation-vitrostainer/' },
    ],
  },
  'gwbrx2mer5l7': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/leica-dm-il-led',
  },
  't9y0kvytexku': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/leica-dmi1',
  },
  'hafusi3x0lmj': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/dmi8',
  },
  'jopto8gur3t4': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/mateo',
  },
  'fcjckll1dnjy': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/thunder-imager-cell',
  },
  'scc5k2eny7zc': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/leica-dvm6',
  },
  'x0h36rlvfabz': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/ivesta-3',
  },
  '8b2hc2r3cgc8': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/dm4-b-and-dm6-b-upright-microscopes',
  },
  '5t4hm1henq5d': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/leica-dm500',
  },
  '0ok72w94hi9r': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/leica-dm750',
  },
  '2h8mq1ca68s4': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/visoria-b',
  },
  'dtx4e3j4g9ac': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/leica-lmd7',
  },
  'xmce1a8vtedd': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/leica-lmd7',
  },
  'ifrrmf8nzzx8': {
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/leica-dm-ilm',
  },
  '6pgnovr83cvu': {
    manufacturerUrl: 'https://www.hurontechnologies.com/vx504/',
  },
  'c9lrs814ek2f': {
    manufacturerUrl: 'https://www.hurontechnologies.com/ht540/',
  },
  'x5naegdv6pws': {
    manufacturerUrl: 'https://www.citotest.com/Laser-Cassette-Printer-pd795833098.html',
  },
  '2i1pwglz90ka': {
    manufacturerUrl: 'https://www.citotest.com/Laser-Cassette-Printer-pd756833098.html',
  },
  '167ag83tli52': {
    manufacturerUrl: 'https://www.citotest.com/Laser-Slide-Printer-pd767833098.html',
    faqs: [
      { question: 'Máy in lam kính US-100 dùng công nghệ in gì?', answer: 'Citotest mô tả US-100 sử dụng laser UV không tiếp xúc để in trên lam kính.', sourceUrl: 'https://www.citotest.com/Laser-Slide-Printer-pd767833098.html' },
      { question: 'US-100 mất bao lâu để in một lam?', answer: 'Theo trang sản phẩm Citotest, tốc độ in được công bố là khoảng 3–5 giây cho một lam trong điều kiện thử của hãng.', sourceUrl: 'https://www.citotest.com/Laser-Slide-Printer-pd767833098.html' },
      { question: 'US-100 có in được mã vạch 1D và 2D không?', answer: 'Citotest liệt kê khả năng xuất chữ, số, đồ họa và mã vạch 1D, 2D. Cần kiểm tra định dạng mã cụ thể khi tích hợp.', sourceUrl: 'https://www.citotest.com/Laser-Slide-Printer-pd767833098.html' },
      { question: 'US-100 có hỗ trợ kết nối LIS/HIS không?', answer: 'Trang sản phẩm Citotest ghi khả năng tương thích với LIS/HIS. Giao thức và phạm vi tích hợp tại từng cơ sở cần được xác nhận trước khi triển khai.', sourceUrl: 'https://www.citotest.com/Laser-Slide-Printer-pd767833098.html' },
      { question: 'US-100 có đầu đọc mã vạch tích hợp không?', answer: 'Citotest mô tả đầu đọc mã vạch tích hợp và khả năng kết nối đầu đọc ngoài trên US-100.', sourceUrl: 'https://www.citotest.com/Laser-Slide-Printer-pd767833098.html' },
    ],
  },
  '9n3eil6kr1hd': {
    manufacturerUrl: 'https://www.citotest.com/PCI-Microscope-Slides-NEWLY-UPGRADED-SLIDE-pd526927768.html',
    highlights: ['Lam kính PCI cho quy trình IHC', 'Bề mặt tăng khả năng bám dính mẫu', 'Kiểm tra tương thích máy nhuộm theo cấu hình'],
    specs: 'Dòng sản phẩm tham chiếu: Citotest Color-PLUS PCI\nVật liệu: Kính siêu trắng\nKích thước theo hãng: 25 × 75 mm\nĐộ dày theo hãng: 1,0–1,2 mm\nMã hàng và tương thích máy: Xác nhận trước khi đặt',
  },
  'u4apz8mzvuqd': {
    manufacturerUrl: 'https://www.citotest.com/EM-102-Tissue-Processing-Embedding-Cassettes-pd42170927.html',
    highlights: ['Cassette có nắp khóa gài', 'Vật liệu POM', 'Lỗ hình chữ nhật'],
    specs: 'Dòng sản phẩm tham chiếu: Citotest EM 102\nVật liệu: POM\nKiểu lỗ: Hình chữ nhật\nMặt ghi thông tin: Mặt trước nghiêng\nMã hàng và cách đóng gói: Xác nhận theo cấu hình đặt mua',
  },
  'ptgc9syjril7': {
    manufacturerUrl: 'https://www.citotest.com/EstaGlas-Microscope-Cover-Glass-pd48926927.html',
    highlights: ['Kính phủ tiêu bản dòng EstaGlas', 'Nhiều lựa chọn kích thước và độ dày', 'Cần xác nhận mã hàng trước khi đặt'],
    specs: 'Loại vật tư: Lamen kính phủ tiêu bản\nVật liệu: Kính siêu trắng Citotest CSW\nKích thước và độ dày: Có nhiều mã cấu hình; xác nhận theo mã hàng',
  },
  '5wbg1qw73wml': {
    manufacturerUrl: 'https://www.citotest.com/EM-109-Tissue-Processing-Embedding-Cassettes-pd46409927.html',
    highlights: ['Cassette EM 109 bằng POM', 'Lỗ hình vuông', 'Nhiều màu và cách đóng gói theo mã hàng'],
    specs: 'Dòng sản phẩm tham chiếu: Citotest EM 109\nVật liệu: POM\nKiểu lỗ: Hình vuông\nMàu sắc, cách đóng gói và mã hàng: Xác nhận theo cấu hình đặt mua',
  },
  'ghcqeiar20qw': {
    manufacturerUrl: 'https://www.citotest.com/Paraffin-Wax-pd49535817.html',
    highlights: ['Paraffin dạng hạt', 'Dùng cho thấm và đúc mô', 'Nhiều mức nhiệt độ nóng chảy theo mã hàng'],
    specs: 'Loại vật tư: Sáp paraffin mô học dạng hạt\nThành phần theo hãng: Paraffin tinh chế và polymer nhựa\nNhiệt độ nóng chảy: Tùy mã hàng; đối chiếu trước khi đặt',
  },
  'bl9oudmlze4w': {
    manufacturerUrl: 'https://www.citotest.com/Reusable-Base-Molds-pd43945817.html',
    highlights: ['Khuôn đúc nền tái sử dụng', 'Nhiều kích thước theo mã hàng', 'Dùng cùng cassette và trạm đúc tương thích'],
    specs: 'Loại vật tư: Khuôn đúc nền tái sử dụng\nVật liệu: Inox\nKích thước lòng khuôn: Phụ thuộc mã hàng; đối chiếu cassette tương ứng',
  },
  'hb7dhxb3cotn': {
    manufacturerUrl: 'https://bio-optica.it/en/products/137/161/1',
    highlights: ['Dung dịch nhuộm nhân mô học', 'Dùng trong quy trình H&E', 'Đối chiếu quy cách theo mã hàng'],
    specs: 'Loại hóa chất: Dung dịch Mayer Hematoxylin\nỨng dụng: Nhuộm nhân trong quy trình H&E\nQuy cách: Phụ thuộc mã hàng Bio-Optica',
  },
  't03d173qc7so': {
    manufacturerUrl: 'https://bio-optica.it/en/products/137/162/1',
    highlights: ['Dung dịch Eosin Y trong cồn 0,5%', 'Dùng trong quy trình H&E', 'Đối chiếu quy cách theo mã hàng'],
    specs: 'Loại hóa chất: Dung dịch Eosin Y trong cồn 0,5%\nỨng dụng: Nhuộm bào tương trong quy trình H&E\nQuy cách: Phụ thuộc mã hàng Bio-Optica',
  },
  'sn5f1w9dscvm': {
    manufacturerUrl: 'https://bio-optica.it/ftp/Sito/technical_datasheet/12011_en.pdf',
    highlights: ['Thuốc nhuộm nhân trong bộ Papanicolaou', 'Phối hợp với OG6 và EA50', 'Đối chiếu mã và quy cách trước khi đặt'],
    specs: 'Loại hóa chất: Dung dịch Harris Hematoxylin\nỨng dụng: Nhuộm nhân trong quy trình Papanicolaou\nQuy cách: Phụ thuộc mã hàng Bio-Optica',
  },
  'vsgqfr2txkb5': {
    manufacturerUrl: 'https://bio-optica.it/ftp/Sito/technical_datasheet/12019_en.pdf',
    highlights: ['Dung dịch nhuộm bào tương Pap', 'Dùng cùng Harris Hematoxylin và OG6', 'Đối chiếu quy cách theo mã hàng'],
    specs: 'Loại hóa chất: Dung dịch Papanicolaou EA50\nỨng dụng: Nhuộm bào tương trong quy trình Pap\nQuy cách: Phụ thuộc mã hàng Bio-Optica',
  },
  '7x7nztsispg8': {
    manufacturerUrl: 'https://bio-optica.it/ftp/Sito/technical_datasheet/12013_en.pdf',
    highlights: ['Dung dịch nhuộm thành phần sừng hóa', 'Dùng cùng Harris Hematoxylin và EA50', 'Đối chiếu quy cách theo mã hàng'],
    specs: 'Loại hóa chất: Dung dịch Papanicolaou OG6\nỨng dụng: Nhuộm tế bào sừng hóa trong quy trình Pap\nQuy cách: Phụ thuộc mã hàng Bio-Optica',
  },
  '10ht9nuddidr': {
    manufacturerUrl: 'https://bio-optica.it/ftp/Sito/technical_datasheet/05030_en.pdf',
    highlights: ['Thuốc thử oxy hóa cho PAS', 'Nồng độ acid periodic 1%', 'Dùng cùng thuốc thử Schiff theo quy trình'],
    specs: 'Loại hóa chất: Dung dịch Periodic Acid 1%\nỨng dụng: Bước oxy hóa trong quy trình PAS\nQuy cách: Phụ thuộc mã hàng Bio-Optica',
  },
  'qe9eeg59vmor': {
    manufacturerUrl: 'https://bio-optica.it/ftp/Sito/technical_datasheet/20001_en.pdf',
    highlights: ['Thuốc thử tạo màu trong PAS', 'Dùng sau bước oxy hóa bằng acid periodic', 'Đối chiếu quy cách theo mã hàng'],
    specs: 'Loại hóa chất: Thuốc thử Schiff Hotchkiss McManus\nỨng dụng: Phản ứng màu trong quy trình PAS\nQuy cách: Phụ thuộc mã hàng Bio-Optica',
  },
  '7yje5e70ep7d': {
    brand: 'Leica Microsystems',
    manufacturerUrl: 'https://www.leica-microsystems.com/en/products/microscopes/family/leica-fs-c',
    description: 'Leica FS C và FS M là hai cấu hình kính hiển vi so sánh phục vụ đối chiếu hai vật chứng. FS C hỗ trợ điều khiển cơ giới cho công việc cần thay đổi cấu hình quan sát thường xuyên; FS M dùng thao tác thủ công. Có thể sử dụng trong giám định dấu trên đầu đạn, vỏ đạn, dấu công cụ và tài liệu khi cấu hình quang học phù hợp. Cần xác nhận cấu hình bàn mẫu, chiếu sáng, camera và phần mềm theo yêu cầu phòng giám định. Kết luận do giám định viên đưa ra từ vật chứng và quy trình chuyên môn.',
    specs: 'Dòng sản phẩm: Leica FS C / FS M\nKiểu thiết bị: Kính hiển vi so sánh hai mẫu\nĐiều khiển: FS C cơ giới; FS M thủ công\nCấu hình quang học, camera và phụ kiện: Đối chiếu báo giá theo model',
  },
  'i7cozpddj7xf': {
    brand: 'Plan 1 Health', origin: 'Ý',
    manufacturerUrl: 'https://www.p1h.it/en/2022/05/20/healthport-minimax-2/',
    highlights: ['Buồng cấy dưới da kích thước nhỏ', 'Buồng bằng titan, vách ngăn silicone', 'Nhiều cấu hình catheter theo mã đặt hàng'],
    description: 'HEALTHPORT miniMAX của Plan 1 Health là buồng tiếp cận tĩnh mạch cấy dưới da có kích thước nhỏ. Theo nhà sản xuất, thiết kế dạng nêm hỗ trợ đặt vào túi dưới da; hãng giới thiệu sản phẩm cho trường hợp cần buồng nhỏ, gồm bệnh nhi khi được bác sĩ chỉ định. Cấu hình catheter và thành phần bộ dụng cụ thay đổi theo mã hàng. Cần xác nhận mã, tài liệu sử dụng, kim Huber tương thích và điều kiện lâm sàng trước khi đặt hàng hoặc sử dụng.',
    specs: 'Vật liệu buồng: Titan\nDạng buồng: Hình nêm\nKích thước đáy buồng: 21 × 16 mm\nChiều cao buồng: 8,6 mm\nKhối lượng buồng: 6 g\nThể tích trong: 0,2 ml\nVách ngăn: Silicone\nCatheter và bộ dụng cụ: Phụ thuộc mã cấu hình của hãng',
  },
  'yulpuptwkc3g': {
    brand: 'Plan 1 Health', origin: 'Ý',
    manufacturerUrl: 'https://www.p1h.it/en/2022/05/23/healthport-lp/',
    highlights: ['Buồng titan dạng thấp', 'Vách ngăn silicone tự kín', 'Có nhiều lựa chọn catheter'],
    description: 'HEALTHPORT LP của Plan 1 Health là buồng tiếp cận tĩnh mạch cấy dưới da dạng thấp. Buồng titan hình tròn và vách ngăn silicone được hãng thiết kế để hỗ trợ định vị khi chọc kim phù hợp. Các bộ All-in-One có lựa chọn catheter silicone hoặc PUR tùy mã đặt hàng. Cần đối chiếu mã sản phẩm, thành phần bộ dụng cụ và hướng dẫn sử dụng cho chỉ định cụ thể.',
    specs: 'Vật liệu buồng: Titan\nDạng buồng: Tròn, dạng thấp\nĐường kính đáy: 26 mm\nChiều cao buồng: 10,2 mm\nKhối lượng buồng: 8,5 g\nThể tích trong: 0,53 ml\nVách ngăn: Silicone\nCatheter và bộ dụng cụ: Phụ thuộc mã cấu hình của hãng',
  },
  'sasxwg5q4mls': {
    brand: 'Plan 1 Health', origin: 'Ý',
    manufacturerUrl: 'https://www.p1h.it/en/2022/06/14/healthport-plp/',
    highlights: ['Buồng dạng thấp bằng polysulfone và titan', 'Khoang trong bằng titan', 'Nhiều lựa chọn catheter theo mã hàng'],
    description: 'HEALTHPORT PLP của Plan 1 Health là buồng tiếp cận tĩnh mạch cấy dưới da dạng thấp. Nhà sản xuất công bố cấu trúc gồm polysulfone và titan, khoang trong bằng titan và vách ngăn silicone. Dòng này có nhiều cấu hình catheter và bộ dụng cụ. Cần xác nhận mã hàng, thành phần bộ, kim tương thích và hướng dẫn sử dụng theo chỉ định của cơ sở y tế.',
    specs: 'Vật liệu buồng: Titan và polysulfone\nDạng buồng: Tròn, dạng thấp\nĐường kính đáy: 27 mm\nChiều cao buồng: 10,6 mm\nKhối lượng buồng: 5,9 g\nThể tích trong: 0,36 ml\nVách ngăn: Silicone\nCatheter và bộ dụng cụ: Phụ thuộc mã cấu hình của hãng',
  },
  '3qse96487cxq': {
    brand: 'Plan 1 Health', origin: 'Ý',
    manufacturerUrl: 'https://www.p1h.it/en/2022/05/23/healthport-power-ti-2/',
    highlights: ['Buồng titan cho dòng tiêm cản quang áp lực', 'Vách ngăn silicone', 'Giới hạn tiêm phụ thuộc cấu hình tương thích'],
    description: 'HEALTHPORT POWER TI của Plan 1 Health thuộc dòng buồng cấy dưới da được hãng thiết kế cho tiêm thuốc cản quang bằng bơm áp lực khi dùng đúng cấu hình. Buồng bằng titan, dạng nêm và có vách ngăn silicone. Trước mỗi lần tiêm phải xác nhận đúng mã buồng, catheter, kim, chất cản quang và giới hạn áp suất, lưu lượng trong tài liệu sử dụng hiện hành. Việc chỉ định và thao tác thuộc nhân viên y tế được đào tạo.',
    specs: 'Vật liệu buồng: Titan\nDạng buồng: Hình nêm\nKích thước đáy: 22 × 26 mm\nChiều cao buồng: 13 mm\nKhối lượng buồng: 12 g\nThể tích trong: 0,82 ml\nVách ngăn: Silicone\nGiới hạn tiêm áp lực: Xác nhận theo mã bộ và hướng dẫn hãng trước khi sử dụng',
  },
  'i67szgdtbsqj': {
    brand: 'Plan 1 Health', origin: 'Ý',
    manufacturerUrl: 'https://www.p1h.it/en/2022/05/23/healthport-power-lpt-2/',
    highlights: ['Buồng titan dạng thấp cho dòng tiêm cản quang áp lực', 'Vách ngăn silicone dạng vòm', 'Cấu hình catheter theo mã đặt hàng'],
    description: 'HEALTHPORT POWER LPT của Plan 1 Health là buồng cấy dưới da dạng thấp thuộc dòng được hãng thiết kế cho tiêm thuốc cản quang bằng bơm áp lực khi dùng đúng cấu hình. Vách ngăn silicone dạng vòm hỗ trợ định vị. Cần xác nhận mã buồng, catheter, kim chuyên dụng và điều kiện tiêm theo tài liệu sử dụng hiện hành; các thông số của một mã không áp dụng mặc định cho mọi bộ.',
    specs: 'Vật liệu buồng: Titan\nDạng buồng: Tròn, dạng thấp\nĐường kính đáy: 25 mm\nChiều cao buồng: 10 mm\nKhối lượng buồng: 10,3 g\nThể tích trong: 0,6 ml\nVách ngăn: Silicone\nGiới hạn tiêm áp lực: Xác nhận theo mã bộ và hướng dẫn hãng trước khi sử dụng',
  },
}

export function withVerifiedProductContent(item) {
  const verified = verifiedProductContent[item?.id]
  if (!verified) return item
  // Upgrade only an exact, unedited Phase 2 seed. Preserve hidden and edited answers.
  const seedSize = { esa97g9i6in7: 2, beuvhzwx91j1: 1, qz22b9zwuw5h: 1, ia7ccxoa03z3: 1, o25wyg9e0pjy: 1 }[item.id]
  if (seedSize && item.faqs?.length === seedSize && item.faqs.every((faq,i) =>
    !faq.sourceUrl && faq.enabled !== false && faq.question === verified.faqs[i].question &&
    faq.answer === verified.faqs[i].answer)) item = { ...item, faqs: verified.faqs }
  const result = Object.fromEntries([
    ...Object.entries(item),
    ...Object.entries(verified).filter(([key]) => !item[key] || (key === 'faqs' && Array.isArray(item[key]) && item[key].length === 0)),
  ])
  // Only cite reviewed text, including existing CMS copies of the expanded FAQ.
  if (!['qz22b9zwuw5h', 'ia7ccxoa03z3', 'o25wyg9e0pjy'].includes(item.id) || item.editorial?.suppressFaq ||
      result.model !== verified.model || result.manufacturerUrl !== verified.manufacturerUrl || !Array.isArray(result.faqs)) return result
  const original = verified.faqs[0]
  const missing = f => f.enabled !== false && !f.sourceUrl && f.question === original.question && f.answer === original.answer
  if (result.faqs.some(missing)) result.faqs = result.faqs.map(f => missing(f) ? { ...f, sourceUrl: verified.manufacturerUrl } : f)
  return result
}
