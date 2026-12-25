# Xác minh SEO/AEO/GEO Ecolink ngày 25/12/2026

## Kết luận triển khai

**Bản sửa mới chưa có trên production.** Local ở nhánh `seo-aeo-geo-phase2`, gồm `1f4b2dd` và `b3d122d`. Lúc kiểm tra, GitHub `main` ở `dbe21e8` và không có nhánh `seo-aeo-geo-phase2` trên remote (`git ls-remote`). Kết quả SSH do Ecolink gửi cho thấy VPS cũng ở `dbe21e8`, PM2 `webclonefigma` online và `package-lock.json` đã chỉnh sửa cục bộ. Tôi không có phiên SSH được xác thực để tự đọc VPS; thử SSH chỉ đọc trả `Permission denied (publickey,password)`.

## Bằng chứng từ production đang hoạt động

- Audit trực tiếp `https://eco-link.vn` bằng `node scripts/audit_public_seo.mjs`: 157 URL sitemap, 157 trang được đọc, 32 phát hiện: 1 High (`soft_404`: URL không tồn tại trả HTTP 200), 30 Medium (`orphan_in_initial_html`), 1 Medium (`trailing_slash_duplicate`). Xem [`reports/seo-production-2026-12-25.json`](../reports/seo-production-2026-12-25.json) và [`reports/seo-production-2026-12-25.csv`](../reports/seo-production-2026-12-25.csv). Script trả exit code 1 vì có lỗi High.
- HTML công khai `/giai-phau-benh` trả 200 với H1 `Thiết bị giải phẫu bệnh: xử lý mô, nhuộm và quét tiêu bản`. HTML có liên kết sản phẩm nhưng chưa có nhóm liên kết danh mục con mà bản local chuẩn bị.
- HTML công khai `/san-pham/may-xu-ly-mo` trả 200, H1 vẫn là `Máy xử lý mô`. FAQ là các câu chung như `Máy xử lý mô dùng để làm gì?` và `Tôi có thể xem thông số kỹ thuật ở đâu?`; chưa có FAQ B-PRO450 mới. HTML có liên kết sản phẩm liên quan nhưng chưa có liên kết bài viết liên quan.
- HTML công khai bài thông báo `/tin-tuc/thong-bao-thu-hoi-ban-cong-bo-tieu-chuan-ap-dung-thiet-bi-y-te-loai-a` trả 200. Bài này không có liên kết sản phẩm trong HTML; riêng bài thông báo không bắt buộc phải liên kết một sản phẩm không liên quan.

## Thay đổi đã commit ở local, chưa push

- Crawl/index: 404 thật cho URL không tồn tại, redirect 301 cho dấu gạch chéo cuối; giữ `noindex` cho Admin/tìm kiếm nội bộ.
- HTML ban đầu: thêm liên kết danh mục con, sản phẩm và bài viết phù hợp; H1 sản phẩm dùng model/hãng khi được xác minh và trùng khớp giữa HTML đầu, React, schema.
- Schema: nối `WebSite`, `Organization`, `WebPage`, `Product`; không tạo Offer, giá hoặc đánh giá giả.
- Nội dung sản phẩm: nguồn hãng dự phòng cho 27 hồ sơ thiếu nguồn ở baseline, model cho 6 thiết bị được xác minh, FAQ riêng cho 5 thiết bị ưu tiên; dữ liệu Admin nhập được ưu tiên.
- Admin: quản lý FAQ theo sản phẩm, cảnh báo trường SEO thiếu/trùng, một số trường biên tập bổ sung. Ảnh chính được ưu tiên tải, ảnh phụ tải trễ.
- Công cụ audit và báo cáo chi tiết ở [`docs/seo-aeo-geo-phase2-report.md`](seo-aeo-geo-phase2-report.md).

## Kiểm thử mã mới

- `npm run build`: đạt.
- `npm run lint`: đạt.
- `node --test server/*.test.js src/lib/*.test.js`: 33/33 đạt.
- Audit mã mới trên **dữ liệu local**: 58/58 URL đọc được, 0 Critical, 0 High, 6 Medium. Tập dữ liệu local khác production, nên không dùng 6 so với 32 để khẳng định hiệu quả sau triển khai. Xem [`reports/seo-phase2-local.json`](../reports/seo-phase2-local.json).

## Chưa hoàn thành hoặc chưa thể xác nhận

- Chưa có kết quả audit production **sau triển khai** vì chưa triển khai; chưa có bằng chứng lỗi 404/orphan đã hết trên website đang hoạt động.
- Chưa đọc được Search Console, trạng thái lập chỉ mục, CTR, thứ hạng, lượt hiển thị AI hay Core Web Vitals thật. Không có bảo đảm hiển thị trong AI Overviews.
- Cần xác minh 7 model/SKU chưa đủ thông tin, 25 tài liệu PDF còn thiếu, FAQ riêng cho 47 sản phẩm còn lại và quyền công bố nguồn/ảnh. Không tự tạo thông số, giá hay đánh giá.
- Chưa kiểm tra luồng Admin có đăng nhập và gửi form thật trên production bằng bản mới.

## Quy trình triển khai an toàn sau khi Ecolink phê duyệt

1. Từ máy phát triển, kiểm tra nhánh sạch, push nhánh review `seo-aeo-geo-phase2`, tạo PR và duyệt. Chỉ merge vào `main` sau khi rà soát diff; không copy `server/data` hoặc `public/uploads` từ local. Khi merge dạng squash, commit trên `main` sẽ có ID khác `b3d122d`.

   ```bash
   git switch seo-aeo-geo-phase2
   git status --short
   git push -u origin seo-aeo-geo-phase2
   ```

2. Trên VPS, ghi lại `git rev-parse HEAD` và `git status --short`; hiện `package-lock.json` đang có thay đổi cục bộ. Sao lưu `server/data`, `public/uploads` và cấu hình riêng. Kiểm tra file backup bằng `tar -tzf`. Không dùng `git reset --hard`, `git clean`, script seed, hoặc ghi đè dữ liệu runtime.

   ```bash
   cd /root/WebCloneFigma
   git rev-parse HEAD > /root/ecolink-predeploy-commit.txt
   git status --short
   backup="/root/ecolink-runtime-$(date +%Y%m%d-%H%M%S).tar.gz"
   tar -czf "$backup" -C /root/WebCloneFigma server/data public/uploads
   tar -tzf "$backup" > /dev/null
   ```

3. Kiểm tra `git fetch origin main`, `git diff --name-only HEAD origin/main` và xác nhận tập file sắp cập nhật. Dùng `git pull --ff-only origin main`. Nếu Git báo xung đột với `package-lock.json` hoặc bất kỳ file nào, dừng và xử lý riêng; không xóa thay đổi cục bộ.

   ```bash
   git fetch origin main
   git diff --name-only HEAD origin/main
   git pull --ff-only origin main
   test "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)"
   ```

4. Chạy `npm run build`, `npm run lint`, `node --test server/*.test.js src/lib/*.test.js`; chỉ khi đạt mới `pm2 restart webclonefigma`. Ghi lại `git rev-parse --short HEAD`, `pm2 status webclonefigma` và mã commit trên GitHub `main` để so khớp.

   ```bash
   npm run build && npm run lint && node --test server/*.test.js src/lib/*.test.js && pm2 restart webclonefigma
   git rev-parse --short HEAD
   pm2 status webclonefigma
   ```

5. Kiểm tra HTML thật của `/giai-phau-benh`, `/san-pham/may-xu-ly-mo`, một bài viết, một URL không tồn tại, URL có dấu `/` cuối, sitemap, robots, ảnh, tìm kiếm, liên hệ và báo giá. Chạy lại `node scripts/audit_public_seo.mjs https://eco-link.vn --json /root/seo-after.json --csv /root/seo-after.csv` trên VPS. So cùng tập 157 URL với báo cáo trước triển khai; nếu tập URL thay đổi, ghi rõ nguyên nhân.
6. Nếu lỗi nghiêm trọng, quay về commit cũ đã ghi và build/restart lại ứng dụng; giữ nguyên `server/data` và `public/uploads`. Chỉ khôi phục backup dữ liệu khi chứng minh dữ liệu bị ảnh hưởng.

   ```bash
   cd /root/WebCloneFigma
   git switch --detach "$(cat /root/ecolink-predeploy-commit.txt)" && npm run build && pm2 restart webclonefigma
   ```

   Nếu Git từ chối chuyển commit do file cục bộ, dừng lại và kiểm tra thay đổi; không dùng `reset --hard`.

Nhiệm vụ Ecolink cung cấp yêu cầu **không triển khai production trước khi kiểm thử và được phê duyệt** (mục 15). Báo cáo này là điểm dừng kiểm tra trước triển khai, không phải nghiệm thu production sau triển khai.
