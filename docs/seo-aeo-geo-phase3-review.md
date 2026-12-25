# Ecolink Phase 3 — bản kiểm thử trước triển khai

Ngày kiểm tra: 25/12/2026. Nhánh làm việc: `seo-aeo-geo-phase3`. GitHub `main` hiện ở `cd68ece`; VPS cũng ở `cd68ece` theo kết quả SSH người quản trị gửi sau Phase 2. Chưa triển khai Phase 3 và chưa có kết quả audit production sau Phase 3.

## 1. Bằng chứng trước sửa

- Chạy lại audit Phase 2 trên **toàn bộ 157 URL sitemap production**: 157 trang đọc được, 2 cảnh báo Low là liên kết từ hai bài TissueScope đến URL sản phẩm cũ có 301. [JSON](../reports/seo-phase3-before.json), [CSV](../reports/seo-phase3-before.csv). So với 32 lỗi trước Phase 2, lỗi soft 404, 30 orphan và dấu `/` cuối không còn xuất hiện.
- Mở rộng audit để so H1 với Product/WebPage/Breadcrumb JSON-LD và tên tính từ model/hãng của API. Mốc production theo quy tắc mới: **59 phát hiện: 8 Medium, 51 Low**. Trong đó 8 trang có H1 lặp một phần model hoặc tên hãng, 49 breadcrumb cuối chưa khớp H1, 2 liên kết 301. Đây là phạm vi kiểm tra rộng hơn, không có nghĩa website phát sinh 57 lỗi mới sau Phase 2. [JSON](../reports/seo-phase3-expanded-before.json), [CSV](../reports/seo-phase3-expanded-before.csv).
- Trường hợp rõ nhất: VitroStainer 42, TissueScope LE120, MaTeo và các tên Leica/IPI. Tên thương mại gốc và model trong dữ liệu không bị sửa.
- HTTP `eco-link.vn` và `www` đều 301 một bước về HTTPS non-www. `/gioi-thieu/` 301 về `/gioi-thieu`; URL sản phẩm LE120 cũ 301 về URL chuẩn. Audit xác nhận các URL sitemap trả 200, canonical và JSON-LD phân tích được, Admin/tìm kiếm nội bộ noindex, URL giả 404.
- Audit dữ liệu 52 trang sản phẩm: **85 ô cần biên tập**, gồm 13 model/SKU, 25 PDF và 47 FAQ riêng; hãng, mô tả, thông số, ảnh và URL nguồn hãng không thiếu theo phép đếm trường. [Bảng sản phẩm](../reports/product-content-phase3-before.csv). Phép đếm không xác nhận tính đúng của từng thông số.
- Kiểm tra HEAD 52 hồ sơ: 25 chưa có PDF, 3 PDF không xác nhận được bằng HEAD (hai URL Leica trả 403, IPI Pathomat lỗi kết nối). Công cụ đọc web có bản nội dung DMi1 và IPI Pathomat được lưu từ lần thu thập trước, nhưng **chưa xác nhận tải trực tiếp hiện tại**; cả ba URL cần kiểm tra thủ công. Không tải, sao chép hay xuất bản tài liệu mới. [Bảng PDF](../reports/product-documents-phase3-before.csv).
- Hai bài công khai nhắc AUS240 Plus/CVR909 Plus, nhưng không có trang sản phẩm tương ứng trong 52 URL sản phẩm. Cần Ecolink xác nhận đang kinh doanh và cung cấp tài liệu trước khi tạo trang. Chưa tìm thấy trang máy cắt tiêu bản riêng trong danh sách này.

## 2. Mã đã chỉnh trên nhánh Phase 3

1. Ghép H1/SEO Title từ tên, model và hãng theo token; nhận biết model xuất hiện một phần ở cuối tên, khác biệt hoa thường, `®`, `™`, khoảng trắng và dấu gạch. Tránh lặp tên hãng đã có trong tên. `Product`, `WebPage`, breadcrumb server và H1 React dùng cùng tên. Admin của bốn nhóm sản phẩm có trường **Tên SEO / H1** để ghi đè; dữ liệu chỉ được lưu khi quản trị viên nhập.
2. Liên kết sản phẩm cũ trong bài tin được giải về URL canonical ở HTML đầu và API công khai. Dữ liệu bài viết trong Admin giữ nguyên. Nếu liên kết trỏ tới sản phẩm đã ẩn thì không công khai liên kết đó. Trang sản phẩm React nay hiển thị bài liên quan, khớp với liên kết đã có trong HTML đầu. Sản phẩm gợi ý được giới hạn theo danh mục con hoặc hãng thay vì chọn tùy ý từ toàn bộ danh mục cha.
3. FAQ Admin có trường URL nguồn kiểm chứng HTTPS, giữ thứ tự và trạng thái bật/tắt hiện có. Bổ sung 20 câu FAQ cho bốn model B-PRO450, IPI Pathomat, TissueScope LE và Citotest US-100 từ tài liệu hãng đã đối chiếu. Mỗi câu có nguồn HTTPS; liên kết nguồn được hiển thị cả ở HTML đầu và giao diện React. FAQ do Ecolink nhập trong Admin luôn được ưu tiên, không bị ghi đè. Thông số công bố trong câu trả lời được ghi rõ là theo hãng và cần kiểm tra cấu hình đặt mua. Nguồn: [Bio-Optica](https://landing.bio-optica.it/tissue-processor-b-pro450/), [Island Polymer](https://www.islandpolymer.com/copy-of-patho-products), [brochure IPI qua Casa Alvarez](https://casaalvarez.com/wp-content/uploads/2025/04/IPI-Pathomat-brochure-English_.pdf), [Huron](https://www.hurontechnologies.com/tissuescope-le/), [Citotest](https://www.citotest.com/Laser-Slide-Printer-pd767833098.html). Brochure IPI được đọc qua công cụ web, nhưng URL PDF chưa tải trực tiếp được khi kiểm tra HEAD; cần xác nhận lại trước khi dùng làm file tải xuống cho khách.
4. Công cụ audit kiểm tra thêm sự nhất quán tên sản phẩm giữa H1, schema và API. Thêm công cụ kiểm tra URL PDF công khai; kết quả HEAD không được xem là xác minh nội dung, model hoặc quyền sử dụng.

Không thay đổi slug, cấu hình VPS, ảnh gốc, dữ liệu runtime, giá bán, đánh giá hay nội dung bài viết. JSON-LD hiện có tiếp tục không tạo Offer khi trang không công khai giá.

## 3. Kết quả kiểm thử hiện tại

- `npm run lint`: đạt.
- `node --test server/*.test.js src/lib/*.test.js`: **36/36 đạt**. Đã thêm kiểm tra model trùng, ký hiệu, hãng, nguồn FAQ, quyền ưu tiên FAQ trong Admin và liên kết nguồn ở HTML đầu.
- `npm run build`: đạt, Vite 8.0.5, 185 module.
- Audit máy thử nghiệm cục bộ sau sửa: **58/58 URL đọc được**, 0 Critical, 0 High, 6 Medium (sáu bài viết ngắn cần biên tập thêm). [JSON](../reports/seo-phase3-local-after.json), [CSV](../reports/seo-phase3-local-after.csv). **Không so trực tiếp 58 URL local với 157 URL production.**
- Đo HTTP một lần trên production trước Phase 3: TTFB trang chủ 0,138 giây desktop/0,067 giây mobile, danh mục 0,088/0,067, sản phẩm 0,076/0,073, bài tin 0,066/0,058. [Dữ liệu đo](../reports/http-phase3-before.csv). Đây là thời gian phản hồi mạng từ nơi đo, **không phải LCP, INP, CLS hoặc p75 Core Web Vitals**. Chưa có số liệu CrUX/Search Console hay Lighthouse trước/sau.

## 4. Việc còn thiếu và lý do

| Hạng mục | Trạng thái / bước cần thiết |
| --- | --- |
| FAQ chuyên biệt 47 sản phẩm theo audit production trước sửa | Đã chuẩn bị FAQ có nguồn cho bốn model nêu trên. Số 47 là mốc production cũ; chưa đo lại sau triển khai. Các sản phẩm còn lại cần tài liệu hãng và duyệt kỹ thuật. Không tự xuất bản hàng loạt câu trả lời. Ưu tiên VitroStainer 42 rồi từng nhóm. |
| 13 model/SKU và 25 PDF | Cần đối chiếu bản hãng và quyền dùng; bảng CSV chỉ rõ từng URL. Ba PDF HEAD không xác nhận được cần mở trực tiếp. |
| CVR909 Plus, AUS240 Plus, máy cắt tiêu bản | Tin bài có nhắc hai model đầu nhưng chưa có trang sản phẩm; cần xác nhận danh mục kinh doanh, tên, hãng, model, ảnh và tài liệu trước khi tạo. |
| Topic cluster và liên kết biên tập thủ công | Chưa có đủ nội dung đã duyệt cho các bài so sánh/hướng dẫn. Gợi ý tự động đã được thu hẹp; chức năng chọn thủ công trong Admin chưa triển khai. |
| Hồ sơ tác giả, người kiểm duyệt | Chưa có tên, vai trò, bằng cấp hoặc quy trình duyệt do Ecolink cung cấp; chưa tạo hồ sơ giả. |
| GSC, GA4 và Core Web Vitals | Không có quyền truy cập dữ liệu tài khoản/người dùng thực. Cần báo cáo Indexing, Performance, CWV và GA4 để đối chiếu hiệu quả. |
| Production sau Phase 3 | Chưa triển khai theo yêu cầu Phase 3 chỉ đưa lên production sau phê duyệt. Cần phê duyệt bản kiểm thử này; sau đó sao lưu, pull, lint/test/build, restart PM2 và chạy lại audit toàn bộ URL đang có trong sitemap. |

Theo [Google Search Central về AI Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), trang cần dễ crawl và nội dung hữu ích, chính xác; dữ liệu có cấu trúc không bảo đảm xuất hiện trong AI Overviews. URL canonical trong sitemap phải là URL muốn lập chỉ mục theo [hướng dẫn sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).

## 5. Kế hoạch nội dung 30 ngày

| Giai đoạn | Việc thực hiện và đầu ra có thể kiểm tra |
| --- | --- |
| Ngày 1–5 | Ecolink xác nhận 13 model/SKU, 25 PDF, CVR909/AUS240 và danh sách thiết bị đang bán. Đối chiếu 3 URL PDF có HEAD lỗi. |
| Ngày 6–12 | Ecolink rà soát 20 câu đã soạn từ nguồn hãng cho US-100, B-PRO450, TissueScope LE và IPI Pathomat; bổ sung nguồn và người duyệt cho VitroStainer 42 cùng các sản phẩm tiếp theo. Chỉ công bố câu trả lời đã xác minh. |
| Ngày 13–20 | Lập cụm nội dung cho máy dán lam, in lam/cassette, xử lý mô, nhuộm IHC, quét tiêu bản, kính hiển vi và vật tư. Mỗi cụm có trang đích sản phẩm/danh mục, ý định tìm kiếm, bài giải thích và liên kết hai chiều phù hợp. |
| Ngày 21–30 | Đo GSC/GA4 và CWV mobile/desktop, sửa nhóm trang có truy vấn và CTR thấp; audit lại toàn sitemap, kiểm tra URL mới và nội dung bài đã biên tập. |

## 6. Quy trình triển khai và rollback sau khi được duyệt

1. Trên VPS, ghi commit cũ và `git status`; kiểm tra thay đổi cục bộ `package-lock.json`. Sao lưu và kiểm tra khả năng đọc của `server/data`, `public/uploads`, `.env.local`, cấu hình Nginx/PM2 và bản `dist` cũ. Không reset hoặc chép dữ liệu mẫu.
2. Push nhánh Phase 3, review rồi fast-forward merge vào `main`. Trên VPS `git pull --ff-only`; xác nhận lockfile cục bộ không bị ghi đè. Chạy lint, toàn bộ test và build; chỉ restart PM2 nếu tất cả đạt.
3. Kiểm tra commit VPS trùng `main`, PM2 online, sản phẩm/bài tin/danh mục/Admin, ảnh/PDF, canonical/H1/FAQ/schema và số lượng/hash ID dữ liệu trước/sau. Chạy lại audit production cùng 157 URL và đối chiếu cảnh báo 59 của audit mở rộng.
4. Nếu lỗi nghiêm trọng, quay ứng dụng về commit cũ và bản build cũ, restart PM2; **giữ nguyên** dữ liệu runtime/ảnh. Chỉ khôi phục dữ liệu backup nếu đã xác định bị hỏng và có bản sao an toàn.
