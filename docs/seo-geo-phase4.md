# Ecolink Phase 4

**Kiểm thử cục bộ thành công. Đã đo lại production trước thay đổi. Phase 4 chưa triển khai trên VPS.**

Mốc 25/12/2026 theo giờ Việt Nam dùng Node 24.13.0, npm 11.6.2, Python 3.12.10, Vite 8.0.5 và Chrome. Nhánh local `seo-geo-phase4` bắt đầu từ `7b264b3`. HEAD của VPS chưa được đọc qua SSH trong đợt này. Không dùng tên asset công khai để khẳng định SHA VPS.

## Kết quả kiểm tra

| Chỉ số | Production trước | Local trước | Local sau |
|---|---:|---:|---:|
| Trang trong sitemap trả 200 | 157/157 | 157/157 | 157/157 |
| URL lịch sử giữ nguyên | 157/157 | 157/157 | 157/157 |
| URL mất, thêm hoặc đổi đích trong sitemap | 0 | 0 | 0 |
| Trang mồ côi trong HTML | 0/157 | 0/157 | 0/157 |
| Product có model | 26/52 | 26/52 | 39/52 |
| Model có trên trang nhưng thiếu trong Product | 13 | 13 | 0 |
| Sản phẩm có nguồn hãng | 52/52 | 52/52 | 52/52 |
| Sản phẩm có liên kết tải PDF | 37/52 | 37/52 | 37/52 |
| Sản phẩm có FAQ | 52/52 | 52/52 | 52/52 |
| Số câu FAQ sản phẩm | 211 | 211 | 217 |
| Sản phẩm dẫn đến bài viết | 13/52 | 13/52 | 18/52 |
| Bài viết dẫn đến sản phẩm | 18/42 | 18/42 | 20/42 |
| Độ sâu nhỏ nhất của bài Pap và bài H&E | 8 và 8 | 8 và 8 | 2 và 2 |

Số 37 là số trường PDF có giá trị sau bản cập nhật FAQ trước đây, gồm Pathomat cần xác minh kết nối. Không dùng 37 để nói tất cả PDF đều tải được. Báo cáo [production trước](../reports/seo-phase4/production-before-crawl.json), [local trước](../reports/seo-phase4/local-before-crawl.json), [local sau](../reports/seo-phase4/local-after-crawl.json) lưu URL, MIME, canonical, JSON-LD, robots, liên kết và đường đi. [CSV local sau](../reports/seo-phase4/local-after-crawl.csv) dùng để lọc theo URL. Báo cáo crawl dùng GET, bốn luồng, và chỉ kiểm tra các nhà cung cấp được liệt kê. Tài nguyên khác và giới hạn mạng được ghi trong kết quả. Bản quét production kiểm tra 202 tài nguyên hoặc liên kết ngoài sitemap, 201 trả 200 và PDF Pathomat ngắt kết nối. Cả 94 URL ảnh trả 200 với MIME ảnh. [Bảng đối chiếu 157 URL](../reports/seo-phase4/comparison-157.csv). Đối chiếu trường Ảnh, PDF và nguồn từ cả JSON-LD, HTML và API công khai. Bản local dùng bản sao danh mục từ đợt trước, có ảnh LMD đã công bố để kiểm thử phương án dự phòng.

## Từng phát hiện của Phase 3

| ID | Phát hiện và bằng chứng trước | Cách xử lý và nghiệm thu cục bộ | Trạng thái |
|---|---|---|---|
| P4-01 | LMD6/LMD7 có link Leica cũ trả 404 ở bản dữ liệu trước. Production hiện đã dùng AVIF Ecolink ở cả hai trang. | Ánh xạ theo đúng ID và URL cũ. Dùng AVIF cùng model đã xuất bản nếu tệp tồn tại. Nếu tệp không có, loại tham chiếu cũ khỏi ảnh chính, gallery và OG. Mọi ảnh đã sửa của quản trị vẫn được ưu tiên. | Local kiểm tra GET, ảnh trong JSON-LD, danh mục và render trang. |
| P4-02 | Tệp cũ DMi1 và DM4 B/DM6 B từng trả 403. | Giữ hai bản PDF đúng model đã sửa từ commit FAQ. Audit theo MIME và chữ ký PDF, gồm URL DMi1 không có đuôi .pdf. | Bản hiện hành đang phục vụ liên kết thay thế. |
| P4-03 | Trang landing B-PRO450 trả 403 trong lần thử lại riêng. PDF B-PRO450 và PDF VitroStainer tải thành công. | Đổi đúng landing cũ sang datasheet B-PRO450 trong trường nguồn và trích dẫn FAQ. Bỏ nút hãng trùng với nút PDF khi hai URL giống nhau. | Bản local ưu tiên nguồn PDF đã kiểm chứng. |
| P4-04 | PDF Pathomat từ nhà phân phối ngắt kết nối. Trang thiết bị của IPI truy cập được. Tài liệu cũ và trang hãng có số liệu năng suất khác nhau. | Danh mục dùng cơ chế phủ và cách nạp đã đối chiếu, ghi xác nhận cấu hình ở dòng năng suất Pathomat. | Giữ liên kết đã công bố trong lúc chờ PDF IPI đúng phiên bản, cần nhà cung cấp xác nhận nếu tiếp tục lỗi. |
| P4-05 | 15 SKU/trang sản phẩm hiện thiếu PDF, giảm từ 20 của mốc trong prompt. | [Danh sách theo từng sản phẩm](../reports/seo-phase4/pending-pdf.csv). Trang hãng hiện có nội dung đúng dòng. Tài liệu Plan 1 Health cũ có kích thước khác phiên bản hiện tại. | Chờ tài liệu đúng mã hoặc quy cách giao hàng. Một số nhóm vật tư có nhiều mã cùng trang nên PDF cấp một SKU chưa áp dụng. |
| P4-06 | Casette sai chữ, Mateo FL chưa thống nhất, Bio-optica viết khác nhau. | Sửa tên công khai theo bản ghi và chuẩn hóa hãng. Kiểm thử SKU, title, H1, Product, tìm kiếm. Slug giữ nguyên. | Local đạt. |
| P4-07 | URL cassette cũ 301 rồi 404. | Hai biến thể trả 404 noindex trực tiếp tại Express. Chưa xác nhận được quan hệ giữa loại lỗ và mã hàng lịch sử. | Local đạt. Chỉ chuyển 301 khi có bằng chứng cùng sản phẩm. |
| P4-08 | 13 mã đã hiển thị nhưng Product.model còn thiếu. | Bổ sung theo cặp ID và mã đã xác nhận. Admin có ô model riêng. 13 vật tư chưa có model vẫn để trống. 52 sản phẩm hiện báo giá, không sinh offers/review/rating khi dữ liệu công khai không hỗ trợ. | 13/13 trường hợp có test. |
| P4-09 | Hướng dẫn máy dán lam chưa phân biệt phim và lá kính trong HTML. | Nội dung chung cho HTML và React, bảng caption, FAQ, nguồn IPI, liên kết đúng sản phẩm và bài AUS240 Plus/CVR909 Plus. Vị trí bảng dưới thẻ sản phẩm. | Kiểm tra 360 px, 390 px, desktop và tắt JavaScript. |
| P4-10 | Chưa có bằng chứng Ecolink cung cấp AUS240 Plus và CVR909 Plus hiện nay. | Dùng bài viết đang công bố. [Bản nháp để duyệt](../reports/seo-phase4/aus240-cvr909-draft.md) nằm ngoài sitemap. | Chờ xác nhận mã, hãng, catalogue và quyền cung cấp. |
| P4-11 | Nhóm ưu tiên thiếu nội dung chọn thiết bị/vật tư, 3 trang thông tin có HTML quá ngắn. | Thêm hướng dẫn riêng cho IHC, quét, in lam/cassette, kính quang học và cassette. Bổ sung nội dung có sẵn cho Giới thiệu, Dịch vụ hỗ trợ và nhóm kháng thể Bệnh truyền nhiễm. | HTML local tăng lần lượt 181 → 417, 179 → 512 và 165 → 390 ký tự. Nhóm panel vẫn chờ PDF đúng. |
| P4-12 | Pathoslide, LE120 và iQ chỉ có một câu hỏi. | Mỗi trang có ba câu với nguồn tài liệu hãng. Giữ FAQ do admin chỉnh hoặc ẩn. | 217 FAQ, kiểm tra thao tác mở bằng bàn phím. |
| P4-13 | Hai bài Pap/H&E sâu 8 bước, còn các cặp liên quan chưa nối. | Thêm hai link trực tiếp từ hóa chất nhuộm thường quy. Nối bài và sản phẩm Pap/H&E, PCI, cassette, Mateo và TissueScope theo ID. Loại gợi ý tới trang ẩn và bản nháp. | Độ sâu tối đa mục tiêu 4 đạt, thực đo 2. Bài thông báo pháp lý không ép gắn sản phẩm. |
| P4-14 | Ảnh lớn và tải nội dung hướng dẫn sau JavaScript ảnh hưởng trải nghiệm. | Giữ 19 WebP Phase 3. Dùng ảnh AVIF cục bộ cho hai tham chiếu 404 và dữ liệu hướng dẫn có sẵn khi mở trực tiếp. Đo Chrome trên cùng máy thử. | Kích thước tập ảnh và bản đo ở báo cáo browser. CWV thực chưa đo. |
| P4-15 | Biến thể HTTP/www, dấu gạch cuối, URL mất, canonical và phân trang. | Production trước ghi lại các trạng thái HTTP/www, 404 noindex và 301 một bước. Test lại URL local trong smoke check. | Không chỉnh cấu hình proxy. |
| P4-16 | Search Console, CrUX và AI Overview cần dữ liệu riêng. | [Hướng dẫn kiểm tra sau phát hành](seo-geo-phase4-deploy.md). Thử Rich Results Test và Schema Markup Validator, không thu được kết quả xác thực bên ngoài cho bản Phase 4. | Chưa có quyền đọc Search Console, dữ liệu thực hoặc bằng chứng trích dẫn AI. |

## Nguồn nội dung và điểm cần xác nhận

- IPI Pathoslide, cách phủ và nạp từng lam, vật tư IPI Pathotape, 6 giây/lam theo dòng Processing time của flyer 2 trang, đã mở GET 200. Dùng cho bảng chọn thiết bị và FAQ. [Flyer IPI Pathoslide](https://bazar.lifem.cz/_soubory/produkty_dokumenty/IPI_Pathoslide_Flyer_English_Rev_22_02.pdf)
- IPI Pathomat, máy dán phim tự động theo lô. Chưa thống nhất số liệu chu kỳ theo phiên bản nên bảng mua hàng yêu cầu xác nhận cấu hình. [Dòng máy dán phim IPI](https://www.islandpolymer.com/copy-of-patho-products)
- TissueScope LE120, mã vạch 1D và 2D, Z-Stack. TissueScope iQ, 80 lam chuẩn hoặc 40 lam khổ đôi/cartridge và dựng ảnh tại máy. Hai brochure đều là PDF 2 trang, đúng model và được kiểm tra bằng GET. [Huron LE120](https://www.hurontechnologies.com/wp-content/uploads/2025/12/2025_LE120_Brochure_RUO.pdf), [Huron iQ](https://www.hurontechnologies.com/wp-content/uploads/2025/12/2025_iQ_Brochure_RUO.pdf)
- Datasheet B-PRO450 cung cấp bằng chứng cho RFID, tính năng xử lý và bộ lọc, PDF 6 trang. Tài liệu VitroStainer 16 trang được đọc lại. [Bio-Optica](https://bio-optica.it/ftp/Sito/technical_datasheet/BPRO450_en.pdf), [Vitro](https://vitro.bio/wp-content/uploads/2026/07/VITROSTAINER-BROCHURE-EN.pdf)
- Nhóm kháng thể Bệnh truyền nhiễm dùng liên hệ và trang hãng vì PDF liên kết từ nhóm này từng hiển thị panel khác. [Trang kháng thể Vitro](https://vitro.bio/en/anatomical-pathology-reagent/anatomical-pathology-immunohistochemistry-reagents-antibodies/)
- Áp dụng hướng dẫn Google về nội dung có thể thu thập, nguồn có thể kiểm chứng và dữ liệu có cấu trúc khớp trang. Giữ Product cho hàng báo giá theo dữ liệu thực, không tạo FAQPage để kỳ vọng trích dẫn AI. [Google AI Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), [Product snippets](https://developers.google.com/search/docs/appearance/structured-data/product-snippet)

## Kiểm thử và bằng chứng

- `npm run lint -- --ignore-pattern 'tmp/**'` bỏ thư mục bản sao kiểm thử. `node --test server/*.test.js src/lib/*.test.js` đạt 52/52. `npm run build` bao gồm TypeScript và Vite.
- `audit_public_seo.mjs`, `audit_phase4.py`, `audit_render.mjs` và `audit-phase4-browser.mjs` dùng bản build Express tại cùng origin thử nghiệm. Có 157 trang kiểm tra render desktop, thêm 39 trường hợp mẫu ở 360 px, 390 px, desktop và không JavaScript. Bộ quét toàn bộ tắt tải ảnh và phông, bộ mẫu tải tài nguyên bình thường. Dùng LCP/CLS mẫu để tìm hiện tượng dịch bố cục. Không đo INP/CrUX. Lighthouse chưa có trong môi trường.
- `verify-phase4-runtime.mjs` đăng nhập bằng tài khoản giả lập và mã dự phòng, tải ảnh cùng PDF thử, lưu model/FAQ, lưu mô tả danh mục và xác nhận kết quả sau restart. Chrome kiểm tra đường dẫn trong bảng, refresh, tìm kiếm, mở FAQ và đọc ảnh/PDF. Form gửi vào bản thử riêng.
- [Ảnh 390 px trước](../reports/seo-phase4/local-before-390.png), [ảnh 390 px sau](../reports/seo-phase4/local-after-390.png), [HTML trước](../reports/seo-phase4/local-before-coverslippers.html) và [HTML sau](../reports/seo-phase4/local-after-coverslippers.html).
- [Kiểm tra nguồn và biến thể URL](../reports/seo-phase4/rechecked-sources.json), [quy trình triển khai và rollback](seo-geo-phase4-deploy.md).
