// Bio-Optica Trimming Tech 130, Rev. 006. Evidence and editorial scope in docs/seo/TRIMMING_TECH_130.md.
export const factsheet = 'https://bio-optica.it/ftp/Sito/technical_datasheet/Trimmingtech130_en.pdf'
export const makerPage = 'https://bio-optica.it/en/products/143/192/1'
export const cover = '/images/ban-phau-tich-benh-pham-trimming-tech-130-bio-optica.webp'
export const heading = 'Bàn phẫu tích bệnh phẩm Trimming Tech 130 – Bio-Optica, Ý'
export const seoTitle = 'Bàn phẫu tích bệnh phẩm Trimming Tech 130 | Bio-Optica'
export const seoDescription = 'Bàn phẫu tích bệnh phẩm Trimming Tech 130 của Bio-Optica hút hơi tại ba vị trí. Xem thông số, chọn bồn rửa bên trái hoặc bên phải và yêu cầu báo giá.'
export const summary = 'Bàn phẫu tích bệnh phẩm Trimming Tech 130 của Bio-Optica Milano dành cho bác sĩ và kỹ thuật viên giải phẫu bệnh khi quan sát, mô tả và cắt đại thể mẫu mô bảo quản trong formalin. Bàn rộng 1.300 mm, có mặt cắt đục lỗ, bồn rửa và bồn thu formalin riêng. Hệ thống hút hơi tại ba vị trí kết nối với đường thải khí ra ngoài. Tùy cách bố trí phòng, đơn vị có thể chọn bồn rửa bên trái hoặc bên phải.'

export const questions = [
  ['Chọn mã Trimming Tech 130 nào nếu đường nước ở bên phải?', 'Mã 50-130-002 có bồn rửa bên phải, còn 50-130-001 có bồn bên trái. Nên xác nhận hướng bồn trên bản vẽ nhìn từ phía người thao tác và đối chiếu cả vị trí ống thoát ở mặt sau.'],
  ['Phòng có hốc rộng 1.300 mm có đặt vừa bàn không?', 'Chưa thể kết luận chỉ từ chiều rộng. Bàn sâu 750 mm, cao 2.330 mm và có đầu nối khí ở phía trên. Cần kiểm tra thêm lối đưa bàn vào phòng, không gian đấu nối và đường di chuyển của xe chứa can.'],
  ['Có thể dùng bàn chỉ với bộ lọc mà không nối ống thải khí không?', 'Cả hai phương án trong tài liệu của hãng đều dẫn khí ra ngoài sau khi lọc. Nếu phòng chưa có tuyến ống phù hợp, cần khảo sát phương án thoát khí trước khi chọn thiết bị.'],
  ['Bộ lọc HEPA có đi kèm bàn phẫu tích không?', 'Hãng lắp sẵn bộ lọc formalin kèm lọc sơ cấp 50-F020 và bố trí sẵn chỗ cho bộ lọc HEPA. Bộ lọc HEPA 50-F005 thuộc danh mục tùy chọn.'],
  ['Có thể bổ sung hệ thống chụp ảnh sau khi bàn đã lắp đặt không?', 'Theo Bio-Optica, bộ chụp ảnh và ghi hình 50-500-074 chỉ lắp tại nhà máy trong quá trình sản xuất. Nếu khoa cần lưu ảnh đại thể, hãy ghi mã này trong yêu cầu cấu hình ban đầu.'],
  ['Đặt mua bộ nghiền chất thải có ảnh hưởng đến bản vẽ phòng không?', 'Có. Tâm thoát nước tiêu chuẩn ở khoảng 400 mm tính từ sàn, còn cấu hình có bộ nghiền ở khoảng 200 mm. Cần xác nhận lại cao độ trên bản vẽ trước khi thi công.'],
].map(([question, answer]) => ({ question, answer, enabled: true, sourceUrl: factsheet }))

const manufacturer = 'Bio-Optica Milano S.p.A.'
const specs = [
  ['Model', 'Trimming Tech 130'],
  ['Nhà sản xuất', manufacturer],
  ['Kích thước tổng thể (rộng × sâu × cao)', '1.300 × 750 × 2.330 mm'],
  ['Khối lượng', 'Khoảng 140 kg'],
  ['Vùng làm việc (rộng × sâu)', '1.260 × 640 mm'],
  ['Chiều cao mặt bàn', '900 mm'],
  ['Thân bàn và mặt làm việc', 'Thép không gỉ AISI 304, thân dày 1,5 mm và mặt bàn dày 1 mm'],
  ['Tấm cắt bằng polyethylene', '350 × 450 × 20 mm, có bốn chân đỡ cao 30 mm'],
  ['Hai bồn lớn', '400 × 400 × 200 mm mỗi bồn, một bồn có tấm đỡ đục lỗ tháo rời'],
  ['Bồn thu formalin', '150 × 300 × 100 mm'],
  ['Dung tích can formalin', 'Can cấp 10 L và can thu 10 L'],
  ['Giới hạn hành trình kính trước', 'Cách mặt bàn 230 mm khi hạ và 500 mm khi nâng'],
  ['Lưu lượng hút', '1.300 m³/h'],
  ['Vận tốc dòng khí ở mặt trước', '0,7 m/s'],
  ['Đầu nối thải khí', 'Đường kính 250 mm, trên nóc bàn'],
  ['Nguồn điện', '230 V, 50–60 Hz'],
  ['Công suất tiêu thụ', '1 kW'],
  ['Dòng điện danh định', '10 A, cầu chì tác động chậm'],
  ['Ổ cắm cho thiết bị ngoài', 'Hai ổ Schuko ở mặt trước, bên ngoài vùng làm việc'],
  ['Đường cấp nước nóng và lạnh', 'Mỗi đầu nối 1/2 inch'],
  ['Đường thoát nước', 'Xi phông 1¼ inch ở phía sau, vị trí tùy bên đặt bồn'],
  ['Chiếu sáng', 'Ba đèn LED, 10 W mỗi đèn, độ rọi tổng cộng 1.500 lux'],
]
export const guide = {
  mobileContact: true,
  manufacturer,
  category: 'Bàn phẫu tích bệnh phẩm',
  facts: [['Model', 'Trimming Tech 130'], ['Nhà sản xuất', manufacturer], ['Xuất xứ', 'Ý'], ['Ứng dụng', 'Cắt đại thể bệnh phẩm mô học'], ['Hệ thống hút', 'Ba vị trí hút, lưu lượng 1.300 m³/h']],
  specs,
  sections: [
    {id:'tong-quan', title:'Trimming Tech 130 trong phòng phẫu tích đại thể', blocks:[
      {text:'Khi tiếp nhận một bệnh phẩm phẫu thuật đã ngâm formalin, bác sĩ cần có đủ chỗ để quan sát mẫu, ghi nhận đặc điểm đại thể và chọn phần mô cần khảo sát. Cùng lúc đó, kỹ thuật viên cần sắp xếp dụng cụ, hộp đựng mẫu và cassette sao cho có thể đối chiếu từng phần mô với hồ sơ bệnh phẩm. Cách chia mặt bàn giữa vùng cắt và vùng rửa vì vậy ảnh hưởng trực tiếp đến thao tác của cả hai người.'},
      {text:'Trimming Tech 130 bố trí vùng cắt trên một bồn có tấm đỡ tháo rời. Bên cạnh là bồn rửa có nước nóng, lạnh và một bồn nhỏ dành riêng cho formalin. Người phụ trách có thể chọn hướng đặt cụm bồn từ khi lên bản vẽ, tùy theo chiều tiếp nhận mẫu và vị trí đường nước trong phòng.'},
      {text:'Bio-Optica thiết kế bàn cho nhân viên y tế làm việc trong phòng xét nghiệm mô học. Công đoạn chính tại bàn là cắt và thu nhỏ bệnh phẩm trước khi chuyển mẫu sang khâu xử lý mô.'},
    ]},
    {id:'dac-diem', title:'Đặc điểm của bàn phẫu tích có hệ thống hút hơi formalin', blocks:[
      {heading:'Ba vị trí hút quanh vùng cắt', text:'Hơi được hút qua mặt đỡ đục lỗ, lưới phía trước dưới kệ và lưới ở phần trên của khoang làm việc. Cách bố trí này giúp thu hơi ngay gần mặt cắt và cả ở phần phía trên của khoang. Quạt điều chỉnh bằng biến tần đưa luồng khí qua bộ lọc sơ cấp và bộ lọc chính trước khi thải ra ngoài.'},
      {heading:'Kính trước nâng hạ bằng điện', text:'Kính nhiều lớp ở phía trước và hai bên giúp giới hạn vùng phát tán hơi mà vẫn cho phép quan sát bệnh phẩm. Khi người dùng nâng kính trước, chức năng thông gió tự động có thể tăng mức hút theo chuyển động của kính. Cơ cấu nâng có bộ mở khóa bằng tay dùng trong trường hợp khẩn cấp.'},
      {heading:'Mặt bàn inox liền tấm và tấm đỡ tháo rời', text:'Mặt bàn bằng thép không gỉ AISI 304 có gờ giữ chất lỏng và không có đường hàn trên bề mặt. Các lỗ đường kính 7 mm trên tấm đỡ vừa cho nước thoát xuống bồn, vừa tạo đường hút hơi từ vùng cắt. Khi vệ sinh, nhân viên có thể tháo tấm đỡ để tiếp cận lòng bồn bên dưới.'},
      {heading:'Đường cấp và thu formalin tách khỏi bồn rửa', text:'Vòi cấp formalin điều khiển bằng bàn đạp, giúp người thao tác hạn chế chạm tay vào van. Bồn thu có nắp và giỏ lọc giữ lại cặn rắn trước khi dung dịch chảy vào can. Cảm biến mức trên can thu kết hợp đèn báo và tín hiệu âm thanh để nhân viên nhận biết khi cần kiểm tra can.'},
      {heading:'Vòi rửa kéo dài và hệ thống rửa trong bồn', text:'Đầu vòi có dây mềm kéo dài tới các vị trí trên mặt bàn, với van điều chỉnh áp lực nước riêng. Hệ thống rửa bên trong bồn vùng cắt hỗ trợ làm sạch phần nằm dưới tấm đỡ, nơi đầu vòi phía trên khó tiếp cận.'},
      {heading:'Chiếu sáng và điều khiển tại vị trí làm việc', text:'Ba đèn LED chiếu sáng vùng thao tác để bác sĩ quan sát bề mặt và diện cắt của bệnh phẩm. Trên màn hình cảm ứng, người dùng có thể theo dõi tốc độ quạt, điều chỉnh kính trước và xem cảnh báo ngay tại bàn.'},
    ]},
    {id:'ung-dung', title:'Ứng dụng trong giải phẫu bệnh và xét nghiệm mô học', blocks:[
      {heading:'Quan sát và mô tả bệnh phẩm phẫu thuật', text:'Tại khoa Giải phẫu bệnh, bác sĩ cần quan sát hình dạng, kích thước và các mốc giải phẫu của bệnh phẩm trước khi chọn vùng khảo sát. Vùng làm việc rộng 1.260 mm cho phép bố trí tấm cắt và dành phần mặt bàn còn lại cho dụng cụ. Khi cần đánh dấu diện cắt phẫu thuật, khoa có thể đối chiếu bộ màu đi kèm với quy ước đang sử dụng.'},
      {heading:'Phân chia mẫu mô để chuyển sang khâu xử lý', text:'Một bệnh phẩm có thể cho nhiều phần mô cần khảo sát riêng. Tại phòng mô học, kỹ thuật viên có thể bố trí cassette theo mã mẫu ở phía thuận tay để đối chiếu với phần mô bác sĩ vừa chọn. Việc xác nhận mã và bàn giao mẫu vẫn tuân theo quy trình của từng đơn vị.'},
      {text:'Ở công đoạn tiếp theo, mẫu trong cassette được chuyển sang máy xử lý mô rồi đến trạm đúc khối paraffin. Khi lập danh mục mua sắm, khoa có thể xem xét riêng thiết bị và vật tư cho từng khâu.', links:[['/vat-tu-tieu-hao/cassette','Cassette mô học'],['/san-pham/may-xu-ly-mo','Máy xử lý mô'],['/san-pham/may-duc-benh-pham','Máy đúc khối paraffin']]},
    ]},
    {id:'thong-so', title:'Thông số kỹ thuật Trimming Tech 130', blocks:[{table:'specs'}]},
    {id:'cau-hinh', title:'Cấu hình và phụ kiện của bàn phẫu tích Bio-Optica', blocks:[
      {heading:'Các thành phần đi kèm theo tài liệu của hãng', text:'Bảng dưới đây dựa trên tài liệu kỹ thuật phiên bản 006 của Bio-Optica. Khi so sánh báo giá, phòng vật tư nên đối chiếu từng dòng với danh mục bàn giao của cấu hình được chào.', columns:['Mã hoặc tên bộ','Thành phần tiêu chuẩn'], rows:[
        ['50-500-050','Tấm cắt bằng polyethylene'],['50-500-051','Vòi rửa có dây mềm kéo dài'],['50-500-052 và 50-500-053','Giỏ lọc và nắp inox của bồn thu formalin'],['50-500-071','Bộ vệ sinh'],['KIT059FO','Bộ xử lý tràn formaldehyde'],['50-F020','Bộ lọc formalin kèm lọc sơ cấp'],['Bio Marking Dyes','Bộ màu đánh dấu diện cắt phẫu thuật, 7 màu, mỗi lọ 30 mL'],
      ]},
      {heading:'Các tùy chọn cần chốt trước khi sản xuất', text:'Hãng chỉ lắp các phụ kiện dưới đây trong quá trình sản xuất. Khoa nên xác định sớm nhu cầu lưu hình ảnh, bố trí dụng cụ và xử lý chất thải để phòng vật tư đưa đúng mã vào yêu cầu báo giá.', columns:['Mã tùy chọn','Phụ kiện lắp tại nhà máy'], rows:[
        ['50-500-055','Bộ nghiền chất thải điều khiển bằng bàn đạp'],['50-500-068','Hệ thống tia cực tím có hẹn giờ tắt và màn cuốn bảo vệ cho model 130'],['50-500-060','Giá giữ dao bằng nam châm'],['50-500-061','Hộp đựng khăn giấy'],['50-500-074','Hệ thống chụp ảnh và ghi hình'],
      ]},
      {heading:'Vật tư thay thế và lựa chọn bổ sung', text:'Bộ lọc formalin 50-F020 có thể thay từ phía trước. Hãng liệt kê bộ lọc than hoạt tính 50-F018 như một phương án thay thế và bộ lọc HEPA 50-F005 là tùy chọn riêng. Đơn vị cần xác nhận loại lọc phù hợp với mục đích sử dụng trước khi đặt mua.'},
      {text:'Tùy nhu cầu, khoa có thể đề nghị thêm thước chia milimét 50-500-054, ghế xoay 40-300-450, bục đứng 40-300-451 hoặc đèn ánh sáng lạnh có kính lúp 3 điốp 50-500-069. Nếu cần mặt bàn và bồn bằng thép AISI 316, hãy ghi rõ yêu cầu này khi lập cấu hình.'},
    ]},
    {id:'lap-dat', title:'Cách chọn vị trí bồn rửa và chuẩn bị mặt bằng lắp đặt', blocks:[
      {heading:'Đối chiếu hai mã đặt hàng với bản vẽ phòng', text:'Hãy xác định trước vị trí người đứng cắt, nơi nhận lọ bệnh phẩm và phía chuyển cassette đi. Từ đó, khoa có thể chọn bên đặt bồn sao cho khi rửa dụng cụ, người thao tác ít phải đưa tay qua vùng đang đặt mẫu.', columns:['Mã sản phẩm','Cách bố trí'], rows:[['50-130-001','Bồn rửa bên trái. Đối chiếu với đường nước và khoảng thao tác phía trái.'],['50-130-002','Bồn rửa bên phải. Kiểm tra vị trí thoát nước phía sau tương ứng.']]},
      {heading:'Kiểm tra lối vận chuyển, điện và nước', text:'Bên cạnh kích thước thân bàn, bản vẽ cần thể hiện khoảng trống trên nóc cho đầu nối khí và lối ra vào của xe chứa can phía dưới. Điểm cấp điện của thiết bị nằm phía sau bên trái, ở độ cao khoảng 2 m. Bộ phận kỹ thuật cần đối chiếu nguồn điện, đường nước nóng, nước lạnh và cao độ thoát nước với cấu hình đã chọn.'},
      {heading:'Xác định tuyến thải khí ra ngoài', text:'Với đường ống không có hệ thống hút bổ trợ, hãng quy định chiều dài tối đa 3 m và đường kính tối thiểu 250 mm. Nếu sử dụng mạng ống có hút của bệnh viện, cần chuyển bản vẽ tuyến ống cho đơn vị phụ trách thông gió để kiểm tra khả năng kết nối. Hai phương án đều đưa khí đã lọc ra ngoài phòng.'},
    ]},
    {id:'bao-gia', title:'Tư vấn cấu hình và báo giá Trimming Tech 130 tại Ecolink', blocks:[
      {text:'Để Ecolink tư vấn sát với mặt bằng, quý đơn vị vui lòng cho biết số lượng bàn, hướng đặt bồn và các phụ kiện cần lắp tại nhà máy. Nếu đang cải tạo phòng, đơn vị có thể gửi thêm sơ đồ cấp thoát nước và tuyến thải khí để cùng rà soát trước khi chốt mã hàng.'},
      {text:'Khi cần lập hồ sơ mua sắm, hãy nêu rõ yêu cầu về catalogue, bảng đối chiếu thông số và danh mục phụ kiện. Quý đơn vị có thể dùng nút yêu cầu báo giá cạnh ảnh sản phẩm hoặc liên hệ trực tiếp với Ecolink.', links:[['/lien-he','Liên hệ Ecolink để nhận tài liệu và báo giá']]},
    ]},
  ],
}
