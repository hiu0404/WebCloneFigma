# Duyệt chuẩn hóa URL tiếng Việt cho Ecolink

[Bảng URL cũ và đề xuất](../../reports/url-vi/url-doi-chieu.md) · [CSV](../../reports/url-vi/url-doi-chieu.csv) · [Phản hồi thực tế của 24 URL trong ảnh](../../reports/url-vi/production-aliases.json)

## Phạm vi

- Đối chiếu 168 URL có trong sitemap production. Đề xuất đổi 14 URL danh mục và URL dung dịch Eosin Y. Các URL tiếng Việt đã rõ nghĩa, thương hiệu, model, mã PICC và tên riêng của hóa chất được giữ. Chẳng hạn Leica DVM6 A, Trimming Tech, HealthPort, Mayer và Harris vẫn nhận diện được.
- Dùng tên miền eco-link.vn với HTTPS. Các đường dẫn mới dùng chữ thường, không dấu và dấu gạch ngang. Giữ nguyên mã danh mục và hồ sơ sản phẩm trong CMS. Các phần lọc, cấu hình quản trị, ảnh gốc và mã vật tư dựa vào dữ liệu hiện có.
- Cập nhật đường dẫn công khai ở HTML máy chủ và React, canonical, Open Graph, sitemap, Schema, breadcrumb, danh mục, đường dẫn trong bài tin và bộ lọc Pháp y. Đường dẫn dự phòng lâu năm được định tuyến thẳng đến đích tương ứng nếu đã biết. URL sai không xác định được đích vẫn trả HTTP 404.

## Các đường dẫn lỗi đã đối chiếu

- Bốn trang tra cứu phục hồi tại URL tiếng Việt đang có trong ảnh. Hai trang giám định ADN và giám định sinh học cung cấp thông tin về phạm vi danh mục và liên hệ. Hai trang PICC 3F-1N và 5Fr-2N giúp khách tra mã và liên hệ đối chiếu quy cách trên nhãn. Chưa có hồ sơ đúng mã trong danh mục thử nghiệm, nên các trang tra cứu không tự gán sang một sản phẩm khác. Bốn trang trả 200 kèm noindex,follow và nằm ngoài sitemap.
- Đường dẫn cũ có tên GiamDinhKhoaHocKyThuatHinhSu chuyển đến danh mục giám định tài liệu, chữ viết, tiền và tem đã có. Hai URL sản phẩm cũ của bệnh truyền nhiễm và bệnh lý phổi giữ đích ở đúng nhóm kháng thể Vitro. Các URL sản phẩm B-PRO450, IPI Pathoslide và bể căng mô WB1770 giữ đích hiện nay.
- Tìm kiếm dùng một bộ tên gọi thay thế cho ô gợi ý lẫn trang kết quả. Các ví dụ kiểm tra gồm máy chuyển mô, tissue processor BPRO450, coverslipper IPI, UC160 và digital microscope DVM6. Model khớp chính xác được ưu tiên. Giữ riêng logic tìm theo tên và clone kháng thể Vitro.

## Kiểm thử và triển khai sau khi duyệt

[Kiểm thử URL, sitemap, ảnh và liên kết](../../reports/url-vi/verification.json) · [Kiểm thử Chrome ở 390 px và 1366 px](../../reports/url-vi/browser.json)

- Kết quả production và local được ghi riêng. Kiểm thử ở local thực hiện trên bản build với fixture danh mục công khai và một bản sao sổ lastmod. Kiểm tra URL có và không có JavaScript. Các tuyến HTTP của ứng dụng được kiểm tra với chế độ chuyển hướng thủ công để đếm số bước.
- Bản Nginx hiện tại chuyển http://www.eco-link.vn/ qua hai bước. Script sao lưu cấu hình và chỉ đổi quy tắc Certbot cho HTTP www khi nhận ra đúng một quy tắc phù hợp. Sau khi kiểm tra cú pháp và nạp lại, script xác minh 301 trực tiếp từ Internet. Nếu quy tắc đang dùng có cấu trúc khác, bước này in `URL_VI_EDGE_PENDING` để rà soát riêng. Rollback chỉ khôi phục tệp Nginx nếu tổng kiểm còn khớp với bản vừa áp dụng.
- Bản phát hành kế thừa Phase 6.1 và bản vá đối soát lastmod. Staging dùng dữ liệu mới nhất từ VPS, đối chiếu đúng 15 cặp cũ–mới đã duyệt và giữ khóa danh mục/sản phẩm trong sổ phiên bản. [Danh sách chênh lệch được kiểm tra](../../reports/url-vi/reviewed-revisions.json) dùng làm giới hạn ở staging. Hồ sơ kỹ thuật Eosin Y tiếp tục dùng nội dung đã xác minh sau khi đổi URL. Không dùng lệnh phát hành cf37566 để đẩy bộ đổi URL.
- Sau khi sao lưu và xác minh tổng kiểm, giữ bản chạy cũ, dữ liệu tại chỗ và cấu hình Nginx để rollback. Khi chuyển bản, chạy kiểm tra đủ 168 mục sitemap, từng đích 301, ảnh chính, canonical và tìm kiếm public. Nếu một cổng kiểm tra phát hành thất bại, quay về mã, Nginx và bản chạy trước rồi kiểm tra dịch vụ, đồng thời giữ các chỉnh sửa CMS mới phát sinh.
