#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
tool_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
cd /root/WebCloneFigma || exit 1
exec python3 -I "$tool_dir/backup_retention.py" "$@"
