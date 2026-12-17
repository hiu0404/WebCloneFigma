# Kết nối Google Analytics 4 cho Ecolink

1. GA4 Account **Ecolink**, Property **Ecolink Website** và Web stream `https://eco-link.vn` đã được tạo. Measurement ID của stream là `G-JF10P3GNXS` (không phải Property ID dạng số).
2. Bản build production của Ecolink đã dùng Measurement ID này theo mặc định. Chỉ đặt `VITE_GA_MEASUREMENT_ID=G-...` trong môi trường build nếu cần trỏ một bản triển khai khác sang stream khác. Vite đóng ID vào JavaScript khi chạy `npm run build`; chỉ thay biến môi trường trên server mà không build lại sẽ không có tác dụng. Bản chạy development không gửi sự kiện GA4.
3. Trong Web stream của GA4, vào **Enhanced measurement → Page views → Show advanced settings** và **tắt “Page changes based on browser history events”**. Code dùng `send_page_view: false` cho lượt xem khởi đầu; route change được gửi thủ công. Việc tắt history tracking là bắt buộc để tránh đếm trùng. Không gắn thêm Google tag/GTM khác với cùng Measurement ID nếu chưa kiểm tra cấu hình đếm trùng.
4. Build và triển khai bản build theo quy trình deploy của bạn. Trong trình duyệt mới, Google tag không tải trước khi khách chọn cookie phân tích. Chọn **Cho phép**, rồi mở trang chủ, một danh mục và một sản phẩm. Trong GA4, kiểm tra **Reports → Realtime**: mỗi lần chuyển trang public chỉ có một `page_view`, đúng URL. Chọn **Từ chối** tại `/chinh-sach-bao-mat` để ngừng thu thập lượt xem tiếp theo. Có thể dùng DebugView nếu đã bật debug mode. `/admin` và `/admin/login` không được gửi `page_view` từ mã này.
5. Xem lượt truy cập tại **Reports → Engagement → Pages and screens** và số người dùng tại các báo cáo Acquisition/Realtime. GA4 không khôi phục được số lượt truy cập trước lúc cài tag.

## Đo yêu cầu khách hàng

- Website gửi sự kiện `generate_lead` sau khi máy chủ xác nhận biểu mẫu đã lưu thành công. Ba giá trị `form_type` là `contact` (Liên hệ), `quote` (Yêu cầu báo giá) và `product_question` (Câu hỏi sản phẩm). Biểu mẫu lỗi, dữ liệu ở ô chống spam và khách từ chối cookie phân tích không tạo sự kiện. Sự kiện không chứa tên, số điện thoại, email hoặc nội dung yêu cầu.
- Sau khi triển khai, chọn **Cho phép** cookie phân tích và gửi một yêu cầu thử với thông tin có ghi rõ "Kiểm tra GA4". Kiểm tra trong **Reports → Realtime** hoặc **Admin → DebugView** rằng có đúng một `generate_lead`. Xóa hoặc đánh dấu bỏ qua yêu cầu thử trong admin sau khi kiểm tra.
- Trong GA4, mở **Admin → Events/Key events** và đánh dấu `generate_lead` là **key event**. Nếu muốn xem từng loại biểu mẫu trong báo cáo, tạo event-scoped custom dimension với event parameter `form_type`; dữ liệu chiều tùy chỉnh chỉ xuất hiện từ lúc tạo trở đi. Không tạo thêm sự kiện tự động cho cùng biểu mẫu nếu nó gây đếm trùng.

Nếu ID override không có dạng `G-...`, mã sẽ không tải Google tag và không gửi dữ liệu. Không cần gửi mật khẩu Google cho người triển khai; chỉ Measurement ID là đủ để cấu hình code.

Tham khảo: https://support.google.com/analytics/answer/14183469 và https://developers.google.com/analytics/devguides/collection/ga4/views
