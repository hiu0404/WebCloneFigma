# Quy trình biên tập sản phẩm Ecolink

Áp dụng cho sản phẩm mới, sửa từng trường, viết lại, nhập theo lô và rà soát định kỳ. Bắt đầu bằng [mẫu biên tập](PRODUCT_SEO_TEMPLATE.md), dùng [quy ước tiếng Việt](VIETNAMESE_STYLE_GUIDE.md) và kết thúc bằng [kiểm tra nội dung](PRODUCT_SEO_CHECKLIST.md) cùng [kiểm tra kỹ thuật](TECHNICAL_SEO_GUIDELINES.md).

## Xác định đúng đối tượng và quyết định mua

- Bác sĩ và kỹ thuật viên cần biết thiết bị hỗ trợ khâu nào, giới hạn sử dụng, thông tin mẫu và vật tư phù hợp.
- Phụ trách phòng và kỹ sư cần kích thước hữu dụng, điện, nước, thông gió, lối vận chuyển và bản vẽ khi có căn cứ.
- Phòng vật tư cần mã đặt hàng, cấu hình, phần tùy chọn, tài liệu đối chiếu và cách đề nghị báo giá. Hãy phân biệt yêu cầu mua sắm với chỉ định của hãng.
- Chỉ đưa pháp y, nghiên cứu, đào tạo hoặc một chuyên khoa cụ thể vào bài khi có bằng chứng cho ứng dụng đó. Vị trí trong danh mục không xác nhận chỉ định sử dụng.

## Lập hồ sơ nguồn

1. Đối chiếu ID, slug, model, thương hiệu, pháp nhân, nước sản xuất và từng mã hàng. Phân biệt trụ sở với xuất xứ lô hàng. Ghi số sê-ri nếu tài liệu chỉ áp dụng cho một dải máy.
2. Ưu tiên trang hãng, bảng dữ liệu đúng model, catalogue, hướng dẫn sử dụng, tài liệu Ecolink rồi nguồn chuyên ngành. Mở trực tiếp tệp gốc, ghi URL, phiên bản, trang và trường được chứng minh. Lưu dấu kiểm tra tệp khi hãng dùng lại URL.
3. Nếu có khác biệt, kiểm tra thời điểm, biến thể, đơn vị và điều kiện đo. Tạm giữ trường chưa rõ trong ghi chú nội bộ. Không ghép hai cấu hình hoặc suy ra chứng nhận địa phương từ hồ sơ nước ngoài.
4. Phân loại mỗi dòng là tiêu chuẩn, lựa chọn thay thế, tùy chọn lắp tại nhà máy, vật tư thay thế hoặc cần xác nhận. Phân biệt danh sách của hãng với cấu hình bàn giao theo hợp đồng.
5. Biên tập viên chuyên ngành đối chiếu công dụng, thuật ngữ và số liệu. Người phụ trách sản phẩm xác nhận cấu hình thương mại, hình ảnh, tài liệu và kênh liên hệ trước khi phát hành.

## Viết và phân biệt các model

Mỗi H3 giải đáp một câu hỏi thực tế. Nêu đặc điểm, cách hoạt động và ích lợi có thể giải thích. Phần ứng dụng mô tả bộ phận, loại mẫu, vị trí trong quy trình và giới hạn. Không viết thành phác đồ. Tiêu đề và mô tả trả lời ý định riêng của từng trang.

Với Trimming Tech 130, 150 và 180, lập một cột cho mỗi model. Điền từ tài liệu riêng chiều rộng, vùng thao tác, số bồn và hướng bồn, mã cấu hình, tính năng, phụ kiện, kết nối, đối tượng và nhu cầu vận hành. Mẫu 130 giải đáp cách chọn bên đặt bồn và tuyến thải khí. Giữ trống dữ liệu chưa kiểm chứng của 150 và 180. Chỉ chốt góc viết sau khi có khác biệt thật. So sánh H1, đoạn đầu, H3 và FAQ giữa các bản nháp sau khi bỏ tên model. Viết lại nếu vẫn hoán đổi được.

| Loại sản phẩm | Độ dài tham khảo theo từ |
|---|---:|
| Thiết bị chuyên sâu | 1.500–2.500 |
| Thiết bị xét nghiệm thông thường | 1.000–1.800 |
| Thiết bị phòng thí nghiệm nhỏ | 700–1.200 |
| Dụng cụ, vật tư | 400–800 |
| Hóa chất, thuốc thử | 500–1.000 |
| Phụ kiện | 300–600 |

Với hóa chất, đối chiếu đúng mã, quy cách và tài liệu an toàn. Với phụ kiện, ưu tiên bảng tương thích có căn cứ. Rút ngắn khi đã đủ thông tin cho quyết định mua.

## Quản lý thay đổi

- Tạo mới bằng bản nháp. Khi cập nhật, xuất bản cũ và chỉ sửa trường đã duyệt. Khi viết lại, giữ ID, slug, liên kết, tài liệu, trạng thái, ảnh và lịch sử.
- Nhập lô theo ID và mã đã đối chiếu. Báo lỗi trùng, trường thiếu, thay đổi thủ công và URL khác trước khi ghi. Phân biệt ô trống với yêu cầu xóa. Thử một bản ghi rồi một nhóm nhỏ, so sánh trước và sau, lưu bản phục hồi và dừng lô khi có sai lệch.
- Khi hãng sửa tài liệu hoặc khi rà soát định kỳ, kiểm tra lại nguồn, liên kết, truy vấn trong Search Console và yêu cầu tư vấn thực tế. Ghi ngày duyệt, người duyệt và lý do thay đổi. Chỉ đổi ngày nội dung khi có thay đổi thực chất.
