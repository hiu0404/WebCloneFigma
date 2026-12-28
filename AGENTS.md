# Bàn giao bản cập nhật Ecolink

- Sau mỗi lần sửa code, tóm tắt ngắn bằng tiếng Việt những gì đã đổi, kết quả kiểm thử, build và trạng thái Git thực tế. Phân biệt bản đã đẩy lên GitHub với bản đã triển khai lên VPS.
- Khi bản cập nhật sẵn sàng triển khai, gửi **một khối lệnh Bash duy nhất** trong câu trả lời để người dùng sao chép và dán trực tiếp vào phiên SSH đã mở trên VPS. Bắt đầu tại `cd /root/WebCloneFigma` và dừng nếu vào thư mục thất bại. Không yêu cầu mở PowerShell mới hoặc SSH lồng nhau.
- Điều chỉnh lệnh theo bản phát hành đã kiểm thử. Sao lưu dữ liệu, ảnh, cấu hình và bản chạy hiện tại trước khi cập nhật. Giữ nguyên các thay đổi cục bộ, kể cả `package-lock.json`. Dừng khi có lỗi, chỉ khởi động lại PM2 nếu cần và sau khi kiểm thử, build thành công.
- In mã commit và kết quả cuối dễ nhận biết. Chỉ yêu cầu người dùng gửi kết quả cuối hoặc lỗi, không gửi bí mật. Sau đó kiểm tra trực tiếp phần đã thay đổi trên https://eco-link.vn và báo kết quả.

## Biên tập và kiểm tra trang sản phẩm

Khi thêm mới, cập nhật, viết lại, nhập theo lô hoặc rà soát định kỳ, áp dụng các hướng dẫn liên quan sau đây. Giữ nguyên các quy tắc bàn giao ở trên.

- [Quy trình và kiểm chứng nguồn](docs/seo/PRODUCT_CONTENT_GUIDELINES.md)
- [Mẫu nội dung và dữ liệu SEO](docs/seo/PRODUCT_SEO_TEMPLATE.md)
- [Văn phong tiếng Việt](docs/seo/VIETNAMESE_STYLE_GUIDE.md)
- [Danh sách kiểm tra](docs/seo/PRODUCT_SEO_CHECKLIST.md)
- [SEO kỹ thuật](docs/seo/TECHNICAL_SEO_GUIDELINES.md)
