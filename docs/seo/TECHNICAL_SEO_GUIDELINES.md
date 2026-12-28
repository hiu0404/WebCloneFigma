# SEO kỹ thuật cho trang sản phẩm Ecolink

## Dữ liệu và kết xuất

Express đọc dữ liệu JSON trong server/data và các lớp mặc định đã kiểm chứng. React lấy dữ liệu ban đầu từ ecolink-detail, sau đó sử dụng API công khai theo slug. Không ghi nội dung mẫu vào tệp vận hành. Dùng cùng một đối tượng hiển thị cho HTML ban đầu, API, metadata và JSON-LD. Khi thêm một mẫu, khóa theo ID, slug, model, hãng và danh mục. So sánh giá trị cũ trước khi thay. Tôn trọng trạng thái ẩn, tắt gợi ý, câu trả lời đã sửa, URL và ảnh do quản trị viên chọn.

Trong mẫu 130, server/product-profile.js chỉ áp dụng khi nhận diện đúng bản ghi. Mô tả và thông số cũ cùng khớp mới bật bố cục chuyên sâu. Sửa một trong hai ở quản trị sẽ khôi phục hai thẻ nội dung gốc. Hãy sửa server/trimming-tech-130.js nếu muốn duy trì bố cục này đến khi có trình biên tập cấu trúc. FAQ tùy chỉnh được ưu tiên hơn nhóm câu mặc định. Không sao chép dấu kiểm tra nội dung từ sản phẩm này sang sản phẩm khác.

Dùng thành phần ProductGuide chung với React DOM Server để mã hóa văn bản, bảng, liên kết và mục lục. Chỉ cho phép đường dẫn nội bộ hợp lệ. Tạo tiêu đề theo cấp, id ổn định, nhãn bảng và liên kết HTML có href. Mọi thông tin quan trọng phải đọc được khi tắt JavaScript.

## URL, ảnh và khả năng tìm thấy

- Giữ URL ổn định. Nếu bắt buộc đổi, lập ánh xạ một bước 301, cập nhật liên kết, sitemap, canonical và og:url. Chặn xuất bản nháp bằng quyền truy cập phù hợp. Robots.txt không phải cơ chế bảo mật.
- Dùng một title, meta description và canonical. Đối chiếu og:title, og:description, og:url và og:image tuyệt đối sau khi chuyển trang. Kiểm tra mã phản hồi, nội dung và đích cuối cả PDF lẫn trang hãng.
- Chỉ dùng ảnh đúng sản phẩm, còn quyền sử dụng. Tên tệp không dấu có nghĩa, ưu tiên WebP hoặc AVIF, giữ tỷ lệ, khai báo kích thước nội tại. Ảnh chính có ưu tiên cao và không trì hoãn tải. Ảnh dưới màn hình đầu tải khi cần. Mỗi ảnh thông tin có ALT riêng, ảnh trang trí để ALT trống và đặt tên cho nút.
- Kiểm tra ảnh thật ở nhiều kích thước. Một trang không tràn ngang vẫn có thể bị cắt hình bên trong khung. So sánh ảnh với khung và xem ảnh chụp màn hình.
- Đối chiếu URL công khai với sitemap và robots. Sử dụng cơ chế phiên bản sẵn có để cập nhật lastmod khi nội dung hiển thị thay đổi. Thử lưu không đổi, sửa một trường, ẩn, khôi phục, khởi động lại và hoàn tác trên bản sao. Không gán ngày hiện tại cho cả sitemap.

## Dữ liệu có cấu trúc

Dùng hàm buildProductSeoSchema chung. Mỗi trang chi tiết có một thực thể Product, WebPage và BreadcrumbList. Dùng lại Organization của website, phân biệt nhà sản xuất với đơn vị tư vấn. Chỉ đưa thông số đọc được trên trang vào additionalProperty. SKU riêng của đơn vị và MPN của hãng có ý nghĩa khác nhau. Không gán một mã cho cả hai hướng bồn. Không tạo Offer nếu chỉ báo giá theo yêu cầu, không suy diễn đánh giá hoặc tồn kho.

Kiểm tra cú pháp và thuộc tính theo [Schema.org Product](https://schema.org/Product). Điều kiện [đoạn trích sản phẩm trên Google](https://developers.google.com/search/docs/appearance/structured-data/product-snippet) còn yêu cầu dữ liệu chào bán, đánh giá hoặc điểm tổng hợp hợp lệ. Không thêm dữ liệu giả để vượt kiểm tra. Giữ phần hỏi đáp hữu ích trên trang. Google [đã ngừng kết quả nâng cao FAQ](https://developers.google.com/search/updates), nên mẫu không sinh thêm FAQPage.

## Kiểm thử và mở rộng

Trong bản sao biệt lập, chạy npm run lint, node --test server/*.test.js src/lib/*.test.js và npm run build. Dựng biến thể ảnh với scripts/media/build.mjs. Chạy scripts/audit_public_seo.mjs với URL máy thử và cờ --json, sau đó chạy scripts/verify-seo-release.mjs và scripts/verify-faq-images.mjs trên báo cáo. Kiểm tra riêng mẫu bằng node scripts/verify-tt130.mjs với địa chỉ máy thử. Tệp triển khai có thứ tự kiểm tra và sao lưu chi tiết.

Đo LCP và CLS khi tải trang, đánh giá tương tác với FAQ, bảng và biểu mẫu. Đối chiếu LCP, CLS và INP thực địa từ Search Console hoặc CrUX khi đủ dữ liệu. Phân biệt số đo tại máy thử với trải nghiệm người dùng. Tham khảo [hình ảnh trong Google Search](https://developers.google.com/search/docs/appearance/google-images).

Trước khi nhân rộng, bổ sung trường khối nội dung vào CMS, kiểm tra kiểu dữ liệu và phân quyền, lưu lịch sử, xem trước, giới hạn URL, kiểm tra xung đột phiên bản và hỗ trợ khôi phục. Chuyển từng bản ghi sau khi so sánh đầu ra. Giữ giao diện cũ cho bản ghi chưa chuyển đổi.
