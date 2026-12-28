// Bio-Optica 40-100-200 only. Version differences and evidence in docs/seo/BPRO450.md.
export const factsheet = 'https://bio-optica.it/ftp/Sito/technical_datasheet/BPRO450_en.pdf'
export const makerPage = 'https://bio-optica.it/en/products/143/195/1'
export const cover = '/images/may-xu-ly-mo-bio-optica-b-pro450.webp'
export const heading = 'Máy xử lý mô B-PRO450 – Bio-Optica, Ý'
export const seoTitle = 'Máy xử lý mô tự động B-PRO450 Bio-Optica | 450 cassette'
export const seoDescription = 'Máy xử lý mô tự động B-PRO450 của Bio-Optica xử lý tối đa 450 cassette tiêu chuẩn mỗi mẻ. Xem thông số, vật tư RFID và yêu cầu báo giá theo cấu hình.'
export const summary = 'Máy xử lý mô tự động B-PRO450 của Bio-Optica Milano là hệ thống kín dùng trong khoa giải phẫu bệnh để chuẩn bị mẫu mô trước khi đúc khối paraffin. Giá đỡ bằng thép không gỉ có ba tầng, mỗi tầng chứa tối đa 150 cassette tiêu chuẩn. Kỹ thuật viên có thể theo dõi tình trạng thuốc thử trên màn hình cảm ứng và lựa chọn thời điểm hoàn tất mẻ xử lý theo lịch làm việc của khoa. Với mã máy 40-100-200, phòng xét nghiệm cần dự trù can thuốc thử Bio-Optica có gắn thẻ RFID.'

export const questions = [
  ['Máy B-PRO450 có xử lý được 450 bệnh phẩm trong một mẻ không?', 'Hãng tính sức chứa theo cassette tiêu chuẩn. Một bệnh phẩm có thể cần nhiều cassette nên số bệnh phẩm trong một mẻ còn tùy thuộc vào số cassette của từng ca. Khi dự trù công suất, khoa nên thống kê số cassette theo từng khung giờ tiếp nhận.'],
  ['Có cần chờ đủ ba tầng cassette mới chạy máy không?', 'Máy hỗ trợ mẻ ít hơn sức chứa tối đa. Ba cảm biến quang trong buồng xử lý giúp kiểm soát mức chất lỏng theo tải. Khoa có thể cân nhắc lịch giao mẫu cho bộ phận đúc khối khi quyết định thời điểm chạy mẻ.'],
  ['B-PRO450 có dùng được can thuốc thử thông thường không?', 'Với mã 40-100-200, máy chỉ nhận diện thuốc thử trong can Bio-Optica có gắn thẻ RFID. Khi so sánh báo giá, cần kiểm tra mã vật tư và quy cách đóng gói, kể cả khi tên hóa chất trùng với loại khoa đang dùng.'],
  ['Máy xử lý mô có thay thế máy đúc khối paraffin không?', 'Hai máy đảm nhiệm hai công đoạn khác nhau. B-PRO450 đưa paraffin thấm vào mô. Sau đó, kỹ thuật viên sử dụng trạm đúc để định hướng mẫu trong khuôn và tạo khối paraffin cho công đoạn cắt lát.'],
  ['Khoa sử dụng cassette cỡ lớn cần đặt thêm phụ kiện nào?', 'Bio-Optica liệt kê giỏ dành cho mẫu khổ lớn mã 40-500-071 trong nhóm tùy chọn. Khoa nên gửi kích thước cassette đang dùng để xác nhận độ tương thích và số lượng xếp được trong mỗi mẻ.'],
  ['Có sẵn đầu nối với hệ thống hút khí trung tâm của bệnh viện không?', 'Đầu nối dẫn hơi ra ngoài đường kính 100 mm, mã 40-500-061, là phụ kiện tùy chọn. Nếu bệnh viện có đường hút trung tâm, bộ phận kỹ thuật cần đối chiếu vị trí và yêu cầu đấu nối trước khi chốt cấu hình.'],
].map(([question, answer]) => ({ question, answer, enabled: true, sourceUrl: factsheet }))

const manufacturer = 'Bio-Optica Milano S.p.A.'
const mpn = '40-100-200'
const specs = [
  ['Model', 'B-PRO450'],
  ['Nhà sản xuất', manufacturer],
  ['Mã sản phẩm', mpn],
  ['Sức chứa tối đa', '450 cassette tiêu chuẩn mỗi mẻ, 3 tầng × 150 cassette'],
  ['Buồng xử lý', 'Thép không gỉ, tích hợp hệ thống hút hơi'],
  ['Cảm biến quang', '3 cảm biến mức chất lỏng và 1 cảm biến chống tràn'],
  ['Khoang đặt can', '15 vị trí'],
  ['Nhận diện thuốc thử', 'Can Bio-Optica gắn thẻ RFID'],
  ['Bình paraffin', '3 bình, dung tích từ 4,4 đến 5 lít mỗi bình'],
  ['Nhiệt độ gia nhiệt paraffin', '52–65 °C'],
  ['Quản lý vật tư', 'RMS theo dõi thuốc thử, paraffin, chu trình rửa và bộ lọc'],
  ['Lọc hơi', 'Hai bộ lọc than hoạt tính, thông gió cưỡng bức'],
  ['Màn hình', 'Cảm ứng màu LCD-TFT 15 inch'],
  ['Kết nối', '2 cổng USB và 1 cổng mạng LAN'],
  ['Hệ điều hành', 'Linux'],
  ['Nguồn điện', '230 V, 50–60 Hz'],
  ['Công suất điện', '1,8 kW'],
  ['Kích thước máy (rộng × sâu × cao)', '850 × 750 × 1.650 mm'],
  ['Không gian đặt máy theo bảng thông số (rộng × sâu × cao)', '1.000 × 900 × 1.800 mm'],
  ['Khối lượng', '250 kg'],
]

export const guide = {
  manufacturer, mpn, mobileContact: true, category: 'Máy xử lý mô bệnh phẩm', specs,
  facts: [
    ['Mã máy', mpn], ['Sức chứa mỗi mẻ', 'Tối đa 450 cassette tiêu chuẩn'],
    ['Kiểu máy', 'Hệ thống kín'], ['Nhận diện can', 'RFID'],
  ],
  sections: [
    { id:'tong-quan', title:'Máy xử lý mô B-PRO450 trong quy trình giải phẫu bệnh', blocks:[
      { text:'Sau khi phẫu tích đại thể, một bệnh phẩm có thể được chia thành nhiều mẫu mô, mỗi mẫu nằm trong một cassette có mã nhận diện. Các cassette này đi qua khâu xử lý mô trước khi chuyển đến bàn đúc. Đây là lúc khoa cần biết có bao nhiêu cassette chờ xử lý và khi nào bộ phận đúc khối có thể tiếp nhận.' },
      { heading:'Từ cassette chứa mẫu đến khối paraffin', text:'Trong buồng kín của B-PRO450, các cassette nằm trên giá đỡ trong khi máy đưa thuốc thử vào và rút ra theo chương trình đã chọn. Các công đoạn khử nước và làm trong tạo điều kiện để paraffin thấm vào mô. Khi mẻ xử lý kết thúc, mẫu đã thấm paraffin vẫn cần được định hướng và đúc thành khối tại trạm đúc.' },
      { text:'Khi lập danh mục thiết bị cho một khoa mới, có thể xem xét đồng thời ba vị trí làm việc liên tiếp. Số cassette chuyển từ bàn phẫu tích quyết định lượng việc của máy xử lý mô, còn thời điểm máy hoàn tất lại quyết định số khối cần đúc trong ca tiếp theo.', links:[
        ['/san-pham/ban-phau-tich-benh-pham','Bàn phẫu tích bệnh phẩm Trimming Tech 130'],
        ['/vat-tu-tieu-hao/cassette','Cassette dùng trong mô học'],
        ['/san-pham/may-duc-benh-pham','Máy đúc bệnh phẩm bằng paraffin'],
      ] },
    ] },
    { id:'suc-chua', title:'Cách tính sức chứa 450 cassette theo lịch làm việc của khoa', blocks:[
      { text:'Giả sử trong ngày khoa tiếp nhận 100 bệnh phẩm, trung bình mỗi bệnh phẩm cần ba cassette tiêu chuẩn. Tổng cộng sẽ có 300 cassette, tương đương sức chứa tối đa của hai tầng. Nếu cùng số bệnh phẩm đó cần trung bình năm cassette, tổng số sẽ là 500 và vượt sức chứa của một mẻ. Vì vậy, số ca tiếp nhận chỉ có ý nghĩa khi đi kèm số cassette thực tế.' },
      { heading:'Những số liệu nên thu thập trước khi chọn máy', columns:['Nhu cầu của khoa','Cách đối chiếu với B-PRO450'], rows:[
        ['Mẻ đông nhất trong ngày','Thống kê số cassette cùng chờ tại một thời điểm và so sánh với giới hạn 450 cassette tiêu chuẩn.'],
        ['Mẫu về rải rác','Ghi lại giờ nhận các nhóm mẫu và giờ cần chuyển sang đúc khối để xem khi nào cần chạy mẻ nhỏ.'],
        ['Mẫu khổ lớn','Tách riêng số cassette đặc biệt và xác nhận sức chứa với giỏ tương ứng.'],
        ['Ca làm việc buổi sáng','Đối chiếu giờ kết thúc mẻ đêm với số người và số vị trí đúc khối sẵn sàng nhận mẫu.'],
      ] },
      { heading:'Chọn lịch xử lý thường quy, qua đêm hoặc cuối tuần', text:'Bio-Optica mô tả bốn chế độ làm việc gồm Immediate, Overnight, Weekend và Macro. Chẳng hạn, nếu khoa thường chuyển cassette sang bàn đúc vào đầu ca sáng, giờ hoàn tất mẻ đêm là thông tin cần thống nhất giữa hai bộ phận. Với các nhóm mẫu có yêu cầu xử lý khác nhau, khoa cần tính riêng từng mẻ dù tổng số cassette vẫn dưới 450.' },
    ] },
    { id:'cong-nghe', title:'Gia nhiệt EHE và quản lý thuốc thử bằng RFID trên B-PRO450', blocks:[
      { heading:'Gia nhiệt thuốc thử trước khi vào buồng xử lý', text:'Bộ trao đổi nhiệt EHE (Enhanced Heat Exchanger) cho phép làm nóng thuốc thử trước khi đưa vào buồng. Hãng mô tả cả chương trình thường quy và chương trình nhanh cho mẫu sinh thiết nhỏ. Thời gian hoàn tất phụ thuộc vào đặc điểm mẫu và chương trình mà phòng xét nghiệm đã thẩm định, do đó cần tính lịch riêng cho từng nhóm mẫu.' },
      { heading:'Nhận diện can và theo dõi lịch thay vật tư', text:'Thẻ RFID giúp máy nhận diện loại thuốc thử và số lô của can. Hệ thống quản lý thuốc thử RMS theo dõi việc sử dụng thuốc thử, paraffin, chu trình rửa và bộ lọc. Khi bàn giao ca, kỹ thuật viên có thể xem tình trạng thuốc thử trên màn hình để dự kiến những vật tư cần chuẩn bị cho mẻ kế tiếp.' },
      { heading:'Kiểm tra hệ thống trước mẻ chạy đêm', text:'Máy tự kiểm tra trước mỗi lần xử lý để phát hiện bất thường có thể làm gián đoạn chương trình. Trong buồng xử lý, ba cảm biến quang theo dõi mức chất lỏng khi tải thay đổi. Cảm biến thứ tư có nhiệm vụ phát hiện nguy cơ tràn. Đây là hai chức năng cần phân biệt khi tìm hiểu cách máy kiểm soát một mẻ chưa đầy tải.' },
    ] },
    { id:'thong-so', title:'Thông số kỹ thuật máy xử lý mô Bio-Optica B-PRO450', blocks:[
      { text:'Bảng dưới đây áp dụng cho mã 40-100-200 theo tài liệu kỹ thuật Bio-Optica Rev. 05 ngày 18/05/2026. Trong danh mục của hãng, B-PRO450 OPEN có mã riêng là 40-100-201. Khi đối chiếu hồ sơ mua sắm, hãy kiểm tra cả tên model và mã đặt hàng.' },
      { table:'specs' },
    ] },
    { id:'vat-tu', title:'Cấu hình, phụ kiện tùy chọn và vật tư cho máy xử lý mô', blocks:[
      { text:'Cấu hình máy được hãng mô tả gồm buồng xử lý, giá cassette ba tầng, khoang đặt can, ba bình paraffin và màn hình cảm ứng. Để so sánh hai báo giá, khoa nên yêu cầu ghi riêng phụ kiện đặt thêm, số lượng vật tư cấp ban đầu và vật tư cần mua định kỳ.' },
      { heading:'Phụ kiện tùy chọn theo mã đặt hàng Bio-Optica', columns:['Mã phụ kiện','Công dụng và nhu cầu cần xác nhận'], rows:[
        ['65-SL3000','Bộ lưu điện UPS. Cần đối chiếu với phương án cấp điện dự phòng của bệnh viện.'],
        ['40-500-061','Đầu nối đường kính 100 mm để dẫn hơi ra hệ thống hút bên ngoài.'],
        ['40-500-071','Giỏ dành cho mẫu khổ lớn. Cần xác nhận kích thước cassette dự kiến sử dụng.'],
        ['14007','Đầu đọc mã vạch kết nối USB, dùng khi khoa có nhu cầu đọc mã.'],
      ] },
      { heading:'Danh mục tham khảo để dự trù vật tư', text:'Các mã dưới đây giúp bộ phận vật tư tra cứu đúng quy cách trong tài liệu hãng. Số lượng đặt mua tùy thuộc vào tần suất chạy máy và kế hoạch thay vật tư của khoa.', columns:['Mã hàng','Tên và quy cách'], rows:[
        ['450001','Formalin đệm trung tính 10%, can 5 lít'],
        ['450003','Nước cất, can 5 lít'],
        ['450004 / 450005 / 450006','B-Alcohol 70, B-Alcohol 95 và B-Alcohol tuyệt đối, mỗi loại đóng can 5 lít'],
        ['450007','X-Free, can 5 lít'],
        ['450010','Can rỗng dùng để thu paraffin khi xả'],
        ['450011','Bộ lọc than hoạt tính thay thế'],
        ['450012','Paraffin BioWax, quy cách 3,8 kg'],
      ] },
    ] },
    { id:'lap-dat', title:'Khảo sát mặt bằng và hệ thống hút hơi khi lắp đặt B-PRO450', blocks:[
      { heading:'Lối vận chuyển và khoảng trống phía sau máy', text:'Máy nặng 250 kg và sâu 750 mm. Khi khảo sát, bộ phận kỹ thuật cần đo cả cửa ra vào, lối rẽ, thang máy và khoảng mở cửa khoang can. Hướng dẫn sử dụng Rev. 01 yêu cầu sàn phẳng, ổn định và khoảng cách tới tường phía sau ít nhất 20 cm. Tính riêng chiều sâu thân máy và khoảng hở này đã là 950 mm, lớn hơn mức 900 mm trong bảng thông số. Vì vậy, cần xác nhận bản vẽ lắp đặt đúng phiên bản máy trước khi bố trí phòng.' },
      { heading:'Đường hút hơi và vị trí thu paraffin', text:'B-PRO450 sử dụng hai bộ lọc than hoạt tính. Nếu khoa dự kiến đấu nối với đường hút trung tâm, hãy ghi rõ nhu cầu này khi khảo sát mặt bằng. Với paraffin cần xả, hãng cho phép thu vào can bên trong máy (PWD) hoặc dẫn qua ống ra ngoài (EWD). Cách thu gom sẽ ảnh hưởng đến vị trí đặt vật chứa và khoảng trống cần dành cho người thao tác.' },
    ] },
    { id:'bao-gia', title:'Yêu cầu báo giá máy xử lý mô B-PRO450 theo cấu hình', blocks:[
      { text:'Để Ecolink tư vấn sát với nhu cầu của khoa, anh chị có thể gửi số cassette của mẻ lớn nhất, loại cassette đang dùng, lịch giao mẫu cho bàn đúc và thông tin về hệ thống hút khí. Nếu đang thay máy cũ, ảnh chụp vị trí dự kiến lắp đặt cùng kích thước lối vào sẽ giúp bộ phận kỹ thuật chuẩn bị cho buổi khảo sát.' },
      { text:'Khi liên hệ, vui lòng ghi mã 40-100-200 và các phụ kiện cần bổ sung để nhận catalogue, bảng cấu hình và báo giá tách riêng phần máy, vật tư ban đầu và vật tư thay thế.', links:[['/lien-he','Liên hệ Ecolink để nhận tư vấn và báo giá B-PRO450']] },
    ] },
  ],
}
