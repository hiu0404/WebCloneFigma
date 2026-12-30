# Quản lý nội dung sản phẩm

Mở **Admin → Nội dung sản phẩm** tại `/admin/product-content`. Chọn hồ sơ, mở phần cần sửa, chọn ảnh hoặc PDF từ máy tính và bấm **Lưu nội dung**. Tệp được tải lên ngay khi chọn. Bỏ ảnh khỏi danh sách hoặc thoát khi chưa lưu vẫn giữ tệp trên máy chủ. Hãy kiểm tra lại trang công khai sau khi lưu.

- Mục Giới thiệu quản lý tên sản phẩm, model, hãng, mô tả ngắn, ghi chú và tài liệu.
- Mục Nội dung chi tiết quản lý từng đề mục, đoạn văn, bảng thông số, bảng phụ và liên kết nội bộ. Liên kết đến trang sản phẩm dùng đường dẫn bắt đầu bằng dấu gạch chéo. Giữ lại mã neo khi đổi tiêu đề. Chuyển sang văn bản thường rồi lưu sẽ thay thế bố cục có mục lục.
- Mục Tiêu đề và SEO quản lý H1, tiêu đề SEO, mô tả SEO và ảnh chia sẻ. Tránh thay đổi thông số nếu chưa đối chiếu nguồn hãng.
- Với nhóm Vitro, chỉnh trang chuyên ngành tại phần **Trang nhóm kháng thể Vitro**. Danh sách tên kháng thể dùng chung cho tra cứu và trang nhóm. Chỉ nhập danh sách có PDF Vitro đã xác minh.
- Ảnh trình chiếu ở trang chủ và các thẻ giải pháp Vitro có hai lựa chọn riêng ở đầu danh sách. Danh mục, trạng thái và địa chỉ URL vẫn được quản lý qua các công cụ hiện có.
- Nếu có cảnh báo thay đổi đồng thời, sao chép nội dung đang soạn trước khi tải lại. Máy chủ từ chối bản sửa dựa trên dữ liệu đã cũ.

## Dữ liệu và phát hành

Bốn danh sách sản phẩm ban đầu vẫn là nguồn định danh và phân loại. Tệp `server/data/product-content.json` chứa các phần khác biệt đã công bố theo loại và ID, nội dung do quản trị viên sửa, trang Vitro và ảnh trình chiếu. Cùng một hồ sơ có thể có nội dung thẻ danh sách khác trang chi tiết. Các giá trị trong tệp được ưu tiên sau khi chuyển đổi. Không sửa riêng bằng tay khi trang đang hoạt động.

Bản đầu tiên chạy chuyển đổi trong thư mục staging. Công cụ đọc dữ liệu của chính VPS, đối chiếu kết quả trước và sau, dừng nếu có khác biệt. Những mẫu biên tập cũ được giữ trong lịch sử và mã chuyển đổi để dựng lại bản ban đầu. Khi tệp đã tồn tại, lệnh chuyển đổi không tạo lại nội dung. Các lần phát hành sau phải sao lưu cả `server/data` lẫn `public/uploads`. Không chép dữ liệu thử lên VPS.

Tám WebP cũ được kiểm tra SHA-256, nhập vào `public/uploads/product-covers` và xuất tại địa chỉ cũ trong bản dựng. Không đổi tên hoặc ghi đè các tệp gốc này. Chọn ảnh mới trong Admin để thay đường dẫn cho hồ sơ. Các tệp tạm, ảnh và dữ liệu vận hành không được đưa vào Git.

## Kiểm thử và khôi phục

Để dựng lại môi trường thử, dùng bản sao riêng của dữ liệu và ảnh đã được phép sử dụng, bỏ tài khoản và bí mật. Nếu xuất phát từ bản cũ, chạy `node scripts/media/covers.mjs import <thư-mục-bản-cũ>` trước khi chạy test và build. Sau build, chạy các bước tạo media và variants trong quy trình phát hành, rồi dùng `NODE_ENV=production SITE_URL=https://eco-link.vn node server/index.js --migrate-content` trên bản sao. Tệp có sẵn sẽ được giữ nguyên.

Kiểm thử đăng nhập và sửa nội dung bằng `node scripts/test-admin-content.mjs tmp/<bản-sao>` chỉ trên bản sao dùng một lần có dấu `.leica-disposable` và chưa có tài khoản. Đặt PLAYWRIGHT_MODULE tới tệp index.mjs của playwright-core để kiểm tra Chrome. Không chạy bài thử ghi trên VPS thật.

Bản phát hành dừng trước khi chuyển phiên bản nếu dữ liệu thay đổi trong lúc dựng. Dùng đúng lệnh rollback do lần triển khai đó in ra. Nếu phải quay về phiên bản chưa hỗ trợ trình sửa mới, phiên bản cũ không hiển thị các trường riêng của trình sửa mới. Sao lưu bản mới nhất trước khi quay lại và đối chiếu mọi chỉnh sửa phát sinh trước lần triển khai kế tiếp. Không xóa thủ công thư mục uploads hoặc tệp dữ liệu để ép chạy lại chuyển đổi.
