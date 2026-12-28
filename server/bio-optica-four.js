import { createHash } from 'node:crypto'

export const profiles = {
  "t7636qy7zeh2": {
    "model": "Trimming Tech 150",
    "slug": "ban-phau-tich-trimming-tech-150",
    "categorySlug": "trimmingtech",
    "previous": "/uploads/products/1798453991092____nh_ChatGPT_21_03_10_25_thg_12__2026.png",
    "image": "/images/bio-optica-trimming-tech-150.webp",
    "size": [
      564,
      705
    ],
    "alt": "Bàn phẫu tích Bio-Optica Trimming Tech 150 với khoang làm việc và bồn rửa bên phải",
    "review": "668ae1842a93143a32e82aac35cf5e84e75305a558698b9ded08b2ed7e241d87"
  },
  "qm9oxfszc4j2": {
    "model": "WB100",
    "slug": "be-cang-mo-tron-wb100",
    "categorySlug": "tissue-tension",
    "previous": "/uploads/products/1798452587962_bio-optica-wb100.jpeg",
    "image": "/images/bio-optica-wb100.webp",
    "size": [
      1024,
      558
    ],
    "alt": "Bể căng mô Bio-Optica WB100 với lòng bể tròn màu đen, nắp rời và núm điều nhiệt",
    "review": "76f5aa8a4d547676dd4cd2671afb5b406d44d6a81fcbfb00d1191cde30496c9a"
  },
  "z8i93a0nn2si": {
    "model": "Trimming Tech 180",
    "slug": "ban-phau-tich-trimming-tech-180",
    "categorySlug": "trimmingtech",
    "previous": "/uploads/products/1798454041882____nh_ChatGPT_21_03_10_25_thg_12__2026.png",
    "image": "/images/bio-optica-trimming-tech-180.webp",
    "size": [
      573,
      721
    ],
    "alt": "Ảnh minh họa bàn phẫu tích trong tài liệu Trimming Tech 180 của Bio-Optica",
    "review": "27510699a8d05ac44985a3d4c724e540c685f99d525fb790141274102e23a2ab"
  },
  "lnykovxw3295": {
    "model": "B-Print C",
    "slug": "may-in-laser-cassette-b-print-c",
    "categorySlug": "laser-cassette",
    "previous": "/uploads/products/1798452619257_bio-optica-b-print-c.jpeg",
    "image": "/images/bio-optica-b-print-c.webp",
    "size": [
      479,
      911
    ],
    "alt": "Máy in cassette Bio-Optica B-Print C với màn hình cảm ứng, cụm nạp và khay nhận",
    "review": "96a6e180b17e06f31cebd10dac655d6cfa33e5a5f8f403cbc0772874c30fece1"
  }
}

export function reviewedModel(item) {
  const entry = Object.hasOwn(profiles, item.id) && profiles[item.id]
  if (!entry || item.brand !== 'Bio-Optica' || item.status !== 'active' ||
      item.equipmentScope !== 'pathology' || item.slug !== entry.slug ||
      item.categorySlug !== entry.categorySlug || item.model !== entry.model) return
  const source = [item.description,item.specs,item.pdfUrl,item.manufacturerUrl].join('\n').replaceAll('\r\n','\n')
  if (createHash('sha256').update(source).digest('hex') === entry.review) return entry
}

const table = (heading, rows) => ({heading, columns:['Hạng mục','Thông tin cần đối chiếu'], rows})
const section = (id,title,...blocks) => ({id,title,blocks})
const paragraph = (heading,text) => ({heading,text})
const specsSection = name => section('thong-so','Thông số kỹ thuật của '+name,{table:'specs'})
const quote = (name,text) => section('bao-gia','Yêu cầu báo giá '+name,
  {text,links:[['/lien-he','Liên hệ Ecolink để trao đổi cấu hình và nhận báo giá']]})

function station(large, [overview, layout, camera], specs, links) {
  const model = large ? 'Trimming Tech 180' : 'Trimming Tech 150'
  const flow = large ? '1.839' : '1.460'
  specs.push(
    ['Bố trí mặt bàn',large ? 'Ba bồn hoặc hai bồn kèm thùng chất thải có nắp' : 'Hai bồn, một tấm đỡ đục lỗ tháo rời'],
    ['Bồn thu formalin','150 × 300 × 100 mm'],
    ['Lưu lượng hút theo hãng',flow+' m³/h'],
    ['Vận tốc khí ở mặt trước','0,7 m/s'],
    ['Nguồn điện','230 V, 50–60 Hz'],
    ['Công suất tiêu thụ','1 kW'])
  const intro = large
    ? section('tong-quan','Bàn phẫu tích Trimming Tech 180 có những cách bố trí nào?',overview,
        paragraph('Khi nào nên chọn bồn rửa ở giữa?',
          'Nếu khoa muốn dành một vùng thao tác ở mỗi bên bồn rửa, bản ba bồn cho phép đặt bồn nước ở giữa. Khi cần bố trí vùng làm việc liền nhau, khoa có thể cân nhắc chuyển bồn rửa về một đầu bàn. Cả hai phương án đều có cùng chiều rộng tổng thể 1.800 mm.'),
        paragraph('Thùng chất thải chiếm phần nào trên mặt bàn?',
          'Ở bản tích hợp thùng có nắp, thùng nằm đối diện bồn rửa, tại một trong hai đầu bàn. Vì vậy, nếu hồ sơ mua sắm yêu cầu cả hai tấm đỡ và thùng tích hợp, khoa cần xem lại bản vẽ trước khi duyệt cấu hình.'))
    : section('tong-quan','Chọn vị trí bồn rửa cho bàn phẫu tích Trimming Tech 150',overview,
        paragraph('Bồn rửa nằm bên nào so với người đứng làm việc?',
          'Hãy nhìn từ phía người đứng trước bàn và đánh dấu vị trí bồn rửa trên bản vẽ mặt bằng. Với khu vực đặt khay ở bên trái, chẳng hạn, khoa có thể cân nhắc chọn bồn rửa bên phải để dành phía bên trái cho vùng thao tác. Cách bố trí cuối cùng còn phụ thuộc vào vị trí các đường nước.'),
        paragraph('Vùng thao tác rộng 1.460 mm có phải là chiều rộng tấm cắt?',
          'Kích thước 1.460 × 640 mm mô tả vùng làm việc hữu dụng của cả bàn, bao gồm cả khu vực bồn. Tấm kê bằng polyethylene trong danh mục tiêu chuẩn có kích thước 350 × 450 × 20 mm. Khi cần chỗ đặt thêm khay, nên đối chiếu kích thước khay với phần mặt bàn còn trống trên bản vẽ.'))
  return [
    intro,
    section('lua-chon',large ? 'So sánh Trimming Tech 180 và 150 khi bố trí phòng phẫu tích' : 'Kích thước lắp đặt và không gian thao tác của Trimming Tech 150',
      large ? layout : {text:'Bàn rộng 1.500 mm, sâu 750 mm và cao 2.330 mm. Mặt bàn cao 900 mm so với sàn. Nếu vị trí dự kiến nằm giữa hai tủ, khoa cần đo cả khoảng mở cửa tủ, khoảng trống phía trên để đấu ống và lối tiếp cận phía trước để bảo trì.'},
      paragraph(large ? 'Phần chiều rộng tăng thêm có phù hợp với nhu cầu của khoa?' : 'Khi nào nên cân nhắc bàn rộng 1.800 mm?',
        large ? 'Nếu chuyển từ bàn 150 sang 180, khoa cần tính thêm khoảng 100 kg khối lượng thiết bị theo số liệu gần đúng của hãng. Chiều cao tổng thể cũng tăng 30 mm. Hai yếu tố này ảnh hưởng đến phương án vận chuyển, đặc biệt với phòng ở tầng cao hoặc có trần kỹ thuật thấp.'
        : 'Trimming Tech 180 có vùng làm việc rộng hơn 300 mm và cho phép đặt bồn rửa ở giữa trên bản ba bồn. Nếu khoa chỉ cần một tấm đỡ đục lỗ và bồn rửa ở một đầu, bản 150 tiết kiệm 300 mm chiều ngang mà vẫn giữ chiều sâu hữu dụng 640 mm.')),
    specsSection('bàn phẫu tích Bio-Optica '+model),
    section('cau-hinh',large ? 'Phân biệt các cấu hình bồn và thùng thu chất thải trên Trimming Tech 180' : 'Mặt bàn, bồn rửa và phụ kiện của Trimming Tech 150',
      table(large ? 'Năm phương án bố trí theo tài liệu Bio-Optica' : 'Các bộ phận cần xác nhận trên bản vẽ',large ? [
        ['Ba bồn, bồn rửa ở đầu bàn','Có hai lựa chọn, bồn rửa bên trái hoặc bên phải. Hai bồn còn lại có tấm đỡ đục lỗ.'],
        ['Ba bồn, bồn rửa ở giữa','Hai tấm đỡ nằm ở hai bên bồn rửa.'],
        ['Bồn rửa trái, thùng phải','Có một tấm đỡ tháo rời và thùng chất thải có nắp bên phải.'],
        ['Bồn rửa phải, thùng trái','Thùng có nắp nằm bên trái, bồn nước ở đầu bên phải.']
      ] : [
        ['Bồn có tấm đỡ','Tấm đỡ bằng thép không gỉ có lỗ đường kính 7 mm, cho phép nước thoát xuống bồn và hơi đi vào vùng hút.'],
        ['Bồn nước','Bồn rửa có đường nước nóng và lạnh. Vòi rửa có dây kéo dài giúp tiếp cận các vị trí trên mặt bàn.'],
        ['Bồn thu formalin','Bồn thu riêng có giỏ lọc và nắp. Cần thể hiện rõ vị trí của bồn này trên bản vẽ đặt hàng.'],
        ['Vật liệu','Bản tiêu chuẩn dùng thép không gỉ AISI 304. Hãng nhận cung cấp mặt bàn và bồn bằng AISI 316 theo yêu cầu.']
      ]),
      {text:'Ảnh bìa trong tài liệu Bio-Optica minh họa dòng bàn Trimming Tech. Khi chọn phiên bản, hãy đối chiếu vị trí bồn và phụ kiện trên bản vẽ của cấu hình đặt hàng.'}),
    section('hut-hoi','Hệ thống hút hơi và đường thải khí của '+model,
      large ? {text:'Bàn thu hơi qua mặt thao tác, lưới phía trước và lưới phía trên. Khí đi qua bộ lọc sơ cấp và bộ lọc chính trước khi thoát ra ngoài. Với bản rộng 1.800 mm, Bio-Optica công bố lưu lượng 1.839 m³/h.'} : layout,
      paragraph('Đường ống của phòng có hệ thống hút riêng hay không?',
        'Bio-Optica mô tả hai phương án thải khí ra ngoài. Với tuyến ống không có quạt hút riêng, hãng nêu chiều dài tối đa 3 m và đường kính tối thiểu 250 mm. Nếu phòng đã có hệ thống hút, bộ phận kỹ thuật cần đối chiếu tuyến ống và lưu lượng thiết kế với hồ sơ của bàn trước khi chốt phương án.'),
      paragraph('Những điểm nào cần thể hiện trên bản vẽ cấp điện và nước?',
        'Theo bản thông số, điểm cấp điện nằm phía sau bên trái, ở độ cao khoảng 2 m. Đường nước nóng và lạnh đều dùng đầu nối 1/2 inch. Bản vẽ cần ghi rõ vị trí đường thoát nước để kỹ sư kiểm tra khả năng tiếp cận sau khi đưa bàn vào phòng.')),
    section('ghi-hinh','Tùy chọn camera chụp ảnh đại thể B-MACRO cho '+model,camera,
      paragraph('Những phụ kiện nào cần tách riêng trong báo giá?',
        'Trong danh mục tiêu chuẩn, hãng liệt kê tấm kê, vòi rửa kéo dài, giỏ lọc, nắp bồn thu và bộ lọc formalin kèm lọc sơ cấp. Khoa nên ghi riêng nhu cầu về camera, ghế xoay hoặc bục đứng để có thể so sánh chi phí từng lựa chọn.'),
      ...(links.length ? [{links}] : [])),
    quote('bàn phẫu tích '+model,large
      ? 'Để Ecolink lập báo giá, vui lòng cho biết khoa cần phiên bản ba bồn hay bản có thùng chất thải, vị trí bồn nước và nhu cầu ghi hình. Bản vẽ phòng kèm chiều cao trần, lối vận chuyển và điểm đấu nối khí thải sẽ giúp kỹ sư xác định các hạng mục lắp đặt.'
      : 'Vui lòng gửi Ecolink kích thước vị trí đặt bàn, hướng bồn rửa, vị trí cấp thoát nước và phương án thải khí hiện có. Nếu cần thay đổi vật liệu mặt bàn hoặc lắp thêm camera, khoa có thể đề nghị tách từng tùy chọn trong báo giá để thuận tiện đối chiếu.')
  ]
}

function bath([intro,space,control], specs) {
  specs.push(['Độ chính xác tại 40 °C','±2 °C'],['Vật liệu lòng bể','Nhôm anod hóa màu đen'],
    ['Vỏ ngoài','Nhôm phủ sơn epoxy'],['Cấp bảo vệ','IP54'])
  return [
    section('tong-quan','Bể căng mô tròn WB100 tại bàn cắt tiêu bản',intro,
      paragraph('Vì sao màu lòng bể lại quan trọng khi quan sát lát cắt?',
        'Lát cắt mỏng thường khó phân biệt trên nền sáng. Khi nhìn từ phía trên, nền đen của lòng bể tạo tương phản với phần mô trên mặt nước. Kỹ thuật viên có thể quan sát đường viền và nhận ra các nếp gấp trước khi chuyển lát cắt lên lam kính.')),
    section('lua-chon','Cách tính diện tích đặt bể WB100 bên cạnh máy cắt vi thể',space,
      paragraph('Đường kính ngoài lớn hơn lòng bể bao nhiêu?',
        'Hai đường kính chênh nhau 120 mm. Nếu bản vẽ chỉ dành một khoảng rộng 225 mm theo kích thước lòng bể thì thân máy sẽ vượt ra ngoài vị trí dự kiến. Trên sơ đồ bàn cắt, có thể đánh dấu một vòng tròn đường kính 345 mm rồi bố trí khay lam và chỗ đặt nắp ở bên cạnh.')),
    specsSection('bể căng mô tròn Bio-Optica WB100'),
    section('dieu-nhiet','Dải cài đặt và độ chính xác của bộ điều nhiệt WB100',control,
      paragraph('Thông số ±2 °C áp dụng trong điều kiện nào?',
        'Bio-Optica công bố độ chính xác ±2 °C tại điểm 40 °C. Tài liệu không nêu cùng mức sai lệch cho toàn dải từ 30 đến 80 °C. Nếu khoa cần nghiệm thu ở một điểm nhiệt độ khác, nên đưa điểm đó vào yêu cầu kỹ thuật để nhà cung cấp xác nhận.'),
      paragraph('Bể hạn chế thất thoát nhiệt bằng cách nào?',
        'Giữa lòng bể và lớp vỏ nhôm phủ sơn epoxy có lớp cách nhiệt. Hãng sử dụng bộ điều nhiệt với cảm biến giãn nở chất lỏng và trang bị thêm bộ điều nhiệt an toàn ở bộ phận gia nhiệt.')),
    section('cau-hinh','Kiểm tra cấu hình bể 1,5 lít trước khi mua',
      table('Đối chiếu nhu cầu sử dụng với vị trí lắp đặt',[
        ['Khoảng quan sát','Lòng bể đường kính 225 mm, sâu 50 mm. Nên so sánh trực tiếp với bể khoa đang dùng nếu muốn thay thế thiết bị.'],
        ['Nắp bể','Nắp nhôm rời giúp che bụi. Khi bố trí sát kệ, cần tính khoảng trống để nhấc nắp và chỗ đặt nắp khi mở.'],
        ['Nguồn điện','Bể sử dụng điện 230 V, 50/60 Hz, công suất 200 W. Bộ phận kỹ thuật có thể đối chiếu với ổ cấp điện tại bàn cắt.'],
        ['Hạ tầng','Theo tài liệu hãng, thiết bị không yêu cầu đấu đường cấp nước hoặc hệ thống hút khí riêng.']
      ])),
    quote('bể căng mô Bio-Optica WB100',
      'Vui lòng cho Ecolink biết số bàn cắt cần trang bị, kích thước phần bàn còn trống và địa điểm giao hàng. Nếu thay bể cũ, khoa có thể gửi thêm kích thước lòng bể đang dùng và yêu cầu về kiểm tra nhiệt độ khi bàn giao để được tư vấn cụ thể.')
  ]
}

function printer([intro,loader,lis], specs) {
  specs.push(['Kích thước cassette (dài × rộng × cao)','41–43 × 28–28,5 × 6–7 mm'],
    ['Góc mặt in cassette','30°, 35° hoặc 45°'],['Hướng nội dung in','0° hoặc 180°'],
    ['Thứ tự trả cassette','Vào trước, ra trước'],['Nguồn điện','100–240 V AC, 50–60 Hz'],['Công suất','240 W'])
  return [
    section('tong-quan','In thông tin nhận diện trên cassette đúc mô bằng B-Print C',intro,
      paragraph('Nội dung nào cần ưu tiên trong vùng in?',
        'Với chiều cao vùng in chỉ 6,1 mm, việc thêm một dòng chữ có thể làm giảm khoảng trống dành cho mã QR. Khi so sánh các mẫu in, khoa nên dùng dữ liệu giả lập có độ dài tương đương chuỗi ký tự dài nhất thường gặp, sau đó đối chiếu khả năng đọc bằng mắt và bằng đầu đọc tại đơn vị.')),
    section('lua-chon','Sức chứa sáu vị trí nạp và khay nhận của máy in cassette B-Print C',loader,
      paragraph('Một đợt in 150 cassette cần tính đến điều gì?',
        'Hai vị trí nạp đầy có thể chứa 150 cassette, nhiều hơn sức chứa khay nhận 50 chiếc. Ví dụ này giúp khoa dự trù chỗ thu nhận thành phẩm và phân công người theo dõi khay trong giờ cao điểm. Máy trả cassette theo thứ tự vào trước, ra trước.'),
      paragraph('Có thể dùng thời gian in để tính công suất cả ca không?',
        'Hãng nêu thời gian in tối đa 4 giây cho mỗi cassette. Để ước tính khối lượng công việc trong ca, khoa còn cần tính thời gian nhận dữ liệu, kiểm tra nội dung, bổ sung cassette và thu nhận sau in.')),
    specsSection('máy in laser cassette Bio-Optica B-Print C'),
    section('cau-hinh','Cách đối chiếu cassette và mẫu in với B-Print C',
      table('Các thông tin nên gửi khi đề nghị in thử',[
        ['Kích thước cassette','Cung cấp chiều dài, chiều rộng và chiều cao theo tài liệu của loại cassette đang sử dụng, kèm ảnh mặt in.'],
        ['Góc mặt in','Hãng liệt kê các góc 30°, 35° và 45°. Góc này mô tả độ nghiêng của mặt ghi thông tin trên cassette.'],
        ['Hướng in','Phần mềm cho phép đặt nội dung ở 0° hoặc 180°. Nên xác nhận chiều đọc khi cassette nằm trong khay của khoa.'],
        ['Bố cục nhãn','Gửi mẫu chữ, số, mã vạch hoặc mã QR đã ẩn thông tin cá nhân. Khoa có thể yêu cầu thử với các màu cassette dự kiến mua.']
      ]),
      paragraph('Khi nào nên gửi mẫu cassette thực tế?',
        'Nếu khoa dùng nhiều kiểu nắp, nhiều nhà cung cấp hoặc các loại cassette có mặt in khác nhau, nên chọn một mẫu đại diện cho từng loại. Kết quả đối chiếu nên ghi rõ loại cassette, bố cục và đầu đọc đã dùng để hai bên có cùng căn cứ khi nghiệm thu.')),
    section('ket-noi','Kết nối B-Print C với hệ thống thông tin xét nghiệm LIS',lis,
      paragraph('Máy có thể làm việc độc lập không?',
        'B-Print C có máy tính tích hợp và màn hình cảm ứng LCD 10,1 inch. Phần mềm hỗ trợ nhiều mẫu in, cho phép sắp xếp nội dung và xem trước. Khi triển khai kết nối LIS, khoa cần thống nhất với bộ phận công nghệ thông tin về các trường dữ liệu, cách chuyển lệnh in và trách nhiệm kiểm thử của mỗi bên.')),
    section('lap-dat','Bố trí máy in laser UV và phụ kiện tại khoa Giải phẫu bệnh',
      {text:'Khi đo vị trí đặt máy, bộ phận kỹ thuật cần tính cả khoảng trống phía trên để tiếp cận cụm nạp và phía trước để lấy cassette. Nếu bàn có kệ treo, hãy đối chiếu khoảng cách từ mặt bàn đến đáy kệ với chiều cao lắp đặt thực tế khi gắn phụ kiện.'},
      {text:'Tài liệu hãng liệt kê cụm lọc HEPA kết hợp than hoạt tính và khay nhận cassette. Khoa nên yêu cầu báo giá ghi rõ các bộ phận đi kèm, bộ lọc dự phòng, vật tư in thử và phạm vi hỗ trợ kết nối phần mềm.'}),
    quote('máy in laser cassette B-Print C',
      'Để Ecolink đề xuất cấu hình phù hợp, vui lòng cho biết số cassette trung bình mỗi ngày, khối lượng trong giờ cao điểm, loại cassette hiện có và nhu cầu kết nối LIS. Khi cần in thử, khoa có thể gửi mẫu nhãn dùng dữ liệu giả lập và tiêu chí đọc mã tại đơn vị.')
  ]
}

export function detailedPathology(item,parts,specs,links) {
  const profile = reviewedModel(item)
  if (!profile) return
  const sections = item.model === 'WB100' ? bath(parts,specs)
    : item.model === 'B-Print C' ? printer(parts,specs)
      : station(item.model === 'Trimming Tech 180',parts,specs,links)
  const next = {...item}
  if (item.imageUrl === profile.image) next.imageSizes = {...item.imageSizes,[profile.image]:profile.size}
  return {next,guide:{manufacturer:item.brand,category:item.categoryLabel || item.name,
    mobileContact:true,inlineContact:true,specs,facts:specs.slice(0,4),sections}}
}
