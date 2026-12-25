# Rà soát tài liệu và mã sản phẩm Ecolink

Mốc đối chiếu là production sau Phase 4, commit được bàn giao `1aba3d7`. Bản cập nhật này được dựng và kiểm tra cục bộ.

| Chỉ số | Trước | Bản thử |
|---|---:|---:|
| Sản phẩm thiếu liên kết PDF | 15/52 | 1/52 |
| Sản phẩm thiếu model hoặc SKU xác định | 13/52 | 9/52 |
| Trang trong sitemap | 157 | 157 |

## IPI Pathomat

Thay liên kết brochure cũ bằng flyer tiếng Anh 2023 do Island Polymer Industries GmbH phát hành, dài 2 trang. Bản có tên và thông tin hãng trên cả hai trang, tải được với GET 200 và MIME PDF. LifeM lưu bản này và dẫn trực tiếp từ trang Pathomat. Website liên kết đến tệp gốc trên LifeM.

Thông số trong flyer là tối đa 120 lam trong 10 phút với bốn khay, ở điều kiện dẫn trong tài liệu. Cập nhật câu FAQ cũ ghi 12 phút và các trích dẫn còn trỏ đến PDF lỗi trong bộ câu trả lời mặc định. Các câu do quản trị viên chỉnh và URL tài liệu do quản trị viên nhập vẫn được ưu tiên. [Trang Pathomat tại LifeM](https://www.lifem.eu/product/ipi-pathomat) · [Flyer IPI Pathomat](https://www.lifem.eu/_soubory/produkty_dokumenty/IPI_Pathomat_Flyer%20English_2023_1_%20print%20version.pdf)

## Tài liệu bổ sung

- Catalogue Citotest xác nhận EstaGlas, EM 102, EM 109, khuôn đúc tái sử dụng và sáp paraffin. Mỗi liên kết mở đúng trang có nhóm sản phẩm và mã đối chiếu. [Catalogue Citotest](https://www.vitomedical.no/wp-content/uploads/2023/01/Citotest-Histopathology-catalogue.pdf)
- US-100 mã 8004-0102 ở trang PDF 45. UC-160 mã 8004-0201 và UC-600 mã 8004-0202 ở trang PDF 46. Khớp số model và mã trên trang hãng. Bản catalogue tải được khoảng 59 MiB và mở theo yêu cầu người dùng. [Catalogue máy in Citotest](https://biohiggins.com/wp-content/uploads/2024/01/catalogo-parte1.pdf#page=45)
- Brochure Leica chứa đúng DM ILM. [Leica DM ILM](https://www.lapmaster-wolters.com/assets/catalog/files/Leica_DM_ILM-Brochure_en.pdf)
- Catalogue Poly Medicure có các bảng đồng thương hiệu Plan 1 Health. Đối chiếu hình dáng, kích thước, khối lượng và thể tích trên trang hãng hiện tại cho LP, POWER TI, POWER LPT, MINIMAX và PLP. Liên kết mở đúng trang 40, 41, 42, 43 và 44 tương ứng. Mã bộ catheter tiếp tục xác nhận theo cấu hình. [Catalogue Poly Medicure](https://cdnc.heyzine.com/flip-book/pdf/2be085e3e86a49dfa81949fb7b6a7e52b87166b1.pdf#page=40)
- Lam PCI còn thiếu PDF vì mã ở catalogue cũ khác mã trên trang hãng cho dòng đang giới thiệu. [Trang lam PCI Citotest](https://www.citotest.com/PCI-Microscope-Slides-NEWLY-UPGRADED-SLIDE-pd526927768.html)

## Mã đã xác minh

- EM 102 và EM 109 là mã dòng cassette Citotest. Không gán mã đặt hàng của một màu hoặc hộp cho cả dòng. [EM 102](https://www.citotest.com/EM-102-Tissue-Processing-Embedding-Cassettes-pd42170927.html) · [EM 109](https://www.citotest.com/EM-109-Tissue-Processing-Embedding-Cassettes-pd46409927.html)
- Bio-Optica liệt kê một mã trên mỗi phiếu tương ứng với sản phẩm hiện tại. Periodic Acid 1% chai 1 lít là `05-05030/L`. Schiff Hotchkiss McManus chai 250 ml là `05-20001/250`. Hai mã được lưu dưới dạng SKU, không gán vào thuộc tính Product.model. [Periodic Acid](https://bio-optica.it/ftp/Sito/technical_datasheet/05030_en.pdf#page=1) · [Schiff](https://bio-optica.it/ftp/Sito/technical_datasheet/20001_en.pdf#page=1)
- Chín sản phẩm còn lại có nhiều kích thước, quy cách hoặc dung tích. Giữ trống mã đại diện đến khi có mã hàng cụ thể Ecolink cung cấp.

[Bảng đối chiếu từng sản phẩm](../reports/catalog-documents/verification.csv)

## Kiểm tra và vận hành

Lint, 55 kiểm thử tự động, build và audit đủ 157 URL đều chạy thành công trên bản thử. Smoke test kiểm tra bảng Phase 4, URL 404, 19 ảnh WebP, đường dẫn Pathomat, 14 PDF mới và bốn trường model/SKU. Tài liệu bổ sung được kiểm tra bằng GET, loại tệp, chữ ký PDF, các trang chứa mã và đối chiếu với trang hãng. Link tài liệu là dữ liệu mặc định khi đọc, không có bản vá ghi vào JSON production.

Script [deploy-catalog-documents.sh](../scripts/deploy-catalog-documents.sh) nhận commit đã kiểm thử. Nó xác nhận VPS đang ở `1aba3d7`, sao lưu dữ liệu, lockfile và bản dựng cũ, kiểm thử bản dựng trên loopback rồi mới chuyển. Nếu kiểm tra sau chuyển thất bại, script thử khôi phục bản dựng và nhánh trước đó. Thành công in `CATALOG_DOCUMENTS_OK`. Bản này chưa được chạy trên VPS.
