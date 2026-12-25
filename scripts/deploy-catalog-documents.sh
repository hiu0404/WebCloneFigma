#!/usr/bin/env bash
# Run in the existing root SSH session. Only the isolated stage installs media tooling.
set -Eeuo pipefail
cd /root/WebCloneFigma
exec 9>/root/.ecolink-phase3.lock
flock -n 9 || { echo "Another deployment is running"; exit 1; }
old=1aba3d7eaa4ffad9ad52b09aa4cbc8bf5fdbfc85
site=https://eco-link.vn
backup=''
armed=0
health() {
  local attempt
  for attempt in {1..12}; do
    if curl -fsS --max-time 10 "$site/?phase3=$RANDOM" -o "$backup/home.html" &&
       grep -Fq "$1" "$backup/home.html"; then return 0; fi
    sleep 2
  done
  return 1
}
entry() {
  grep -oE 'assets/index-[A-Za-z0-9_-]+\.js' "$1/index.html" | head -n1
}
restore() {
  local former previous
  previous=$(cat "$backup/branch") || return 1
  former=$(entry "$backup/previous-dist") || return 1
  test "$(git rev-parse "$previous")" = "$old" || return 1
  git switch "$previous" || return 1
  if [[ -d dist ]]; then mv -T dist "$backup/failed-dist" || return 1; fi
  mv -T "$backup/previous-dist" dist || return 1
  pm2 restart webclonefigma >/dev/null || return 1
  health "$former" || return 1
  echo "CATALOG_DOCUMENTS_ROLLBACK_OK $(git rev-parse --short HEAD)"
}
finish() {
  local status=$?
  trap - EXIT
  if (( status != 0 )); then
    echo "CATALOG_DOCUMENTS_ERROR backup=$backup" >&2
    if (( armed )); then
      if [[ -d "$backup/previous-dist" ]]; then
        restore || echo 'ROLLBACK_CHECK_REQUIRED' >&2
      else
        git switch "$previous" || echo 'GIT_CHECK_REQUIRED' >&2
      fi
    fi
  fi
  exit "$status"
}
trap finish EXIT
trap 'echo "Stopped at line $LINENO" >&2' ERR
trap 'exit 130' INT TERM
git diff --cached --quiet
git diff --quiet HEAD -- . ':(exclude)package-lock.json'
git --no-pager diff --stat -- package-lock.json
test -d dist && test ! -L dist || exit 1
if [[ ${1:-} == --rollback ]]; then
  [[ ${2:-} =~ ^/root/ecolink-catalog-docs\.[a-zA-Z0-9]+$ ]] || exit 1
  backup=$2
  test "$(git rev-parse HEAD)" = "$(cat "$backup/release")"
  test -d "$backup/previous-dist"
  test ! -e "$backup/failed-dist"
  restore
  exit 0
fi
release=${1:?Missing commit}
[[ "$release" =~ ^[0-9a-f]{40}$ ]] || exit 1
test "$(git rev-parse "$release^{commit}")" = "$release"
previous=$(git branch --show-current)
test -n "$previous"
git show-ref --verify --quiet "refs/heads/$previous"
test "$(git rev-parse HEAD)" = "$old"
git merge-base --is-ancestor "$old" "$release"
git diff --quiet "$old" "$release" -- package.json package-lock.json server/data public/uploads .env.local .env
test -x node_modules/.bin/vite
test -s server/data/admin-auth.json
for catalog in products categories microscope-categories microscopes forensic-products picc-products brands news; do
  test -s "server/data/$catalog.json"
done
test -s .env.local
test -d public/uploads
test -s dist/index.html
nginx -t
df -h /root/WebCloneFigma
pm2 describe webclonefigma >/dev/null
node -e '
const {execFileSync}=require("node:child_process")
const app=JSON.parse(execFileSync("pm2",["jlist"], {encoding:"utf8"})).find(p=>p.name==="webclonefigma")
if (!app || app.pm2_env.status!=="online" || app.pm2_env.pm_cwd!==process.cwd())
  throw Error("Check PM2 name, status and application directory")
'
umask 077
backup=$(mktemp -d /root/ecolink-catalog-docs.XXXXXXXX)
echo "Backup $backup"
printf '%s\n' "$previous" > "$backup/branch"
printf '%s\n' "$release" > "$backup/release"
git archive --format=tar.gz "$old" > "$backup/source.tar.gz"
files=(server/data public/uploads .env.local package-lock.json dist)
if [[ -f .env ]]; then files+=(.env); fi
tar -czf "$backup/runtime.tar.gz" "${files[@]}" -C /etc nginx
tar -tzf "$backup/runtime.tar.gz" > "$backup/files"
tar -tzf "$backup/source.tar.gz" >/dev/null
pm2 jlist > "$backup/pm2.json"
if [[ -f /root/.pm2/dump.pm2 ]]; then cp /root/.pm2/dump.pm2 "$backup/"; fi
sha256sum .env.local package-lock.json > "$backup/locked.sha256"
find public/uploads server/data -type f -print0 > "$backup/paths"
xargs -0 -r sha256sum < "$backup/paths" > "$backup/runtime.sha256"
git diff --binary -- package-lock.json > "$backup/lockfile.patch"
curl -fsS --max-time 20 "$site/sitemap.xml" -o "$backup/sitemap.xml"
umask 022
stage=$backup/stage
mkdir "$stage"
git archive "$release" | tar -xf - -C "$stage"
ln -s "$PWD/node_modules" "$stage/node_modules"
cp -p .env.local "$stage/"
if [[ -f .env ]]; then cp -p .env "$stage/"; fi
cp -a public/uploads "$stage/public/"
(
  cd "$stage"
  npm run lint
  node --test server/*.test.js src/lib/*.test.js | tee "$backup/tests.log" | tail -n 9
  npm run build > "$backup/build.log"
  tail -n 2 "$backup/build.log"
  npm ci --prefix scripts/media --include=optional --ignore-scripts --no-audit --no-fund
  node scripts/media/build.mjs > "$backup/media.json"
  mkdir -p server/data
  for catalog in products categories microscope-categories microscopes forensic-products picc-products brands news; do
    cp -p "/root/WebCloneFigma/server/data/$catalog.json" server/data/
  done
  stage_url=http://127.0.0.1:18294
  API_HOST=127.0.0.1 API_PORT=18294 SITE_URL="$stage_url" NODE_ENV=production node server/index.js > "$backup/staging.log" 2>&1 &
  stage_pid=$!
  trap 'kill "$stage_pid" 2>/dev/null || true' EXIT
  ready=0
  for attempt in {1..15}; do
    kill -0 "$stage_pid"
    if curl -fsS --max-time 4 "$stage_url/robots.txt" -o /dev/null; then ready=1; break; fi
    sleep 1
  done
  test "$ready" = 1
  node scripts/audit_public_seo.mjs "$stage_url" --json "$backup/staging-seo.json"
  node scripts/phase4-release-check.mjs "$backup/staging-seo.json"
  node scripts/check-catalog-document-release.mjs "$stage_url"
)
asset=$(entry "$stage/dist")
test -s "$stage/dist/$asset"
test -d dist/assets
cp -an dist/assets/. "$stage/dist/assets/"
sha256sum --check --quiet "$backup/locked.sha256"
git diff --quiet HEAD -- . ':(exclude)package-lock.json'
test "$(git rev-parse HEAD)" = "$old"
test "$(git branch --show-current)" = "$previous"
sha256sum --check --quiet "$backup/runtime.sha256"
armed=1
git switch --detach "$release"
mv -T dist "$backup/previous-dist"
mv -T "$stage/dist" dist
pm2 restart webclonefigma >/dev/null
health "$asset"
curl -fsS --max-time 20 "$site/$asset" -o "$backup/live.js"
cmp "dist/$asset" "$backup/live.js"
curl -fsS --max-time 20 "$site/admin" -o "$backup/admin.html"
grep -Fq "$asset" "$backup/admin.html"
node scripts/audit_public_seo.mjs "$site" --json "$backup/seo.json" --csv "$backup/seo.csv"
node scripts/phase4-release-check.mjs "$backup/seo.json"
node scripts/check-catalog-document-release.mjs "$site"
node scripts/audit_product_content.mjs "$site" --json "$backup/content.json" --csv "$backup/content.csv"
node - "$backup" <<'NODE'
const fs = require('node:fs')
const folder = process.argv[2]
const report = JSON.parse(fs.readFileSync(folder+'/seo.json'))
const before = fs.readFileSync(folder+'/sitemap.xml','utf8')
const previous = [...before.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1].replaceAll('&amp;','&'))
const lost = previous.filter(u=>!report.pages.some(p=>p.url===u))
if (!previous.length || lost.length) throw Error('Missing sitemap URLs: '+lost.length)
const vitro = report.pages.find(p=>p.path==='/san-pham/may-nhuom-hoa-mo-mien-dich-tu-dong-vitrostainer')
const tissue = report.pages.find(p=>p.path==='/san-pham/may-xu-ly-mo')
if (!vitro?.h1.includes('VitroStainer 42') || /VitroStainer VitroStainer/i.test(vitro.h1)
    || !tissue?.links.some(l=>l.includes('/tin-tuc/') && l.includes('b-pro450'))) throw Error('Product verification failed')
console.log('VitroStainer H1:',vitro.h1,'FAQ:',vitro.questions.length,'B-PRO450 FAQ:',tissue.questions.length)
console.log('Images checked:',report.imageChecks.length)
NODE
sha256sum --check --quiet "$backup/locked.sha256"
# Check for lost records without rolling back legitimate new contacts, edits or logs.
while IFS= read -r -d '' path; do test -f "$path"; done < "$backup/paths"
if ! sha256sum --check --quiet "$backup/runtime.sha256" >"$backup/changed.log" 2>&1; then
  echo 'RUNTIME_CHANGED Check concurrent writes in backup/changed.log'
fi
test "$(git rev-parse HEAD)" = "$release"
pm2 status webclonefigma
git switch -c "release/catalog-docs-${release:0:10}"
armed=0
echo "CATALOG_DOCUMENTS_OK $(git rev-parse --short HEAD) $asset backup=$backup"
