#!/usr/bin/env bash
# Phase 6.1, approved Vietnamese URLs and Search Console follow-up.
set -Eeuo pipefail
umask 077
RELEASE=${1:?missing pinned release}
release_mode=${ECOLINK_RELEASE_MODE:-standard}
unset ECOLINK_CMS_ESTABLISHED
lastmod_options=()
case "$release_mode" in
  standard)
    BASE=${ECOLINK_EXPECTED_BASE:?missing pinned predecessor}
    [[ "$BASE" =~ ^[a-f0-9]{40}$ ]]
    ;;
  url-vi)
    BASE=7d4f9118aacb1431cfa6320bf8dcf56ae493d6c2
    lastmod_options+=(--url-vi)
    ;;
  search-coverage)
    BASE=32fd07e48ef621bad1f8c309231dad59d10c4a06
    ;;
  leica)
    BASE=948e0a701e9940d102910bd8be696f9c7d91d257
    ;;
  h1-search)
    BASE=a22cb9dc605a7768d3b846d89ac5d8136408afdc
    ;;
  *)
    echo "PHASE6_STOP unknown release mode"
    exit 1
    ;;
esac
LOOPBACK=http://127.0.0.1:5175
trap 'echo "PHASE6_STOP line=$LINENO"' ERR
cd /root/WebCloneFigma || exit 1

verify_public_urls() {
  local base_url=$1 audit_file=$2
  if [ "$release_mode" != url-vi ]; then
    node scripts/verify-url-vi-release.mjs "$B/old.json" "$audit_file"
    node scripts/verify-search-coverage.mjs "$base_url"
    node scripts/verify-placements-release.mjs "$base_url"
    if [[ "${ECOLINK_INDUSTRY_ROLLOUT:-0}" == 1 ]]; then
      node scripts/verify-industry.mjs "$base_url"
    fi
    if [[ ! -f "$B/cms-existing" && ( "$release_mode" = leica || "$release_mode" = h1-search || "$release_mode" = standard ) ]]; then
      node scripts/verify-leica.mjs "$base_url" "$audit_file.leica.json" "$B/leica-before.json"
      if [[ "${ECOLINK_MICROSCOPE_PHASE1:-0}" == 1 ]]; then
        node scripts/microscope-check.mjs "$base_url" "$audit_file.scopes.json" "$B/scopes-before.json"
      fi
    fi
  else
    node scripts/verify-url-vi-release.mjs "$B/old.json" "$audit_file" "$B/preview.json"
  fi
}
# Keep edits made during smoke tests. Only reverse our activation if its journal
# belongs to this release. Never restore an old CMS database over new edits.
rollback() {
  trap - EXIT ERR HUP INT TERM
  echo "PHASE6_ROLLBACK backup=$B"
  umask 077
  [[ "$B" =~ ^/root/ecolink-phase6\.[a-zA-Z0-9]+$ ]]
  sha256sum -c "$B/archive.sha256"
  old=$(cat "$B/previous")
  release=$(cat "$B/release")
  branch=$(cat "$B/branch")
  test "$(git rev-parse "$branch")" = "$old"
  head=$(git rev-parse HEAD)
  [[ "$head" == "$release" || "$head" == "$old" ]]
  git diff --quiet HEAD -- . ':(exclude)package-lock.json'
  if test -f "$B/url-vi-edge.json"; then
    if ! python3 scripts/normalize-url-vi-edge.py rollback "$B"; then
      echo "URL_VI_EDGE_PENDING Nginx rollback requires review"
    fi
  fi
  pm2 stop webclonefigma >/dev/null
  R=$(mktemp -d "$B/revert.XXXXXXXX")
  tar -czf "$R/latest.tgz" server/data public/uploads
  tar -tzf "$R/latest.tgz" >/dev/null
  if test "$head" = "$release"; then
    j=server/data/release-revisions.json
    if test -f "$j" && ! cmp -s "$j" "$B/verify/$j"; then
      node -e 'require("node:assert/strict").deepEqual(require(process.argv[1]).before, require(process.argv[2]))' "$PWD/$j" "$B/verify/server/data/public-revisions.json"
      test ! -e server/data/public-revisions.json.lock
      NODE_ENV=production SITE_URL=https://eco-link.vn node server/index.js --rollback
      cp -p "$B/verify/$j" "$R/old-journal"
      mv "$R/old-journal" "$j"
    fi
    if test -f "$B/leica/ready"; then
      node scripts/leica-update.mjs --restore "$B/leica"
    fi
    # Preserve subsequent Admin edits in place. Set aside only the original,
    # untouched bootstrap when reverting to a predecessor without this store.
    if test -s "$B/cms-bootstrap.sha256" && sha256sum --quiet -c "$B/cms-bootstrap.sha256"; then
      mv server/data/product-content.json "$R/product-content.json"
    fi
    git switch --no-overwrite-ignore "$branch"
  fi
  if test -d "$B/previous-dist"; then
    if test -d dist; then mv dist "$R/new-dist"; fi
    mv "$B/previous-dist" dist
  fi
  test -s dist/index.html
  sha256sum --quiet -c "$B/locked.sha256"
  pm2 restart webclonefigma >/dev/null
  curl -fsS --retry 6 --retry-connrefused --max-time 25 https://eco-link.vn/sitemap.xml > "$R/sitemap.xml"
  test "$(git rev-parse HEAD)" = "$old"
  printf 'PHASE6_ROLLBACK_OK %s\n' "$old"
  if [[ "$RELEASE" == --rollback ]]; then exit 0; fi
  exit 1
}
if [[ "$RELEASE" == --rollback ]]; then
  B=$2
  [[ "$B" =~ ^/root/ecolink-phase6\.[a-zA-Z0-9]+$ ]]
  test -d "$B/previous-dist"
  test -s "$B/previous-dist/index.html"
  test "$(git rev-parse HEAD)" = "$(cat "$B/release")"
  test "$(cat "$B/previous")" = "$BASE"
  test ! -e server/data/public-revisions.json.lock
  git diff --cached --quiet
  sha256sum --quiet -c "$B/locked.sha256"
  exec 9>/root/.ecolink-phase3.lock
  flock -n 9
  rollback
fi
PREDECESSOR=$(git rev-parse HEAD)
test "$RELEASE" != "$PREDECESSOR"
if [[ "$PREDECESSOR" != "$BASE" ]]; then
  echo "PHASE6_STOP unexpected version $PREDECESSOR"
  exit 1
fi
git status --short --branch -uno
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

links=$(find server/data public/uploads dist -type l -print -quit)
test -z "$links"
test ! -L dist
test ! -L .env.local
test ! -L .env

test -n "$RELEASE"
[[ "$RELEASE" =~ ^[a-f0-9]{40}$ && "$PREDECESSOR" =~ ^[a-f0-9]{40}$ ]]
[[ "$LOOPBACK" =~ ^http://127\.0\.0\.1:[0-9]+$ ]]
test "$(git rev-parse HEAD)" = "$PREDECESSOR"
test "$(git rev-parse "$RELEASE^{commit}")" = "$RELEASE"
git merge-base --is-ancestor "$PREDECESSOR" "$RELEASE"
git diff --quiet "$PREDECESSOR" "$RELEASE" -- package.json package-lock.json server/data public/uploads .env .env.local
for f in $(git diff --name-only --diff-filter=A "$PREDECESSOR" "$RELEASE"); do
  if test -e "$f" || test -L "$f"; then echo "PHASE6_STOP path already exists: $f"; exit 1; fi
done
git diff --cached --quiet
git diff --quiet HEAD -- . ':(exclude)package-lock.json'
command -v python3 >/dev/null
node --version
test -s server/data/admin-auth.json
test -s .env.local
test -s dist/index.html
test -d public/uploads
test ! -L public/uploads
test ! -L server/data
test ! -e server/data/public-revisions.json.lock
test ! -e server/data/.catalog-transaction.json
test -s server/data/public-revisions.json
test -s server/data/release-revisions.json
test -x node_modules/.bin/vite
umask 077
exec 9>/root/.ecolink-phase3.lock
flock -n 9
# The runner may itself live in /root. Read the helper from the same pinned
# release even when the working tree is an earlier version. Share lock fd 9.
export ECOLINK_BACKUP_KEEP=${ECOLINK_BACKUP_KEEP-2}
retention() {
  git show "$RELEASE:scripts/backup_retention.py" | python3 -I - --locked "$@"
}
df -Pi /root
retention --dry-run --preflight
# Measure the actual backup inputs. The repository history and installed root
# dependencies are neither archived nor duplicated by this release.
space_guard() {
  local phase=$1 available=$2 planned=$3 required
  [[ "$available" =~ ^[0-9]+$ && "$planned" =~ ^[0-9]+$ ]] || return 1
  # KiB: keep 1 GiB free even during recovery, plus 10% for allocation overhead.
  required=$((planned + (planned + 9) / 10 + 1048576))
  printf 'PHASE6_SPACE %s free_KiB=%s required_KiB=%s\n' "$phase" "$available" "$required"
  if ((available < required)); then
    echo "PHASE6_STOP insufficient disk space at $phase (short by $((required - available)) KiB)"
    return 1
  fi
}
free_kib() { df -Pk /root | awk 'END {print $4}'; }
stream_kib() { wc -c | awk '{printf "%.0f\n", int(($1+1023)/1024)}'; }
runtime_excludes=(--exclude=./.git --exclude=./node_modules --exclude=./scripts/media/node_modules)
test "$(stat -c %d .)" = "$(stat -c %d /root)"
runtime_kib=$(tar "${runtime_excludes[@]}" -czf - . -C /etc nginx | stream_kib)
source_kib=$(git archive --format=tar.gz HEAD | stream_kib)
stage_kib=$(git archive "$RELEASE" | stream_kib)
data_kib=$(tar -cf - server/data public/uploads | stream_kib)
dist_kib=$(tar -cf - dist | stream_kib)
# Full runtime + git source, extracted verification copy, stage source/data,
# new build + retained assets, recovery tar, and 384 MiB for npm/build/logs.
# Compare dist directly with the full archive. Extract only index.html for the later recheck.
backup_kib=$((runtime_kib + source_kib + data_kib + 16384))
build_kib=$((stage_kib + data_kib + 2 * dist_kib + 393216))
recovery_kib=$((data_kib + 65536))
available=$(free_kib)
planned=$((backup_kib + build_kib + recovery_kib))
inode_floor=$(( $(find server/data public/uploads dist -xdev -print | wc -l) * 3 + 10000 ))
free_inodes() { df -Pi /root | awk 'END {print $4}'; }
# Never prune on the failure path. If space is low, run the separate verified
# maintenance command, then retry with a fresh inventory.
space_guard backup "$(free_kib)" "$planned"
if (( $(free_inodes) < inode_floor )); then
  echo "PHASE6_STOP insufficient inodes, required=$inode_floor"
  exit 1
fi
B=$(mktemp -d /root/ecolink-phase6.XXXXXXXX)
printf '%s\n' "$B"
git rev-parse HEAD > "$B/previous"
git branch --show-current > "$B/branch"
test -s "$B/branch"
printf '%s\n' "$RELEASE" > "$B/release"
printf '%s\n' "$release_mode" > "$B/deploy-mode"
git status --porcelain > "$B/status"
git diff --binary HEAD > "$B/working.patch"
git archive --format=tar.gz HEAD > "$B/source.tgz"
pm2 jlist > "$B/pm2.json"
if test -f /root/.pm2/dump.pm2; then cp -p /root/.pm2/dump.pm2 "$B/"; fi
tar "${runtime_excludes[@]}" -czf "$B/runtime.tgz" . -C /etc nginx
tar -tzf "$B/runtime.tgz" > "$B/archive-list"
tar -tzf "$B/source.tgz" >/dev/null
sha256sum "$B/runtime.tgz" "$B/source.tgz" > "$B/archive.sha256"
sha256sum -c "$B/archive.sha256"
find server/data public/uploads -type f -print0 | sort -z | xargs -0 -r sha256sum > "$B/state.sha256"
sha256sum package-lock.json .env.local > "$B/locked.sha256"
if test -f .env; then sha256sum .env >> "$B/locked.sha256"; fi
mkdir "$B/verify"
tar -xzf "$B/runtime.tgz" -C "$B/verify" ./server/data ./public/uploads ./.env.local ./package-lock.json ./dist/index.html
tar -dzf "$B/runtime.tgz" ./dist
if test -f .env; then tar -xzf "$B/runtime.tgz" -C "$B/verify" ./.env; fi
(cd "$B/verify" && sha256sum --quiet -c "$B/state.sha256" && sha256sum --quiet -c "$B/locked.sha256")
grep -vE '  server/data/products\.json$|  server/data/(public|release)-revisions\.json$' "$B/state.sha256" > "$B/preserved.sha256"
grep -v '  server/data/admin-auth\.log$' "$B/preserved.sha256" > "$B/stable.sha256"
cmp dist/index.html "$B/verify/dist/index.html"
echo "PHASE6_BACKUP_OK $B"

available=$(free_kib)
space_guard staging "$available" "$((build_kib + recovery_kib))"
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
cp -p "$B/verify/server/data/public-revisions.json" "$S/server/data/"
if test -f "$B/verify/server/data/category-guides.json"; then cp -p "$B/verify/server/data/category-guides.json" "$S/server/data/"; fi
if test -f "$B/verify/server/data/product-placements.json"; then cp -p "$B/verify/server/data/product-placements.json" "$S/server/data/"; fi
if test -f "$B/verify/server/data/category-redirects.json"; then cp -p "$B/verify/server/data/category-redirects.json" "$S/server/data/"; fi
if test -f "$B/verify/server/data/product-content.json"; then
  cp -p "$B/verify/server/data/product-content.json" "$S/server/data/"
  touch "$B/cms-existing"
  export ECOLINK_CMS_ESTABLISHED=1
fi
node "$S/scripts/verify-managed-products.mjs" "$LOOPBACK" "$B/product-baseline.json"
(cd "$S" && node scripts/media/covers.mjs import /root/WebCloneFigma)
site=https://eco-link.vn
node "$S/scripts/phase5-baseline.mjs" "$LOOPBACK" "$B/old.json" "$site"
(
  cd "$S"
  umask 022
  if [[ ! -f "$B/cms-existing" && ( "$release_mode" = h1-search || "$release_mode" = standard ) ]]; then
    node scripts/verify-leica.mjs "$site" "$B/leica-before.json"
    if [[ "${ECOLINK_MICROSCOPE_PHASE1:-0}" == 1 ]]; then
      node scripts/microscope-check.mjs "$site" "$B/scopes-before.json" before
    fi
  fi
  if [ "$release_mode" = leica ]; then
    node scripts/verify-leica.mjs "$site" "$B/leica-before.json"
    mkdir -m 700 "$B/leica-trial" "$B/leica"
    node scripts/leica-update.mjs --preview > "$B/leica-trial/plan.json"
    cp "$B/leica-trial/plan.json" "$B/leica/plan.json"
    node -e 'const p=require(process.argv[1]);for(const c of [...p.changes,...p.conflicts])console.log(c.id,c.key||c.reason)' "$B/leica/plan.json"
    node scripts/leica-update.mjs --apply "$B/leica-trial"
    node scripts/leica-update.mjs --preview > "$B/leica-repeat.json"
    node -e 'const x=require(process.argv[1]);if(x.changes.length||x.conflicts.length)process.exit(1)' "$B/leica-repeat.json"
    # Verify exactly the staged bytes after activation instead of excluding these files.
    grep -vE '  server/data/(microscopes|forensic-products)\.json$' "$B/preserved.sha256" > "$B/leica-preserved"
    sha256sum server/data/{microscopes,forensic-products}.json >> "$B/leica-preserved"
    mv "$B/leica-preserved" "$B/preserved.sha256"
    grep -v '  server/data/admin-auth\.log$' "$B/preserved.sha256" > "$B/stable.sha256"
  fi
  ./node_modules/.bin/tsc -b > "$B/typecheck.log"
  npm run lint > "$B/lint.log"
  node --test server/*.test.js src/lib/*.test.js > "$B/test.log"
  npm run build > "$B/build.log"
  npm ci --prefix scripts/media --include=optional --ignore-scripts --no-audit --no-fund --prefer-offline --offline=false
  node scripts/media/covers.mjs build
  node scripts/media/build.mjs > "$B/media.log"
  node scripts/media/variants.mjs > "$B/variants.json"
  test -s dist/.variants.json
  test -s dist/.vite/manifest.json
  export NODE_ENV=production SITE_URL="$site"
  node server/index.js --migrate-content
  test -s server/data/product-content.json
  node server/index.js --preview > "$B/preview.json"
  if [[ "${ECOLINK_UNCHANGED_SEO:-0}" == 1 ]]; then
    node -e 'const p=require(process.argv[1]); if(p.changed.length || p.removed.length) throw Error("Unexpected public SEO changes")' "$B/preview.json"
  fi
  token=$(node -p 'require(process.argv[1]).token' "$B/preview.json")
  node server/index.js --activate "$token" > "$B/trial.json"
  cmp "$B/preview.json" "$B/trial.json"
  node scripts/check-lastmod.mjs "$B/old.json" "$B/preview.json" server/data/public-revisions.json --ledger "${lastmod_options[@]}"
)
tail -n 8 "$B/test.log"
node -e 'const a=JSON.parse(require("fs").readFileSync(process.argv[1]));if(a.length!==21||!a.some(i=>i.pages===8&&i.file.endsWith(".gif")))process.exit(1);console.log("MEDIA_OK",a.length)' "$B/media.log"
cp -an dist/assets/. "$S/dist/assets/"
(
  cd "$S"
  backup="$B"
  stage_url=http://127.0.0.1:18294
  API_HOST=127.0.0.1 API_PORT=18294 SITE_URL="$stage_url" NODE_ENV=production node server/index.js > "$backup/staging.log" 2>&1 &
  stage_pid=$!
  trap 'kill "$stage_pid" 2>/dev/null || true' EXIT
  ready=0
  for attempt in {1..15}; do
    kill -0 "$stage_pid"
    if curl -fs --max-time 4 "$stage_url/robots.txt" -o /dev/null; then ready=1; break; fi
    sleep 1
  done
  test "$ready" = 1
  node scripts/phase61-headers.mjs --stage "$stage_url"
  node scripts/audit_public_seo.mjs "$stage_url" --json "$backup/staging-seo.json"
  node scripts/verify-seo-release.mjs "$backup/staging-seo.json"
  node scripts/verify-managed-products.mjs "$stage_url" "$B/product-baseline.json" "$backup/staging-seo.json"
  node scripts/verify-mobile-news.mjs "$backup/staging-seo.json"
  node scripts/verify-public-display.mjs "$backup/staging-seo.json"
  if ! test -f "$B/cms-existing"; then node scripts/check-catalog-document-release.mjs "$stage_url"; fi
  node scripts/check-histology.mjs "$stage_url"
  if ! test -f "$B/cms-existing"; then
    node scripts/verify-tt130.mjs "$stage_url"
    node scripts/verify-bio4.mjs "$stage_url"
    node scripts/verify-bpro450.mjs "$stage_url"
    node scripts/verify-catalog-guides.mjs "$stage_url"
    node scripts/verify-faq-images.mjs "$backup/staging-seo.json"
  fi
  curl -fsS --max-time 15 "$stage_url/sitemap.xml" > "$backup/stage.xml"
  python3 scripts/phase6_release.py "$backup/staging-seo.json" "$backup/stage.xml"
  verify_public_urls "$stage_url" "$B/staging-seo.json"
)
for f in categories microscope-categories; do
  cmp "$B/verify/server/data/$f.json" "$S/server/data/$f.json"
done

test "$(git rev-parse HEAD)" = "$PREDECESSOR"
git diff --cached --quiet
git diff --quiet HEAD -- . ':(exclude)package-lock.json'
sha256sum --quiet -c "$B/locked.sha256"
find server/data public/uploads -type f -print0 | sort -z | xargs -0 -r sha256sum > "$B/current.sha256"
cmp "$B/state.sha256" "$B/current.sha256"
node "$S/scripts/phase5-baseline.mjs" "$LOOPBACK" "$B/recheck.json" "$site"
cmp "$B/old.json" "$B/recheck.json"
token=$(node -p 'require(process.argv[1]).token' "$B/preview.json")
[[ "$token" =~ ^[a-f0-9]{64}$ ]]
test "$(stat -c %d dist)" = "$(stat -c %d "$S/dist")"
test "$(git branch --show-current)" = "$(cat "$B/branch")"
cmp dist/index.html "$B/verify/dist/index.html"

available=$(free_kib)
space_guard activation "$available" "$recovery_kib"
trap rollback EXIT
trap 'exit 1' HUP INT TERM
pm2 stop webclonefigma >/dev/null
find server/data public/uploads -type f -print0 | sort -z | xargs -0 -r sha256sum > "$B/stopped"
cmp "$B/state.sha256" "$B/stopped"
umask 022
git switch --no-overwrite-ignore -c "release/phase6-${RELEASE:0:10}-${B##*.}" "$RELEASE"
cmp server/data/products.json "$S/server/data/products.json"
node scripts/media/covers.mjs activate "$S"
if ! test -f "$B/cms-existing"; then
  test ! -e server/data/product-content.json
  temp=$(mktemp server/data/.product-content.XXXXXXXX)
  install -m 600 "$S/server/data/product-content.json" "$temp"
  cmp "$temp" "$S/server/data/product-content.json"
  mv -n "$temp" server/data/product-content.json
  test ! -e "$temp"
  sha256sum server/data/product-content.json > "$B/cms-bootstrap.sha256"
fi
cmp server/data/product-content.json "$S/server/data/product-content.json"
if [ "$release_mode" = leica ]; then
  node scripts/leica-update.mjs --apply "$B/leica"
  cmp server/data/microscopes.json "$S/server/data/microscopes.json"
  cmp server/data/forensic-products.json "$S/server/data/forensic-products.json"
fi
mv dist "$B/previous-dist"
mv "$S/dist" dist
export SITE_URL="$site" NODE_ENV=production
node server/index.js --activate "$token" > "$B/applied.json"
cmp "$B/preview.json" "$B/applied.json"
test "$(git rev-parse HEAD)" = "$RELEASE"
sha256sum --quiet -c "$B/locked.sha256"
sha256sum --quiet -c "$B/preserved.sha256"
node server/index.js --preview > "$B/check.json"
node -e 'const x=require(process.argv[1]);if(x.changed.length||x.removed.length)process.exit(1)' "$B/check.json"
pm2 restart webclonefigma >/dev/null
umask 077
curl -fsS --retry 6 --retry-connrefused --max-time 25 "$LOOPBACK/sitemap.xml" > "$B/live.xml"
curl -fsS --retry 6 --retry-connrefused --max-time 25 "$site/" -o "$B/home.html"
node scripts/phase61-headers.mjs --stage "$LOOPBACK"
printf 'PHASE6_CHECK_PUBLIC %s\n' "$(git rev-parse HEAD)"
for i in 1 2; do
  curl -fsS --max-time 30 "$site/sitemap.xml" -o "$B/site$i.xml"
  cmp "$B/live.xml" "$B/site$i.xml"
done
asset=$(grep -oE '/assets/index-[[:alnum:]_-]+\.js' dist/index.html | head -1)
test -n "$asset"
grep -Fq "$asset" "$B/home.html"
curl -fsS --max-time 30 "$site$asset" -o "$B/live.js"
cmp "dist$asset" "$B/live.js"
node scripts/audit_public_seo.mjs "$site" --json "$B/public.json"
python3 scripts/phase6_release.py "$B/public.json" "$B/site2.xml"
node scripts/verify-seo-release.mjs "$B/public.json"
node scripts/verify-managed-products.mjs "$site" "$B/product-baseline.json" "$B/public.json"
node scripts/verify-mobile-news.mjs "$B/public.json"
node scripts/verify-public-display.mjs "$B/public.json"
if ! test -f "$B/cms-existing"; then node scripts/check-catalog-document-release.mjs "$site"; fi
node scripts/check-histology.mjs "$site"
if ! test -f "$B/cms-existing"; then
  node scripts/verify-tt130.mjs "$site"
  node scripts/verify-bio4.mjs "$site"
  node scripts/verify-bpro450.mjs "$site"
  node scripts/verify-catalog-guides.mjs "$site"
fi
verify_public_urls "$site" "$B/public.json"
cmp server/data/products.json "$S/server/data/products.json"
sha256sum --quiet -c "$B/stable.sha256"
f=server/data/admin-auth.log
if test -f "$B/verify/$f"; then cmp -n "$(stat -c %s "$B/verify/$f")" "$B/verify/$f" "$f"; fi
sha256sum --quiet -c "$B/locked.sha256"
test "$(git rev-parse HEAD)" = "$RELEASE"

node scripts/phase5-baseline.mjs "$LOOPBACK" "$B/new.json" "$site"
node scripts/check-lastmod.mjs "$B/old.json" "$B/preview.json" "$B/new.json" "${lastmod_options[@]}"
nginx -t
node -e '
const list=JSON.parse(require("child_process").execFileSync("pm2",["jlist"],{encoding:"utf8"})).filter(x=>x.name==="webclonefigma")
if(!list.length||list.some(p=>p.pm2_env.status!=="online"||p.pm2_env.pm_cwd!==process.cwd())) process.exit(1)
console.log("PM2 workers",list.length)'
if [ "$release_mode" = url-vi ] && ! python3 scripts/normalize-url-vi-edge.py activate "$B"; then
  echo "URL_VI_EDGE_PENDING inspect Nginx redirect separately"
fi
trap - EXIT HUP INT TERM
echo "PHASE6_OK $RELEASE backup=$B"
if ! retention --apply --deployed "$B"; then
  echo "RETENTION_WARNING release active; inspect backup retention reports" >&2
fi
