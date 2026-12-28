# Phiếu kiểm tra chất lượng sản phẩm

Ghi ID, URL, phiên bản mã nguồn, ngày, người kiểm tra và đường dẫn bằng chứng. Với mục chưa đạt, ghi rõ lý do và người cần xác nhận. Đánh dấu không áp dụng nếu có giải thích.

## Trước khi viết

- [ ] Đối chiếu ID, trạng thái xuất bản, danh mục, slug, canonical, phiên bản cũ, quyền dùng ảnh và tài liệu.
- [ ] Xác định độc giả, nhu cầu chọn mua, từ khóa chính và chín nhóm hỗ trợ. So sánh các model cùng dòng.
- [ ] Đối chiếu hãng, nhà sản xuất, nguồn gốc, mã hàng, biến thể, tài liệu đúng phiên bản, phạm vi sê-ri và phụ kiện.
- [ ] Lập bảng nguồn từng thông số, đơn vị và điều kiện. Tách câu hỏi chưa có bằng chứng.

## Duyệt bản nháp

- [ ] Một H1 rõ tên, model và hãng. Phần ngắn cạnh ảnh trả lời công dụng và điểm khác biệt. Có đường dẫn yêu cầu báo giá.
- [ ] Tổng quan, đặc điểm, ứng dụng, cấu hình, hướng dẫn lựa chọn có ích cho cả người sử dụng và bộ phận vật tư.
- [ ] Hai cột thông số có nhãn hàng và cột. Nêu rõ thứ tự kích thước, dòng điện, đơn vị và điều kiện áp dụng.
- [ ] Phân biệt phụ kiện theo máy, tùy chọn, thay thế và đặt trước. Không hứa hiệu suất, chứng nhận, phân phối, tồn kho hoặc giá chưa duyệt.
- [ ] FAQ có căn cứ và trực tiếp. Đọc soát chính tả, cách dùng từ, tên hãng và nội dung trùng. Đối chiếu [quy ước biên tập](VIETNAMESE_STYLE_GUIDE.md).
- [ ] Tiêu đề và mô tả tìm kiếm riêng. Ảnh đúng nguồn, hình dáng và tỷ lệ. Xem từng ALT và chú thích.

## Kiểm tra bản chạy

- [ ] URL cũ trả 200, canonical tuyệt đối, robots cho phép, sitemap có đúng một URL và lastmod phù hợp. Bản nháp không xuất hiện công khai.
- [ ] So sánh HTML khi tắt JavaScript với React khi tải trực tiếp và chuyển trang. Kiểm tra H1, bảng, FAQ, metadata, Open Graph, JSON-LD và liên kết.
- [ ] Một Product, đường dẫn phân cấp đúng, không lặp tổ chức, không tạo Offer hoặc đánh giá giả. Kiểm tra riêng khả năng hiển thị kết quả nâng cao.
- [ ] Điện thoại 360 và 390 px, máy tính bảng 768 px, máy tính 1.366 px. Xem tiêu đề, đầu và chân máy, chữ Việt, bảng, mục lục, liên kết và nút nổi.
- [ ] Thử bàn phím, phóng ảnh, đóng hộp thoại, mở từng FAQ và biểu mẫu. Không gửi yêu cầu thử vào hộp thư thật.
- [ ] Kiểm tra lỗi trình duyệt, tốc độ hiển thị, dịch chuyển bố cục và độ trễ thao tác. Ghi rõ điều kiện đo và giới hạn.
- [ ] Chạy lint, test, build, kiểm tra tài liệu, ảnh và toàn sitemap. Thử quản trị trên bản sao. So sánh danh sách URL thay đổi với phạm vi duyệt.

## Phát hành và theo dõi

- [ ] Xác nhận commit, bản sao đã kiểm tra, khả năng khôi phục và danh sách tệp. Với nhập lô, so sánh số bản ghi theo nhóm, mã trùng, dòng lỗi và số trường ghi đè.
- [ ] Kiểm tra lại URL công khai, tài nguyên, sitemap và liên kết sau phát hành. Lưu bằng chứng trước và sau, tách phần nội bộ khỏi kết quả công khai.
- [ ] Khi có dữ liệu, so sánh truy vấn, lượt hiển thị, lượt nhấp và yêu cầu tư vấn theo kỳ tương đương. Rà soát lại sau thay đổi tài liệu hãng, chính sách tìm kiếm hoặc cấu hình.
