#!/usr/bin/env bash
# Ecolink frontend-only release. Run on the VPS in /root/WebCloneFigma.
set -euo pipefail
trap 'echo "Deployment failed at line $LINENO" >&2' ERR
cd /root/WebCloneFigma
old=cd68ece0c752eda25d7ae72379234566ee0c0d1c
release=4d5b356bc4f5994cc136af4c89126a6f595ba464
git fetch origin main
test "$(git rev-parse origin/main)" = "$release"
test "$(git branch --show-current)" = main
current=$(git rev-parse HEAD)
if [[ "$current" != "$old" && "$current" != "$release" ]]; then
  echo "Unexpected VPS revision: $current"
  exit 1
fi
git diff --quiet HEAD -- . ':(exclude)package-lock.json'
git diff --quiet "$old" "$release" -- package.json package-lock.json server public
backup=$(mktemp -d /root/ecolink-pdf.XXXXXXXX)
echo "Backup: $backup"
tar -czf "$backup/runtime.tar.gz" server/data public/uploads .env.local package-lock.json dist
tar -tzf "$backup/runtime.tar.gz" >/dev/null
cp -p dist/index.html "$backup/previous.html"
sha256sum package-lock.json .env.local public/uploads/*.pdf >"$backup/checksums"
git merge --ff-only "$release"
npm run lint
node --test server/*.test.js src/lib/*.test.js >"$backup/test.log" || { tail -40 "$backup/test.log"; exit 1; }
tail -8 "$backup/test.log"
node_modules/.bin/tsc -b
node_modules/.bin/vite build --outDir "$backup/build" >"$backup/build.log"
tail -1 "$backup/build.log"
sha256sum --quiet -c "$backup/checksums"
test "$(git rev-parse HEAD)" = "$release"
chunk=$(grep -lF 'notice-pdf' "$backup"/build/assets/AdminNewsPage-*.js)
test -f "$chunk"
entry=$(grep -oE 'assets/index-[a-zA-Z0-9_-]+\.js' "$backup/build/index.html" | head -1)
test -s "$backup/build/$entry"
# Keep old hashed assets for visitors with open tabs. Publish index last.
cp -an "$backup/build/assets/." dist/assets/
cmp "$chunk" "dist/assets/$(basename "$chunk")"
cmp "$backup/build/$entry" "dist/$entry"
cp "$backup/build/index.html" "$backup/next.html"
mv "$backup/next.html" dist/index.html
if curl -fsS --max-time 15 https://eco-link.vn/admin/news -o "$backup/admin.html" &&
   grep -qF "$entry" "$backup/admin.html" &&
   curl -fsS --max-time 15 "https://eco-link.vn/assets/$(basename "$chunk")" -o "$backup/public.js" &&
   cmp "$backup/public.js" "$chunk"; then
  echo "PDF_ADMIN_OK $(git rev-parse --short HEAD) $entry"
else
  cp -p "$backup/previous.html" "$backup/rollback.html"
  mv "$backup/rollback.html" dist/index.html
  echo "Verification failed. Previous frontend restored."
  exit 1
fi
