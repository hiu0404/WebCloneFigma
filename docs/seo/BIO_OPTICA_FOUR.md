# Đối chiếu bốn thiết bị Bio-Optica ngày 28/12/2026

Bản gốc 7b8d0ef. Codex đối chiếu PDF tải trực tiếp từ Bio-Optica, ảnh nhúng, API công khai và nội dung HTML. Chưa có xác nhận độc lập về cấu hình giao hàng, quyền tái sử dụng hình ảnh ngoài trang sản phẩm, xuất xứ lô hàng hay đánh giá của chuyên gia. Không đưa các nội dung này vào thông số. Giữ các trang trong Giải phẫu bệnh. Danh sách ID, slug, ảnh và dấu kiểm tra nội dung ở server/bio-optica-four.js.

## Chọn bàn phẫu tích cho khoa Giải phẫu bệnh

| Tiêu chí | [130](TRIMMING_TECH_130.md) | [150](https://bio-optica.it/ftp/Sito/technical_datasheet/Trimmingtech150_en.pdf) | [180](https://bio-optica.it/ftp/Sito/technical_datasheet/Trimmingtech180_en.pdf) |
|---|---|---|---|
| Rộng × sâu × cao (mm) | 1.300 × 750 × 2.330 | 1.500 × 750 × 2.330 | 1.800 × 750 × 2.360 |
| Vùng làm việc (mm) | 1.260 × 640 | 1.460 × 640 | 1.760 × 640 |
| Bồn và hướng bồn nước | Hai, trái hoặc phải | Hai, trái hoặc phải | Ba, trái, giữa hoặc phải. Phiên bản thùng có nắp có hai bồn, bồn nước đối diện thùng. |
| Hút tại ba vị trí (m³/h) | 1.300 | 1.460 | 1.839 |
| Điểm cần cân nhắc | Bề ngang phòng | Chỗ cho khay bên cạnh bồn | Hai tấm đỡ hay thùng tích hợp |

150 và 180 dùng Rev. 007 ngày 20/01/2026, ưu tiên hơn bản 006 lưu trong kết quả tìm kiếm. Trang 1 có mã cấu hình theo hướng bồn, trang 2 có kích thước, khối lượng, vật liệu, trang 3 có số bồn, tấm đỡ và vòi rửa. Trang 4 ghi lưu lượng và vận tốc, trang 6 phân biệt hai kiểu đường thải, trang 7 ghi thông số kết nối và trang 8 phân biệt phụ kiện tiêu chuẩn với tùy chọn. Cần bản vẽ riêng trước khi xác nhận chiều cao và hướng bồn. [B-MACRO](https://bio-optica.it/ftp/Sito/technical_datasheet/SistemaAcquisizioneImmagini_en.pdf) Rev. 001 ngày 14/05/2025 trang 2 nêu dòng Trimming Tech. Giữ camera là tùy chọn.

Hai PNG cũ trên website có cùng SHA-256. Hãng cũng dùng hình minh họa rất giống nhau ở bìa hai PDF. Mỗi ảnh WebP lấy từ trang 1 của đúng tệp (đối tượng 1101 và 1115). Không kéo giãn ảnh để mô phỏng chiều rộng, không suy diễn phiên bản giao hàng từ ảnh. Nếu cần ảnh riêng cho từng hướng bồn phải lấy ảnh được xác nhận theo cấu hình.

## Máy in và bể căng mô

- [B-Print C](https://bio-optica.it/en/news/detail/1303) và [bảng dữ liệu](https://bio-optica.it/ftp/Sito/technical_datasheet/B-PRINT%20C%20TDS_En.pdf) Rev. 02 ngày 20/05/2025. Hãng dùng mã kỹ thuật TB686 trong PDF và tên thương mại B-Print C. Trang 2 có điện, kích thước, máy tính, LIS, cụm lọc. Trang 3 có vùng in, góc, tốc độ, hướng in, 6 × 75 và khay nhận 100. Trang 4 liệt kê vật tư và phụ kiện. Không cam kết tương thích LIS hay mọi loại cassette. Ảnh từ trang 1 với mặt nạ gốc 639, giữ chữ trên thân máy.
- [WB 100](https://bio-optica.it/ftp/Sito/technical_datasheet/Bagno100_en.pdf) Rev. 002 ngày 18/11/2022, tên hiển thị hiện tại WB100. Trang 2 có vật liệu, dung tích, kích thước, điện, nắp và bộ điều nhiệt. Độ chính xác chỉ nêu tại 40 °C. Ảnh từ trang 1, tách nền hồng, giữ hình dáng, mặt số và phần logo nhìn thấy. Loại bản AI đã vẽ lại mặt số.

## SHA-256 của PDF

- 150 `e430d44804d8de03f89a0e0005d7c7649aef192b90a1bc6231d5913dbe71a988`
- 180 `e26771fa8946649f154f0976298316be8695e5d985f109fcb98f1ff3044b9644`
- B-Print C `dc24ae0bc80aed297bd48cff7460848e2ca2ad32080b355deb1978c39d61dc57`
- WB100 `424e28845f1c1da36bbe108f2fb6cd423b71be60cfb16008d9d7281286d5adaf`
- B-MACRO `050adbff381a565058ea7efd556e1ac80093aeeffb296d5e18eeba8d35ab2ef8`

## Bàn giao

Bốn bản ghi chỉ đổi ảnh chính, alt và nối thêm hai FAQ có nguồn. Không xóa ảnh cũ. Nếu mô tả, thông số hoặc URL tài liệu thay đổi, cấu hình tự trả về mẫu quản trị chung để tránh hiển thị thông số cũ. Cần đối chiếu lại trước khi cập nhật dấu kiểm tra. Lệnh triển khai lưu bản sao, chạy thử trên dữ liệu riêng rồi so sánh trước khi đổi phiên bản. Khi lỗi sau kích hoạt, chỉ hoàn tác tệp sản phẩm nếu nội dung vẫn khớp kết quả chuyển đổi.

Bản dựng thử có 168 URL, 12 URL đổi nội dung kể cả thẻ sản phẩm liên quan, 0 URL bị xóa. Kiểm tra ảnh, nguồn FAQ và HTML bằng scripts/verify-bio4.mjs, đối chiếu sitemap và ngày sửa qua scripts/check-lastmod.mjs. Thử Chrome với JavaScript ở 320, 360, 390, 430 và 1366 px, tắt JavaScript ở 320, 390 và 1366 px. Xác nhận công khai lần nữa sau khi chạy lệnh VPS. Không suy ra thứ hạng tìm kiếm từ kiểm tra kỹ thuật.
