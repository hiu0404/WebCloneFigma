#!/usr/bin/env bash
# One-shot installer for an existing H1 release. Never switch the app checkout.
set -Eeuo pipefail
umask 077
trap 'echo "RETENTION_STOP line=$LINENO"' ERR
cd /root/WebCloneFigma || exit 1
rev=${1:?missing verified tools commit}
[[ "$rev" =~ ^[0-9a-f]{40}$ ]]
before=$(git rev-parse HEAD)
test "$before" = 0047fe8eacd47e5e9d7413237b594aeaa9b5572c
test "$(git branch --show-current)" = release/phase6-0047fe8eac-5LTtdU7B
git diff --quiet "$before" "$rev" -- server src public package-lock.json package.json
for b in /root/ecolink-phase6.5LTtdU7B /root/ecolink-phase6.xdxmbpOo; do
  test -d "$b" && test ! -L "$b" || exit 1
done
test "$(cat /root/ecolink-phase6.5LTtdU7B/branch)" = release/phase6-a22cb9dc60-xdxmbpOo
ops=/root/.ecolink-ops
if [[ ! -e "$ops" ]]; then mkdir -m 700 "$ops"; fi
test ! -L "$ops"
test "$(stat -c '%u:%a' "$ops")" = 0:700
t=$(mktemp -d "$ops/check.XXXXXXXX")
echo "RETENTION_LOG=$t/check.log"
git archive "$rev" scripts/{backup_retention.py,test_backup_retention.py,cleanup-deploy-backups.sh,deploy-phase6.sh,ecolink-release.sh} |
  tar -xf - -C "$t"
for f in "$t"/scripts/*.sh; do bash -n "$f"; done
python3 -I -B "$t/scripts/test_backup_retention.py" 2>&1 | tee "$t/tests.log" | tail -8
grep -qx OK "$t/tests.log"
grep -q '^Ran 50 tests in ' "$t/tests.log"
entry="$ops/deploy"
if [[ -e "$entry" || -L "$entry" ]]; then
  test ! -L "$entry"
  cmp "$entry" "$t/scripts/ecolink-release.sh"
else
  install -m 700 "$t/scripts/ecolink-release.sh" "$t/launcher"
  mv -nT "$t/launcher" "$entry"
  cmp "$entry" "$t/scripts/ecolink-release.sh"
fi
bash "$entry" --check "$before" "$rev"
echo "DEPLOY_ENTRY_READY $entry"
bash "$t/scripts/cleanup-deploy-backups.sh" --compact-history --apply --keep 2 --measure "$rev" |
  tee "$t/check.log" |
  grep -E '^(SPACE_|COMPACT_|BACKUP_|HARDLINK_|RETENTION_|ROLLBACK_STEP|REMOVED |SKIP |NO_ELIGIBLE_TARGETS|DATA_AFTER|HEALTH_AFTER|DEPLOY_SPACE|DRY_RUN .*ecolink-phase6\.)'
test "$(git rev-parse HEAD)" = "$before"
python3 -I -B - "$t/check.log" <<'PY'
import json,sys
from pathlib import Path
rows={}
for line in Path(sys.argv[1]).read_text().splitlines():
    event,_,body=line.partition(' ')
    if event=='DRY_RUN':
        item=json.loads(body)
        rows[item['path']]=item
    if event=='REMOVED':
        p=json.loads(body)['path']
        if p in rows:
            rows[p]['removed']=True
for p,r in rows.items():
    if r.get('removed'):
        print('EXPIRED',p)
    elif not r['rollback']:
        print('RETAINED',p,r['reason'],r.get('retain_archive',''))
PY
if ! grep -q '^RETENTION_CHECKED verified= 2 skipped= 0 ' "$t/check.log"; then
  echo "RETENTION_REVIEW site=$before log=$t/check.log"
  exit 1
fi
echo "RETENTION_VERIFIED_2 site=$before tool=$rev log=$t/check.log"
