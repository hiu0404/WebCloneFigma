# Bảng duyệt URL Ecolink

Ký hiệu / tương ứng https://eco-link.vn. Trạng thái sau áp dụng là dự kiến, đối chiếu trên bản build local với các đường dẫn ứng dụng. Điều hướng tên miền do Nginx đảm nhiệm.

| Nhóm | URL cũ | URL đề xuất | HTTP hiện tại | HTTP sau |
|---|---|---|---|---|
| URL hiện trong sitemap | `/giai-phau-benh/trimmingtech` | `/giai-phau-benh/ban-phau-tich-benh-pham` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/giai-phau-benh/tissue-processing` | `/giai-phau-benh/may-xu-ly-mo-benh-pham` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/giai-phau-benh/tissue-tension` | `/giai-phau-benh/be-cang-mo` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/giai-phau-benh/casting` | `/giai-phau-benh/may-duc-mo-benh-pham` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/giai-phau-benh/drying-table` | `/giai-phau-benh/ban-say-tieu-ban` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/giai-phau-benh/immunohistochemistry` | `/giai-phau-benh/may-nhuom-hoa-mo-mien-dich` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/giai-phau-benh/laminating-machine` | `/giai-phau-benh/may-dan-lamen-tu-dong` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/giai-phau-benh/scaning` | `/giai-phau-benh/may-quet-tieu-ban-ky-thuat-so` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/giai-phau-benh/laser-cassette` | `/giai-phau-benh/may-in-cassette` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/kinh-hien-vi/light-microscopes` | `/kinh-hien-vi/kinh-hien-vi-quang-hoc` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/kinh-hien-vi/light-microscopes/kinh-hien-vi-thang-dung` | `/kinh-hien-vi/kinh-hien-vi-quang-hoc/kinh-hien-vi-thang-dung` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/kinh-hien-vi/light-microscopes/kinh-hien-vi-dao-nguoc` | `/kinh-hien-vi/kinh-hien-vi-quang-hoc/kinh-hien-vi-dao-nguoc` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/kinh-hien-vi/digital-microscopes` | `/kinh-hien-vi/kinh-hien-vi-ky-thuat-so` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/kinh-hien-vi/light-microscopes/kinh-hien-vi-soi-noi` | `/kinh-hien-vi/kinh-hien-vi-quang-hoc/kinh-hien-vi-soi-noi` | 200 | 301 → 200 |
| URL hiện trong sitemap | `/san-pham/eosin-y-alcoholic-solution-0-5` | `/san-pham/dung-dich-eosin-y-trong-con-0-5` | 200 | 301 → 200 |
| Tên miền / HTTPS | `http://eco-link.vn/` | `https://eco-link.vn/` | 301 → 200 | 301 → 200 · Nginx cần duyệt |
| Tên miền / HTTPS | `http://www.eco-link.vn/` | `https://eco-link.vn/` | 301 → 301 → 200 | 301 → 200 · Nginx cần duyệt |
| Tên miền / HTTPS | `https://www.eco-link.vn/` | `https://eco-link.vn/` | 301 → 200 | 301 → 200 · Nginx cần duyệt |
| URL trong ảnh | `/ChemicalsPage` | `/hoa-chat` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/GiamDinhADN` | `/giam-dinh-hinh-su/giam-dinh-adn` | 301 → 404 | 301 → 200 |
| URL trong ảnh | `/GiamDinhSinhHoc` | `/giam-dinh-hinh-su/giam-dinh-sinh-hoc` | 301 → 404 | 301 → 200 |
| URL trong ảnh | `/giam-dinh-hinh-su/giam-dinh-adn` | `/giam-dinh-hinh-su/giam-dinh-adn` | 404 | 200 · trang tra cứu, noindex |
| URL trong ảnh | `/giam-dinh-hinh-su/giam-dinh-sinh-hoc` | `/giam-dinh-hinh-su/giam-dinh-sinh-hoc` | 404 | 200 · trang tra cứu, noindex |
| URL trong ảnh | `/PICC/picc-3f-1n` | `/hoi-suc-tich-cuc/picc-3f-1n` | 301 → 404 | 301 → 200 |
| URL trong ảnh | `/hoi-suc-tich-cuc/picc-3f-1n` | `/hoi-suc-tich-cuc/picc-3f-1n` | 404 | 200 · trang tra cứu, noindex |
| URL trong ảnh | `/hoi-suc-tich-cuc/picc-5fr-2n` | `/hoi-suc-tich-cuc/picc-5fr-2n` | 404 | 200 · trang tra cứu, noindex |
| URL trong ảnh | `/Trimmingtech` | `/giai-phau-benh/ban-phau-tich-benh-pham` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/san-pham/benh-ly-phoi-va-mang-phoi` | `/khang-the/khang-the-vitro/benh-ly-phoi-mang-phoi` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/san-pham/may-xu-ly-mo-product-esa97g9i6in7` | `/san-pham/may-xu-ly-mo` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/san-pham/may-dan-lamen-tu-dong-product-qz22b9zwuw5h` | `/san-pham/may-dan-lamen-tung-lam-ipi-pathoslide` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/LaserCassette` | `/giai-phau-benh/may-in-cassette` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/san-pham/benh-truyen-nhiem` | `/khang-the/khang-the-vitro/benh-truyen-nhiem` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/san-pham/be-cang-mo-product-7jmcy66xtmse` | `/san-pham/be-cang-mo` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/EquipmentPage` | `/giai-phau-benh` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/MicroscopePage` | `/kinh-hien-vi` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/SupportService` | `/dich-vu-ho-tro` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/ContactPage` | `/lien-he` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/DryingTable` | `/giai-phau-benh/ban-say-tieu-ban` | 301 → 200 | 301 → 200 |
| URL trong ảnh | `/GiamDinhKhoaHocKyThuatHinhSu/giam-dinh-tai-lieu-chu-viet-tien-tem` | `/giam-dinh-hinh-su/giam-dinh-tai-lieu-chu-viet-tien-tem` | 404 | 301 → 200 |
| Alias trong mã nguồn | `/TissueProcessing` | `/giai-phau-benh/may-xu-ly-mo-benh-pham` | — | 301 → 200 |
| Alias trong mã nguồn | `/Scaning` | `/giai-phau-benh/may-quet-tieu-ban-ky-thuat-so` | — | 301 → 200 |
| Alias trong mã nguồn | `/Immunohistochemistry` | `/giai-phau-benh/may-nhuom-hoa-mo-mien-dich` | — | 301 → 200 |
| Alias trong mã nguồn | `/DyeingMachine` | `/giai-phau-benh/may-nhuom-tieu-ban` | — | 301 → 200 |
| Alias trong mã nguồn | `/CuttingMachine` | `/giai-phau-benh/may-cat-lat-mo` | — | 301 → 200 |
| Alias trong mã nguồn | `/Casting` | `/giai-phau-benh/may-duc-mo-benh-pham` | — | 301 → 200 |
| Alias trong mã nguồn | `/TissueTension` | `/giai-phau-benh/be-cang-mo` | — | 301 → 200 |
| Alias trong mã nguồn | `/LaminatingMachine` | `/giai-phau-benh/may-dan-lamen-tu-dong` | — | 301 → 200 |
| Alias trong mã nguồn | `/LaserSlide` | `/giai-phau-benh/may-in-lam-kinh` | — | 301 → 200 |
| Alias trong mã nguồn | `/AntibodiesPage` | `/khang-the` | — | 301 → 200 |
| Alias trong mã nguồn | `/BrandPage` | `/hang-dai-dien` | — | 301 → 200 |
| Alias trong mã nguồn | `/PICC` | `/hoi-suc-tich-cuc` | — | 301 → 200 |
| Alias trong mã nguồn | `/GiamDinhTaiLieuChuVietTienTem` | `/giam-dinh-hinh-su/giam-dinh-tai-lieu-chu-viet-tien-tem` | — | 301 → 200 |
| Alias trong mã nguồn | `/GiamDinhTruyenThongCoHocSungDan` | `/giam-dinh-hinh-su/giam-dinh-truyen-thong-co-hoc-sung-dan` | — | 301 → 200 |
| Alias trong mã nguồn | `/GiamDinhKhoaHocKyThuatHinhSu` | `/GiamDinhKhoaHocKyThuatHinhSu` | — | 301 → 200 |
| Bộ lọc Pháp y | `/giam-dinh-vi-the-phap-y?nhom=trimmingtech` | `/giam-dinh-vi-the-phap-y?nhom=ban-phau-tich-benh-pham` | — | 301 → 200 |
| Bộ lọc Pháp y | `/giam-dinh-vi-the-phap-y?nhom=tissue-processing` | `/giam-dinh-vi-the-phap-y?nhom=may-xu-ly-mo-benh-pham` | — | 301 → 200 |
| Bộ lọc Pháp y | `/giam-dinh-vi-the-phap-y?nhom=tissue-tension` | `/giam-dinh-vi-the-phap-y?nhom=be-cang-mo` | — | 301 → 200 |
| Bộ lọc Pháp y | `/giam-dinh-vi-the-phap-y?nhom=casting` | `/giam-dinh-vi-the-phap-y?nhom=may-duc-mo-benh-pham` | — | 301 → 200 |
| Bộ lọc Pháp y | `/giam-dinh-vi-the-phap-y?nhom=drying-table` | `/giam-dinh-vi-the-phap-y?nhom=ban-say-tieu-ban` | — | 301 → 200 |
| Bộ lọc Pháp y | `/giam-dinh-vi-the-phap-y?nhom=immunohistochemistry` | `/giam-dinh-vi-the-phap-y?nhom=may-nhuom-hoa-mo-mien-dich` | — | 301 → 200 |
| Bộ lọc Pháp y | `/giam-dinh-vi-the-phap-y?nhom=laminating-machine` | `/giam-dinh-vi-the-phap-y?nhom=may-dan-lamen-tu-dong` | — | 301 → 200 |
| Bộ lọc Pháp y | `/giam-dinh-vi-the-phap-y?nhom=laser-cassette` | `/giam-dinh-vi-the-phap-y?nhom=may-in-cassette` | — | 301 → 200 |
| Bộ lọc Pháp y | `/giam-dinh-vi-the-phap-y?nhom=scaning` | `/giam-dinh-vi-the-phap-y?nhom=may-quet-tieu-ban-ky-thuat-so` | — | 301 → 200 |
| Bộ lọc Pháp y | `/giam-dinh-vi-the-phap-y?nhom=cutting-machine` | `/giam-dinh-vi-the-phap-y?nhom=may-cat-lat-mo` | — | 301 → 200 |
| Bộ lọc Pháp y | `/giam-dinh-vi-the-phap-y?nhom=dyeing-machine` | `/giam-dinh-vi-the-phap-y?nhom=may-nhuom-tieu-ban` | — | 301 → 200 |
