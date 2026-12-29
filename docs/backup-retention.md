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

Script deploy-phase6.sh trong commit mới lấy công cụ qua git show từ chính release đã ghim. Kiểm kê trước khi sao lưu, chỉ áp dụng trước build nếu thiếu dung lượng hoặc inode. Sau khi hoàn tất kiểm tra và tháo bẫy rollback, tạo dấu thành công và dọn. Lỗi dọn sau triển khai chỉ cảnh báo. File runner cũ hoặc commit H1 cũ không tự nhận thay đổi. Các lần phát hành sau phải kế thừa commit này và dùng runner tương ứng. Chạy riêng công cụ không đổi HEAD hay kích hoạt H1. Không cài lịch xóa ngoài quy trình deploy.

## G. Dự trù dung lượng

Các lần cũ có thể giữ cùng lúc runtime.tgz, source.tgz, verify, stage và previous-dist. Thư viện gốc đã được loại khỏi archive và liên kết vào stage. Bản mới cũng loại scripts/media/node_modules, được dựng lại từ lockfile. Chính sách duy trì khoảng dự phòng 1 GiB và 10% chi phí ước tính khi deploy. Mục tiêu 5 GiB trống được báo riêng. Nếu thiếu, xem SKIP và phần chưa xác minh trước khi quyết định nâng ổ.

Chưa chuyển uploads sang sao lưu gia tăng. Kho đối tượng theo checksum có thể giảm bản trùng, nhưng cần chứng minh khôi phục độc lập cho cả hai mốc, kiểm tra tham chiếu và giữ dữ liệu khi một phiên dọn bị gián đoạn. Tiếp tục dùng archive đầy đủ, không tạo hardlink cho dữ liệu chỉnh sửa, không chuyển ra dịch vụ khác.
