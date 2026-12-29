# Phạm vi thay đổi Phase 6.1

[Báo cáo tổng hợp](../../docs/seo-geo-phase61.md)

## Cách kiểm tra lại

1. Tạo hai thư mục thử nghiệm từ commit 1614d65 và commit Phase 6.1. Dùng cùng dữ liệu công khai đã loại bỏ tài khoản và bí mật. Bộ thử dùng tmp/p6/final và tmp/p61/optimized. Không ghi fixture lên VPS.
2. Cài các phụ thuộc đã khóa. Chạy TypeScript, ESLint, node --test cho server và src/lib, rồi Vite build. Trong bản sau, chạy scripts/media/build.mjs và scripts/media/variants.mjs theo thứ tự, lưu đầu ra bước cuối vào tmp/p61/inventory.json. Script phase61-media.mjs so khớp ảnh và dữ liệu giữa hai thư mục.
3. Khởi chạy Express với NODE_ENV=production, API_HOST=127.0.0.1, SITE_URL và API_PORT tương ứng 19662 và 19663. Không dùng ngày của loopback làm ngày cập nhật public. Bộ đo dùng Lighthouse 12.8.2 và chrome-launcher trong tmp/p6/tools, Chrome headless và PLAYWRIGHT_MODULE trỏ tới playwright-core/index.mjs.
4. Đặt báo cáo cũ sang thư mục lưu riêng trước khi đo mới vì script khôi phục lượt đang chạy theo tên tệp. Chạy node scripts/phase61-lab.mjs before 19662, rồi after 19663. Chỉ dùng news 19663 khi đo lại thay đổi riêng trang Tin tức. Chạy node scripts/phase61-report.mjs để tổng hợp. Không so trực tiếp điểm của Chrome khác phiên bản.
5. Dùng python -X utf8 scripts/phase61_verify.py live before after và scripts/phase61_sources.py cho dữ liệu công khai. Script phase61-headers.mjs --live đo cache và nén. Script phase61-observe.mjs kiểm tra trên Chrome. Chạy phase6-browser.mjs trước với before, sau với after và thêm --phase61. Chạy phase6-interactions.mjs, phase6-ledger.mjs và phase6-checks.mjs với --phase61. Bộ ledger cần thêm bản đối chứng 7d4f911 ở tmp/p6/before. Xem scripts/deploy-phase6.sh để biết các cổng kiểm tra phát hành.

## Mã và tài liệu

- `docs/seo-geo-phase61.md`
- `scripts/deploy-phase6.sh`
- `scripts/media/variants.mjs`
- `scripts/phase6-browser.mjs`
- `scripts/phase6-checks.mjs`
- `scripts/phase6-interactions.mjs`
- `scripts/phase6-ledger.mjs`
- `scripts/phase61-headers.mjs`
- `scripts/phase61-lab.mjs`
- `scripts/phase61-media.mjs`
- `scripts/phase61-observe.mjs`
- `scripts/phase61-report.mjs`
- `scripts/phase61_sources.py`
- `scripts/phase61_verify.py`
- `server/delivery.js`
- `server/delivery.test.js`
- `server/index.js`
- `src/App.tsx`
- `src/components/FigmaImage.tsx`
- `src/components/Header/Header.tsx`
- `src/lib/responsive.ts`
- `src/pages/EquipmentCatalogPage.tsx`
- `src/pages/HomePage.tsx`
- `src/pages/NewsDetailPage.tsx`
- `src/pages/NewsPage.module.css`
- `src/pages/NewsPage.tsx`
- `src/pages/ProductDetailPage.tsx`
- `src/services/brandService.ts`
- `vite.config.ts`

## Báo cáo và bằng chứng

- `reports/phase61/after.json`
- `reports/phase61/before.json`
- `reports/phase61/files.md`
- `reports/phase61/headers.json`
- `reports/phase61/intermediate.json`
- `reports/phase61/media.json`
- `reports/phase61/medians.csv`
- `reports/phase61/news.json`
- `reports/phase61/observe.json`
- `reports/phase61/performance.md`
- `reports/phase61/seo/after-1366-ban-phau-tich-benh-pham.jpg`
- `reports/phase61/seo/after-360-ban-phau-tich-benh-pham.jpg`
- `reports/phase61/seo/after-390-ban-phau-tich-benh-pham.jpg`
- `reports/phase61/seo/after-390-benh-truyen-nhiem.jpg`
- `reports/phase61/seo/after-390-laminating-machine.jpg`
- `reports/phase61/seo/after-390-may-in-ma-vach-cassette-uc-160.jpg`
- `reports/phase61/seo/after-390-tin-tuc-page=8.jpg`
- `reports/phase61/seo/after-768-ban-phau-tich-benh-pham.jpg`
- `reports/phase61/seo/after-browser.json`
- `reports/phase61/seo/after-http.json`
- `reports/phase61/seo/after-images.json`
- `reports/phase61/seo/after-table.jpg`
- `reports/phase61/seo/after-tt130.xml`
- `reports/phase61/seo/after.json`
- `reports/phase61/seo/before-browser.json`
- `reports/phase61/seo/before-http.json`
- `reports/phase61/seo/before-images.json`
- `reports/phase61/seo/before-tt130.xml`
- `reports/phase61/seo/before.json`
- `reports/phase61/seo/categories.csv`
- `reports/phase61/seo/checks.json`
- `reports/phase61/seo/faq.csv`
- `reports/phase61/seo/history.csv`
- `reports/phase61/seo/http-history.json`
- `reports/phase61/seo/images.csv`
- `reports/phase61/seo/interactions.json`
- `reports/phase61/seo/lastmod.json`
- `reports/phase61/seo/live-http.json`
- `reports/phase61/seo/live-images.json`
- `reports/phase61/seo/live-tt130.xml`
- `reports/phase61/seo/live.json`
- `reports/phase61/seo/metrics.json`
- `reports/phase61/seo/products.csv`
- `reports/phase61/seo/reconciliation.csv`
- `reports/phase61/seo/references.json`
- `reports/phase61/seo/share-preview.jpg`
- `reports/phase61/seo/urls.csv`
- `reports/phase61/summary.json`
- `reports/phase61/verification.json`
