# Báo cáo SEO, AEO và GEO Ecolink — bản chuẩn bị triển khai

Ngày kiểm tra: 25/12/2026. Phạm vi: mã nguồn hiện tại, website công khai `https://eco-link.vn` và máy chủ thử nghiệm cục bộ. **Bản sửa trong tài liệu này chưa triển khai lên production.**

## 1. Hiện trạng và bằng chứng

- Audit production trước sửa: 157 URL sitemap, 32 phát hiện: 1 High (`soft_404`), 31 Medium (30 trang không có liên kết đến trong HTML đầu và 1 URL trùng do dấu `/` cuối). Chi tiết: [`reports/seo-baseline.json`](../reports/seo-baseline.json), [`reports/seo-baseline.csv`](../reports/seo-baseline.csv).
- Truy cập HTTP chuyển 301 sang HTTPS; `www` chuyển 301 về `eco-link.vn`. Sitemap, robots, canonical, Product/Article/BreadcrumbList JSON-LD đã có trong phiên bản đang chạy, nên không viết lại các chức năng đó.
- Audit nội dung từ API công khai: 52 trang sản phẩm, 117 ô thông tin cần đối chiếu: 13 model/SKU, 25 tài liệu PDF, 27 URL nguồn hãng, 52 FAQ riêng. Đây là **khoảng trống biên tập**, không đồng nghĩa 117 lỗi lập chỉ mục. Bảng từng URL: [`reports/product-content-baseline.csv`](../reports/product-content-baseline.csv).
- Chưa có quyền đọc báo cáo Search Console/GA4 cho lần rà soát này; không có số liệu xác nhận về index, impressions, CTR, vị trí, Core Web Vitals hay khả năng được AI trích dẫn. Ảnh Search Console cũ trong hội thoại không chứng minh trạng thái hiện tại.

## 2. Những thay đổi đã chuẩn bị

| Nhóm | Điều chỉnh |
| --- | --- |
| Crawl/index | URL công khai không tồn tại trả HTTP 404 thật và `noindex`; URL có dấu `/` cuối chuyển 301 về URL chính. Admin và tìm kiếm nội bộ tiếp tục `noindex`. |
| HTML ban đầu | Trang danh mục có liên kết đến danh mục con; trang chủ có liên kết đến các khu vực chính; bài viết có liên kết đến sản phẩm liên quan. Không cần đưa thêm một tầng SSR mới vì Express đã trả nội dung chính của sản phẩm, danh mục và bài viết trước khi chạy JavaScript. |
| On-page | H1 `/giai-phau-benh` đổi thành “Thiết bị giải phẫu bệnh” ở HTML máy chủ và React. H1 sản phẩm tự nối model và hãng đã xác minh nếu tên hiện tại chưa có, đồng nhất trong HTML ban đầu, React và schema. URL sản phẩm hiện có được giữ nguyên; đổi slug qua Admin lưu alias cũ để chuyển hướng. |
| Dữ liệu có cấu trúc | Bổ sung `WebSite` liên kết `Organization` bằng `@id`, liên kết `WebPage` sản phẩm về website, thêm model khi có dữ liệu. Không thêm Offer, giá bán hoặc đánh giá giả. |
| Nội dung/FAQ | Admin của 4 nhóm sản phẩm có thể thêm, sửa, xóa, đổi thứ tự và bật/tắt FAQ riêng; câu trả lời không đầy đủ không được công khai. Khi chưa có FAQ riêng, trang dùng câu hỏi tạo từ các trường danh mục đã có, không tự tạo thông số mới. Đã đối chiếu nguồn hãng và chuẩn bị FAQ riêng cho 5 model thiết bị ưu tiên. |
| Nguồn sản phẩm | Đã đối chiếu 27/27 URL nguồn hãng thiếu trong baseline và thêm nguồn dự phòng theo ID sản phẩm, gồm 7 hồ sơ Bio-Optica, 13 kính Leica và 7 thiết bị Bio-Optica/IPI/Huron/Vitro. Đã bổ sung model dự phòng cho 6 sản phẩm khi tên/model được nguồn hãng xác nhận. Dữ liệu Admin hiện có luôn được ưu tiên; bản sửa không ghi vào `server/data`. |
| Quản trị | Thêm cảnh báo dữ liệu quan trọng còn thiếu và SEO Title/slug trùng trong nhóm. Bổ sung khả năng nhập nguồn hãng; hai nhóm pháp y và đường tiếp cận mạch máu có thêm trường mô tả, hãng, xuất xứ, PDF, slug, SEO Title/Description và trạng thái; API lưu các trường này. |
| Ảnh/hiệu suất | Ảnh chính của trang sản phẩm được ưu tiên tải; ảnh phụ và ảnh lắp đặt tải trễ. Không thay đổi ảnh nguồn hoặc dữ liệu tải lên. |
| Audit định kỳ | `scripts/audit_public_seo.mjs` kiểm tra sitemap, status, canonical, title/meta/H1, JSON-LD, robots, nội dung HTML đầu, liên kết, ảnh, trùng metadata, orphan và soft 404; xuất CSV/JSON. `scripts/audit_product_content.mjs` liệt kê các trường sản phẩm cần biên tập. |

## 3. Kiểm thử và đối chiếu

- `npm run build`: đạt. `npm run lint`: đạt. `node --test server/*.test.js src/lib/*.test.js`: 33/33 đạt.
- Trang thử nghiệm cục bộ: `/giai-phau-benh` trả 200 với H1 mới; `/tim-kiem` và `/admin` có `noindex`; URL ngẫu nhiên trả 404 và `noindex`; `/gioi-thieu/` chuyển 301; sitemap và robots trả 200.
- Audit bản sửa trên **dữ liệu cục bộ**: 58/58 URL sitemap trả 200, 0 Critical, 0 High, 6 Medium. Cả 6 là bài tin ngắn có phần nội dung HTML ban đầu dưới ngưỡng cảnh báo. Chi tiết: [`reports/seo-phase2-local.json`](../reports/seo-phase2-local.json), [`reports/seo-phase2-local.csv`](../reports/seo-phase2-local.csv).
- Ảnh chụp DOM tại chiều rộng 390px: trang sản phẩm, danh mục, bài tin không tràn ngang; nội dung React của sản phẩm có H1, FAQ và ảnh chính. Sau kiểm tra đã sửa chênh lệch H1 giữa máy chủ và React ở trang giải phẫu bệnh.
- **Không so sánh 32 và 6 như cùng một tập trang**: production có 157 URL, local có 58 URL và dữ liệu khác nhau. Cần chạy lại audit trên production ngay sau triển khai để có phép so sánh cùng tập URL.
- Chưa kiểm tra thao tác đăng nhập/lưu form Admin, gửi liên hệ và báo giá từ trình duyệt có xác thực; không có tài khoản kiểm thử được cấp. Chưa đo LCP/INP/CLS/TTFB hay chạy Rich Results Test và Schema Markup Validator trực tiếp. Không đưa ra điểm hiệu suất giả định.

## 4. Nội dung và dữ liệu Ecolink cần xác nhận

1. Đối chiếu 7 sản phẩm vẫn thiếu model/SKU trong nhóm baseline. Không suy đoán model từ tên chung.
2. Cung cấp hoặc duyệt 25 tài liệu PDF còn thiếu; 27 URL nguồn hãng đã có bản bổ sung trong mã nhưng cần kiểm tra sau triển khai và Ecolink duyệt quyền công bố từng tài liệu.
3. Duyệt FAQ riêng cho 5 model đã soạn và bổ sung FAQ theo model cho 47 sản phẩm còn dùng câu hỏi mặc định. Câu trả lời về công suất, kết nối LIS/HIS, vật tư tương thích, điều kiện lắp đặt cần dẫn chứng từ tài liệu hãng.
4. Xác nhận các model được nhắc trong bài viết nhưng chưa chắc đang kinh doanh (ví dụ CVR909 Plus, AUS240 Plus) trước khi tạo trang sản phẩm. Cần dữ liệu thực và quyền công bố.
5. Cung cấp tên tác giả, người kiểm duyệt kỹ thuật, hình ảnh lắp đặt được phép công bố và thông tin dịch vụ đã duyệt nếu muốn hiển thị các tín hiệu tin cậy này.

## 5. Phạm vi chưa hoàn thành

- Chưa tự tạo hàng loạt nội dung cho toàn bộ danh mục vì thiếu dữ liệu đã xác minh. Hệ thống đã sẵn biểu mẫu và báo cáo thiếu dữ liệu để biên tập tuần tự.
- Chưa tự động nén/chuyển đổi toàn bộ ảnh nguồn sang WebP/AVIF hoặc tạo `srcset`, do cần kiểm tra chất lượng ảnh thiết bị và các ảnh trong `public/uploads` trước khi thay đổi pipeline tải lên.
- Chưa đo Core Web Vitals hoặc số liệu Search Console; cần dữ liệu thực tế mới đánh giá được hiệu quả SEO/GEO và các URL Google đã lập chỉ mục.
- Chưa thể mở Search Console trong phiên làm việc này vì không có kết nối trình duyệt/tài khoản; cần đối chiếu báo cáo Indexing, URL Inspection và Performance sau khi được cấp quyền. Nguồn hãng là dữ liệu dự phòng khi API đọc sản phẩm; chưa có thay đổi nào trên production.
- Không thể bảo đảm xuất hiện trong Google AI Overviews, AI Mode hay công cụ AI khác. Theo [hướng dẫn Google về AI Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide), nội dung hữu ích, có thể truy cập và được xác minh là nền tảng; structured data không phải cam kết hiển thị.

## 6. Triển khai và phục hồi an toàn

**Điều kiện trước triển khai:** Ecolink duyệt bản sửa; kiểm tra các thay đổi trên nhánh; sao lưu mã và toàn bộ `server/data`, `public/uploads`, cấu hình triển khai; xác nhận có thể khôi phục. Không chạy script seed hoặc copy dữ liệu local sang production. Không thay đổi VPS, PM2, Nginx hoặc thông tin xác thực.

Sau khi duyệt và đưa nhánh vào `main`, trên VPS sao lưu dữ liệu và thư mục ứng dụng, kiểm tra `git status`, dùng `git pull --ff-only`, chạy build và test trước khi khởi động lại PM2. Nếu build hoặc test lỗi, dừng ở bản cũ. Sau khi khởi động, kiểm tra URL sản phẩm, danh mục, tin tức, tìm kiếm, báo giá, liên hệ, Admin, sitemap, robots và các ảnh. Chạy audit trên chính production để so sánh với báo cáo nền 157 URL.

Nếu có lỗi nghiêm trọng, chuyển ứng dụng về commit production trước triển khai và build/khởi động lại, **giữ nguyên** `server/data` và `public/uploads`; chỉ khôi phục bản sao dữ liệu khi đã xác định rõ dữ liệu bị hỏng và có người phụ trách phê duyệt.

## 7. Kế hoạch 30 ngày

| Thời gian | Công việc và tiêu chí |
| --- | --- |
| Ngày 1–3 | Sau triển khai, chạy audit production cùng tập URL; kiểm tra HTML đầu, canonical, sitemap, ảnh và luồng tìm kiếm/liên hệ/báo giá. Kiểm tra Search Console cho từng nhóm lỗi hiện tại. |
| Ngày 4–10 | Bổ sung model, nguồn hãng và PDF được duyệt; ưu tiên thiết bị giải phẫu bệnh, máy xử lý mô, máy in lam/cassette, máy quét tiêu bản. |
| Ngày 11–20 | Viết FAQ theo model và nội dung câu trả lời dựa trên catalogue; thêm liên kết bài viết ↔ sản phẩm liên quan. Biên tập bài tin ngắn nếu có thêm nguồn đáng tin cậy. |
| Ngày 21–30 | Đo Core Web Vitals mobile/desktop và tối ưu theo lỗi đo được; rà soát Google Search Console (index, CTR, truy vấn, trang đích) và sửa các nhóm URL còn vấn đề; đánh giá lại audit CSV/JSON. |

Tham khảo kỹ thuật: [Google JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) và [hướng dẫn sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap).
