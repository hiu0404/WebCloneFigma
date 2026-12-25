# Triển khai và quay lui Phase 4

**Đã kiểm thử local. Chưa phê duyệt hoặc triển khai Phase 4 trên VPS.** Nhánh local là `seo-geo-phase4`. Bản hiện hành được bàn giao dưới commit `7b264b3159392e350a5a47a85a05bec615d28f0f`. Cần đọc lại HEAD thực tế trên VPS trước khi chuyển. Không ghi production trong khi duyệt.

## Sau khi được duyệt

1. Xác nhận GitHub có đúng commit được duyệt trên nhánh phát hành và quyền push đã được cấp. Kiểm tra cấu hình tự động triển khai trong GitHub trước khi push. Repo local không có workflow triển khai được theo dõi.
2. Kiểm tra checkout, dung lượng, PM2, Nginx và chứng chỉ theo môi trường thực tế. Script [deploy-phase4.sh](../scripts/deploy-phase4.sh) dùng đường dẫn `/root/WebCloneFigma`, tiến trình `webclonefigma`, cổng thử chỉ loopback 18294 và điểm xuất phát `7b264b3`. Dừng nếu môi trường thực chạy ở commit khác. Không sửa Nginx, DNS, khóa SSH hoặc PM2 dump.
3. Trong phiên SSH đã mở, dùng khối lệnh sau khi thay chuỗi `COMMIT_DA_DUYET` bằng SHA 40 ký tự. Lệnh ghim nhánh tải về vào đúng commit.

```bash
cd /root/WebCloneFigma && (
  set -euo pipefail
  rev=COMMIT_DA_DUYET
  git fetch origin seo-geo-phase4
  test "$(git rev-parse FETCH_HEAD)" = "$rev"
  git show "${rev}:scripts/deploy-phase4.sh" | bash -s -- "$rev"
)
```

Script bảo toàn diff lockfile và toàn bộ dữ liệu gốc. Backup nằm trong thư mục hạn chế quyền `/root/ecolink-phase4.*`, gồm mã nguồn, dist cũ, lockfile và diff, dữ liệu runtime, ảnh, cấu hình môi trường, Nginx và PM2. Script kiểm tra archive, so checksum trước bước chuyển và các đường dẫn gốc sau bước chuyển. Nếu người quản trị lưu thay đổi trong lúc dựng, kiểm tra trước bước chuyển dừng để tránh phát hành dựa trên bản sao đã cũ.

Các sửa chữa mặc định áp dụng lúc đọc, theo ID và giá trị cũ đã xác minh. **Danh sách trường Phase 4 sẽ ghi vào JSON production trống**. Khi vận hành, quản trị viên có thể cập nhật tên, ảnh, URL tài liệu, model, FAQ và mô tả danh mục qua giao diện.

Build, lint và test chạy trong thư mục tách biệt. Công cụ WebP dùng lockfile riêng. Gói npm cho Sharp phải tải được từ registry. Bản dựng thử trên VPS dùng Express chỉ lắng nghe ở loopback, một bản sao danh mục và ảnh, cùng kiểm tra HTTP trước khi chuyển. Sau khi chuyển, script đối chiếu entry asset, 157 URL hiện hành theo sitemap đã sao lưu, trang quản trị công khai, model mẫu, trang 404 và 19 WebP. Kết quả cuối thành công in `PHASE4_OK` kèm commit, asset và vị trí backup. Trường hợp môi trường đang dùng model khác hoặc đã đổi nội dung kiểm thử, xem báo cáo và duyệt lại kỳ vọng trước khi thử tiếp.

## Rollback

Script thử quay lui tự động nếu có lỗi sau khi chuyển. Khi đối chiếu thủ công thấy lỗi nghiêm trọng và cần quay lui từ bản đã chạy thành công, dùng thư mục backup đã được in ra và script của chính bản phát hành.

```bash
cd /root/WebCloneFigma && (
  set -euo pipefail
  backup=/root/ecolink-phase4.THU_MUC_DA_IN
  bash scripts/deploy-phase4.sh --rollback "$backup"
)
```

Đối chiếu `PHASE4_ROLLBACK_OK`, HEAD cũ, asset cũ, tình trạng PM2 và trang công khai. Quy trình đổi lại mã cùng dist và giữ các lượt chỉnh sửa dữ liệu runtime phát sinh. Nếu quay lui tự động thất bại, kiểm tra log và trạng thái thư mục trước mọi thao tác khôi phục. Bản archive chỉ dùng để phục hồi có chọn lọc.

## Kiểm tra sau phát hành

- Đọc report đã tạo trong thư mục backup. Chạy `node scripts/audit_public_seo.mjs https://eco-link.vn --json [đường dẫn]` và `python scripts/audit_phase4.py https://eco-link.vn [đường dẫn JSON] --external` với Python đã có requests và lxml. Dùng Chrome và `node scripts/audit-phase4-browser.mjs [JSON audit SEO] [tiền tố báo cáo]`.
- Đối chiếu URL hiện hành, trạng thái index, HTTP, tên sản phẩm, FAQ, ảnh, tệp tải và liên kết danh mục chính. Mở trang quản trị và kiểm tra chức năng trên môi trường đã được phép. Chỉ dùng luồng kiểm thử ghi dữ liệu trên bản thử biệt lập.
- Sau 7 và 28 ngày tính từ lúc triển khai, dùng Google Search Console của đúng property để so hai khoảng thời gian hoàn chỉnh bằng nhau. Lọc theo truy vấn máy dán lam kính, máy dán lamen tự động, B-PRO450, VitroStainer 42 và các danh mục ưu tiên. Ghi clicks, impressions, CTR, vị trí, URL đích và canonical Google chọn ở mẫu kiểm tra. Tách kết quả theo thiết bị và theo dõi báo cáo Core Web Vitals nếu có dữ liệu.
- Nếu nhìn thấy AI Overview dẫn tới Ecolink, lưu đúng truy vấn, thời điểm, khu vực/ngôn ngữ, thiết bị và URL được dẫn. Dùng ảnh chụp phiên tìm kiếm làm bằng chứng.
