#!/usr/bin/env bash
set -Eeuo pipefail

ACTION="${1:-}"
SHA="${2:-}"

if [[ "$ACTION" == "deploy" ]]; then
  ARCHIVE="${3:-}"
  APP_ROOT="${4:-/srv/toolsbar}"
  PUBLIC_URL="${5:-https://toolsbar.cn}"
  APP_PORT="${6:-3000}"
else
  ARCHIVE=""
  APP_ROOT="${3:-/srv/toolsbar}"
  PUBLIC_URL="${4:-https://toolsbar.cn}"
  APP_PORT="${5:-3000}"
fi

RELEASES_DIR="$APP_ROOT/releases"
SHARED_DIR="$APP_ROOT/shared"
STATE_DIR="$APP_ROOT/state"
CURRENT_LINK="$APP_ROOT/current"
PREVIOUS_LINK="$APP_ROOT/previous"
PENDING_FILE="$STATE_DIR/pending"
SUCCESS_FILE="$STATE_DIR/last-success"
LOCK_FILE="$APP_ROOT/deploy.lock"
APP_NAME="toolsbar"
KEEP_RELEASES=5

log() {
  printf '[deploy] %s\n' "$*"
}

fail() {
  printf '[deploy] ERROR: %s\n' "$*" >&2
  exit 1
}

validate_inputs() {
  case "$APP_ROOT" in
    /*) ;;
    *) fail "APP_ROOT must be an absolute path" ;;
  esac
  [[ "$APP_ROOT" != "/" ]] || fail "APP_ROOT cannot be /"
  [[ "$APP_PORT" =~ ^[0-9]{2,5}$ ]] || fail "APP_PORT must be a valid port"
  [[ "$ACTION" =~ ^(deploy|confirm|rollback)$ ]] || fail "Action must be deploy, confirm, or rollback"
  [[ "$SHA" =~ ^[0-9a-f]{40}$ ]] || fail "A full 40-character commit SHA is required"
}

safe_remove_release() {
  local target="$1"
  case "$target" in
    "$RELEASES_DIR"/*) rm -rf -- "$target" ;;
    *) fail "Refusing to remove path outside releases: $target" ;;
  esac
}

atomic_link() {
  local link_path="$1"
  local target="$2"
  local temporary="${link_path}.next.$$"
  ln -s "$target" "$temporary"
  mv -Tf "$temporary" "$link_path"
}

reload_release() {
  local release_path="$1"
  local version="$2"
  APP_VERSION="$version" pm2 startOrReload "$release_path/ecosystem.config.cjs" --update-env
}

health_matches() {
  local url="$1"
  local expected="$2"
  local payload
  payload="$(curl --fail --silent --show-error --max-time 8 \
    -H 'Cache-Control: no-cache' \
    "${url%/}/healthz?expected=$expected&cacheBust=$(date +%s)")" || return 1
  [[ "$payload" == *'"ok":true'* && "$payload" == *"\"version\":\"$expected\""* ]]
}

wait_for_health() {
  local url="$1"
  local expected="$2"
  local attempts="${3:-12}"
  local attempt
  for ((attempt = 1; attempt <= attempts; attempt += 1)); do
    if health_matches "$url" "$expected"; then
      return 0
    fi
    log "Health check $attempt/$attempts has not reported $expected yet"
    sleep 5
  done
  return 1
}

restore_previous() {
  local failed_release="${1:-}"
  local previous_release="${2:-}"

  [[ -n "$previous_release" && -d "$previous_release" ]] || {
    log "No previous atomic release is available; leaving the existing PM2 process for inspection"
    return 1
  }

  log "Rolling back to $previous_release"
  atomic_link "$CURRENT_LINK" "$previous_release"
  atomic_link "$PREVIOUS_LINK" "$failed_release"
  reload_release "$CURRENT_LINK" "$(basename "$previous_release")"

  if ! wait_for_health "http://127.0.0.1:$APP_PORT" "$(basename "$previous_release")" 6; then
    curl --fail --silent --show-error --max-time 8 "http://127.0.0.1:$APP_PORT/" >/dev/null || true
    log "The previous release does not expose a matching version endpoint; PM2 was restored and needs inspection"
  fi
}

prune_releases() {
  local current_target previous_target index entry
  current_target="$(readlink -f "$CURRENT_LINK" 2>/dev/null || true)"
  previous_target="$(readlink -f "$PREVIOUS_LINK" 2>/dev/null || true)"
  index=0

  while IFS= read -r entry; do
    [[ -n "$entry" ]] || continue
    index=$((index + 1))
    if (( index <= KEEP_RELEASES )) || [[ "$entry" == "$current_target" || "$entry" == "$previous_target" ]]; then
      continue
    fi
    log "Removing old release $entry"
    safe_remove_release "$entry"
  done < <(find "$RELEASES_DIR" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' | sort -nr | cut -d' ' -f2-)
}

deploy_release() {
  [[ -f "$ARCHIVE" ]] || fail "Release archive not found: $ARCHIVE"

  local release_path="$RELEASES_DIR/$SHA"
  local previous_release=""
  local switched=0

  if [[ -L "$CURRENT_LINK" ]]; then
    previous_release="$(readlink -f "$CURRENT_LINK")"
  fi

  on_deploy_error() {
    local exit_code=$?
    trap - ERR
    log "Deployment failed near line ${BASH_LINENO[0]}"
    if (( switched == 1 )); then
      restore_previous "$release_path" "$previous_release" || true
    fi
    if [[ -d "$release_path" && "$(readlink -f "$CURRENT_LINK" 2>/dev/null || true)" != "$release_path" ]]; then
      safe_remove_release "$release_path"
    fi
    rm -f -- "$PENDING_FILE"
    exit "$exit_code"
  }
  trap on_deploy_error ERR

  if [[ "$release_path" == "$previous_release" ]]; then
    local rollback_target
    rollback_target="$(readlink -f "$PREVIOUS_LINK" 2>/dev/null || true)"
    wait_for_health "http://127.0.0.1:$APP_PORT" "$SHA"
    printf '%s\n%s\n' "$SHA" "$rollback_target" >"$PENDING_FILE.next"
    mv -f "$PENDING_FILE.next" "$PENDING_FILE"
    trap - ERR
    log "Release $SHA is already active and healthy; awaiting external confirmation"
    return
  fi

  if [[ -d "$release_path" && "$release_path" != "$previous_release" ]]; then
    safe_remove_release "$release_path"
  fi
  mkdir -p "$release_path"
  tar -xzf "$ARCHIVE" -C "$release_path"

  [[ -f "$release_path/server.js" && -f "$release_path/package-lock.json" ]] || \
    fail "The release archive is missing required application files"

  rm -f -- "$release_path/.env"
  if [[ -f "$SHARED_DIR/.env" ]]; then
    ln -s "$SHARED_DIR/.env" "$release_path/.env"
  fi
  rm -rf -- "$release_path/logs"
  ln -s "$SHARED_DIR/logs" "$release_path/logs"

  log "Installing production dependencies for $SHA"
  (cd "$release_path" && npm ci --omit=dev --no-audit --no-fund)
  log "Running release checks before switching traffic"
  (cd "$release_path" && APP_VERSION="$SHA" npm run preflight && APP_VERSION="$SHA" npm run check)

  printf '%s\n%s\n' "$SHA" "$previous_release" >"$PENDING_FILE.next"
  mv -f "$PENDING_FILE.next" "$PENDING_FILE"
  if [[ -n "$previous_release" ]]; then
    atomic_link "$PREVIOUS_LINK" "$previous_release"
  fi
  atomic_link "$CURRENT_LINK" "$release_path"
  switched=1

  log "Reloading PM2 with release $SHA"
  reload_release "$CURRENT_LINK" "$SHA"
  wait_for_health "http://127.0.0.1:$APP_PORT" "$SHA"

  trap - ERR
  log "Local health check passed for $SHA; awaiting external confirmation"
}

confirm_release() {
  [[ -f "$PENDING_FILE" ]] || fail "No pending deployment exists"
  local pending_sha
  pending_sha="$(sed -n '1p' "$PENDING_FILE")"
  [[ "$pending_sha" == "$SHA" ]] || fail "Pending release is $pending_sha, not $SHA"
  health_matches "http://127.0.0.1:$APP_PORT" "$SHA" || fail "Local health no longer matches $SHA"
  printf '%s\n' "$SHA" >"$SUCCESS_FILE"
  rm -f -- "$PENDING_FILE"
  prune_releases
  pm2 save
  log "Release $SHA is confirmed"
}

rollback_release() {
  [[ -f "$PENDING_FILE" ]] || fail "No pending deployment exists"
  local pending_sha previous_release failed_release
  pending_sha="$(sed -n '1p' "$PENDING_FILE")"
  previous_release="$(sed -n '2p' "$PENDING_FILE")"
  [[ "$pending_sha" == "$SHA" ]] || fail "Pending release is $pending_sha, not $SHA"
  failed_release="$RELEASES_DIR/$pending_sha"
  restore_previous "$failed_release" "$previous_release"
  rm -f -- "$PENDING_FILE"
  if [[ -d "$failed_release" && "$(readlink -f "$CURRENT_LINK" 2>/dev/null || true)" != "$failed_release" ]]; then
    safe_remove_release "$failed_release"
  fi
  log "Rolled back failed release $SHA"
}

validate_inputs
mkdir -p "$RELEASES_DIR" "$SHARED_DIR/logs" "$STATE_DIR"
command -v flock >/dev/null || fail "flock is required (install util-linux)"
command -v pm2 >/dev/null || fail "pm2 is required"
command -v npm >/dev/null || fail "npm is required"
command -v curl >/dev/null || fail "curl is required"

exec 9>"$LOCK_FILE"
flock -w 120 9 || fail "Another deployment is still running"

case "$ACTION" in
  deploy) deploy_release ;;
  confirm) confirm_release ;;
  rollback) rollback_release ;;
esac
