# Rà soát nội dung sản phẩm cho tìm kiếm

Kiểm tra API công khai của eco-link.vn trước khi triển khai bản sửa: 60 mục đang hoạt động, gồm 40 mục sản phẩm thường, 14 kính hiển vi, 1 kính giám định hình sự và 5 thiết bị đường tiếp cận mạch máu. Tám trong 40 mục thường là thẻ điều hướng **nhóm kháng thể Vitro**, không phải từng kháng thể có model riêng. Vì vậy có 52 trang thiết bị/vật tư/hóa chất thực tế và 8 trang nhóm.

## Việc đã chuẩn bị trong mã nguồn

- HTML ban đầu của **52 trang sản phẩm thực tế** sẽ hiển thị tên, model, hãng, xuất xứ nếu có, ảnh, mô tả, điểm nổi bật, thông số và liên kết hãng khi dữ liệu có sẵn. Nội dung này vẫn xuất hiện trước khi JavaScript tải.
- Bổ sung thông số và liên kết hãng cho 13 vật tư/hóa chất Citotest, Bio-Optica; 1 kính so sánh Leica; 5 dòng HEALTHPORT Plan 1 Health. Bổ sung liên kết hãng cho 5 thiết bị Huron/Citotest và kính Leica DM ILM vốn đã có thông số.
- Dữ liệu đã nhập trong hệ thống quản trị được ưu tiên hơn phần bổ sung; không tự gán mã đặt hàng, quy cách hoặc cấu hình catheter cho mọi phiên bản.
- Tám đường dẫn sản phẩm của nhóm kháng thể sẽ chuyển về trang nhóm tương ứng, và không còn được liệt kê lặp lại trong sitemap. Trang nhóm chuyên biệt vẫn được giữ trong sitemap.

Đối chiếu 52 trang sản phẩm thực tế với dữ liệu công khai và phần bổ sung: **52/52 có thông số**, **52/52 có tài liệu đã đăng hoặc liên kết nguồn hãng**. Tám thẻ nhóm kháng thể không có thông số riêng vì không đại diện cho một mã kháng thể.

## Thông tin cần xác nhận để hoàn thiện từng mã hàng

1. Mã đặt hàng chính xác, cấu hình và quy cách thực tế Ecolink bán cho các vật tư, hóa chất và buồng HEALTHPORT. Trang hãng thường liệt kê nhiều biến thể; không thể gắn một mã cho cả dòng.
2. PDF hướng dẫn sử dụng/datasheet hiện hành của đúng mã hàng và tài liệu về điều kiện dùng trong lâm sàng, nếu có. Đây là ưu tiên cho sản phẩm y tế và hóa chất.
3. Ảnh sản phẩm Ecolink được phép sử dụng, ảnh lắp đặt thực tế, địa điểm và ngày bàn giao được phép công bố. Nội dung tự tạo từ dự án thực tế giúp khách hiểu rõ hơn so với chỉ chép catalogue.
4. Trạng thái cung ứng của từng model và phạm vi Ecolink phân phối. Ví dụ, trang chính hãng HT540 hiện ghi “Coming Soon” và “For Research Use Only”; phần mô tả Ecolink đã ghi chú điều này.

Việc có thông số, nguồn hãng và HTML dễ đọc giúp trang đủ dữ liệu cho công cụ tìm kiếm đối chiếu. Không thể cam kết một trang cụ thể sẽ xuất hiện trong AI Overview hoặc ở vị trí số một; Google quyết định theo truy vấn và thời điểm.
