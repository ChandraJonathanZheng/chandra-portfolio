#!/usr/bin/env bash
# Usage: ./scripts/backup.sh [output-file.db]
# Uses SQLite's online backup API. The running app does not need to stop.
set -euo pipefail
umask 077

project_dir=$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
cd "$project_dir"

command -v docker >/dev/null || { printf 'Docker is required.\n' >&2; exit 1; }
[[ $# -le 1 ]] || { printf 'Usage: %s [output-file.db]\n' "$0" >&2; exit 2; }

stamp="$(date -u +%Y%m%dT%H%M%SZ)-$$"
output_path=${1:-"$project_dir/backups/portfolio-$stamp.db"}
[[ ! -e "$output_path" ]] || { printf 'Refusing to overwrite %s\n' "$output_path" >&2; exit 1; }
mkdir -p -- "$(dirname -- "$output_path")"
temporary_path=$(mktemp "${output_path}.tmp.XXXXXX")
# Stage on the data volume so backup size is not limited by the /tmp tmpfs.
remote_path="/app/data/.portfolio-backup-$stamp.db"

cleanup() {
  rm -f -- "$temporary_path"
  docker compose exec -T app rm -f -- "$remote_path" "$remote_path-wal" "$remote_path-shm" >/dev/null 2>&1 || true
}
trap cleanup EXIT

docker compose exec -T app sqlite3 /app/data/portfolio.db \
  '.timeout 10000' ".backup '$remote_path'"
integrity=$(docker compose exec -T app sqlite3 -readonly "$remote_path" 'PRAGMA integrity_check;')
[[ "$integrity" == ok ]] || { printf 'Backup integrity check failed: %s\n' "$integrity" >&2; exit 1; }

docker compose exec -T app cat "$remote_path" > "$temporary_path"
[[ -s "$temporary_path" ]] || { printf 'Backup export was empty.\n' >&2; exit 1; }
chmod 600 "$temporary_path"
mv -- "$temporary_path" "$output_path"
printf 'Backup saved and integrity checked: %s\n' "$output_path"
