# Rà soát ảnh sản phẩm công khai

Chạy lại: `python scripts/audit_public_product_images.py` (cần Python và Pillow).

Kết quả trước bản sửa này: API công khai trả 41 bản ghi, 40 đang hoạt động. Tám bản ghi là nhóm kháng thể chuyển đến trang nhóm riêng; 32 URL chi tiết sản phẩm nằm trong sitemap. Cả 32 trang chi tiết đều trả được ảnh, thẻ mô tả, canonical, `og:image`, ảnh trong `Product` JSON-LD và ảnh trong sitemap. Không phát hiện ảnh hỏng. Hai mươi ảnh chính có cạnh ngắn dưới 600 px.

## Đã dùng ảnh lắp đặt rõ hơn

| Sản phẩm | Ảnh chính cũ | Ảnh lắp đặt ưu tiên cho SEO |
| --- | --- | --- |
| Bàn phẫu tích bệnh phẩm | 200 × 200 px | 1086 × 1448 px |
| Máy xử lý mô B-PRO450 | 200 × 200 px | 1086 × 1448 px |

Ảnh lắp đặt đã có trong trang sản phẩm. Bản sửa đưa ảnh này lên đầu `Product.image`, dùng làm `og:image` và thêm vào sitemap; ảnh chính cũ vẫn hiển thị trên trang và vẫn nằm trong dữ liệu ảnh sản phẩm.

## Cần ảnh gốc rõ hơn

| Sản phẩm | Kích thước ảnh hiện có |
| --- | --- |
| Máy đúc bệnh phẩm | 500 × 300 |
| Bể căng mô | 600 × 370 |
| Mayer hematoxylin | 200 × 200 |
| Eosin Y Alcoholic Solution 0,5% | 200 × 200 |
| Harris Hematoxylin | 200 × 200 |
| Papanicolaou EA50 | 200 × 200 |
| Papanicolaou OG6 | 200 × 200 |
| Dung dịch Periodic Acid 1% | 200 × 200 |
| Thuốc thử Schiff Reagent Hotchkiss McManus | 200 × 200 |
| Bộ bể nhuộm liên hoàn 12 bể Bio-Optica 10-10 | 200 × 200 |
| Bàn sấy tiêu bản | 200 × 200 |
| Bể nhuộm tiêu bản 300 ml Bio-Optica 10-30 | 200 × 200 |
| Giá nhuộm tiêu bản 25 lam Bio-Optica 10-42 | 200 × 200 |
| Máy dán lamen từng lam IPI Pathoslide | 450 × 321 |
| Máy quét tiêu bản tự động TissueScope LE | 600 × 450 |
| Máy quét tiêu bản tự động TissueScope LE120 | 600 × 510 |
| Máy in mã vạch cassette UC-600 | 225 × 225 |
| Máy quét tiêu bản TissueScope iQ | 700 × 484 |

Các sản phẩm này không có ảnh bổ sung trong dữ liệu chi tiết. Không nên phóng to ảnh nhỏ bằng nội suy rồi coi đó là ảnh gốc. Cần ảnh chính hãng hoặc ảnh chụp thực tế đúng model, rõ sản phẩm, tốt nhất có cạnh ngắn từ khoảng 800 px trở lên; đối chiếu model trước khi thay.

Ảnh thu nhỏ trong kết quả Google do Google lựa chọn sau khi thu thập lại; khai báo SEO và ảnh rõ hơn chỉ cải thiện khả năng được chọn, không bảo đảm mọi kết quả đều có ảnh.
