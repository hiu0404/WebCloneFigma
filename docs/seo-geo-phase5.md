# Ecolink · Kết quả SEO/GEO Phase 5

**Đã kiểm thử trên hai bản build cục bộ qua Express và Chrome. Chưa triển khai Phase 5. Chưa xác minh production sau triển khai.** Báo cáo này phân biệt phép đo công khai trước sửa ngày 28/12/2026 (giờ máy kiểm thử) với kết quả mô phỏng phát hành. Không có quyền truy cập nhật ký VPS, Search Console, dữ liệu CrUX theo thuộc tính hoặc số liệu trích dẫn AI trong phiên này.

Nhánh `seo-geo-phase5`, nền `438776b`. Mã commit bàn giao lấy bằng `git log -1 --format=%H -- docs/seo-geo-phase5.md` và đối chiếu với phản hồi bàn giao. [Danh sách tệp](../reports/seo-phase5/files.txt) · [Tóm tắt số liệu](../reports/seo-phase5/summary.json) · [Quy trình VPS](seo-geo-phase5-deploy.md).

## 1. Phạm vi và kết quả

| Chỉ số | Mốc phụ lục B | Production trước | Local trước | Local sau |
|---|---:|---:|---:|---:|
| URL sitemap trả HTTP 200 | 157 | 162 | 157 | 157 |
| URL lịch sử còn đủ | 157 | 157 | 157 | 157 |
| Sản phẩm / bài viết | 52 / 42 | 52 / 46 | 52 / 42 | 52 / 42 |
| Trang khai báo ảnh XML | 94 theo báo cáo cũ | 97 | 93 | 93 |
| Trang sản phẩm có PDF / URL tệp bỏ fragment | 37 / 34 | 51 / 38 | 51 / 38 | 51 / 38 |
| Product có model | 39 | 41 | 41 | 41 |
| URL có lastmod / riêng sản phẩm | Chưa đủ mốc | 98 / 52 | 94 / 52 | 125 / 42 |
| URL mồ côi | 0 | 0 | 0 | 0 |
| Số bước lớn nhất từ trang chủ | 7 cho nhóm bài sâu | 8 | 7 | 3 |
| Số bài trong 11 bài mục tiêu vượt 4 bước | 11 | 11 | 11 | 0 |
| Sản phẩm dẫn sang bài / bài dẫn sang sản phẩm | 18 / 20 | 21 / 24 | 18 / 20 | 18 / 21 |
| Liên kết từ sản phẩm sang bài / chiều ngược | Chưa đếm | 29 / 29 | 25 / 25 | 26 / 26 |
| Dòng model giả trên bảy thẻ ở 390 px | 7 theo mốc cũ | Chưa đo React | 5 và 2 REF sai nhãn | 0 và 2 REF đúng nhãn |

Số link lấy từ đích khác nhau trong từng trang. Số tệp PDF đếm theo URL bỏ phần chỉ trang, không khẳng định khác nội dung nhị phân. Hàng ảnh đếm trang có ít nhất một nút ảnh trong XML. Tập live chứa 149 URL ảnh phân biệt. Trên cả hai bản thử, thông báo pháp lý có tệp PDF nhưng thiếu ảnh đại diện. Không gán ảnh thay thế chỉ để tăng số lượng.

| Nhóm | Đã làm và bằng chứng | Chưa xác nhận |
|---|---|---|
| 1. Phạm vi | Đọc quy tắc repo, scripts, mã nền, cấu hình. Tách bản thử tại tmp, giữ nguyên dữ liệu và lockfile đang có. Không push, PR, merge hay ghi lên VPS. | Cấu hình PM2, proxy và hook thực |
| 2. Mốc | [So 157 URL với sitemap mới](../reports/seo-phase5/history-comparison.csv), GET HTML, robots, metadata, assets, BFS | Dữ liệu quản trị live khác fixture |
| 3. Lastmod | [35 kết luận](../reports/seo-phase5/lastmod-35.csv), [preview áp dụng thử](../reports/seo-phase5/local-activation.json), journal và test | Cần xác nhận mốc lịch sử bằng log thật |
| 4. Danh mục | [16 trang](../reports/seo-phase5/categories-16.csv) và [nguồn theo sản phẩm](../reports/seo-phase5/sources-categories.csv), 128 lượt có/không JS | Cần so lại từng override trên VPS |
| 5. Nhận diện và liên kết | [Bảy hóa chất](../reports/seo-phase5/chemicals-7.csv), [độ sâu](../reports/seo-phase5/depth-11.csv), [94 quan hệ](../reports/seo-phase5/related.csv) | Danh sách Vitro chờ xác minh |
| 6. Tài liệu, URL, schema | [15 trường hợp](../reports/seo-phase5/pdf-15.csv), [ngoài site](../reports/seo-phase5/external.csv), [schema](../reports/seo-phase5/schema.json) | PDF PCI phiên bản mới và dữ liệu thương mại |
| 7. Kiểm thử | 49/49, build, lint, Express, kiểm thử quản trị, Chrome, [hiệu năng](../reports/seo-phase5/performance.csv) | Chưa có số liệu thực địa |
| 8. Phát hành | Đã tập dượt seed, preview, activate và rollback local. Đã kiểm tra cú pháp năm khối Bash trong phương án. | Chưa staging/VPS, chưa sao lưu thật |
| 9. Bàn giao | Mã, tài liệu, JSON, CSV, ảnh chụp trước/sau và commit cục bộ | Chờ duyệt phát hành |

## 2. Khác biệt dữ liệu và phạm vi kiểm tra

Sitemap công khai có thêm [bài Leica DVM6 A](https://eco-link.vn/tin-tuc/ecolink-ban-giao-kinh-hien-vi-ky-thuat-so-leica-dvm6-a), [HURON LE](https://eco-link.vn/tin-tuc/ecolink-lap-dat-may-quet-tieu-ban-huron-tissuescope-le), [CITOTEST UC-160](https://eco-link.vn/tin-tuc/lap-dat-may-in-cassette-citotest-uc-160), [US-100](https://eco-link.vn/tin-tuc/lap-dat-may-in-lam-kinh-citotest-us-100) và [Tin tức trang 8](https://eco-link.vn/tin-tuc?page=8). Không có slug cũ mất hoặc chuyển hướng trong 157 mục. Local dùng cùng tám tệp danh mục và bài công khai ở cả hai lần, không có bốn bài mới. Tỷ lệ HTTP và truy cập được của phần giao đều 157/157. Không dùng bản thử để thay dữ liệu VPS.

[Production trước](../reports/seo-phase5/production-before.json) · [Local trước](../reports/seo-phase5/local-before.json) · [Local sau](../reports/seo-phase5/local-after.json). Các CSV cùng tên chứa HTTP và metadata. Tệp `*-details.csv` bổ sung schema, ngày, ảnh, FAQ, SKU, tài liệu và đường đi. Cột Model API từ script cũ có fallback sang SKU. Khi cần xác định model hãy đọc Model schema và SKU riêng. Không phát hiện URL trong sitemap sai canonical, thiếu H1, trùng title hay description, bị chặn robots, JSON-LD lỗi cú pháp, trang mồ côi hoặc dấu hiệu 404 theo tiêu chí của script. Kiểm tra này không thay được đánh giá soft 404 của Google.

## 3. Lastmod và dữ liệu quản trị

**Nguyên nhân.** XML cũ lấy ngày trên bản ghi, trong khi mô tả, model, tài liệu, FAQ, ảnh và liên kết có thể được bổ sung lúc render. Ví dụ bản thử cũ đã có model BEC150-170 trên trang máy đúc mô nhưng XML vẫn ghi 03/12. Khi chỉ sửa cấu hình model trong bản thử, mã sản phẩm JSON không đổi. Test mới xác nhận thay đổi có mặt ở HTML, Product và đúng bốn URL trong sổ. Live trước Phase 5 có cả 52 ngày sản phẩm là 25/12. Chưa có nhật ký chứng minh đó là thời điểm đổi nội dung trên từng trang, nên không sao chép hàng loạt sang sổ mới.

**Cơ chế.** Express dùng cùng tập URL và hàm render cho HTML và đối chiếu. `public-revisions.js` chuẩn hóa phần main, title, canonical, metadata, JSON-LD, ảnh, chú thích và nội dung liên quan. Bỏ dấu thời gian lưu máy móc, style, tài nguyên build, khoảng trắng thừa và thứ tự khóa. Khóa theo loại và ID của sản phẩm hoặc bài, kèm URL chuẩn. Trang danh sách theo đường dẫn và query. Chỉ mục đã công bố mới tham gia. Khi lưu quản trị, khóa thư mục bao quanh thao tác ghi đồng bộ và đối chiếu toàn tập, chỉ đổi thời điểm cho các URL có thay đổi. Sổ JSON nằm trong server/data, lưu qua tệp tạm và rename. GET sitemap chỉ đọc. XML dùng no-store, HTML dùng no-cache. Các worker trên cùng ổ chia sẻ khóa. Không áp dụng nguyên trạng cho nhiều VPS có ổ độc lập.

Lệnh phát hành phải chạy `--preview` và `--activate TOKEN` khi áp dụng mã mới. Token ràng buộc phiên bản cũ và kết quả render. Khi chỉ khởi động lại hoặc build lại không tự phát sinh ngày. Người sửa JSON ngoài quản trị phải đi qua quy trình phát hành. Thay nội dung nhị phân giữ nguyên tên URL và thay đổi chỉ có trong React ngoài dữ liệu render không được tự suy ra. Hãy dùng URL tệp phiên bản mới. Nếu mất điện giữa lần lưu dữ liệu và ghi sổ, cần kiểm tra khóa và đối chiếu preview trước khi mở ghi lại. Sổ và JSON nghiệp vụ là các tệp riêng. Chưa kiểm thử mất điện hoặc tải PM2 cao.

**Khởi tạo.** So sánh với HTML tiền nhiệm ngay trước chuyển bản. Giữ ngày bài viết hợp lệ của bản cũ làm mốc. Với ngày sản phẩm chưa chắc chắn, hỗ trợ tệp chứng cứ theo URL, hash và ngày thực đã xác nhận. Trên fixture, 84 URL có thay đổi, không xóa URL nào. Trong 35 URL phụ lục A, 26 trang đổi ở lần áp dụng thử, chín trang không đổi và thiếu ngày công bố bản vá cũ nên tạm bỏ trường đó. Ngoài nhóm A còn TrimmingTech130 cùng tình trạng. Không gán thời điểm local cho production. So lại cả 10 mục với log trước khi seed thật. Khi thiếu log, theo dõi từ lần sửa có ý nghĩa tiếp theo. Ngày ISO UTC đến mili giây, giữ YYYY-MM-DD nếu chỉ biết ngày. 12 ca model nằm trong 35, không cộng thêm.

**Thử ghi.** Thay một FAQ VitroStainer 42 chỉ đổi trang máy. Thay PDF DM4 B/DM6 B chỉ đổi trang kính. Thay ảnh Vitro đổi trang máy, ba danh sách và bài có hiển thị ảnh liên quan. Lưu lại không đổi XML. Đã thử tạo nháp, đăng bài thứ 43, xuất hiện trang 8, đổi slug và 301, ẩn và khôi phục. Đã thử hai lần ghi cùng lúc, hai process độc lập dùng chung khóa, kiểm tra 409 khi hai biên tập viên dùng cùng phiên bản hướng dẫn, thử 400 với đích không hợp lệ. Không bảo đảm hợp nhất hai thay đổi cạnh tranh trên cùng một trường sản phẩm của form cũ. Sau restart và build lại, preview trống. Rollback theo từng bản ghi khớp journal, hash sổ sau hoàn tác trùng với mốc seed.

## 4. Biên tập và giao diện

Có hướng dẫn riêng về bố trí bàn đại thể, tải theo ca của B-PRO450, trạm đúc và bàn lạnh, bể căng, bàn sấy, lam kính, lamen, paraffin, khuôn, bể nhuộm, kính so sánh FS C/FS M, HEALTHPORT và bốn nhóm kính hiển vi. Tách riêng lá kính với phim IPI, chức năng tùy chọn, khả năng liên kết LIS và RFID. Mốc 450 cassette tiêu chuẩn dùng [tài liệu Bio-Optica, trang 3](https://bio-optica.it/ftp/Sito/technical_datasheet/BPRO450_en.pdf#page=3) bản Rev. 05 được đọc trực tiếp. Không nội suy số mẫu mỗi ngày. Tài liệu chưa thấy số phiên bản ghi rõ trong bảng nguồn. Tham chiếu catalog qua trang sản phẩm khi có nhiều biến thể.

Vào `/admin/categories` → **Hướng dẫn chọn sản phẩm và FAQ** → **Mở trình biên tập**. Chọn danh mục, nhập tiêu đề, giới thiệu, các đoạn tiêu chí, cặp hỏi đáp, đích liên kết nội bộ hoặc HTTPS. Có xem trước và kiểm tra khi lưu. Dữ liệu riêng ưu tiên hơn mặc định, lưu theo ID danh mục, ánh xạ sản phẩm và tin bằng ID. Không thay bảng so sánh IPI đã duyệt. Trường SEO, FAQ, mã, PDF, hãng, ảnh và liên kết của sản phẩm hoặc bài tiếp tục dùng trình quản trị tương ứng. Tránh thay dữ liệu do admin nhập bằng cấu hình chung. Đã thử API lưu, đọc lại, restart và giao diện khách. Chưa thao tác toàn bộ trình quản trị bằng chuột.

## 5. Hóa chất, Vitro và điều hướng

Bảy thẻ vẫn hiện đủ. Năm thẻ không có mã bỏ hàng model. Periodic Acid 1% và Schiff có mã REF riêng, JSON-LD dùng SKU. Hai model tăng so với B thuộc cassette EM 102 và EM 109 đã có trước khi làm Phase 5. Không gán model cho 11 sản phẩm còn lại.

[Danh mục Vitro](https://vitro.bio/en/anatomical-pathology-reagent/anatomical-pathology-immunohistochemistry-reagents-antibodies/) trỏ tới [PDF có tên bệnh truyền nhiễm](https://vitro.bio/wp-content/uploads/2026/07/Panel-Enfermedades-infecciosas.pdf) nhưng trang đầu ghi Neuroendocrine panel. Đã bỏ đích sai trong dữ liệu dùng cho trình duyệt, giữ thông báo chờ và tư vấn. Cần Vitro hoặc Ecolink cung cấp đúng panel, ngày hoặc phiên bản và danh sách mã/clone được duyệt. Không đăng bản nháp.

Phân trang tạo href thật và aria-current, nhóm số khi tổng vượt 10. Trang 1 chuẩn là /tin-tuc. BFS dùng liên kết từ HTML, gốc 0 và giữ query. Cả 11 bài có đường qua trang số trong 3 bước. Liên kết Pap và H&E ở danh mục nhuộm thường quy vẫn còn, cách trang chủ 3 bước. Đã rà 34 sản phẩm và 22 bài thiếu quan hệ theo B. Bổ sung một cặp hai chiều giữa [B-PRO450](https://eco-link.vn/san-pham/may-xu-ly-mo) và [bài về khử nước](https://eco-link.vn/tin-tuc/khu-nuoc-mo-day-nong-do-con-b-pro450), đồng thời cố định quan hệ Visoria bằng ID. Không ép liên kết thông báo pháp lý, B-PRINT C với Citotest hoặc tạo trang AUS240 Plus/CVR909 Plus. Lỗi ngoài danh sách đã sửa gồm trang 404 sau React từng tự chuyển về trang chủ.

## 6. Phụ lục C, nguồn và dữ liệu có cấu trúc

[9 URL công khai](../reports/seo-phase5/production-before-routes.json) có bốn 404 noindex và năm 301 một bước đến 200. [Local](../reports/seo-phase5/local-after-routes.json) xác minh sáu đường dẫn, ba chuyển hướng giao thức/host do proxy xử lý không áp dụng. Hai biến thể cassette cũ giữ 404 vì chưa đủ chứng cứ cùng mã và quy cách với `/san-pham/casette-co-nap`.

Đã kiểm tra 262 tài nguyên công khai gồm 137 đích ngoài trong tập hiện tại. Mốc 107 không có danh sách URL ngoài độc lập cho phép so từng đích đã biến mất. Crawler local tách kiểm tra mạng ngoài. Đối chiếu 139 đích local với dữ liệu live và tải bổ sung ba ảnh Bio-Optica chỉ có trên fixture. [Nguồn chính](../reports/seo-phase5/sources.json) và [bổ sung](../reports/seo-phase5/supplement.json) ghi HTTP, MIME, chữ ký, trang và dấu hiệu nhận diện. 52 ảnh chính live giải mã được. 40 PDF kiểm tra toàn tệp gồm cả thông báo và panel sai nhóm. Trang đầu và từ khóa theo trang giúp đối chiếu, không chứng nhận mọi phiên bản thị trường. 14/15 ca thiếu PDF lịch sử đã được bổ sung từ trước. [PCI phiên bản mới](https://www.citotest.com/PCI-Microscope-Slides-NEWLY-UPGRADED-SLIDE-pd526927768.html) có trang hãng, chưa dùng catalog cũ làm PDF chính. [VitroStainer](https://vitro.bio/en/anatomical-pathology-instrumentation-vitrostainer/) trả 200 qua GET và [Chrome](../reports/seo-phase5/vitro-browser.json). Giữ PDF dự phòng, sửa URL hãng cũ theo ID. Brochure DM4 B/DM6 B đo 51.653.575 byte, nhãn 51,7 MB, không preload PDF. Giữ AVIF LMD6/LMD7, DMi1, nguồn Bio-Optica và tên model đã duyệt.

Đã đọc graph theo ngữ cảnh, kiểm tra trùng loại và @id, origin, vị trí breadcrumb, headline, URL, ảnh và H1 sản phẩm. 52 Product đều thiếu offers/review/aggregateRating. Chưa đủ điều kiện thương mại theo [Product snippet](https://developers.google.com/search/docs/appearance/structured-data/product-snippet). Không thêm giá, tồn kho, nhận xét hoặc dấu sao. Tối ưu dựa vào [tài liệu AI của Google](https://developers.google.com/search/docs/appearance/ai-features) và [quy tắc lastmod](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap). Không có cam kết trích dẫn hoặc xếp hạng.

## 7. Kiểm thử và đo lường

| Phép thử | Kết quả |
|---|---|
| TypeScript, Vite, ESLint | Nền chạy từng công cụ trả 0. Ứng viên `npm run build`, `npm run lint` trả 0. Đã build lại sau thao tác quản trị. |
| `node --test server/*.test.js` | [41/41 trước](../reports/seo-phase5/unit-before.txt) và [49/49 sau](../reports/seo-phase5/unit-after.txt), exit 0, không bỏ qua |
| Tích hợp, khởi động lại, lưu, tìm kiếm, tải tệp cục bộ | [Kết quả](../reports/seo-phase5/admin-runtime.txt), exit 0. Tài khoản và liên hệ đều là dữ liệu thử. |
| Chrome 360/390/768/1366 | [148 lượt trước](../reports/seo-phase5/local-before-browser.json), [148 sau](../reports/seo-phase5/local-after-browser.json), 0 ngoại lệ hoặc tràn ngang. Một H1 và canonical khi chuyển trang 3 về 2. |
| Kiểm tra tương tác | [156 lượt](../reports/seo-phase5/interactions.json), 128 lượt danh mục có/tắt JS, thử FAQ bằng phím Enter, IPI cuộn trong vùng, menu trên màn hình hẹp, tìm Mayer và mở kết quả. [40 lượt bổ sung](../reports/seo-phase5/spot.json) kiểm tra SKU, PDF, modal tư vấn, không gửi form. Hai lệnh trả 0. |
| Crawler và schema | GET trên cả hai bản cục bộ và production trước. 157 graph cục bộ đã kiểm tra, 0 vấn đề theo script. Không thay thế Rich Results Test. |

[Ảnh máy xử lý mô trước 360 px](../reports/seo-phase5/local-before-tissue-processing-360.png) · [sau 360 px](../reports/seo-phase5/local-after-tissue-processing-360.png) · [sau 1366 px](../reports/seo-phase5/local-after-tissue-processing-1366.png).

Trung vị 3 lần mỗi URL và kích thước theo PerformanceObserver. Tại 390 px, máy xử lý mô tăng từ 484 lên 572 ms và nhuộm thường quy tăng từ 508 lên 556 ms. Trang chủ 1366 px giảm từ 444 xuống 396 ms. CLS trang chi tiết B-PRO450 ở 1366 px từ 0,081 xuống 0,023. Chưa xác lập quan hệ nhân quả. Dùng Chrome loopback, chặn yêu cầu ngoài, lấy mẫu sớm sau DOM và chờ phần tư vấn xuất hiện trên bản sau. Tải đồng thời của máy thử có thể ảnh hưởng số đo. Đây là tín hiệu lab ngắn, chưa đo Lighthouse, PageSpeed hoặc p75 thực, không thay thế INP.

Sau khi xuất bản, ghi nhận trong Search Console từng nhóm truy vấn máy dán lam kính, máy xử lý mô, bàn phẫu tích, máy đúc mô, VitroStainer 42, kính hiển vi. Theo dõi trang đích, canonical Google chọn, trạng thái index, sitemap, impressions, clicks, CTR, vị trí theo thiết bị và Việt Nam. So cửa sổ 7 và 28 ngày với kỳ liền trước cùng độ dài, cùng bộ lọc, tách URL mới. Đối chiếu [Core Web Vitals](https://web.dev/articles/vitals) ở p75 theo thiết bị với LCP ≤ 2,5 giây, INP ≤ 200 ms, CLS ≤ 0,1. Không dùng TBT thay INP. Chỉ ghi nhận trích dẫn khi có truy vấn, ngày giờ, khu vực, giao diện AI và URL quan sát trực tiếp.

## 8–9. Chạy lại và phê duyệt

Chạy trong bản sao sạch với Node 24, dependency từ lockfile, Chrome và playwright-core (hoặc PLAYWRIGHT_PATH trỏ index.mjs), Python requests, lxml, Pillow và PyMuPDF. Tạo bộ thử dưới tmp, chỉ đưa vào tám JSON công khai nêu trong kế hoạch và ảnh, không mang theo tài khoản hay cấu hình production. Lệnh verify tạo tài khoản và thay đổi bản sao mã của chính thư mục thử, cần một thư mục mới chưa có admin-auth.json. Dùng cùng origin cho hai bản, chạy lần lượt. Lưu kết quả ngoài cây đang chạy lint. Lệnh public chỉ GET, cần mạng. Không chạy lệnh ghi thử trên VPS.

```bash
npm run build
npm run lint
node --test server/*.test.js
node scripts/verify-phase5-runtime.mjs tmp/fixture-moi
python scripts/audit_phase4.py https://eco-link.vn reports/seo-phase5/production-before.json --external
python scripts/phase5-routes.py production-before
node scripts/phase5-vitro.mjs
# Khi bản tiền nhiệm đang chạy
node scripts/phase5-baseline.mjs http://127.0.0.1:8571 tmp/before.json
python scripts/audit_phase4.py http://127.0.0.1:8571 reports/seo-phase5/local-before.json
node scripts/phase5-browser.mjs http://127.0.0.1:8571 reports/seo-phase5/local-before
python scripts/phase5-routes.py local-before
# Khi ứng viên đã được seed, preview và activate trong thư mục thử riêng và đã chạy
python scripts/audit_phase4.py http://127.0.0.1:8571 reports/seo-phase5/local-after.json
python scripts/phase5-routes.py local-after
python scripts/phase5-schema.py
node scripts/phase5-browser.mjs http://127.0.0.1:8571 reports/seo-phase5/local-after
node scripts/phase5-interactions.mjs http://127.0.0.1:8571
node scripts/phase5-spot.mjs
python scripts/phase5-sources.py
python scripts/phase5-sources.py --remaining
python scripts/phase5-report.py
```

Lưu JSON stdout từ lần activate đầu vào `reports/seo-phase5/local-activation.json` trước khi tổng hợp. Đối chiếu trên VPS, sao lưu, kiểm tra và hoàn tác theo [quy trình riêng](seo-geo-phase5-deploy.md). Chờ duyệt trước mọi thao tác chuyển mã hoặc ghi thật.
