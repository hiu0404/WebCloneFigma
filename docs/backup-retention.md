# Quản lý bản sao lưu triển khai Ecolink

## A. Dung lượng VPS

Log H1 lần gần nhất ghi 2.134.728 KiB trống, cần 2.595.763 KiB, thiếu 461.035 KiB. Đây là số liệu lịch sử. Dùng SPACE_BEFORE và SPACE_AFTER để đối chiếu số byte cùng số inode thực tế của lần dọn. BACKUP_AFTER tách dung lượng giảm của các thư mục đã kiểm kê khỏi thay đổi dung lượng trống toàn hệ thống. Dung lượng thư mục có thể bao gồm mục chưa xác định. Không cộng dồn kích thước các thư mục con vào thư mục cha.

## B. Bản đã xóa

Chỉ tính sự kiện REMOVED. DELETE_START ghi ý định trước khi xóa. DRY_RUN ghi kế hoạch, chưa phải kết quả. Chương trình dùng khóa /root/.ecolink-phase3.lock và xác minh lại đường dẫn, thiết bị, mount, tiến trình cùng dấu vết thay đổi trước từng lần dọn. Không dọn cache hệ thống, log, file runner hay backup thủ công. Các lần thất bại và rollback không có chuỗi xác nhận đầy đủ được giữ nguyên, kể cả file tạm có thể còn bên trong.

## C. Bản giữ lại

- Lần theo nhánh release hiện tại tới nhánh trước và xác minh commit Git, runner, mã nguồn, checksum, các tệp đã giải nén và previous-dist. Thời gian ghi file release chỉ để tham khảo. Dừng chuỗi khi thiếu bằng chứng. Các bản cũ không còn khớp định dạng được kiểm kê và giữ lại.
- Cờ journal_ok kiểm tra sổ thay đổi SEO mà runner sẽ dùng ở từng bước. Bước đầu đọc sổ đang chạy. Bước tiếp theo dùng bản sổ sẽ được khôi phục từ bước trước. Không thử khôi phục trên máy đang phục vụ khách hàng. Chạy thử ghi các báo cáo riêng có tiền tố dry-run- để giữ số liệu lần dọn trước.
- Mặc định ECOLINK_BACKUP_KEEP=2. Số nhỏ hơn 2 bị từ chối. Nếu không có đủ bản rollback liên tiếp được xác minh thì không dọn. Không chạy rollback trên production để thử.
- Hai bản giữ lại có archive riêng. Có thể dọn stage nếu các tệp khớp nguồn Git, dữ liệu hoặc đầu ra đã nhận diện và runner không dùng nó để rollback. Không xóa verify của các bản được bảo vệ. Với bản cũ có dữ liệu riêng, giữ kho lưu và chỉ dọn các phần tạm đã chứng minh trùng khớp. Đối với bản hết hạn đủ điều kiện, hai sổ phiên bản SEO lịch sử được giữ riêng, so sánh byte trước khi xóa. Không xóa bản chứa dữ liệu CMS hoặc ảnh chưa xác minh.
- ROLLBACK_STEP in lệnh theo đúng release, chế độ và thư mục. Chỉ dùng khi thực sự cần khôi phục. Kiểm tra HEAD khớp ONLY_IF_HEAD và tình trạng CMS trước mỗi bước. Bước 2 chỉ áp dụng sau khi bước 1 thành công. Cơ chế gốc cần các commit, nhánh Git và thư viện cài trên máy. Hai archive độc lập không phải là bản khôi phục toàn VPS sau mất ổ.

## D. Dữ liệu website

Báo cáo riêng tại /root/.ecolink-retention-reports, thư mục 0700. inventory.json chứa kiểm kê thư mục, file lớn, archive, runner, cron và timer. plan.json chứa trạng thái từng bản. before.json và after.json có số file, byte, bản ghi JSON và checksum. summary.json tổng hợp kiểm tra. audit.jsonl xoay vòng ở 2 MiB, giữ thêm một file log trước. Không công bố các file riêng hoặc dữ liệu đăng nhập. Nếu có thay đổi trong khoảng dọn, so sánh hai manifest và nhật ký quản trị trên máy. Không tự hoàn tác hay kết luận tác nhân thay đổi chỉ dựa vào checksum.

## E. Kiểm tra website

Kiểm tra PM2, Nginx, Express, HTTP, HTTPS, sitemap, robots, trang chủ, danh mục, chi tiết, API, ảnh chính/phụ, PDF, trang quản trị công khai và đường dẫn tìm kiếm. Kiểm tra mẫu canonical, Open Graph và JSON-LD. Phép kiểm tra HTTP của trang tìm kiếm không đo thứ hạng sau khi React chạy. Kết quả HEALTH_BEFORE và HEALTH_AFTER phải khớp. Không đăng nhập quản trị, gửi biểu mẫu hoặc khởi động lại dịch vụ.

## F. Vận hành

RETENTION_STATUS hiển thị số mốc rollback đã xác minh và kiểm tra hook trong scripts/deploy-phase6.sh tại thư mục website. post_deploy_hook cho biết có lệnh gọi trong runner tại chỗ. post_deploy_marker cho biết có dấu xác nhận trên backup đầu chuỗi. Khi chạy công cụ độc lập, số mốc có thể bằng 2 trong khi cả hai cờ vẫn là false. Script lấy từ commit phát hành tương lai có thể khác runner tại chỗ.

Tar của dự án dùng `-C /etc nginx`, nên tên thành viên bắt đầu bằng nginx/. Bộ đọc chuẩn hóa sang etc/nginx/ trong bộ nhớ, chỉ chấp nhận đích liên kết thuộc vùng cấu hình Nginx hoặc thư mục mô-đun được duyệt. Các thành viên trùng, liên kết cứng, đường dẫn thoát khỏi vùng cho phép và tệp đặc biệt đều bị từ chối. Dung lượng tổng tính inode chung một lần và vẫn được đối chiếu với thay đổi dung lượng trống thực tế.

Khi đang đứng tại /root/WebCloneFigma trên bản có công cụ, kiểm tra bằng `bash scripts/cleanup-deploy-backups.sh --dry-run --keep 2`. Áp dụng bằng `bash scripts/cleanup-deploy-backups.sh --apply --keep 2`. Với phiên bản cũ dùng đường dẫn TOOLS in ra khi chạy bộ công cụ độc lập và thay scripts/ bằng đường dẫn thư mục đó. --apply luôn lập kế hoạch trước khi xóa. Không gọi trực tiếp tùy chọn nội bộ --locked hay --deployed.

Từ đợt bảo trì sau ff05a9b, dùng `/root/.ecolink-ops/deploy --check SHA_HIEN_TAI SHA_MOI` trước khi phát hành. Đường dẫn này được cài bởi scripts/maintenance-retention.sh trong phiên SSH. Lệnh kiểm tra đọc runner trực tiếp từ commit mới. Khi được phép triển khai bản thông thường, dùng cùng hai SHA đủ 40 ký tự với `--deploy`. Bản có migration riêng cần bổ sung chế độ được kiểm thử cho migration đó. Không triển khai lại H1 chỉ để kích hoạt bảo trì.

Runner kiểm kê trước build và dừng nếu thiếu dung lượng hoặc inode. Bước dọn trong deploy chỉ chạy sau khi kiểm tra công khai đạt và tháo bẫy rollback. Lỗi dọn được ghi riêng, không đảo ngược bản đã phát hành. DEPLOY_ENTRY_READY chỉ chứng minh lệnh dùng cho lần tiếp theo đã cài. POST_DEPLOY_RETENTION kèm RETENTION_AUTOMATIC_OK trong log mới chứng minh lần phát hành đó đã tự dọn và đủ số mốc. Không cài cron, không can thiệp runner cũ gọi trực tiếp.

### Xác minh và dọn dữ liệu lịch sử

- Hai bản đầu chuỗi được kiểm tra nội dung source.tgz với từng blob Git, cấu hình, mã PM2, gói Node, nhánh, sổ SEO, thư mục bản dựng và kế hoạch Leica khi có. Khôi phục mẫu 5 tệp JSON và dist/index.html trong thư mục tạm riêng. Không dừng dịch vụ và không thử chuyển nhánh thật. Đối chiếu đích từng symlink Nginx với máy chủ, không đi qua symlink trung gian hoặc chấp nhận đích cho phép người khác ghi.
- PDF ở 421f83c dùng runtime.tar.gz và checksums, thiếu bằng chứng ràng buộc thư mục với bản phát hành nên giữ. Phase 3, FAQ, Phase 4 và catalog-docs dùng scripts/deploy-*.sh tại commit ghi trong release, nhánh không có hậu tố ngẫu nhiên và runtime.sha256. Phase 5 dùng docs/seo-geo-phase5-deploy.md. Phase 5.1 tới Bio4 dùng từng phiên bản scripts/deploy-phase51.sh. Phase 6 dùng scripts/deploy-phase6.sh. Không tự quy kết trạng thái thành công cho lần dừng ở staging hoặc đã rollback.
- Nếu chưa chứng minh được phép xóa toàn bộ, chỉ gỡ cây con stage khớp Git hoặc bản lưu runtime và phần verify trùng hoàn toàn với archive của các bản cũ đủ điều kiện. Luôn giữ lại thư mục thủ công và phần chưa rõ nguồn gốc. Dữ liệu có trên máy nhưng vắng ở hai mốc vẫn được coi là cần bảo vệ. Không dùng tên tệp, số lần xuất hiện hay mốc thời gian làm căn cứ duy nhất.
- `hardlinks.json` lưu device, inode, số tên liên kết, đường dẫn và số byte cấp phát. Quy trình deploy thường chỉ xét các hardlink trong stage khi mọi tên của inode nằm trọn trong cùng cây đã kiểm chứng. Hai bản được giữ lại luôn được bảo vệ toàn bộ, kể cả stage. Xem BACKUP_AFTER để biết số byte thu hồi và biến động dung lượng trống riêng biệt. DEPLOY_SPACE dùng dữ liệu máy thật và commit ứng viên, cần đo lại khi đổi commit.

### Lượt thu gọn lịch sử riêng cho bản 0047fe8

`maintenance-retention.sh` kiểm tra đúng nhánh, commit, bộ công cụ và toàn bộ 50 kiểm thử Linux. Chế độ `--compact-history` dùng khóa độc quyền, chỉ chạy riêng, không chạy trong hook deploy. Hai bản `5LTtdU7B` và `xdxmbpOo` phải qua kiểm tra theo đúng thứ tự. Khi đã có ít nhất 8 GiB trống thì bỏ qua thao tác dọn.

1. Kiểm kê 19 thư mục đã ghi nhận, xác minh nguồn gốc Git, trạng thái, tệp nén và bản dựng. Giữ các lần rollback, bản không rõ nguồn gốc, bản đang được dùng và mọi dữ liệu thiếu đối chứng. Không dùng tên thư mục để kết luận có thể xóa.
2. Chỉ gỡ bản sao trong các cây được chỉ định khi có bằng chứng trùng nội dung từ runtime tương ứng, Git hoặc cả hai bản giữ lại đối với thư viện media. Với hardlink, toàn bộ tên của inode phải cùng đủ điều kiện, khớp kiểm kê trên cùng thiết bị và số liên kết tại thời điểm gỡ. Nếu kiểm kê lỗi, giữ các nhóm đó. Dự toán đếm số khối đĩa một lần cho mỗi inode.
3. Với bản cũ có `previous-dist` khớp đầy đủ cả danh sách và SHA-256 của `dist/` trong runtime, đổi tên cây vào `retired-dist/tree` trước khi gỡ bản sao. Nếu một tệp bị chặn thì giữ cả cây và các nhóm liên kết liên quan. Các bản đã thu gọn là bản lưu, không dùng trực tiếp lệnh rollback cũ. Khi cần phục hồi bản dựng cũ, đối chiếu SHA-256 theo `retired-dist/restore.json` và đọc riêng các tệp thường dưới `dist/` hoặc `./dist/` trong runtime vào thư mục trống biệt lập. Không giải nén đè website. Nếu gián đoạn, giữ phần còn lại để rà soát cùng nhật ký `compact-*.json`.
4. Nếu vẫn dưới 8 GiB và còn trên 1 GiB, công cụ thử gom nguồn của các bản vừa thu gọn vào `/root/ecolink-source-bundle.*/source.bundle`. Chỉ thay tệp nguồn sau khi nhập gói vào kho Git bare trống, chạy fsck, tái tạo archive khớp từng byte và có lợi về dung lượng. Giữ toàn bộ runtime, bản vá, cấu hình, dữ liệu quản trị và các tệp nguồn không khớp. Giữ gói cùng `manifest.json` và các phiếu `retired-dist/source.json` lâu dài. Cần giữ cả gói này khi sao chép bộ lưu lịch sử ra ngoài VPS.
5. Để phục hồi nguồn, kiểm SHA-256 của gói, tạo kho bare trống riêng, chạy `git bundle verify` rồi `git bundle unbundle` với đường dẫn tuyệt đối trong kho đó. Dùng `git archive --format=tar.gz <old>` ghi ra tệp mới ngoài website và đối chiếu SHA-256 gốc trong phiếu. Dùng cùng phiên bản Git và gzip nếu phiên bản khác tạo ra luồng nén khác.
6. `COMPACT_SPACE` đo dung lượng trống và phần còn thiếu sau khi dọn. `RETENTION_VERIFIED_2` xác nhận hai mốc được bảo vệ, không tự xác nhận đạt mục tiêu dung lượng. Nhật ký chi tiết trên VPS có thể chứa đường dẫn nội bộ, không chia sẻ nguyên tệp.

## G. Dự trù dung lượng

Các lần cũ có thể giữ cùng lúc runtime.tgz, source.tgz, verify, stage và previous-dist. Thư viện gốc đã được loại khỏi archive và liên kết vào stage. Bản mới cũng loại scripts/media/node_modules, được dựng lại từ lockfile. Chính sách duy trì khoảng dự phòng 1 GiB và 10% chi phí ước tính khi deploy. Mục tiêu 5 GiB trống được báo riêng. Nếu thiếu, xem SKIP và phần chưa xác minh trước khi quyết định nâng ổ.

Chưa chuyển uploads sang sao lưu gia tăng. Kho đối tượng theo checksum có thể giảm bản trùng, nhưng cần chứng minh khôi phục độc lập cho cả hai mốc, kiểm tra tham chiếu và giữ dữ liệu khi một phiên dọn bị gián đoạn. Tiếp tục dùng archive đầy đủ, không tạo hardlink cho dữ liệu chỉnh sửa, không chuyển ra dịch vụ khác.
