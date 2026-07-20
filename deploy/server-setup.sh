#!/usr/bin/env bash
set -Eeuo pipefail

APP_ROOT="${1:-/srv/toolsbar}"
LEGACY_APP_DIR="${2:-/www/wwwroot/toolsbar}"
APP_PORT="${3:-3000}"

log() {
  printf '[setup] %s\n' "$*"
}

fail() {
  printf '[setup] ERROR: %s\n' "$*" >&2
  exit 1
}

case "$APP_ROOT" in
  /*) ;;
  *) fail "APP_ROOT must be an absolute path" ;;
esac
[[ "$APP_ROOT" != "/" ]] || fail "APP_ROOT cannot be /"
[[ "$APP_ROOT" != "$LEGACY_APP_DIR" ]] || fail "Use a new APP_ROOT so the existing deployment remains available for rollback"
[[ "$APP_PORT" =~ ^[0-9]{2,5}$ ]] || fail "APP_PORT must be a valid port"

for command_name in node npm pm2 curl flock tar; do
  command -v "$command_name" >/dev/null || fail "$command_name is required"
done

mkdir -p "$APP_ROOT/releases" "$APP_ROOT/shared/logs" "$APP_ROOT/state"
touch "$APP_ROOT/deploy.lock"

if [[ ! -f "$APP_ROOT/shared/.env" && -f "$LEGACY_APP_DIR/.env" ]]; then
  cp "$LEGACY_APP_DIR/.env" "$APP_ROOT/shared/.env"
  chmod 600 "$APP_ROOT/shared/.env"
  log "Copied the existing .env into shared configuration"
fi

if [[ ! -L "$APP_ROOT/current" && -f "$LEGACY_APP_DIR/server.js" ]]; then
  bootstrap_name="bootstrap-$(date +%Y%m%d%H%M%S)"
  bootstrap_dir="$APP_ROOT/releases/$bootstrap_name"
  mkdir -p "$bootstrap_dir"
  tar -C "$LEGACY_APP_DIR" \
    --exclude=.git \
    --exclude=node_modules \
    --exclude=.env \
    --exclude=logs \
    -cf - . | tar -C "$bootstrap_dir" -xf -

  [[ -f "$bootstrap_dir/package-lock.json" ]] || fail "Existing application has no package-lock.json"
  ln -s "$APP_ROOT/shared/logs" "$bootstrap_dir/logs"
  if [[ -f "$APP_ROOT/shared/.env" ]]; then
    ln -s "$APP_ROOT/shared/.env" "$bootstrap_dir/.env"
  fi

  (cd "$bootstrap_dir" && npm ci --omit=dev --no-audit --no-fund && npm run preflight)
  ln -s "$bootstrap_dir" "$APP_ROOT/current.next"
  mv -Tf "$APP_ROOT/current.next" "$APP_ROOT/current"
  APP_VERSION="$bootstrap_name" pm2 startOrReload "$APP_ROOT/current/ecosystem.config.cjs" --update-env

  for attempt in {1..12}; do
    if curl --fail --silent --show-error --max-time 8 "http://127.0.0.1:$APP_PORT/" >/dev/null; then
      pm2 save
      log "Bootstrap release is serving traffic"
      break
    fi
    [[ "$attempt" -lt 12 ]] || fail "Bootstrap release did not become healthy"
    sleep 5
  done
else
  log "No legacy application was copied; the first deployment will create current"
fi

log "Server deployment root is ready at $APP_ROOT"
log "Run GitHub Actions with the same SSH user that owns this directory and runs PM2"
