# Ecolink — FAQ sản phẩm và hình ảnh

## Phạm vi kiểm tra

Bản thử chạy cục bộ với bản sao danh mục công khai từ Phase 3 tại commit `25b2c6c`. Các số sau chưa phải kết quả trên VPS.

| Chỉ số | Trước | Bản thử |
|---|---:|---:|
| Sản phẩm có FAQ riêng | 8/52 | 52/52 |
| Câu hỏi riêng | 28 | 211 |
| Trang sản phẩm thiếu liên kết PDF | 25 | 15 |
| Trang chưa có một model hoặc SKU xác định | 13 | 13 |
| Ảnh trên 1.000.000 byte trong 64 URL ảnh được kiểm tra | 19 | 0 |
| Tổng số byte của 19 ảnh | 38.592.454 | 3.719.320 |

- [183 câu hỏi mới và nguồn tham khảo](../reports/faq-images-answers.csv). Nguồn được lưu theo từng câu. Nội dung về các biến thể phản ánh tài liệu của hãng. Không suy ra tình trạng tồn kho hay cấu hình Ecolink giao hàng.
- [Danh sách 52 sản phẩm](../reports/faq-images-products.csv) ghi cả 10 liên kết PDF được bổ sung và 2 liên kết bị lỗi được thay trong bản công khai. Bản PDF cũ của Plan 1 Health có kích thước khác trang sản phẩm hiện tại nên không dùng. Đường dẫn PDF Pathomat hiện có bị ngắt kết nối khi kiểm tra trực tiếp, chưa xác nhận được bản thay thế tương đương.
- [Kích thước và dung lượng ảnh](../reports/faq-images-sizes.csv). Giữ nguyên số điểm ảnh và tệp PNG gốc. WebP sử dụng nén có mất dữ liệu với chất lượng 92. Dung lượng thực tế có thể chênh lệch theo bản thư viện và nền tảng.
- Lint, 48 kiểm thử và build thành công. Cả 157 URL trả HTTP 200. Không có phát hiện trong bộ kiểm tra SEO kỹ thuật. Chrome đối chiếu 157 trang với HTML ban đầu về H1, tiêu đề, canonical, loại schema, câu hỏi và liên kết chi tiết. Không ghi nhận sai khác. Chế độ kiểm tra toàn bộ chặn ảnh, media và phông chữ. Kiểm tra ảnh thực hiện riêng bằng HTTP và giải mã 19 tệp. 8 lượt kiểm tra mẫu trên máy tính và di động tải tài nguyên bình thường.
- Chưa kiểm thử ghi dữ liệu trong phiên quản trị thật. Chưa đo kết quả lập chỉ mục hoặc trích dẫn bởi công cụ tìm kiếm.

## Vận hành

FAQ mặc định chỉ áp dụng cho đúng ID, tên, hãng và model đã đối chiếu. FAQ quản trị viên đã lưu hoặc ẩn được ưu tiên. Xóa hết danh sách có thể làm FAQ mặc định xuất hiện lại. Để ẩn, dùng tùy chọn ẩn FAQ. Hai URL Leica thay thế chỉ áp dụng công khai khi URL cũ khớp chính xác. Không có bước ghi đè cơ sở dữ liệu.

Triển khai bằng `scripts/deploy-faq-images.sh` từ đúng bản Phase 3. Script dựng trong thư mục riêng, sao lưu dữ liệu và bản chạy, kiểm tra thay đổi cục bộ và dừng nếu ảnh nguồn thay đổi. Công cụ xử lý ảnh dùng lockfile riêng trong `scripts/media`. VPS cần tải được các gói npm cho nền tảng hiện tại. Nếu kiểm tra sau khi chuyển bản gặp lỗi, script cố gắng chuyển về nhánh và thư mục dist trước đó, giữ nguyên dữ liệu runtime. Xem thư mục backup in ở cuối để tra cứu báo cáo và log.

Với các lần phát hành sau, trong thư mục dựng bản mới, sau `npm run build` cần chạy `npm ci --prefix scripts/media --include=optional --ignore-scripts --no-audit --no-fund` và `node scripts/media/build.mjs` trước khi đổi bản. Build Vite riêng sẽ xóa dist cũ. Nếu không có WebP, ứng dụng dùng đường dẫn PNG gốc khi khởi động. Ảnh mới hoặc đã thay đổi cần đối chiếu lại danh sách nguồn trước khi nén.
