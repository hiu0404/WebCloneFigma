# Phase 5 · Kế hoạch triển khai và hoàn tác

**Chưa phê duyệt, chưa chạy trên VPS.** Chỉ áp dụng khi chủ website duyệt đúng commit, cách chuyển mã lên VPS và khoảng bảo trì. Không tự push. Có thể chuyển bằng git bundle từ nhánh cục bộ sau khi duyệt, kiểm tra SHA-256 ở cả hai đầu và dùng `git bundle verify`. Nếu dùng GitHub, kiểm tra lại trigger và quyền trước khi push. Không có workflow GitHub Actions trong cây đã xem. Cần kiểm tra webhook ngoài repo.

## 1. Điều kiện đầu vào

Theo script triển khai hiện có, dự kiến thư mục `/root/WebCloneFigma`, ứng dụng PM2 `webclonefigma` và Nginx. Kiểm tra thực tế trước khi làm. Xác nhận cổng Express từ cấu hình đang chạy, không in biến môi trường. Không cung cấp mật khẩu, khóa, cookie, recovery code hoặc bản sao dữ liệu cho bên ngoài. Các biến RELEASE, PREDECESSOR, LOOPBACK do người triển khai đặt bằng SHA đủ 40 ký tự đã duyệt, HEAD hiện hành đã đối chiếu và địa chỉ loopback thực tế. Hướng dẫn dưới đây áp dụng cho lần phát hành đầu từ nền 438776b. Dừng nếu HEAD khác và đánh giá lại thay đổi giữa hai bản.

Chạy từng phần trong cùng Bash có kiểm soát. Bước đầu chỉ xem. Kiểm tra dung lượng đủ cho bản nén, bản giải thử, thư mục build, dist cũ và ảnh. Kiểm tra đường dẫn thật của dữ liệu, ảnh, volume, quyền ghi, PM2 cwd và entry point, cấu hình CDN, đồng hồ UTC/NTP, khóa bảo trì và quyền khôi phục. Nếu có symlink dữ liệu hoặc thay đổi ngoài lockfile, giữ nguyên và chuẩn bị thư mục phát hành riêng với quản trị VPS. Không dùng reset, clean, force hay ghi đè lockfile.

```bash
cd /root/WebCloneFigma || exit 1
set -euo pipefail
git status --short --branch
git rev-parse HEAD
git diff --stat -- package-lock.json
df -h .
du -sh server/data public/uploads dist
date -u
nginx -t
node -e '
const list=JSON.parse(require("child_process").execFileSync("pm2",["jlist"],{encoding:"utf8"})).filter(x=>x.name==="webclonefigma")
if(!list.length||list.some(p=>p.pm2_env.status!=="online"||p.pm2_env.pm_cwd!==process.cwd())) process.exit(1)
console.log("PM2 workers",list.length)'
```

## 2. Sao lưu và kiểm chứng

Chỉ tiếp tục sau duyệt và khi commit đã có trên VPS. Tạm khóa ghi quản trị và gửi biểu mẫu tại tầng vận hành trong cửa sổ bảo trì có thông báo, chờ yêu cầu đang xử lý kết thúc. Không khóa GET dùng để lấy bản trước. Trong trường hợp không thể khóa ghi, hoãn chuyển bản. Lưu thư mục B ngoài webroot với quyền 700 và bản sao mã hóa theo quy định của chủ hệ thống. Các tệp PM2 và cấu hình có bí mật.

```bash
test -n "$RELEASE"
[[ "$RELEASE" =~ ^[a-f0-9]{40}$ && "$PREDECESSOR" =~ ^[a-f0-9]{40}$ ]]
[[ "$LOOPBACK" =~ ^http://127\.0\.0\.1:[0-9]+$ ]]
test "$(git rev-parse HEAD)" = "$PREDECESSOR"
test "$(git rev-parse --verify '438776b^{commit}')" = "$PREDECESSOR"
test "$(git rev-parse "$RELEASE^{commit}")" = "$RELEASE"
git merge-base --is-ancestor "$PREDECESSOR" "$RELEASE"
git diff --quiet "$PREDECESSOR" "$RELEASE" -- package.json package-lock.json server/data public/uploads .env .env.local
git diff --cached --quiet
git diff --quiet HEAD -- . ':(exclude)package-lock.json'
test -s server/data/admin-auth.json
test -s .env.local
test -s dist/index.html
test -d public/uploads
test ! -L public/uploads
test ! -L server/data
test ! -e server/data/public-revisions.json.lock
test ! -e server/data/public-revisions.json
test ! -e server/data/release-revisions.json
test -x node_modules/.bin/vite
umask 077
exec 9>/root/.ecolink-phase3.lock
flock -n 9
B=$(mktemp -d /root/ecolink-phase5.XXXXXXXX)
printf '%s\n' "$B"
git rev-parse HEAD > "$B/previous"
git branch --show-current > "$B/branch"
test -s "$B/branch"
printf '%s\n' "$RELEASE" > "$B/release"
git status --porcelain > "$B/status"
git diff --binary HEAD > "$B/working.patch"
git archive --format=tar.gz HEAD > "$B/source.tgz"
pm2 jlist > "$B/pm2.json"
if test -f /root/.pm2/dump.pm2; then cp -p /root/.pm2/dump.pm2 "$B/"; fi
tar --exclude=./.git --exclude=./node_modules -czf "$B/runtime.tgz" . -C /etc nginx
tar -tzf "$B/runtime.tgz" > "$B/archive-list"
tar -tzf "$B/source.tgz" >/dev/null
sha256sum "$B/runtime.tgz" "$B/source.tgz" > "$B/archive.sha256"
sha256sum -c "$B/archive.sha256"
find server/data public/uploads -type f -print0 | sort -z | xargs -0 -r sha256sum > "$B/state.sha256"
sha256sum package-lock.json .env.local > "$B/locked.sha256"
mkdir "$B/verify"
tar -xzf "$B/runtime.tgz" -C "$B/verify" ./server/data ./public/uploads ./.env.local ./package-lock.json ./dist
(cd "$B/verify" && sha256sum --quiet -c "$B/state.sha256" && sha256sum --quiet -c "$B/locked.sha256")
```

Ghi nhận cả cấu hình ngoài repo mà PM2 hoặc Nginx tham chiếu nếu có, không dereference đường dẫn ngoài phạm vi đã duyệt. Không tiếp tục nếu kiểm tra khôi phục thất bại. Giữ lại deploy trước và ảnh gốc.

## 3. Dựng bản ứng viên và xem trước

Không copy JSON hay uploads trên máy phát triển lên VPS. Dùng đúng dữ liệu công khai từ bản sao lưu đã kiểm tra của VPS. Không dùng tài khoản hay hộp thư khách hàng để thử. Bản dựng dùng dependency đã cài nếu tương thích. Không sửa lockfile. Chạy kiểm tra media theo cấu hình của bản hiện hành, không chạy script tối ưu ảnh trên dữ liệu sống.

```bash
S="$B/stage"
mkdir "$S"
git archive "$RELEASE" | tar -xf - -C "$S"
ln -s "$PWD/node_modules" "$S/node_modules"
cp -p .env.local "$S/"
if test -f .env; then cp -p .env "$S/"; fi
mkdir -p "$S/server/data" "$S/public"
cp -a "$B/verify/public/uploads" "$S/public/"
for f in products news categories microscope-categories microscopes forensic-products picc-products brands; do
  cp -p "$B/verify/server/data/$f.json" "$S/server/data/"
done
if test -f server/data/category-guides.json; then cp -p server/data/category-guides.json "$S/server/data/"; fi
site=https://eco-link.vn
node "$S/scripts/phase5-baseline.mjs" "$LOOPBACK" "$B/old.json" "$site"
(
  cd "$S"
  umask 022
  npm run lint > "$B/lint.log"
  node --test server/*.test.js > "$B/test.log"
  npm run build > "$B/build.log"
  node scripts/media/build.mjs > "$B/media.log"
  export NODE_ENV=production SITE_URL="$site"
  node server/index.js --seed "$B/old.json"
  node server/index.js --preview > "$B/preview.json"
)
node -e 'const x=require(process.argv[1]);console.log(x.changed,x.removed);if(x.removed.length)process.exit(1)' "$B/preview.json"
```

Kiểm tra riêng bản dựng trên cổng loopback còn trống theo script `scripts/deploy-catalog-documents.sh`. Dùng bản sao stage riêng cho URL thử nếu đổi SITE_URL. Xác nhận qua `node scripts/audit_public_seo.mjs http://127.0.0.1:18294 --json "$B/stage-audit.json"` sau khi khởi chạy ứng viên với `API_HOST=127.0.0.1 API_PORT=18294 SITE_URL=http://127.0.0.1:18294 NODE_ENV=production node server/index.js`. Dừng đúng tiến trình thử. Dấu vân tay dùng để chuyển thật phải cùng origin production.

Đọc toàn bộ preview, so với HTML tiền nhiệm và xác nhận từng URL có thay đổi. Không dùng số 157 hay 162 để ép dữ liệu. Các ngày sản phẩm cũ cần nhật ký xuất bản. Có chứng cứ thì lập tệp JSON riêng trong B ánh xạ đường dẫn chuẩn sang `{hash,date,evidence}` với hash chính xác từ old.json, thời điểm đã xác nhận và căn cứ. Dùng làm tham số thứ hai của `--seed "$B/old.json" "$B/proof.json"` ở cả stage sạch và khi chuyển thật. Nếu không có bằng chứng, giữ trống riêng ngày không chắc chắn. Khi đã có sổ từ lần phát hành trước, **không seed lại**. Dùng bản sao sổ hiện tại ở stage, lưu kỹ journal trước và chỉ preview rồi activate.

## 4. Chuyển lần đầu

Kiểm tra checkpoint và token, dừng ngay nếu vừa phát sinh ghi mới. Từ lúc dừng PM2, nếu lệnh lỗi phải chuyển sang mục 5. Chỉ đổi mã sau khi stage đạt. Thao tác chuyển dist trong cùng filesystem. Dùng quyền đọc tài sản tĩnh tương đương bản cũ. Nếu gặp xung đột, không ép Git chuyển nhánh.

```bash
test "$(git rev-parse HEAD)" = "$PREDECESSOR"
git diff --cached --quiet
git diff --quiet HEAD -- . ':(exclude)package-lock.json'
sha256sum --quiet -c "$B/locked.sha256"
find server/data public/uploads -type f -print0 | sort -z | xargs -0 -r sha256sum > "$B/current.sha256"
cmp "$B/state.sha256" "$B/current.sha256"
node "$S/scripts/phase5-baseline.mjs" "$LOOPBACK" "$B/recheck.json" "$site"
cmp "$B/old.json" "$B/recheck.json"
token=$(node -p 'require(process.argv[1]).token' "$B/preview.json")
test -n "$token"
test "$(stat -c %d dist)" = "$(stat -c %d "$S/dist")"
pm2 stop webclonefigma >/dev/null
sha256sum --quiet -c "$B/state.sha256"
umask 022
git switch -c "release/seo-phase5-${RELEASE:0:10}" "$RELEASE"
mv dist "$B/previous-dist"
mv "$S/dist" dist
export SITE_URL="$site" NODE_ENV=production
node server/index.js --seed "$B/old.json"
node server/index.js --activate "$token" > "$B/applied.json"
cmp "$B/preview.json" "$B/applied.json"
pm2 restart webclonefigma >/dev/null
test "$(git rev-parse HEAD)" = "$RELEASE"
sha256sum --quiet -c "$B/locked.sha256"
sha256sum --quiet -c "$B/state.sha256"
node server/index.js --preview > "$B/check.json"
node -e 'const x=require(process.argv[1]);if(x.changed.length||x.removed.length)process.exit(1)' "$B/check.json"
curl -fsS --retry 3 "$LOOPBACK/sitemap.xml" > "$B/live.xml"
curl -fsS --retry 3 "$site/admin" -o "$B/admin.html"
printf 'PHASE5_CHECK_PUBLIC %s\n' "$(git rev-parse HEAD)"
```

Kiểm tra HEAD thực chạy, cwd, PM2 online, log 5xx, HTML có `no-cache`, XML có `no-store`. Nếu đang cache tại proxy thì vô hiệu hóa đúng HTML và XML thay đổi theo quyền đã cấp. So hai lần GET XML sau khi cache ổn định và đối chiếu Express. Kiểm tra lại indexability, ảnh, PDF, trang chi tiết, menu, tìm kiếm, 16 danh mục, bảy hóa chất, Vitro, IPI, bài liên quan, phân trang, redirect, 404, trang đăng nhập quản trị. Chạy `python scripts/audit_phase4.py https://eco-link.vn reports/seo-phase5/production-after.json --external` và `python scripts/phase5-routes.py production-after` từ máy kiểm tra. Dùng trình duyệt công khai ở bốn cỡ, không gửi biểu mẫu hoặc sửa dữ liệu để thử trên production. Mở lại luồng ghi khi kiểm tra đạt. Không gửi log, cấu hình hoặc dữ liệu nhạy cảm.

## 5. Hoàn tác

Dùng khi mất dữ liệu, lỗi khởi động, 5xx kéo dài, lỗi chức năng cốt lõi, chặn index rộng hoặc chênh lệch ảnh và URL chưa giải thích được. Khóa ghi, chụp thêm bản hiện tại trước khi xử lý. Chỉ dùng B đã ghi nhận và kiểm chứng, xác nhận HEAD là release hoặc previous. Không khôi phục hàng loạt thư mục dữ liệu. Nếu có ghi mới vào dữ liệu bị ảnh hưởng, đối chiếu bằng ID, chỉ đảo trường còn bằng giá trị vừa áp dụng. Với sổ phiên bản, `--rollback` so sánh từng bản ghi với journal, giữ mục đã thay đổi về sau. Phiên bản tiền nhiệm không đọc sổ này. Cần đối chiếu sổ trước lần chuyển kế tiếp.

```bash
cd /root/WebCloneFigma || exit 1
set -euo pipefail
umask 077
[[ "$B" =~ ^/root/ecolink-phase5\.[a-zA-Z0-9]+$ ]]
sha256sum -c "$B/archive.sha256"
old=$(cat "$B/previous")
release=$(cat "$B/release")
branch=$(cat "$B/branch")
test "$(git rev-parse "$branch")" = "$old"
head=$(git rev-parse HEAD)
[[ "$head" == "$release" || "$head" == "$old" ]]
git diff --quiet HEAD -- . ':(exclude)package-lock.json'
pm2 stop webclonefigma >/dev/null
R=$(mktemp -d "$B/revert.XXXXXXXX")
tar -czf "$R/latest.tgz" server/data public/uploads
tar -tzf "$R/latest.tgz" >/dev/null
if test "$head" = "$release"; then
  if test -f server/data/release-revisions.json; then
    NODE_ENV=production SITE_URL=https://eco-link.vn node server/index.js --rollback
  fi
  git switch "$branch"
fi
if test -d "$B/previous-dist"; then
  if test -d dist; then mv dist "$R/new-dist"; fi
  mv "$B/previous-dist" dist
fi
test -s dist/index.html
sha256sum --quiet -c "$B/locked.sha256"
pm2 restart webclonefigma >/dev/null
curl -fsS --retry 3 https://eco-link.vn/sitemap.xml > "$R/sitemap.xml"
test "$(git rev-parse HEAD)" = "$old"
printf 'PHASE5_ROLLBACK_VERIFY %s\n' "$old"
```

Sau rollback, so lại URL, ảnh, tài khoản, liên hệ và các luồng quan trọng với mốc trước khi mở ghi. Không tự xóa khóa còn sót khi worker chết. Kiểm tra tiến trình, sao lưu rồi xử lý khóa dưới quyền vận hành. Nếu bước chuyển dừng ở giữa hai lần di chuyển dist, ưu tiên phục hồi dist cũ trước khi chạy CLI. Nếu bước kiểm tra khôi phục thất bại, giữ bảo trì và báo người quản trị kèm lỗi đã lọc bí mật.
