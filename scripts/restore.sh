#!/usr/bin/env bash
# Usage: ./scripts/restore.sh backup.db --replace
# Replaces the app database, with a rescue backup and a brief app stop.
set -euo pipefail
umask 077

if [[ $# != 2 || "$2" != --replace ]]; then
  printf 'Usage: %s backup.db --replace\nThis replaces the current SQLite database.\n' "$0" >&2
  exit 2
fi
source_path=$(realpath -- "$1")
[[ -f "$source_path" && -r "$source_path" && -s "$source_path" ]] || {
  printf 'Backup must be a readable, nonempty file.\n' >&2
  exit 1
}

project_dir=$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
cd "$project_dir"
command -v docker >/dev/null || { printf 'Docker is required.\n' >&2; exit 1; }

# Prepare the destination before stopping the app. The final rescue snapshot is
# taken AFTER the stop so contacts arriving just before shutdown are included.
rescue_path="$project_dir/backups/before-restore-$(date -u +%Y%m%dT%H%M%SZ)-$$.db"
mkdir -p -- "$(dirname -- "$rescue_path")"
temporary_rescue_path=$(mktemp "${rescue_path}.tmp.XXXXXX")

app_stopped=false
rescue_saved=false
cleanup() {
  local status=$?
  rm -f -- "$temporary_rescue_path"
  if [[ "$app_stopped" == true ]]; then
    docker compose start app >&2 || true
  fi
  if [[ $status != 0 ]]; then
    printf 'Restore did not finish.\n' >&2
    if [[ "$rescue_saved" == true ]]; then
      printf 'Rescue backup: %s\n' "$rescue_path" >&2
    else
      printf 'No validated rescue snapshot was saved; the replacement step did not run.\n' >&2
    fi
  fi
  exit "$status"
}
trap cleanup EXIT

rescue_command=$(cat <<'SH'
set -eu
umask 077
[ -f /app/data/portfolio.db ] || { printf 'Current portfolio database is missing.\n' >&2; exit 1; }
snapshot_path=$(mktemp /app/data/.portfolio-rescue.XXXXXX)
trap 'rm -f "$snapshot_path" "$snapshot_path-wal" "$snapshot_path-shm"' EXIT
sqlite3 /app/data/portfolio.db '.timeout 10000' ".backup '$snapshot_path'"
integrity=$(sqlite3 -readonly "$snapshot_path" 'PRAGMA integrity_check;')
[ "$integrity" = ok ] || { printf 'Rescue snapshot failed its integrity check.\n' >&2; exit 1; }
cat "$snapshot_path"
SH
)

restore_command=$(cat <<'SH'
set -eu
umask 077
# Stage on the same disk as the database, keeping the final replacement atomic.
incoming_path=$(mktemp /app/data/.portfolio-restore.XXXXXX)
trap 'rm -f "$incoming_path" "$incoming_path-wal" "$incoming_path-shm"' EXIT
cat > "$incoming_path"
integrity=$(sqlite3 -readonly "$incoming_path" 'PRAGMA integrity_check;')
[ "$integrity" = ok ] || { printf 'Incoming backup failed its integrity check.\n' >&2; exit 1; }
tables=$(sqlite3 -readonly "$incoming_path" "SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name IN ('PortfolioContent', 'ContactMessages');")
[ "$tables" = 2 ] || { printf 'This is not a portfolio database backup.\n' >&2; exit 1; }
chmod 600 "$incoming_path"
# No application is running during this step. Flush the old WAL before replacing.
checkpoint=$(sqlite3 /app/data/portfolio.db '.timeout 10000' 'PRAGMA wal_checkpoint(TRUNCATE);')
case "$checkpoint" in
  0\|*) ;;
  *) printf 'Database is still busy; restore stopped without replacing it.\n' >&2; exit 1 ;;
esac
rm -f /app/data/portfolio.db-wal /app/data/portfolio.db-shm
mv "$incoming_path" /app/data/portfolio.db
SH
)

docker compose stop app
app_stopped=true
# This snapshot contains every committed contact before the application stopped.
docker compose run --rm --no-deps -T --entrypoint /bin/sh app -ec "$rescue_command" > "$temporary_rescue_path"
[[ -s "$temporary_rescue_path" ]] || { printf 'Rescue export was empty.\n' >&2; exit 1; }
chmod 600 "$temporary_rescue_path"
mv -- "$temporary_rescue_path" "$rescue_path"
rescue_saved=true

docker compose run --rm --no-deps -T --entrypoint /bin/sh app -ec "$restore_command" < "$source_path"
docker compose start app
app_stopped=false
printf 'Database restored. Rescue backup: %s\n' "$rescue_path"
printf 'Check readiness with docker compose ps and curl http://127.0.0.1:8080/health\n'
