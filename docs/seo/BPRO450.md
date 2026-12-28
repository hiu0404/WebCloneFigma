# Hồ sơ biên tập máy xử lý mô Bio-Optica B-PRO450

Đối chiếu ngày 28/12/2026 trên bản sao từ e067ea0. Sản phẩm đang công khai có ID esa97g9i6in7, nhóm tissue-processing. Giữ [URL và canonical hiện tại](https://eco-link.vn/san-pham/may-xu-ly-mo). Nội dung nằm trong [hồ sơ B-PRO450](../../server/bpro450.js), dùng chung cho HTML ban đầu và React. Kết quả dưới đây thuộc môi trường thử, cần kiểm tra lại sau khi chạy trên VPS.

## Nguồn và giới hạn áp dụng

- [Danh mục nhà sản xuất](https://bio-optica.it/en/products/143/195/1) tách B-PRO450 (40-100-200) và B-PRO450 OPEN (40-100-201). Hồ sơ này chỉ áp dụng cho 40-100-200. Nhà sản xuất là Bio-Optica Milano S.p.A., Ý theo dữ liệu danh mục Ecolink. Xuất xứ của từng lô cần đối chiếu chứng từ.
- [Bảng thông số tiếng Anh Rev. 05, 18/05/2026](https://bio-optica.it/ftp/Sito/technical_datasheet/BPRO450_en.pdf) trang 1 xác định mã máy, trang 2–4 mô tả sức chứa, chế độ làm việc, EHE, RMS, RFID, cảm biến, PWD và EWD. Trang 5 liệt kê vật tư, trang 6 liệt kê tùy chọn và thông số. SHA-256 của bản đối chiếu là 67A9F37803345E534DDF3452277F0AD36BB476BBFF7BD0010D11204A6A0D9754.
- [Hướng dẫn sử dụng tiếng Anh Rev. 01, 30/11/2023](https://bio-optica.it/ftp/Sito/Manuali/eng/B-PRO450.pdf) trang 11 nêu yêu cầu sàn, khoảng cách tường sau ít nhất 20 cm. Máy sâu 750 mm nên cần xác nhận lại bản vẽ với kỹ thuật hãng trước khi chốt vị trí. Không coi khung 1.000 × 900 × 1.800 mm là kích thước phòng tối thiểu. SHA-256 là 5AC64916C1FFA1CA738E113C0DEFB4C75823C7F2B4B2CFECD4979050144E1AAD.
- [Tuyên bố phù hợp của hãng](https://bio-optica.it/ftp/Sito/ce_conformity/BPRO450.pdf) có mã máy trong phụ lục. Không suy diễn thành tình trạng lưu hành tại Việt Nam.
- Tài liệu cũ có chiều cao 1.700 mm, dung tích can 7 lít và giá trị đến 70 °C. Dùng chiều cao 1.650 mm, khoảng gia nhiệt paraffin 52–65 °C của Rev. 05. Can thuốc thử nạp sẵn 5 lít là quy cách đặt hàng. Rev. 05 trang 6 ghi tổng 15 vị trí nhưng các nhóm cộng thành 16. Chỉ công bố tổng 15 đã được xác nhận ở phần mô tả. Kỹ thuật hãng cần xác nhận phân bổ, phiên bản phần mềm, chương trình và cấu hình theo số máy.
- Không quy đổi sức chứa thành số bệnh nhân mỗi ngày. Ví dụ 100 bệnh phẩm hoàn toàn giả định. Không cam kết thời gian cho mọi mẫu, tích hợp LIS mặc định, giá, hàng sẵn, bảo hành, mã chứng nhận trong nước hoặc tình trạng phân phối. Khoa chuyên môn duyệt quy trình thực tế.

## So sánh và ý định tìm kiếm

| Nội dung | Trước | Bản thử |
|---|---|---|
| Mô tả ngắn | 44 từ | 98 từ |
| Mô tả chuyên môn | 291 từ | 7 phần, 4 bảng, khoảng 1.985 từ tính cả mô tả ngắn, thông số và FAQ theo khoảng trắng |
| Thông số | 8 dòng | 20 dòng có nhãn hàng và tiêu đề cột |
| Hỏi đáp | 5 câu | 6 câu có nguồn |
| Sản phẩm liên quan | Trống | Bàn phẫu tích và máy đúc, thêm đường dẫn nhóm cassette trong bài |
| Ảnh | SVG bọc WebP và 12 ảnh lắp đặt | Tách nguyên dữ liệu WebP 1.550 × 1.301 px, 108.348 byte, giữ 12 ảnh cùng chú thích |
| Product | Chưa có mã đặt hàng của hãng | Một Product, mpn 40-100-200, nhà sản xuất, nhóm và 18 đặc tính lấy từ bảng |

| Nhóm | Cụm tìm kiếm | Mục trả lời |
|---|---|---|
| Chính | máy xử lý mô tự động B-PRO450 | H1 và giới thiệu |
| Phụ | máy xử lý mô 450 cassette | Sức chứa từng mẻ |
| Đồng nghĩa | máy xử lý mô bệnh phẩm dạng kín | Tổng quan |
| Chuyên ngành | quản lý thuốc thử RFID và RMS | Công nghệ |
| Thương hiệu | máy xử lý mô Bio-Optica Milano | Nhà sản xuất |
| Model | B-PRO450 40-100-200 | Phân biệt bản OPEN |
| Ứng dụng | máy xử lý mô cho khoa giải phẫu bệnh | Lịch bàn giao mẫu |
| Mua hàng | báo giá B-PRO450 | Phụ kiện và tư vấn |
| Truy vấn dài | kích thước và khoảng cách lắp đặt B-PRO450 | Khảo sát mặt bằng |
| Câu hỏi | máy có cần chạy đủ 450 cassette không | Hỏi đáp |

## Nội dung tìm kiếm và điều hướng

- H1 hiển thị “Máy xử lý mô B-PRO450 – Bio-Optica, Ý”. Tiêu đề tìm kiếm và og:title dùng “Máy xử lý mô tự động B-PRO450 Bio-Optica | 450 cassette” (55 ký tự).
- Mô tả và og:description dùng “Máy xử lý mô tự động B-PRO450 của Bio-Optica xử lý tối đa 450 cassette tiêu chuẩn mỗi mẻ. Xem thông số, vật tư RFID và yêu cầu báo giá theo cấu hình.” (149 ký tự).
- Ảnh chia sẻ sau khi phát hành dùng https://eco-link.vn/images/may-xu-ly-mo-bio-optica-b-pro450.webp. ALT chính “Máy xử lý mô Bio-Optica B-PRO450 với màn hình cảm ứng và khoang đặt can thuốc thử mở”. Mỗi ảnh lắp đặt có ALT theo chú thích trong quản trị.
- Điều hướng theo thứ tự Trang chủ › Sản phẩm thiết bị › Máy xử lý mô bệnh phẩm › Máy xử lý mô B-PRO450 – Bio-Optica, Ý.
- Liên kết nội bộ đến [cassette mô học](https://eco-link.vn/vat-tu-tieu-hao/cassette), hai thiết bị liền kề trong quy trình và bốn bài liên quan trên bản thử.
  - [Bàn phẫu tích bệnh phẩm](https://eco-link.vn/san-pham/ban-phau-tich-benh-pham)
  - [Máy đúc bệnh phẩm](https://eco-link.vn/san-pham/may-duc-benh-pham)
  - [Ecolink bàn giao và hướng dẫn sử dụng máy xử lý mô tự động Bio-Optica B-PRO450](https://eco-link.vn/tin-tuc/ecolink-hoan-thien-lap-dat-may-xu-ly-mo-b-pro450-bio-optica)
  - [B-PRO450 kết nối LIS: hỗ trợ truy xuất quy trình xử lý mô](https://eco-link.vn/tin-tuc/b-pro450-ket-noi-lis-truy-xuat-quy-trinh-xu-ly-mo)
  - [Paraffin RFID cho máy xử lý mô B-PRO450: theo dõi thuốc thử thuận tiện hơn](https://eco-link.vn/tin-tuc/paraffin-rfid-cho-may-xu-ly-mo-b-pro450)
  - [Khử nước mô bằng dãy nồng độ cồn: lưu ý khi xử lý mô tự động](https://eco-link.vn/tin-tuc/khu-nuoc-mo-day-nong-do-con-b-pro450)

| Ảnh | Chú thích và ALT đã đối chiếu |
|---|---|
| 1 | Toàn cảnh máy xử lý mô Bio-Optica B-PRO450 cạnh hệ tủ nhiều ngăn trong phòng xét nghiệm |
| 2 | Cận cảnh các bình thuốc thử có tay cầm màu xanh sau hai cánh cửa khoang dưới |
| 3 | B-PRO450 cạnh bàn inox có bồn rửa, màn hình hiển thị danh sách chương trình |
| 4 | Hình minh họa ba giỏ cassette trên màn hình B-PRO450 cạnh cửa sổ |
| 5 | Giao diện tổng quan với các mục quản lý chương trình và thuốc thử trên B-PRO450 |
| 6 | Sơ đồ các bình thuốc thử trên màn hình khi hai cánh tủ B-PRO450 đóng |
| 7 | Mặt trước máy xử lý mô Bio-Optica B-PRO450 với màn hình kiểm tra hệ thống van |
| 8 | Danh sách các bước và biểu đồ nhiệt độ trên màn hình cảm ứng B-PRO450 |
| 9 | Thông báo kết thúc chương trình trên màn hình điều khiển máy xử lý mô B-PRO450 |
| 10 | B-PRO450 đặt trước rèm lá dọc, màn hình hiển thị các bước và biểu đồ theo dõi |
| 11 | Góc nhìn chính diện các cổng EWD, FILL và DRAIN phía trên khoang thuốc thử |
| 12 | Cụm nắp phía trên và hai cửa khoang thuốc thử của B-PRO450 khi màn hình tắt |

## Kiểm tra và bảo toàn dữ liệu

Không ghi vào products.json hay thư mục ảnh trên VPS. Hồ sơ chỉ áp dụng với đúng bản ghi, model, mô tả và thông số đã đối chiếu. Khi sửa mô tả dài hoặc thông số, giao diện quay về các trường do CMS quản lý. Nội dung chi tiết bảy mục được quản lý trong mã nguồn. FAQ thay thế theo bộ khi khớp năm câu cũ. Nếu phát hiện nội dung khác bản đã kiểm tra, bước xác minh có thể dừng để rà soát. Không ghi đè thay đổi của quản trị viên.

Bản phát hành yêu cầu HEAD e067ea059fed2f0ac77fa7c0742f8efba86670b7. Dùng scripts/deploy-phase51.sh lấy từ đúng commit mới. Tập lệnh sao lưu và kiểm tra trước khi thay đổi, thử kích hoạt và hoàn tác trên bản sao, chỉ cho phép thay đổi duy nhất /san-pham/may-xu-ly-mo. Khi có lỗi trong giai đoạn chuyển bản, tập lệnh cố gắng quay lại nhánh và thư mục dist cũ, không chép đè cơ sở dữ liệu CMS. Nếu nhật ký khác dự kiến phải kiểm tra trước khi khôi phục thủ công.

Không có số liệu thực địa từ Search Console hoặc dữ liệu người dùng thật. Kết quả kiểm tra HTML, dữ liệu cấu trúc và hiệu năng cục bộ không dự báo thứ hạng hay khả năng được trích dẫn trong câu trả lời AI.

## Bằng chứng kiểm thử cục bộ

- Lint và build thành công. 90/90 kiểm thử đạt. Đối chiếu đủ 163 URL duy nhất và 163 ngày cập nhật, không xóa trang, chỉ B-PRO450 đổi nội dung. Bộ kiểm tra SEO của dự án trả về 0 phát hiện. Đã thử kích hoạt, hoàn tác và kích hoạt lại trên bản sao.
- Chrome cục bộ ở 320, 360, 375, 390, 414, 540, 768 và 1.366 px. Kiểm tra một H1, tên máy và hãng giữ liền trong tiêu đề React, ảnh chính không cắt, bốn bảng, mục lục, thao tác mở và đóng báo giá, sáu FAQ và 12 ảnh phòng xét nghiệm. Không gửi yêu cầu thật. Không tràn trang và không có ngoại lệ JavaScript trong các lượt thử.
- HTML khi tắt JavaScript ở 360 px được đối chiếu với React ở tám chiều rộng. Kiểm tra đường dẫn từ Trimming Tech 130 trở lại B-PRO450, tiêu đề, metadata, canonical, Open Graph, các thực thể JSON-LD và nội dung chuyên môn. Đo LCP cục bộ khoảng 596–692 ms, CLS ở các màn hình điện thoại bằng 0 trong thời gian quan sát ban đầu. Chưa có INP thực địa.
- Kết quả xem trước, ảnh màn hình và dữ liệu kiểm thử lưu tại reports/bpro450 trên máy thực hiện. Không đóng gói dữ liệu sao lưu, bản ghi quản trị hay tệp báo cáo vào ứng dụng.
