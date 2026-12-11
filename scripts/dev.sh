#!/usr/bin/env bash
# Runs the editor and the API locally.
#
#   scripts/dev.sh          API in docker + `ng serve` with live reload -> http://localhost:4200
#   scripts/dev.sh prod     production build of the editor, served with the API -> http://localhost:8080
#   scripts/dev.sh stop     stops the API containers
#
# Needs docker (with compose), git and node 22+ (picked through nvm from .nvmrc
# when the default node is older). The API is the omega-api repo next to this
# one (override with OMEGA_API_DIR); it is cloned when missing. Data: SQLite in omega-api/var/data.db,
# project files in ~/omega-storage (override with OMEGA_STORAGE).
# Ctrl+C stops ng serve and the API; KEEP_API=1 leaves the API running.
set -euo pipefail

EDITOR_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="${OMEGA_API_DIR:-$EDITOR_DIR/../omega-api}"
DIST="$EDITOR_DIR/dist/omega-editor/browser"
# Absolute path: the snap docker client has its own HOME, so a `~` in the
# compose file would point inside ~/snap/docker/ (created by root, unwritable).
STORAGE="${OMEGA_STORAGE:-$HOME/omega-storage}"
MODE="${1:-serve}"

say() { printf '\033[1;36m==> %s\033[0m\n' "$*"; }
die() { printf '\033[1;31mError: %s\033[0m\n' "$*" >&2; exit 1; }

API_REPO="https://github.com/tugapse/omega-api.git"

# Node: Angular needs 22+. Switch through nvm when the current node is older.
node_ok() { command -v node >/dev/null && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge "$(cat "$EDITOR_DIR/.nvmrc")" ]; }
ensure_node() {
  node_ok && return
  local want; want="$(cat "$EDITOR_DIR/.nvmrc")"
  export NVM_DIR="${NVM_DIR:-$HOME/.nvm}"
  [ -s "$NVM_DIR/nvm.sh" ] || die "node $want+ is needed (found: $(node -v 2>/dev/null || echo none)). Install it, or install nvm."
  say "Switching to node $want with nvm"
  set +eu  # nvm.sh does not run under -e/-u
  . "$NVM_DIR/nvm.sh"
  nvm use "$want" >/dev/null 2>&1 || nvm install "$want"
  set -eu
  node_ok || die "could not switch to node $want with nvm."
}

# Docker: daemon reachable by this user.
ensure_docker() {
  command -v docker >/dev/null || die "docker is not installed."
  docker compose version >/dev/null 2>&1 || die "docker compose is not available."
  local info; info="$(docker info 2>&1)" && return
  if [[ "$info" == *"permission denied"* ]]; then
    local is_snap=; command -v snap >/dev/null && snap list docker >/dev/null 2>&1 && is_snap=1
    local sock_group; sock_group="$(stat -c %G /var/run/docker.sock 2>/dev/null || true)"
    # The daemon started before the docker group existed: the socket kept group root.
    if getent group docker | grep -qw "$USER" && [ -n "$sock_group" ] && [ "$sock_group" != docker ]; then
      die "the docker socket has group '$sock_group', not 'docker': restart the daemon so it picks up the group:
    $([ -n "$is_snap" ] && echo 'sudo snap disable docker && sudo snap enable docker' || echo 'sudo systemctl restart docker')
  then run this script again."
    fi
    # In the docker group, but not in this login session yet: re-run under it.
    if [ -z "${OMEGA_SG:-}" ] && getent group docker | grep -qw "$USER"; then
      say "Re-running with the docker group (log out and in to make it permanent)"
      exec env OMEGA_SG=1 sg docker -c "$(printf '%q ' "$0" "$@")"
    fi
    die "$USER cannot use docker. Fix it once with:
    sudo groupadd -f docker && sudo usermod -aG docker $USER
    $([ -n "$is_snap" ] && echo 'sudo snap disable docker && sudo snap enable docker' || echo 'sudo systemctl restart docker')
  then run this script again (or log out and in)."
  fi
  die "the docker daemon is not running (start it: sudo systemctl start docker, or sudo snap start docker)."
}

ensure_docker "$@"
if [ ! -d "$API_DIR" ]; then
  command -v git >/dev/null || die "git is not installed (needed to clone the API)."
  say "Cloning the API into $API_DIR"
  git clone "$API_REPO" "$API_DIR"
fi

compose() { (cd "$API_DIR" && EDITOR_DIST="$DIST" OMEGA_STORAGE="$STORAGE" docker compose "$@"); }

if [ "$MODE" = stop ]; then
  compose stop
  exit 0
fi
[ "$MODE" = serve ] || [ "$MODE" = prod ] || die "unknown mode '$MODE' (use: serve, prod, stop)."

command -v curl >/dev/null || die "curl is not installed."
ensure_node
cd "$EDITOR_DIR"
if [ ! -d node_modules ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
  say "Installing the editor's dependencies (npm ci)"
  npm ci
fi
node scripts/locales.mjs

if [ "$MODE" = prod ]; then
  say "Building the editor (production)"
  npx ng build
fi
# nginx mounts this folder; create it so docker does not create it as root.
mkdir -p "$DIST" "$STORAGE"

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
