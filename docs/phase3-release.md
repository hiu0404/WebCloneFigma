# Ecolink · Kiểm tra trước khi phát hành Phase 3

Mốc đối chiếu ngày 25/12/2026. Nhánh `seo-aeo-geo-phase3` đã nhận mã từ `main` tại `4d5b356`, bao gồm phần chọn PDF. Dòng PDF_ADMIN_OK trong nhật ký SSH và tệp công khai `index-DKV1vyAd.js` khớp với lần triển khai đó. Chưa đọc trực tiếp HEAD qua SSH lần này. Script bắt buộc kiểm tra HEAD trước khi đổi bản. Báo cáo này cập nhật [bản rà soát đầu kỳ](seo-aeo-geo-phase3-review.md).

## Kết quả theo cùng phạm vi

Đọc trực tiếp [sitemap production](https://eco-link.vn/sitemap.xml) và từng trang. Bản thử nghiệm chạy riêng trên máy với bản sao danh mục, bài viết và tài nguyên công khai. Hai tập đường dẫn trùng nhau hoàn toàn, gồm 52 trang chi tiết sản phẩm, 42 bài và 63 trang khác. Tám nhóm kháng thể có trang riêng theo nhóm. Không lấy số trang sản phẩm thay cho tổng số bản ghi quản trị.

| Phép kiểm tra | Production trước | Bản thử nghiệm |
|---|---:|---:|
| Trang sitemap trả 200 | 157/157 | 157/157 |
| URL giả cấp gốc trả 200, trang thiếu liên kết đến, lỗi dấu / cuối từng ghi nhận ở Phase 1 | 0 / 0 / 0 | 0 / 0 / 0 |
| Danh mục không tồn tại trả 301 thay vì 404 | 2 | 0 |
| H1 khác tên chuẩn ghép theo model, hãng | 8 | 0 |
| Tên cuối breadcrumb khác H1 | 49 | 0 |
| Đã có đường dẫn PDF trong dữ liệu nhưng thiếu trong HTML đầu | 20 | 0 |
| Liên kết nội bộ qua chuyển hướng | 2 | 0 |
| Lỗi canonical, JSON-LD không phân tích được, title hoặc mô tả trùng | 0 | 0 |
| Tổng phát hiện kỹ thuật của bộ kiểm tra mở rộng | 81 | 0 |
| Cần duyệt FAQ riêng | 47 | 44 |
| Ảnh trên 1.000.000 byte / số ảnh nội bộ được kiểm tra | 17/55 | 19/64 |

[Chi tiết trước](../reports/p3-live-expanded.csv) · [HTML và liên kết trước](../reports/p3-live-expanded.json) · [Sau trên máy thử](../reports/p3-stage.csv) · [Từng trang và ảnh](../reports/p3-stage.json) · [Kiểm tra Chrome](../reports/p3-stage-render.json). Số phát hiện tính theo từng tiêu chí, một URL có thể gặp nhiều vấn đề. 32 phát hiện cũ đã hết trên bản đang chạy. Bộ kiểm tra đầu kỳ có 59 phát hiện. Sau khi bổ sung kiểm tra PDF và hai đường dẫn giả, tổng là 81. Ảnh kiểm tra tăng do HTML bài viết và sitemap ảnh đầy đủ hơn.

Trang VitroStainer trước đây lặp “VitroStainer VitroStainer 42”. Bản mới hiển thị **Máy nhuộm hóa mô miễn dịch tự động VitroStainer 42 – Vitro Master Diagnóstica**. Bảy URL còn lại thuộc Pathomat, Pathoslide, LE120, Mateo, Ivesta 3, LMD6 và LMD7. Giữ tên và mã gốc trong kho dữ liệu. Dùng tên SEO thủ công nếu quản trị viên đã nhập.

[Kiểm tra HTTP](../reports/p3-http.json) ghi nhận HTTP tên miền gốc và HTTPS www chuyển 301 về HTTPS không www. Riêng HTTP www đi qua HTTPS www trước, còn hai bước. Cần duyệt riêng việc sửa virtual host cổng 80 để chuyển thẳng và giữ đường dẫn cùng truy vấn. Không thay Nginx trong đợt này. ID B-PRO450 chuyển 301 một bước. Robots cho phép truy cập công khai, loại trừ khu vực quản trị và API riêng. JS, CSS mẫu trả 200 và cache immutable một năm. Admin và tìm kiếm có noindex. Kết quả kiểm tra HTTP không chứng minh một crawler cụ thể đã lập chỉ mục.

## Những gì đã thay đổi

- Máy chủ giữ cơ chế HTML ban đầu và gửi dữ liệu trang chi tiết đã thoát ký tự cho React. Cập nhật canonical, đường dẫn cũ, trạng thái 404, noindex, sitemap hình ảnh, lastmod hợp lệ, liên kết danh mục nhiều cấp và trang tin phân trang. Giữ slug cũ khi đổi đường dẫn bài viết. Dữ liệu chưa công bố và FAQ bị tắt được lọc khỏi danh sách công khai.
- Chuẩn hóa Product, WebPage, BreadcrumbList, Article, CollectionPage, ItemList và tham chiếu đến WebSite, Organization. Giữ thông tin liên hệ và pháp nhân hiện có, không thêm giá, lượt đánh giá, tồn kho, chuyên gia, VideoObject hoặc tuyên bố đại diện hãng thiếu chứng cứ. Kiểm tra cú pháp và các trường trọng yếu bằng mã. Chưa có kết quả của Google Rich Results Test hoặc Schema Markup Validator.
- Trong Admin, mở **SEO và liên kết liên quan** ở biểu mẫu sản phẩm hoặc tin tức. Chọn theo ID, có thể tắt gợi ý. Slug quyết định canonical. Có ảnh chia sẻ, alt, noindex, tên SEO, nguồn FAQ, bật/tắt và sắp xếp câu hỏi. Tác giả, người duyệt và vai trò được lưu theo bài. Chưa có thư viện hồ sơ chuyên gia dùng chung. Không tự ghi nhận cá nhân. Dùng [chính sách nội dung hiện hành](https://eco-link.vn/chinh-sach/chinh-sach-noi-dung) và kiểm tra nguồn trước khi công bố.
- Trên trang B-PRO450 có ba liên kết về bài lắp đặt, LIS và paraffin RFID. Trong 42 bài, 18 bài có đích là sản phẩm, 32 bài có bài liên quan. 13 trang sản phẩm có bài liên quan. Các nhóm có thể giao nhau. [Bảng liên kết từng bài](../reports/p3-links.csv) đánh dấu bốn bài còn chờ đích thích hợp. Giữ thông báo thu hồi riêng biệt. Gợi ý cùng chủ đề không xác nhận tương thích kỹ thuật.
- [Danh sách tệp](../reports/p3-files.txt) liệt kê thay đổi ngoài các báo cáo. Không có thay đổi dependency, khóa đăng nhập hay tệp dữ liệu người dùng trong bản phát hành.

## Nội dung cần người phụ trách xác nhận

[Bảng 52 sản phẩm, model, hãng, nguồn, PDF và bước tiếp theo](../reports/p3-review.csv) · [Chi tiết tài liệu](../reports/p3-docs.csv) · [Khoảng trống nội dung](../reports/p3-stage-content.csv).

- 5 bộ, mỗi bộ 5 câu có nguồn cho [US-100](https://www.citotest.com/Laser-Slide-Printer-pd767833098.html), [B-PRO450](https://landing.bio-optica.it/tissue-processor-b-pro450/), [Pathomat](https://www.islandpolymer.com/copy-of-patho-products), [TissueScope LE](https://www.hurontechnologies.com/tissuescope-le/) và [VitroStainer 42](https://vitro.bio/en/anatomical-pathology-instrumentation-vitrostainer/). Bảo toàn câu đã sửa và trạng thái ẩn. Ba model Pathoslide, LE120, iQ có một câu riêng mỗi máy. 44 trang còn lại trình bày câu trả lời theo trường thông tin đã có, cần biên tập FAQ chuyên biệt. Tổng 220 câu hiển thị trên bản thử, trong đó 28 câu thuộc bộ riêng. Không coi việc tự trình bày lại thông tin là xác minh của hãng.
- 13 mặt hàng thiếu model/SKU, chủ yếu hóa chất, vật tư. Đối chiếu mã đặt hàng khi phù hợp. Không phát hiện cặp hãng và mã giống hệt nhau trong các trường đã điền. Cần kiểm tra thủ công biến thể, bộ máy gộp như DM4 B và DM6 B, cách viết “Casette” và tình trạng kinh doanh. Chưa có danh sách hàng thực tế để đối chiếu đầy đủ.
- 25 hồ sơ thiếu PDF. 24/27 đường dẫn có HTTP 200 và loại PDF. Thử HEAD và GET một phần đối với ba đường dẫn còn lại, DMi1 và DM4 B/DM6 B trả 403, brochure IPI Pathomat bị ngắt kết nối. Cần xin lại link hoặc bản được phép công bố. HTTP 200 không xác nhận phiên bản, nội dung hoặc quyền tái xuất bản.
- AUS240 Plus và CVR909 Plus của Bio-Optica có bài viết nhưng chưa có trang chi tiết. MRP2015 của Lupetec đang ẩn. B-PRINT C, HISTOCOLOR và các tên thương mại chỉ xuất hiện trong bài cần kiểm tra với bộ phận sản phẩm. Không mở bán, tạo trang hoặc tự bật sản phẩm ẩn. Không đưa PDF mới vào website.

## Kiểm thử và hiệu suất

Lint, 44/44 kiểm thử Node và build TypeScript/Vite đạt. Vite dựng trong 3,12 giây, tệp JS chính 379,12 kB, gzip 119,08 kB. Có cảnh báo thời gian xử lý CSS. Đã kiểm tra cú pháp Bash và mô phỏng ba nhánh xử lý với Git, HTTP, npm và PM2 giả lập trong thư mục tạm. Thử thành công đường đi bình thường, dừng trước khi đổi bản khi test lỗi và khôi phục khi audit sau đổi bản lỗi. Trên bản sao tách biệt, thử thành công noindex và loại khỏi sitemap cho bốn nhóm sản phẩm, H1 có ký tự đặc biệt, ẩn FAQ, 404 với sản phẩm ẩn và số trang tin quá lớn, 301 theo ID và từ chối lấy tùy chọn liên kết khi chưa đăng nhập. Chưa thử lưu qua tài khoản quản trị production hoặc gửi biểu mẫu thật.

Kiểm tra Chrome 157 URL trên bản thử nghiệm ở 1366×768. Không còn sai lệch theo các phép so sánh đã chạy. Đối chiếu H1, title, canonical, loại schema trong HTML đầu, câu hỏi FAQ sản phẩm và liên kết nội bộ ở trang chi tiết. Lượt kiểm tra toàn bộ chặn tải hình, phông và video để tách khỏi phép đo tốc độ. Kiểm tra ảnh nội bộ bằng HTTP HEAD riêng. Ảnh từ bên ngoài và toàn bộ trạng thái tương tác chưa được kiểm tra bằng mắt.

| Trang | LCP | CLS | TTFB | JS | CSS | Ảnh |
|---|---:|---:|---:|---:|---:|---:|
| Trang chủ · Máy tính | 2156 → 1978.0 | 0 → 0 | 104 → 81 | 394 → 395 | 56 → 56 | 5562 → 3773 |
| Danh mục · Máy tính | 804 → 772 | 0.0234 → 0.0234 | 51 → 27 | 422 → 423 | 71 → 71 | 4296 → 2506 |
| B-PRO450 · Máy tính | 720 → 820 | 0.3584 → 0.0234 | 61 → 43 | 430 → 434 | 77 → 77 | 8682 → 7556 |
| Bài lắp đặt · Máy tính | 764 → 688 | 0.2957 → 0.0234 | 12 → 28 | 401 → 404 | 60 → 60 | 5739 → 5739 |
| Trang chủ · Di động | 484 → 436 | 0 → 0 | 38 → 23 | 394 → 395 | 56 → 56 | 2098 → 278 |
| Danh mục · Di động | 784 → 748 | 0 → 0 | 41 → 27 | 422 → 423 | 71 → 71 | 1965 → 145 |
| B-PRO450 · Di động | 596 → 708 | 0 → 0 | 45 → 38 | 430 → 434 | 77 → 77 | 78 → 78 |
| Bài lắp đặt · Di động | 648 → 708 | 0 → 0 | 12 → 29 | 401 → 404 | 60 → 60 | 4010 → 2478 |

[Đo trực tiếp trước triển khai](../reports/p3-speed-live.json) · [Mã cũ trên máy thử](../reports/p3-baseline-speed.json) · [Phase 3 trên máy thử](../reports/p3-stage-speed.json). Bảng dùng [trung vị ba lượt đối chứng](../reports/p3-speed-paired.json) của từng bản, theo thứ tự cũ → mới. Các mẫu thiếu được bỏ riêng ở chỉ số tương ứng. Trang chủ · Máy tính (stage, lcpMs, 2/3). Đo Chrome có tải ảnh, với kích thước 1366×768 và 390×844. TTFB và LCP tính bằng ms, dung lượng theo KiB. Không mô phỏng mạng di động chậm. CSS trang chính vẫn chặn hiển thị. JS tách theo trang, không thay cơ chế cookie. HTML production mẫu dùng gzip, máy thử không nén. Ảnh nền PNG 1.876.090 byte có phiên bản WebP 12.310 và 43.188 byte, giữ nguyên ảnh gốc. Một số phép đo LCP và dung lượng JS tăng. Cần lấy nhiều mẫu cùng điều kiện và ưu tiên xử lý 19 ảnh lớn. Chưa có INP hoặc p75 từ người dùng thật. Không suy ra điểm Lighthouse hoặc thứ hạng từ lượt đo này.

## Triển khai và khôi phục

Dùng lệnh SSH kèm mã commit trong tin bàn giao. Trước khi chạy nên tạm ngừng biên tập. Script kiểm tra nhánh main, SHA cũ, thay đổi cục bộ và tệp runtime, tạo thư mục riêng /root/ecolink-phase3.* cho mã cũ, dist, dữ liệu, cấu hình, PM2 và kiểm kê checksum. Giữ package-lock.json hiện có. Kiểm thử và build ở thư mục riêng với node_modules của VPS. Không dùng dữ liệu mẫu để thay bản đang chạy. Chỉ restart PM2 sau khi đạt. Có thể gián đoạn ngắn trong lúc đổi dist và khởi động lại.

Bản chạy thành công dùng nhánh cục bộ release/phase3-… để giữ main cũ cho rollback. Chưa hợp nhất vào main trên GitHub. Lần cập nhật tiếp theo cần dựa trên nhánh phát hành này hoặc hợp nhất vào main trước. Kết quả SEO sau triển khai nằm trong seo.json và seo.csv tại thư mục backup. Đọc cả cảnh báo RUNTIME_CHANGED nếu có, vì thay đổi hợp lệ như khách gửi liên hệ cũng có thể đổi checksum. Không gửi tệp cấu hình, PM2 hoặc bản backup qua chat.

Lỗi nghiêm trọng sau chuyển bản sẽ kích hoạt khôi phục mã và dist trước đó, kiểm tra lại trang chủ. Nếu sau nghiệm thu cần quay lại, đứng ở /root/WebCloneFigma, chạy `bash scripts/deploy-phase3.sh --rollback /root/ecolink-phase3.XXXXXXXX` với đúng thư mục từ PHASE3_OK. Chỉ dùng khi HEAD vẫn là bản vừa triển khai và main chưa thay đổi. Không ghi đè dữ liệu bằng bản cũ. Nếu thấy ROLLBACK_CHECK_REQUIRED, dừng và kiểm tra PM2, nhánh Git, dist và mạng trước khi thao tác tiếp. Chưa thực thi quy trình này trên VPS.

## Kế hoạch 30 ngày

- Ngày 1–3 kiểm tra sau triển khai, đối chiếu sitemap và URL Inspection mẫu cho sản phẩm, bài, danh mục. Lấy tệp xuất Search Console về trang, truy vấn, quốc gia, thiết bị, lượt hiển thị, click, CTR, vị trí, báo cáo lập chỉ mục và Core Web Vitals. Cần danh sách URL theo từng lý do để khớp 56 URL từng báo. Chưa có quyền đọc Search Console và GA4 trong phiên này.
- Ngày 4–10 xác nhận tài liệu, SKU, quyền dùng ảnh, người duyệt. Kiểm tra GA4 DebugView cho page_view và generate_lead theo contact, quote và product_question khi có đồng ý. Mã hiện tại kiểm tra lựa chọn cookie trước khi ghi nhận. Chưa xác nhận sự kiện đến Google.
- Ngày 11–21 ưu tiên biên tập theo truy vấn có hiển thị thật. Bổ sung ví dụ lắp đặt đã được phép dùng, trả lời câu hỏi có nguồn, gắn lại liên kết hai chiều và duyệt từng bài.
- Ngày 22–30 đo lại cùng thiết bị, so sánh với giai đoạn tương ứng, theo dõi nguồn giới thiệu và trích dẫn bằng mẫu truy vấn cố định. Ghi ngày, truy vấn, công cụ, URL được trích dẫn. Không gán mọi lượt truy cập tự nhiên cho AI. [Hướng dẫn của Google](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) và [sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap) là căn cứ kỹ thuật. Việc lập chỉ mục và trích dẫn do công cụ tìm kiếm quyết định.

### Đề cương cần duyệt, chưa xuất bản

| Truy vấn và góc bài dự kiến | Trang đích hiện có | Ý định |
|---|---|---|
| Máy dán lam kính tự động, khi nào chọn phim hoặc kính | /giai-phau-benh/laminating-machine | So sánh |
| Máy in lam kính, chuẩn bị dữ liệu để kết nối LIS | /giai-phau-benh/may-in-lam-kinh | Lập yêu cầu |
| Máy in cassette, đối chiếu UC-160 và UC-600 | /giai-phau-benh/laser-cassette | So sánh |
| Máy xử lý mô, khảo sát nhu cầu theo số cassette | /san-pham/may-xu-ly-mo | Chọn công suất |
| Máy đúc bệnh phẩm, chọn bàn lạnh đi kèm | /giai-phau-benh/casting | Chọn cấu hình |
| Máy cắt tiêu bản thủ công, tiêu chí so sánh | /giai-phau-benh | Tìm hiểu, chờ duyệt model |
| Máy nhuộm tiêu bản tự động, phân biệt với hệ dán lam | /giai-phau-benh | Tìm hiểu, chờ duyệt AUS240 |
| Máy nhuộm hóa mô miễn dịch, vị trí lam và thuốc thử | /giai-phau-benh/immunohistochemistry | Hiểu thông số |
| Máy quét tiêu bản, dự toán lưu trữ ảnh | /giai-phau-benh/scaning | Dự toán |
| Bàn phẫu tích bệnh phẩm, khảo sát mặt bằng | /giai-phau-benh/trimmingtech | Lắp đặt |
| Kính hiển vi quang học, bộ câu hỏi chọn cấu hình | /kinh-hien-vi/light-microscopes | Chọn cấu hình |
| Kính huỳnh quang, đối chiếu tùy chọn theo mã máy | /kinh-hien-vi/light-microscopes/kinh-hien-vi-dao-nguoc | So sánh |
| Kính so sánh pháp y, phân biệt FS C và FS M | /giam-dinh-hinh-su | So sánh |
| Hóa chất giải phẫu bệnh, tra mã và tài liệu hãng | /hoa-chat | Tra cứu |
| Kháng thể hóa mô miễn dịch, tra clone và tài liệu | /khang-the/khang-the-vitro | Tra cứu |
| Vật tư tiêu hao, xác nhận mã cassette khi đặt hàng | /vat-tu-tieu-hao | Đặt hàng |
| Buồng cấy dưới da, đối chiếu mã bộ sản phẩm | /hoi-suc-tich-cuc | Tra cứu |
