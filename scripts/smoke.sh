#!/usr/bin/env bash
# Usage: ./scripts/smoke.sh [base-url] [--check-persistence]
# This writes one clearly labelled test contact message.
# --check-persistence also restarts the local app container briefly.
set -euo pipefail

project_dir=$(CDPATH= cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
cd "$project_dir"

base_url=http://127.0.0.1:8080
check_persistence=false
for argument in "$@"; do
  case "$argument" in
    --check-persistence) check_persistence=true ;;
    http://*|https://*) base_url=${argument%/} ;;
    *) printf 'Usage: %s [base-url] [--check-persistence]\n' "$0" >&2; exit 2 ;;
  esac
done

for command in curl python3; do
  command -v "$command" >/dev/null || { printf '%s is required.\n' "$command" >&2; exit 1; }
done

temporary_dir=$(mktemp -d)
trap 'rm -rf -- "$temporary_dir"' EXIT
test_email="smoke-$(date -u +%Y%m%dT%H%M%SZ)-$$@example.invalid"

expect_status() {
  local expected=$1
  local label=$2
  shift 2
  local actual
  actual=$(curl --silent --show-error --connect-timeout 5 --max-time 20 \
    --output "$temporary_dir/response.json" --write-out '%{http_code}' "$@")
  if [[ "$actual" != "$expected" ]]; then
    printf 'FAIL %s: expected HTTP %s, received %s.\n' "$label" "$expected" "$actual" >&2
    cat "$temporary_dir/response.json" >&2
    printf '\n' >&2
    exit 1
  fi
  printf 'PASS %s (HTTP %s)\n' "$label" "$actual"
}

expect_status 200 health "$base_url/health"
expect_status 200 portfolio "$base_url/api/portfolio"
python3 - "$temporary_dir/response.json" <<'PY'
import json
import sys
with open(sys.argv[1], encoding='utf-8') as handle:
    data = json.load(handle)
assert isinstance(data, dict), 'Portfolio must be a JSON object.'
assert isinstance(data.get('projects'), list) and data['projects'], 'Expected sample projects.'
assert isinstance(data.get('hero'), dict), 'Expected hero content.'
print('PASS portfolio JSON structure')
PY

expect_status 404 'unknown API route' "$base_url/api/route-that-does-not-exist"
expect_status 400 'contact validation' "$base_url/api/contact" \
  --request POST --header 'Content-Type: application/json' \
  --data '{"name":"A","email":"invalid","message":"short"}'

printf '{"name":"Deployment smoke test","email":"%s","message":"This is a deployment smoke test. This sample can be deleted."}' \
  "$test_email" > "$temporary_dir/contact.json"
expect_status 201 'valid contact saved' "$base_url/api/contact" \
  --request POST --header 'Content-Type: application/json' \
  --data-binary "@$temporary_dir/contact.json"

if [[ "$check_persistence" == true ]]; then
  command -v docker >/dev/null || { printf 'Docker is required for --check-persistence.\n' >&2; exit 1; }
  # test_email is generated above from a fixed, SQL-safe character set.
  query="SELECT COUNT(*) FROM ContactMessages WHERE Email = '$test_email';"
  count=$(docker compose exec -T app sqlite3 -readonly /app/data/portfolio.db "$query")
  [[ "$count" == 1 ]] || { printf 'FAIL message was not found in the local SQLite database.\n' >&2; exit 1; }
  printf 'PASS contact exists in SQLite; restarting the local app...\n'
  docker compose restart app

  ready=false
  for ((attempt=1; attempt<=30; attempt++)); do
    if curl --fail --silent --show-error --max-time 2 "$base_url/health" >/dev/null 2>&1; then
      ready=true
      break
    fi
    sleep 1
  done
  [[ "$ready" == true ]] || { printf 'FAIL app did not become healthy after restart.\n' >&2; exit 1; }
  count=$(docker compose exec -T app sqlite3 -readonly /app/data/portfolio.db "$query")
  [[ "$count" == 1 ]] || { printf 'FAIL contact did not survive the app restart.\n' >&2; exit 1; }
  printf 'PASS contact persisted across container restart\n'
fi

printf 'Smoke test passed. Saved sample email: %s\n' "$test_email"
