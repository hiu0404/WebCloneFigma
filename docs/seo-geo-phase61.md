# Ecolink · Phase 6.1

Bản làm việc trên nhánh `seo-geo-phase6`, kế thừa `1614d65445d82ba82449c1507b5890bed899be03`. Chỉ kiểm tra công khai bằng GET trên eco-link.vn. Bản build, cơ sở dữ liệu thử và các tình huống thay đổi dữ liệu đều chạy riêng tại local. Chưa push, merge hay triển khai VPS.

## Kết quả nghiệm thu tại local

Trung vị của 11 giá trị theo trang. LCP mobile giảm khoảng 52,5%. Mục tiêu hiệu năng mobile vẫn chưa đạt trên phần lớn trang.

| Chỉ số | Mobile trước | Mobile sau | Desktop trước | Desktop sau |
|---|---:|---:|---:|---:|
| Điểm | 62 | 84 | 90 | 99 |
| LCP (giây) | 8,44 | 4,01 | 2,00 | 0,96 |
| CLS | 0,039 | 0,039 | 0,024 | 0,024 |
| TBT (ms) | 287 | 95 | 21,5 | 0 |
| Tổng byte truyền | 1.457.034 | 433.562 | 2.383.998 | 708.695 |
| Yêu cầu HTTP | 37 | 33 | 41 | 38 |

Desktop đạt cả bốn mục tiêu trên 11/11 trang. Mobile đạt CLS trên 11 trang, TBT trên 10, điểm ≥ 90 trên 1 và LCP ≤ 2,5 giây trên 0. Bài CVR909 đạt 90 điểm. VitroStainer còn chậm nhất với LCP 6,01 giây. Danh mục dán lamen còn TBT 221 ms. Trang chủ tăng một yêu cầu HTTP do chia nhỏ tài nguyên. Số CSS được Lighthouse đánh dấu chặn hiển thị tăng từ trung vị 1 lên 4 tệp, dù tổng dung lượng CSS truyền giảm.

[Biên bản kiểm thử](../reports/phase61/verification.json) ghi kết quả build Vite, TypeScript, ESLint, 112 kiểm thử Node, 168 URL không có phát hiện trong audit local, 351 tổ hợp trên Chrome ở 360, 390, 768 và 1366 px. Kiểm tra tìm kiếm B-PRO450 và mở trang đăng nhập quản trị. Không dùng tài khoản thật. Các lần kiểm tra đầu gặp tranh chấp khi nhiều trang đồng thời đóng hộp thoại cookie. Đã chờ lựa chọn có hiệu lực trước khi chạy song song rồi kiểm tra lại các trường hợp lỗi. Bảng đối chứng trước dùng lại bộ 351 kết quả của commit Phase 6.

## Phạm vi và cách đo

- [So sánh từng trang và phân rã LCP](../reports/phase61/performance.md) · [CSV](../reports/phase61/medians.csv) · [Tổng hợp](../reports/phase61/summary.json).
- Dùng Chrome headless, Lighthouse 12.8.2, cấu hình mobile mặc định và preset desktop của cùng phiên bản. Giữ `onlyCategories=performance`, giới hạn chờ load 15 giây như Phase 6. Hai bản build Vite chạy Express production tại 127.0.0.1, cổng 19662 và 19663. Cùng bộ dữ liệu đã tách khỏi quản trị, cùng thứ tự URL và cấu hình. Ba lượt riêng cho mỗi trang và mỗi loại thiết bị. Mỗi lượt Lighthouse tải trang thật. Không chặn tính năng, tắt ảnh hay bỏ kết quả thấp.
- Mỗi bản có 11 URL × 2 cấu hình × 3 lượt = 66 phép đo. [Vòng trung gian](../reports/phase61/intermediate.json) lưu riêng để truy vết. Sau vòng chính, phát hiện chân trang Tin tức dịch chuyển khi danh sách tải xong. Đã bù tỷ lệ thu nhỏ giao diện desktop khi tính chiều cao tối thiểu. CLS desktop của Tin tức giảm từ 0,183 xuống 0,024. Sau khi loại phần hash tên tệp, chỉ NewsPage.js và NewsPage.css thay đổi. Bảng cuối thay đúng sáu mẫu Tin tức bằng [sáu lần đo lại](../reports/phase61/news.json) với cùng cấu hình. Các URL khác giữ đủ ba lượt mỗi thiết bị. Máy đo có lúc chạy tác vụ kiểm thử khác, tải CPU không cố định. Có một lượt TBT rất cao ở danh mục dán lamen. Đọc cả ba giá trị trong CSV. Kết quả phòng thử nghiệm không thay thế CrUX, dữ liệu người dùng thực hoặc đo qua Nginx/VPS.
- Sitemap chỉ có [bài về AUS240 và CVR909 Plus](https://eco-link.vn/tin-tuc/tram-nhuom-dan-lam-tu-dong-aus240-cvr909-plus), chưa có URL sản phẩm CVR909 độc lập. Đo thêm [danh mục máy dán lamen](https://eco-link.vn/giai-phau-benh/laminating-machine) và [bài lắp đặt UC-160](https://eco-link.vn/tin-tuc/lap-dat-may-in-cassette-citotest-uc-160). Không đổi đường dẫn.
- [Quan sát Chrome không giả lập mạng](../reports/phase61/observe.json) ghi riêng thời điểm HTML phản hồi, FCP, header, main sau React, JS, CSS, font, API và ảnh được chọn ở khung nhìn 412 × 823. Thời điểm main xuất hiện là chỉ dấu khởi tạo, chưa đo được riêng CPU của từng React component. Giao thức định tuyến của phép kiểm tra tương tác chỉ cho GET nội bộ. Lighthouse không dùng cơ chế đó.

## Điều gì làm trang chậm

| Loại trang | Phần tử LCP đo trước khi sửa | Phát hiện và thay đổi |
|---|---|---|
| Trang chủ | Nền DNA của section giới thiệu | CSS và React phát hiện nền muộn. Trung vị chờ tải mobile giảm từ 5.585 ms xuống 0 ms. Gợi ý tải trước khớp ngưỡng độ phân giải của CSS. |
| Giải phẫu bệnh, kính hiển vi và danh mục dán lamen | Ảnh nền đầu trang | Ảnh và lớp phủ từng chọn hai tệp khác nhau. Hiện chỉ có một yêu cầu DNA trong phép quan sát. Tiêu đề danh mục con lấy từ HTML ban đầu cho đến khi API sẵn sàng để hạn chế dịch chuyển. |
| Trimming Tech 130, B-PRO450, VitroStainer và UC-160 | Ảnh chính. Một lượt B-PRO450 ghi nhận đoạn văn | Trên B-PRO450, LCP chờ hiển thị khoảng 4.943 ms trước tối ưu, 2.491 ms sau. Dùng ảnh kích thước phù hợp, tải ưu tiên cao và tải trước mã của đúng trang. |
| Tin tức | Ảnh bài đầu | Bỏ lazy ở ảnh đầu, cung cấp kích thước và nguồn theo khung nhìn. Chờ hiển thị giảm từ 8.625 xuống 3.251 ms. |
| Chi tiết tin | Ảnh đầu bài CVR909 và đoạn mở bài UC-160 | Đoạn mở bài có thời gian tải ảnh bằng 0. LCP vẫn phải chờ React thay nội dung ban đầu. Ưu tiên mã và CSS của trang chi tiết. |

- TTFB mô phỏng mobile quanh 0,47 giây ở cả hai bản. Cột `ttfb` trong CSV lấy từ kiểm tra phản hồi máy chủ, còn `TTFB` là pha đầu của LCP mô phỏng. Các pha là ước lượng Lighthouse, không thể quy toàn bộ phần chờ hiển thị cho CPU JavaScript.
- Tách HomePage, giữ các trang quản trị tải theo route. Máy chủ đọc Vite manifest, phát modulepreload và CSS cho route hiện tại. Header dùng ô nhập có trạng thái React và chỉ lấy bốn danh sách tìm kiếm khi người dùng tương tác. Dùng chung yêu cầu hãng đang chạy, không giữ cache dữ liệu quản trị. Trang chủ giảm từ 8 xuống 3 yêu cầu API. Trang chi tiết sản phẩm từ 5 xuống 1.
- CSS chung giảm từ 61.146 xuống 30.246 byte trước nén. Giữ hai font Inter tiếng Việt và Latin tự lưu trữ, preload và font-display swap. Kiểm tra mạng ghi nhận hai tệp WOFF2. Không thêm font bên ngoài. JS đầu vào vẫn khoảng 342 KB trước nén. [Đối chiếu HTTP](../reports/phase61/headers.json) ghi nhận 105.098 byte Brotli. Bản public tại thời điểm rà soát trả JS và CSS chưa nén trong các yêu cầu thử, HTML có Gzip. Express mới hỗ trợ br và gzip, Vary và ETag cho bản nén. API có cookie hoặc Authorization đi theo luồng cũ. Chỉ đặt immutable cho tài nguyên có phiên bản.
- React vẫn dùng createRoot thay nội dung có sẵn, không hydrate. Cả chi phí tải và thực thi JS, API danh mục, bố cục sau khi thay HTML và GIF động còn ảnh hưởng đến LCP. Giải pháp sâu hơn cần đồng nhất cây HTML/React trước khi chuyển sang hydrate. Không ẩn nội dung máy chủ hoặc bỏ chức năng để thay đổi chỉ số.

## Ảnh và tính toàn vẹn

[Kiểm kê ảnh và byte từng kích thước](../reports/phase61/media.json) phát hiện 51 SVG chứa raster, tổng 8.688.017 byte, trong đó 6.504.776 byte là dữ liệu nhị phân. Gồm 26 WebP, 15 JPEG, 7 PNG, 2 AVIF và 1 GIF. Có 47 URL ảnh chính dạng SVG trong Product, khác với số tệp toàn thư mục.

- 45 SVG đơn có bản nhỏ hơn. Một SVG 11.132 byte dưới ngưỡng xử lý. Giữ bốn hình hóa chất có lớp chữ và hình lồng nhau để tránh làm mất nhãn. GIF VitroStainer lấy từ bản đã kiểm tra của Phase 6. Thử WebP làm tám khung còn bảy và thay đổi thời lượng. GIF 360 và 720 px lần lượt 142.810 và 536.425 byte, giữ tám khung, nhịp và vòng lặp gốc, so với 859.477 byte.
- 596 lựa chọn kích cỡ dùng 523 tệp riêng biệt, thêm 24.994.840 byte vào dist. Đối chiếu digest, byte, kích thước và tỷ lệ. Mọi tệp sản phẩm gốc vẫn nguyên vẹn. Bản nhỏ WebP chất lượng 90 có nén mất dữ liệu. Chưa duyệt bằng mắt từng ảnh ở mọi kích thước.
- Dùng src gốc và thêm srcset/sizes nơi có biến thể. Không nạp lười ảnh chính được đo. Giữ ảnh gốc cho sitemap, OG và Product. Với ảnh CMS đã đổi, kiểm tra digest khi khởi động và thời điểm chỉnh sửa khi phục vụ để ngừng dùng biến thể cũ. Biến thể chỉ được tạo lúc build. Khi điều hướng nội bộ đến trang chưa có trong bản đồ ảnh hiện tại, trình duyệt có thể dùng ảnh gốc.

## Đối chiếu nội dung

[Đối soát 57 sản phẩm](../reports/phase61/seo/reconciliation.csv) · [Nguồn và mã băm](../reports/phase61/seo/references.json) · [Kiểm tra SEO](../reports/phase61/seo/metrics.json) · [Các cặp liên kết và bộ lọc](../reports/phase61/seo/checks.json).

- Production và cả hai bản local cùng 168 URL, 57 sản phẩm, 46 bài và 65 trang khác. So với danh sách 163 URL cũ, năm trang tăng thêm là [Trimming Tech 150](https://eco-link.vn/san-pham/ban-phau-tich-trimming-tech-150), [Trimming Tech 180](https://eco-link.vn/san-pham/ban-phau-tich-trimming-tech-180), [B-MACRO](https://eco-link.vn/san-pham/camera-chup-anh-dai-the-b-macro), [WB100](https://eco-link.vn/san-pham/be-cang-mo-tron-wb100) và [B-Print C](https://eco-link.vn/san-pham/may-in-laser-cassette-b-print-c). Đều đã công khai trước Phase 6.1.
- Trong 52 URL cũ từng có 41 model gồm hai EM và ba mã hàng. Cơ chế ẩn mã sau đó loại cả năm, đồng thời năm sản phẩm mới bổ sung năm model, nên production hiện có 41. Phase 6 đã khôi phục đúng hai model [EM 102](https://www.vitomedical.no/wp-content/uploads/2023/01/Citotest-Histopathology-catalogue.pdf#page=24) và [EM 109](https://www.vitomedical.no/wp-content/uploads/2023/01/Citotest-Histopathology-catalogue.pdf#page=30). Catalogue Citotest do Vitomedical lưu. EM 102 xuất hiện ở trang PDF 24 và 31, EM 109 ở 30. Cả hai bản local có 43 model.
- Giữ trống 14 trường. [Bảng Bio-Optica trang 1](https://bio-optica.it/ftp/Sito/technical_datasheet/Set10-10_en.pdf) xếp 10-10, 10-30, 10-42 vào cột CODE. Với lam PCI, lamen, sáp parafin, khuôn inox, Mayer, Eosin Y, Harris, EA50, OG6, Periodic Acid và Schiff, tài liệu hiện có chưa xác định được model độc lập cho từng hồ sơ. [Bằng chứng theo sản phẩm](../reports/phase6/sources.csv). Kiểm tra lại 137 liên kết ngoài thành công, cả 43 PDF gắn với sản phẩm trùng SHA-256 của lần trước. Mã băm xác nhận cùng tài liệu, không chứng nhận mọi nội dung kỹ thuật.
- Audit trên production ghi nhận sáu trang có vấn đề thứ tự hoặc thiếu ảnh chính trong XML. Đó là Trimming Tech 130, B-PRO450, TissueScope LE, UC-160, US-100 và FS C & FS M. Hai bản local đều đạt 57/57 ảnh chính và giữ đủ 166 mục ảnh XML. Đã đối chiếu hai chiều 32 cặp sản phẩm và tin, 12 bộ lọc Pháp y, 145 breadcrumb, 46 ngày sửa Article, 168 canonical, H1, mô tả và tiêu đề. Không có URL mồ côi, độ sâu tối đa ba liên kết.
- FAQ hiển thị trên cả 57 sản phẩm, tổng 237 mục. Bộ kiểm tra dữ liệu mặc định đối chiếu riêng 44 sản phẩm với 184 câu trả lời. Schema FAQPage vốn không có trong đồ thị Product. Giữ nguyên hiện trạng. Không tự điền giá, đánh giá hoặc Offer. 47 ảnh OG còn dùng SVG, 168 trang chưa có og:image:alt và twitter:image riêng. Kết quả kỹ thuật không dự báo thứ hạng, trích dẫn AI hay khả năng hiển thị rich result.
- Hai cổng thử có canonical và dấu thời gian local khác nhau. Không dùng các ngày này để ghi lên production. Kiểm tra cùng origin khi chuyển từ bản thử tối ưu đầu sang bản cuối cho kết quả 0 đổi, 0 gỡ. [Kiểm thử sổ phiên bản](../reports/phase61/seo/lastmod.json) chạy từ nền 7d4f911 với origin thống nhất, ghi nhận 12 thay đổi đã biết của Phase 6, không gỡ trang, lặp lại không đổi và rollback thành công. Đạt 20 tình huống ghi dữ liệu giả lập.

[Danh sách tệp và hướng dẫn chạy lại](../reports/phase61/files.md)

## Triển khai sau khi được phê duyệt

1. Kiểm tra SHA đã duyệt, nhánh và HEAD thực trên VPS. [Script phát hành](../scripts/deploy-phase6.sh) chỉ nhận nền 7d4f911. Dừng khi nền khác, dữ liệu đang bị khóa, thiếu dung lượng, thay đổi ngoài phạm vi hoặc chưa đủ bản sao. Chưa xác nhận HEAD thực qua SSH.
2. Khóa phát hành, sao lưu source, runtime, thư mục dữ liệu kể cả tài khoản, ảnh tải lên, dist, cấu hình môi trường, lockfile và Nginx. Kiểm tra archive, SHA-256, giải nén đối chiếu và giữ bản chạy trước. Dùng dữ liệu mới từ VPS cho staging. Tuyệt đối không chép fixture, báo cáo hoặc ngày local vào CMS.
3. Chạy TypeScript, lint, test, build, media, variants, xác minh XML và các biến thể HTTP trên staging. Xem trước chênh lệch ngày với cùng SITE_URL. Dừng nếu có xóa URL, đổi bất ngờ hoặc checksum thay đổi trong thời gian kiểm tra.
4. Sau khi đạt các cổng kiểm tra mới tạm dừng PM2, đối chiếu lại dữ liệu, đổi bản chạy, kích hoạt bằng token rồi khởi động. Kiểm tra loopback, Nginx, URL công khai, XML, hình, header nén và mobile. Nếu Nginx phục vụ tĩnh trực tiếp hoặc không chuyển Accept-Encoding, cần kiểm tra cấu hình proxy trước khi kết luận đạt tốc độ public.
5. Khi lỗi sau chuyển bản, script dùng bản sao tương ứng, quay lại nhánh và dist cũ, hoàn nguyên riêng các mục ngày phù hợp với nhật ký và kiểm tra lại PM2. Không khôi phục đè dữ liệu CMS phát sinh sau khi chuyển bản. Chỉ chạy rollback thủ công với đúng thư mục phát hành sau kiểm tra SHA. Chưa chạy kịch bản hệ điều hành trên VPS.
