#!/usr/bin/env bash
# Stable entry point outside the application checkout. Only a pinned release
# with the retention runner may be deployed. --check never runs that runner.
set -Eeuo pipefail
umask 077
cd /root/WebCloneFigma || exit 1
action=${1:?--check or --deploy}
base=${2:?expected live commit}
release=${3:?approved release commit}
[[ "$action" == --check || "$action" == --deploy ]]
[[ "$base" =~ ^[a-f0-9]{40}$ && "$release" =~ ^[a-f0-9]{40}$ && "$base" != "$release" ]]
test "$(git rev-parse HEAD)" = "$base"
test "$(git rev-parse "$release^{commit}")" = "$release"
git merge-base --is-ancestor "$base" "$release"
git diff --quiet HEAD -- . ':(exclude)package-lock.json'
git diff --cached --quiet
runner=$(git show "$release:scripts/deploy-phase6.sh")
bash -n <<<"$runner"
git show "$release:scripts/backup_retention.py" |
  python3 -I -B -c 'import sys; compile(sys.stdin.buffer.read(), "backup_retention.py", "exec")'
git cat-file -e "$release:scripts/test_backup_retention.py"
git cat-file -e "$release:scripts/cleanup-deploy-backups.sh"
grep -Fq 'ECOLINK_EXPECTED_BASE' <<<"$runner"
grep -Fq 'git show "$RELEASE:scripts/backup_retention.py"' <<<"$runner"
grep -Fq 'retention --dry-run --preflight' <<<"$runner"
grep -Fq 'if ! retention --apply --deployed "$B"; then' <<<"$runner"
[[ $(grep -c 'retention --apply' <<<"$runner") == 1 ]]
[[ "${runner%%retention --apply*}" == *'trap - EXIT HUP INT TERM'*'echo "PHASE6_OK'* ]]
echo "RETENTION_RUNNER_OK base=$base release=$release action=$action"
if [[ "$action" == --deploy ]]; then
  log=$(mktemp /root/deploy-ecolink.XXXXXXXX.log)
  echo "DEPLOY_LOG=$log"
  ECOLINK_EXPECTED_BASE="$base" ECOLINK_RELEASE_MODE=standard \
    bash -c "$runner" deploy-phase6 "$release" 2>&1 | tee "$log"
  grep -Fq "PHASE6_OK $release backup=" "$log"
  if ! grep -Fq "POST_DEPLOY_RETENTION {\"release\": \"$release\"" "$log" ||
     ! grep -q '^RETENTION_CHECKED ' "$log" || grep -q '^RETENTION_WARNING' "$log"; then
    echo "RETENTION_REVIEW site=$release log=$log" >&2
  else
    echo "RETENTION_AUTOMATIC_OK site=$release"
  fi
fi
