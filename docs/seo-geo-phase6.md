# Ecolink · Nghiệm thu cục bộ Phase 6

Nhánh `seo-geo-phase6` bắt đầu tại `7d4f9118aacb1431cfa6320bf8dcf56ae493d6c2`. Commit ứng dụng `6159110a60773c5e5a3303f5080c570ea65a8188`. Commit tiếp theo chứa kiểm toán, bằng chứng và công cụ phát hành. **Chưa push, mở PR, chạy migration thật hoặc triển khai.** Không nhập lại quy chuẩn 2.0.

## Phạm vi và cách đọc

Đo ngày 28/12/2026 theo đồng hồ môi trường. Thời gian gốc UTC ở từng JSON trong [thư mục bằng chứng](../reports/phase6/). Ba tập độc lập gồm GET công khai `live`, build Express từ commit gốc `before` và build mới `after`. Production không cung cấp SHA qua trang công khai. Cả 168 đường dẫn, H1, model, tiêu đề, nút PDF và quan hệ biên tập trên bản gốc khớp dữ liệu công khai khi đo. Bản sao nguồn kiểm thử lấy từ tmp/bio4/release, tách khỏi server/data thật. Môi trường Windows, Node 24.13, Chrome 159.0.8154.113, Python 3.12, Lighthouse 12.8.2. Chưa có staging từ xa hoặc số liệu sau phát hành.

| Phép đo | Phụ lục A | Công khai trước sửa | Build Phase 6 |
|---|---:|---:|---:|
| URL | 163 | 168 | 168 |
| Product / Article | 52 / 46 | 57 / 46 | 57 / 46 |
| Ảnh XML / SVG trong XML | 150 / 49 | 166 / 49 | 166 / 47 |
| Sản phẩm có ảnh chính trong đúng mục | Chưa đo đủ | 55/57 | 57/57 |
| Ảnh chính đứng đầu | Chưa đo đủ | 51/57 | 57/57 |
| Model trong Product | 41 | 41 | 43 |
| Sản phẩm có bài / bài có sản phẩm | 21 / 25 | 21 / 25 | 23 / 27 |
| Nút PDF / tệp riêng | 52 / 38 | 57 / 43 | 57 / 43 |
| Đích ngoài / og:image SVG | 128 / 44 | 137 / 47 | 137 / 47 |
| Độ sâu tối đa | 3 | 3 | 3 |

[URLs](../reports/phase6/urls.csv) có 504 dòng, đường đi ngắn nhất, HTTP, chỉ thị, schema, ảnh và ngày của mỗi lần đo. Độ sâu dùng BFS từ trang chủ với liên kết a trong HTML, giữ query và bỏ fragment, chỉ tính các trang thuộc tập chuẩn. Mọi trang chuẩn đều tiếp cận được. Không tăng độ sâu trên phần giao 163, gồm 11 bài từng ở sâu và bài Pap, H&E. Thêm Trimming Tech 150, 180, B-MACRO, WB100 và B-Print C so với phụ lục. Không mất URL. Ảnh phụ trong XML tăng từ thời điểm lịch sử, phụ lục không có danh sách từng ảnh để quy toàn bộ chênh lệch cho một đợt cụ thể.

## Sổ phát hiện và xử lý

| Trang / vấn đề | Nguyên nhân và thay đổi | Kiểm tra và quyết định |
|---|---|---|
| [Trimming Tech 130](https://eco-link.vn/san-pham/ban-phau-tich-benh-pham), [B-PRO450](https://eco-link.vn/san-pham/may-xu-ly-mo) | XML đọc bản ghi trước profile. Bản ghi 130 dùng 1798209712562_Eco-ban-phau-tich-benh-pham.svg. Trang đã chọn WebP theo cấu hình duyệt. server/index.js dùng chung detailProfile, server/image-sitemap.js chọn bìa rồi đến bộ sưu tập. | [XML trước](../reports/phase6/live-tt130.xml), [sau](../reports/phase6/after-tt130.xml), [ảnh và vai trò](../reports/phase6/images.csv). Cả WebP và SVG cũ đều GET 200. 11 và 13 ảnh tương ứng. Không xóa tệp. |
| TissueScope LE, UC-160, US-100, FS C/FS M | Bốn mục đã có ảnh chính, ảnh lắp đặt đứng trước. Thay thứ tự XML riêng, giữ lựa chọn OG và schema hiện hữu. | Lần lượt 11, 13, 12, 9 ảnh. Kiểm tra thứ tự tất cả ảnh phụ trong phase6-checks.mjs. |
| 35 ngày cũ và mốc trùng | Không tái hiện cập nhật sai. Không sửa thuật toán và không backfill. | [20 ca](../reports/phase6/lastmod.json), [test và rebuild](../reports/phase6/tests.json). |
| US-100, UC-160, UC-600 | Nút trước đây không nói rõ đây là catalogue lớn. src/lib/catalogDisplay.js dùng chung SSR và React, chỉ đổi nhãn đúng URL và fragment đã đọc. | [PDF 45](https://biohiggins.com/wp-content/uploads/2024/01/catalogo-parte1.pdf#page=45) là US-100, bản in 79–80. [PDF 46](https://biohiggins.com/wp-content/uploads/2024/01/catalogo-parte1.pdf#page=46) là UC-160 và UC-600, bản in 81–82. Không preload hay tự lưu bản sao lên site. |
| [Cassette có nắp](https://eco-link.vn/san-pham/casette-co-nap), [không nắp](https://eco-link.vn/san-pham/cassette-khong-co-nap) | server/public-product-display.js từng ẩn cả hai dòng. Giữ EM 102 và EM 109 trên trang và Product, vẫn loại SKU, MPN, mã đặt hàng. | [Catalogue trang 24](https://www.vitomedical.no/wp-content/uploads/2023/01/Citotest-Histopathology-catalogue.pdf#page=24) và [30](https://www.vitomedical.no/wp-content/uploads/2023/01/Citotest-Histopathology-catalogue.pdf#page=30). Hai bộ kiểm tra phát hành cũ từng báo lỗi vì đòi ẩn model. scripts/check-catalog-document-release.mjs và scripts/verify-public-display.mjs nay kiểm tra giá trị theo đúng slug, giữ kiểm tra mã trên các trang khác. |
| [Bộ bể nhuộm](https://eco-link.vn/vat-tu-tieu-hao/be-nhuom-tieu-ban) | [Tài liệu hãng](https://bio-optica.it/ftp/Sito/technical_datasheet/Set10-10_en.pdf) Rev. 001, trang 1 xếp 10-10, 10-30 và 10-42 ở cột CODE. | Giữ ẩn trên trang chi tiết theo quy tắc mã hàng. Trên cùng 52 URL cũ, 38 model hợp lệ và 14 trang không gán model, gồm ba CODE và 11 trường hợp cũ. Cộng năm model mới thành 43. BEC150 và BCP170 được xác nhận riêng trong Centralina Rev. 004 trang 1. |
| [Nhuộm thường quy](https://eco-link.vn/hoa-chat/nhuom-thuong-quy) | Bảy thẻ. REF của Periodic Acid và Schiff hiển thị ở danh mục. | Không dùng REF thay model. Không thêm trường trống. |
| [Hãng đại diện](https://eco-link.vn/hang-dai-dien) | Rapid Labs từng timeout. | [Trang hãng](https://www.rapidlabs.co.uk/) HTTP 200 qua HTTP client 1,81 giây và [Chrome](../reports/phase6/rapid.json) 1,127 giây, chỉ tải tài liệu HTML. Không xác minh được vị trí mạng. Giữ liên kết. |
| [Bệnh truyền nhiễm](https://eco-link.vn/khang-the/khang-the-vitro/benh-truyen-nhiem) | [Trang Vitro](https://vitro.bio/en/anatomical-pathology-reagent/anatomical-pathology-immunohistochemistry-reagents-antibodies/) dẫn tới [PDF ghi Neuroendocrine panel](https://vitro.bio/wp-content/uploads/2026/07/Panel-Enfermedades-infecciosas.pdf). | Trang Ecolink chỉ dẫn trang tổng hợp, không liên kết trực tiếp PDF sai. Giữ thông báo và liên hệ. Chờ danh sách đúng nhóm, bản nguồn và phê duyệt chuyên môn, không nhập clone hay mã từ tệp sai. |
| Liên kết hai chiều | server/editorial.js thêm hai quan hệ theo ID khi cả hai đầu công khai và cho phép gợi ý. | [Bảng quyết định](../reports/phase6/links.csv) gồm 31 + 21 URL cũ và 5 sản phẩm mới. 4 đầu liên kết, 34 đề cương chưa xuất bản, 19 bài giữ nguyên. 32 cặp đối ứng. |
| Hướng dẫn danh mục | src/data/phase5-guides.js thêm nguồn Bio-Optica ở ba hướng dẫn. | [16 dòng kiểm tra](../reports/phase6/categories.csv). Trimming Tech 150 và 180 Rev. 007, WB100 Rev. 002, bộ bể Rev. 001, xem trang 1. Không đưa lại máy chỉ thuộc Pháp y vào Giải phẫu bệnh. Hướng dẫn xử lý mô và bàn sấy giữ nội dung tư vấn, không có thẻ sản phẩm tại đó. |

## Ngày sửa và tính toàn vẹn

[Phụ lục](../reports/phase6/history.csv) ghi 68 URL cùng 06:05:39.090Z ngày 28/12. Khi đo lại, 48 URL còn mốc đó. 108/163 thay mốc, 55 giữ nguyên. Tất cả 35 URL có cờ date35 đã có mốc khác lần trước, chia thành 4 nhóm 21, 7, 5, 2. Hiện 161/168 có ngày 28/12. Đây là ghi nhận, không phải xác nhận giờ sửa tay. Chưa có nhật ký VPS để quy từng nhóm về một người hoặc commit.

server/public-revisions.js băm nội dung công khai, bỏ dateModified tự sinh. server/index.js gọi revise một lần với cùng thời điểm kích hoạt cho nhiều URL thay đổi. Cơ chế này tái tạo được hiện tượng trùng mốc. GET sitemap đọc sổ, không ghi. Lưu qua bộ xử lý quản trị có khóa, tệp thay nguyên tử. Không dùng ngày build hoặc mtime. Với SITE_URL cố định, 12 URL thực sự đổi, 156 giữ nguyên, không xóa. Chỉ đổi sắp xếp image:loc không làm mới ngày trang. Hai bản server cục bộ dùng hai cổng nên giá trị tuyệt đối trong urls.csv có thể khác đồng loạt. Phép so ngày dùng thử nghiệm riêng, cùng origin, không suy từ hai cổng.

Harness chạy trong thư mục ngẫu nhiên biệt lập, dùng bộ xử lý lưu thật với ngữ cảnh xác thực mô phỏng trong bộ nhớ, không lắng nghe cổng. So danh sách ngày đổi với chênh lệch hash trang, thêm kỳ vọng độc lập cho ca không đổi và FAQ. Lưu trọn XML từng bước trong tmp/p6/ledger-*, đưa hash, delta và danh sách ảnh 130 vào báo cáo. Hai lần đổi FAQ VitroStainer chỉ đổi một URL mỗi lần. PDF đổi một, ảnh bìa đổi năm, đảo ảnh đổi một, đổi tên sáu, thêm tin mười một. Hoàn tác khớp sổ cũ. Build lại và chạy CLI mới cho 0 đổi, 0 xóa. Unit test riêng chạy hai tiến trình ghi cùng sổ. Chưa restart PM2 thật, chưa thử đăng nhập quản trị qua trình duyệt.

## Nguồn và giới hạn biên tập

- [57 nút PDF](../reports/phase6/sources.csv) dẫn tới 43 tệp. Kiểm tra MIME, chữ ký, số trang, khả năng đọc và SHA-256. Trong 137 đích ngoài có 51 PDF, 5 chuỗi chuyển hướng, 136 kết quả 200 và một 206 có bản GET đầy đủ. Catalogue Citotest 77 trang, GET 200 lấy 61.539.807 byte, Range 0–31 trả 206 với tổng trùng khớp. Không tìm được brochure ngắn hơn đã xác minh. Giữ trang hãng [US-100](https://www.citotest.com/Laser-Slide-Printer-pd767833098.html), [UC-160](https://www.citotest.com/Laser-Cassette-Printer-pd756833098.html), [UC-600](https://www.citotest.com/Laser-Cassette-Printer-pd795833098.html).
- DMi1 đọc được PDF dù không có đuôi .pdf. DM4 B/DM6 B là 51.653.575 byte. [Chi tiết tài liệu](../reports/phase6/pdf-details.json), [kiểm tra tên](../reports/phase6/name-check.json), [dòng cassette](../reports/phase6/cassette-review.json), [bảng CODE và Vitro](../reports/phase6/pdf-review.json). B-PRO450 Rev. 05, Trimming Tech 130 Rev. 006. VitroStainer 42 có tên trong brochure. Tờ B-Print C Rev. 02 trang 1 ghi TB686 và hình máy, không lấy mã này làm model. Tài liệu Mateo FL chưa đủ xác nhận mọi cấu hình TL. Cần rà cấu hình LP và các tuyên bố chuyên môn trước khi thay nội dung.
- [Hồ sơ sản phẩm](../reports/phase6/products.csv), [câu hỏi](../reports/phase6/faq.csv). 52 trang cũ đều còn ít nhất ba FAQ. B-MACRO mới có hai câu hỏi về cấu hình kèm bàn và chú thích ảnh. Không thêm cho đủ số. H3 kèm đoạn văn có thể bao gồm câu hỏi trong bài, không đồng nhất với số FAQ mở bằng bàn phím. Kiểm tra cấu trúc, trích đoạn và nguồn không thay thế phê duyệt chuyên ngành cho từng câu trả lời.
- “Máy dán lam kính” và “máy dán lamen tự động” dùng [một hướng dẫn](https://eco-link.vn/giai-phau-benh/laminating-machine). CVR909 Plus có [bài trạm AUS240 Plus](https://eco-link.vn/tin-tuc/tram-nhuom-dan-lam-tu-dong-aus240-cvr909-plus), chưa có trang sản phẩm đúng model. Không nối sang IPI như cùng thiết bị. Tra cứu theo model dùng trang chi tiết, tra cứu lựa chọn dùng hướng dẫn. Không thêm giá, tồn kho, đánh giá hoặc cam kết AI. 57 Product không có offers, review hoặc aggregateRating nên chưa đủ điều kiện [Product snippets](https://developers.google.com/search/docs/appearance/structured-data/product-snippet).
- 47 SVG sản phẩm cuối gồm 24 WebP, 15 JPEG, 6 PNG, 2 AVIF nhúng. Hai AVIF thuộc LMD6/LMD7. Logo vector giữ nguyên. [Thẻ xem trước cục bộ](../reports/phase6/share-preview.jpg) và [kết quả tương tác](../reports/phase6/interactions.json) cho 102 ảnh OG khác nhau đọc được. Trang hiện chưa xuất og:image:alt và twitter:image riêng. Không đăng thử Zalo, Facebook. Theo [Google Images](https://developers.google.com/search/docs/appearance/google-images) và [sitemap ảnh](https://developers.google.com/search/docs/crawling-indexing/sitemaps/image-sitemaps), ưu tiên dữ liệu nhất quán và ảnh có thể tải. Helper chỉ nhận tệp ảnh nội bộ có thật trong uploads, dist/images, dist/webp, dist/assetsFull. Khi triển khai CDN ngoài miền cần bổ sung kiểm tra nguồn tin cậy. Không gọi hãng lúc người dùng xem trang.

## Kiểm thử và hiệu năng

[Kiểm thử](../reports/phase6/tests.json) và [hồi quy](../reports/phase6/checks.json). 110/110 unit, 0 lỗi, 0 bỏ qua. Build, lint, tsc, mười kiểm tra bản phát hành và audit 168/168 đạt. Kiểm tra HTTP phụ lục B trên production gồm 5 chuyển hướng 301 và 4 phản hồi 404 có noindex. Hai URL cassette cũ trả chỉ thị qua header. Không tự chuyển về trang chủ.

Chrome giả lập 390 px cho 168 URL và 12 bộ lọc. Ba chiều rộng 360, 768, 1366 thêm 57 ca mỗi cỡ, gồm cat16. 351 ca mỗi bản, không tràn ngang tại thời điểm đo. Lượt đầu đo quá sớm thấy tiêu đề nhóm cha và có tranh chấp nút cookie giữa các tab. Chạy lại sau khi tải dữ liệu, xác nhận 351/351 mỗi bản. Kiểm tra Enter và Space trên FAQ đầu tiên của từng trang, trang 8 bằng Enter, mở bài rồi Back, bốn bảng B-PRO450 tại 390 px. Không có thiết bị thật hoặc kiểm chứng mọi vùng che tại từng vị trí cuộn.

| Mẫu mobile | LCP ms trước → sau | CLS | TBT ms | Byte sau |
|---|---:|---:|---:|---:|
| Trang chủ | 9268 → 9235 | 0,039 → 0,039 | 263 → 302 | 2379121 |
| Trimming Tech 130 | 7766 → 7697 | 0,039 → 0,039 | 218 → 207 | 1135286 |
| Dán lamen | 8304 → 8260 | 0,196 → 0,039 | 259 → 217 | 2083402 |
| UC-160 | 7144 → 7112 | 0,132 → 0,132 | 197 → 201 | 1013763 |

[Trung vị 3 lượt mỗi mẫu mỗi bản](../reports/phase6/lab.csv). Tệp đầu trang gồm GIF 860 kB, PNG Pathomat 883 kB, JS 341 kB và API products 169 kB. TBT trang chủ tăng 39 ms, cần theo dõi vì số lượt nhỏ. LCP còn cao, CLS UC-160 còn 0,132. Chưa chứng minh hồi quy lặp lại do bản sửa. Local không qua nginx. TBT không đo INP. PageSpeed trả 429. Chưa có CrUX, Search Console, URL Inspection, dữ liệu AI hoặc kỳ sau phát hành. [Mẫu theo dõi](../reports/phase6/tracking.csv) dùng ngày phát hành D, so 7 và 28 ngày trước với D+1 đến D+7 hoặc D+28 sau khi có dữ liệu. Tách VN, mobile/desktop, thương hiệu Ecolink, model và truy vấn chung. Lưu query, landing, click, impression, CTR, vị trí, canonical Google, tình trạng index. CrUX dùng p75 LCP/INP/CLS theo kỳ, thiết bị và cấp URL hoặc miền. Ghi trích dẫn AI khi có truy vấn, nguồn, thị trường, thiết bị, ảnh và giờ quan sát theo [hướng dẫn tìm kiếm AI](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

## Chạy lại

Dùng thư mục làm việc mới với dependencies đã cài, fixture đã lọc chỉ có các collection công khai, sổ mốc thời gian và uploads. Không dùng server/data thật. Mỗi bản ở một terminal. Thay tên và port bằng before 19660 hoặc final 19662. Node, Vite, tsc dùng dependency gốc, scripts/media có lockfile riêng.

```powershell
$name='final'
$port='19662'
node scripts/phase6-stage.mjs $name $fixture
if ($LASTEXITCODE) { throw 'Fixture chưa sẵn sàng' }
Set-Location "tmp/p6/$name"
$env:SITE_URL="http://127.0.0.1:$port"
$env:API_HOST='127.0.0.1'
$env:API_PORT=$port
npm.cmd ci --prefix scripts/media --ignore-scripts --include=optional
npm.cmd run lint
node ../../../node_modules/typescript/bin/tsc -b
node --test (Get-ChildItem server/*.test.js,src/lib/*.test.js).FullName
npm.cmd run build
node scripts/media/build.mjs
$env:NODE_ENV='production'
$preview=node server/index.js --preview | ConvertFrom-Json
node server/index.js --activate $preview.token
node server/index.js
```

Từ root, cài Python lxml, urllib3, Pillow, PyMuPDF. Đặt PLAYWRIGHT_MODULE đến index.mjs của playwright-core hoặc dùng bản đã cài. Dùng Chrome và Lighthouse 12.8.2 cài ở tmp/p6/tools. Lệnh live và sources có gọi mạng công khai. Tách khỏi kiểm tra CI. Kiểm tra trước sửa bằng phase6_verify.py before dự kiến báo 6 sai thứ tự hoặc thiếu ảnh. Các JSON đọc PDF bổ sung là bằng chứng theo phiên, giữ lại khi tạo lại bảng hoặc đối chiếu lại nếu SHA thay đổi.

```powershell
python -X utf8 scripts/phase6_audit.py live
python -X utf8 scripts/phase6_sources.py
python -X utf8 scripts/phase6_audit.py before
python -X utf8 scripts/phase6_audit.py after
python -X utf8 scripts/phase6_verify.py after
node scripts/phase6-ledger.mjs
node scripts/phase6-browser.mjs before
node scripts/phase6-browser.mjs after
node scripts/phase6-interactions.mjs
node scripts/phase6-lab.mjs before 19660
node scripts/phase6-lab.mjs after 19662
python -X utf8 scripts/phase6_report.py
python -X utf8 scripts/phase6_links.py
node scripts/phase6-checks.mjs
node scripts/audit_public_seo.mjs http://127.0.0.1:19662 --json tmp/p6/stage.json
```

Các lệnh verify và check dùng chung trong [runner](../scripts/deploy-phase6.sh). Công cụ phase6_release.py so XML với audit theo từng URL. Các tập before/after, XML và ảnh chụp nằm trong reports/phase6. Dùng git diff --name-only 7d4f911..HEAD để liệt kê từng tệp. Không đưa PDF, kho dữ liệu hay biến môi trường vào Git.

## Chờ phê duyệt triển khai

Chỉ dùng sau khi duyệt đúng SHA cuối của nhánh, kiểm tra CI không tự deploy ngoài ý muốn và đẩy nhánh có phê duyệt. Không dùng SHA ứng dụng riêng vì chưa có runner. Chạy bằng root trên VPS với biến PHASE6_SHA chứa đủ 40 ký tự của commit bàn giao. Runner đã kiểm tra cú pháp Bash. Chưa thử toàn trình trên Ubuntu/PM2.

```bash
(
set -euo pipefail
umask 077
cd /root/WebCloneFigma
release=${PHASE6_SHA:?Thieu SHA da duyet}
git fetch --no-tags origin refs/heads/seo-geo-phase6
test "$(git rev-parse FETCH_HEAD)" = "$release"
runner=$(mktemp /root/phase6.XXXXXXXX)
git show "$release:scripts/deploy-phase6.sh" > "$runner"
bash -n "$runner"
bash "$runner" "$release"
)
```

Bắt buộc HEAD đúng 7d4f911, chỉ cho phép khác biệt lockfile hiện có, kiểm tra PM2 webclonefigma, nginx, dung lượng, bản sao dưới /root/ecolink-phase6.*, SHA-256 và trích thử. Giữ riêng runtime, dist, upload, dữ liệu, ảnh, cấu hình và nguồn. Build tách biệt, chặn nếu danh sách thay đổi khác phạm vi, mất URL, đổi dữ liệu, lỗi kiểm thử. Dùng nhánh release từ hậu duệ đã kiểm tra. Không chạy migration sản phẩm của đợt trước. Sau khi chạy cần thấy PHASE6_OK cùng SHA và đường dẫn backup. Kiểm tra audit public, chạy lại lệnh live, so sánh từng ảnh, trang lỗi, FAQ, PDF và mobile.

Nếu có lỗi sau bước kích hoạt, trap gọi rollback. Nếu cần hoàn tác thủ công sau khi duyệt, đặt PHASE6_BACKUP là đúng thư mục đã ghi khi thành công rồi chạy lệnh dưới đây. Kiểm tra HEAD, số liệu, HTTP và sitemap sau khôi phục. Không bung đè toàn bộ server/data. Nếu HEAD hoặc journal không khớp, dừng để so thay đổi quản trị và chọn khôi phục theo trường.

```bash
cd /root/WebCloneFigma && bash scripts/deploy-phase6.sh --rollback "${PHASE6_BACKUP:?Thieu thu muc backup}"
```
