#!/usr/bin/env bash
# Runs the editor and the API locally.
#
#   scripts/dev.sh          API in docker + `ng serve` with live reload -> http://localhost:4200
#   scripts/dev.sh prod     production build of the editor, served with the API -> http://localhost:8080
#   scripts/dev.sh stop     stops the API containers
#
# Needs docker (with compose) and node. The API is the omega-api-php repo next to
# this one (override with OMEGA_API_DIR). Data: SQLite in omega-api-php/var/data.db,
# project files in ~/omega-storage (override with OMEGA_STORAGE).
# Ctrl+C stops ng serve and the API; KEEP_API=1 leaves the API running.
set -euo pipefail

EDITOR_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="${OMEGA_API_DIR:-$EDITOR_DIR/../omega-api-php}"
DIST="$EDITOR_DIR/dist/omega-editor/browser"
MODE="${1:-serve}"

say() { printf '\033[1;36m==> %s\033[0m\n' "$*"; }
die() { printf '\033[1;31mError: %s\033[0m\n' "$*" >&2; exit 1; }

[ -d "$API_DIR" ] || die "API not found in $API_DIR (set OMEGA_API_DIR)."
command -v docker >/dev/null || die "docker is not installed."
docker compose version >/dev/null 2>&1 || die "docker compose is not available."

compose() { (cd "$API_DIR" && EDITOR_DIST="$DIST" docker compose "$@"); }

if [ "$MODE" = stop ]; then
  compose stop
  exit 0
fi
[ "$MODE" = serve ] || [ "$MODE" = prod ] || die "unknown mode '$MODE' (use: serve, prod, stop)."

cd "$EDITOR_DIR"
if [ ! -d node_modules ]; then
  say "Installing the editor's dependencies (npm ci)"
  npm ci
fi

if [ "$MODE" = prod ]; then
  say "Building the editor (production)"
  npx ng build
fi
# nginx mounts this folder; create it so docker does not create it as root.
mkdir -p "$DIST" "${OMEGA_STORAGE:-$HOME/omega-storage}"

say "Starting the API (docker compose in $API_DIR)"
compose up -d --build
if [ ! -f "$API_DIR/vendor/autoload.php" ]; then
  say "Installing the API's dependencies (composer)"
  compose exec -T app composer install --no-interaction
fi
compose exec -T app php bin/console doctrine:migrations:migrate -n --allow-no-migration -q

for _ in $(seq 1 30); do
  curl -sf http://localhost:8080/api/health >/dev/null && break
  sleep 1
done
curl -sf http://localhost:8080/api/health >/dev/null || die "the API does not answer on http://localhost:8080/api/health (see: cd $API_DIR && docker compose logs)."
say "API ready: http://localhost:8080/api/health"

if [ "$MODE" = prod ]; then
  say "Editor (production build): http://localhost:8080  — stop with: scripts/dev.sh stop"
  exit 0
fi

if [ -z "${KEEP_API:-}" ]; then
  trap 'echo; say "Stopping the API"; compose stop >/dev/null' EXIT
fi
say "Editor: http://localhost:4200  (Ctrl+C to stop)"
OMEGA_API=http://localhost:8080 npx ng serve
