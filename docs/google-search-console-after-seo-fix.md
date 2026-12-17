# Kiểm tra Search Console sau bản sửa SEO

Website đang xuất `https://eco-link.vn/sitemap.xml`, canonical và nội dung HTML cho các trang sản phẩm, tin tức. Các báo cáo Search Console là dữ liệu Google thu thập trước đó nên không biến mất ngay khi cập nhật website.

1. Sau khi triển khai, mở một bài viết và một sản phẩm trong trình duyệt. Dùng **Xem nguồn trang** để xác nhận có tiêu đề, mô tả, canonical đúng URL và nội dung riêng của trang.
2. Trong **Search Console → Sơ đồ trang web**, kiểm tra sitemap `https://eco-link.vn/sitemap.xml` ở trạng thái thành công. Không gửi lại sitemap nhiều lần khi nội dung không đổi.
3. Trong **Kiểm tra URL**, kiểm tra một số trang kinh doanh quan trọng đang thuộc nhóm “Google đã chọn một trang chính tắc khác”, “Đã thu thập dữ liệu – chưa lập chỉ mục”, hoặc “Đã phát hiện – chưa lập chỉ mục”. Dùng **Kiểm tra URL đang hoạt động** để so sánh canonical người dùng khai báo và canonical Google chọn. Sau khi Google thu thập bản mới, chỉ yêu cầu lập chỉ mục cho các URL quan trọng; yêu cầu không bảo đảm được lập chỉ mục.
4. Với hai bài thực sự khác chủ đề nhưng Google nhóm chung, sửa nội dung, tiêu đề, mô tả, ảnh và liên kết sản phẩm sao cho mỗi bài có giá trị riêng. Nếu là hai URL cho cùng một nội dung thì giữ canonical và chuyển hướng về URL chuẩn, không cố lập chỉ mục cả hai.
5. URL cũ chuyển hướng 301 và URL đã bỏ trả 404/410 có thể tiếp tục xuất hiện trong báo cáo một thời gian. Chỉ sửa khi đích chuyển hướng sai, trang còn được liên kết từ website, hoặc URL đó đáng lẽ phải tồn tại.
6. Theo dõi **Hiệu suất → Kết quả tìm kiếm** hằng tuần: số lần hiển thị, lượt nhấp và truy vấn của từng trang sản phẩm. Bổ sung thông số, ứng dụng, tài liệu hãng và ảnh thực tế cho các trang có nhiều hiển thị nhưng ít lượt nhấp hoặc nội dung quá giống nhau.
