#!/usr/bin/env bash
#
# 每日流量抓取 + 报告生成（生产环境用，供服务器 cron 调用）。
#
# 设计要点：
# - 通过发布软链 /www/wwwroot/toolsbar 运行，切换新版本后无需改 cron；
# - 快照与报告写到 release 之外的共享目录，避免每次发布被清理；
# - 日志写到与 PM2 日志同一个共享目录，随部署保留；
# - flock 互斥，避免上一次没跑完又叠加一次；
# - 写 last-run.json 记录本次退出码与快照数，便于快速判断是否失败。
#
# 手动执行：bash deploy/traffic-daily.sh; echo $?
# 可用环境变量覆盖：TRAFFIC_APP_DIR / TRAFFIC_SHARED_DIR / TRAFFIC_LOG_DIR / NODE_BIN

set -euo pipefail

APP_DIR="${TRAFFIC_APP_DIR:-/www/wwwroot/toolsbar}"
SHARED_DIR="${TRAFFIC_SHARED_DIR:-/www/wwwroot/toolsbar_traffic}"
LOG_DIR="${TRAFFIC_LOG_DIR:-/www/wwwroot/toolsbar_logs}"
LOG_FILE="$LOG_DIR/traffic-daily.log"
STATUS_FILE="$SHARED_DIR/last-run.json"
LOCK_FILE="$SHARED_DIR/.traffic.lock"

mkdir -p "$SHARED_DIR/data" "$LOG_DIR"

# cron 的 PATH 很短，node 通常不在其中：先看 NODE_BIN，再退回常见安装位置。
NODE_BIN="${NODE_BIN:-}"
if [ -z "$NODE_BIN" ]; then
  for candidate in "$(command -v node || true)" /usr/local/bin/node /usr/bin/node /www/server/nodejs/*/bin/node; do
    if [ -n "$candidate" ] && [ -x "$candidate" ]; then
      NODE_BIN="$candidate"
      break
    fi
  done
fi

started_at="$(date '+%Y-%m-%d %H:%M:%S %z')"
if [ -z "$NODE_BIN" ]; then
  echo "[$started_at] failed: node not found (set NODE_BIN=/path/to/node)" >> "$LOG_FILE"
  printf '{"startedAt":"%s","finishedAt":"%s","fetchStatus":null,"analyzeStatus":"skipped","error":"node not found"}\n' \
    "$started_at" "$(date '+%Y-%m-%d %H:%M:%S %z')" > "$STATUS_FILE"
  exit 1
fi

if [ ! -d "$APP_DIR" ]; then
  echo "[$started_at] failed: app dir not found: $APP_DIR" >> "$LOG_FILE"
  exit 1
fi

cd "$APP_DIR"

# 互斥：拿不到锁说明上一次还在跑，本次直接跳过（不算失败）。
if command -v flock >/dev/null 2>&1; then
  exec 9>"$LOCK_FILE"
  if ! flock -n 9; then
    echo "[$started_at] skipped: previous run still active" >> "$LOG_FILE"
    exit 0
  fi
fi

{
  echo "===== [$started_at] traffic:report start (node=$NODE_BIN, app=$(pwd -P)) ====="
} >> "$LOG_FILE"

set +e
TRAFFIC_DATA_DIR="$SHARED_DIR/data" TRAFFIC_REPORT_PATH="$SHARED_DIR/report.md" \
  "$NODE_BIN" scripts/fetch-traffic.js >> "$LOG_FILE" 2>&1
fetch_status=$?

analyze_status="skipped"
if [ "$fetch_status" -eq 0 ]; then
  TRAFFIC_DATA_DIR="$SHARED_DIR/data" TRAFFIC_REPORT_PATH="$SHARED_DIR/report.md" \
    "$NODE_BIN" scripts/analyze-traffic.js >> "$LOG_FILE" 2>&1
  analyze_status=$?
fi
set -e

finished_at="$(date '+%Y-%m-%d %H:%M:%S %z')"
snapshot_count="$(find "$SHARED_DIR/data" -maxdepth 1 -type f -name '20*.json' | wc -l | tr -d ' ')"

# 推送用的简短摘要：独立于抓取/分析，失败不影响本次抓取结果。
digest_status="skipped"
digest_file="$SHARED_DIR/digest.txt"
if [ "$analyze_status" = "0" ]; then
  if TRAFFIC_DATA_DIR="$SHARED_DIR/data" "$NODE_BIN" scripts/traffic-digest.js > "$digest_file.tmp" 2>> "$LOG_FILE"; then
    if mv "$digest_file.tmp" "$digest_file"; then
      digest_status="0"
    else
      rm -f "$digest_file.tmp"
      digest_status="1"
    fi
  else
    rm -f "$digest_file.tmp"
    digest_status="1"
  fi
fi

cat > "$STATUS_FILE" <<EOF
{"startedAt":"$started_at","finishedAt":"$finished_at","fetchStatus":$fetch_status,"analyzeStatus":"$analyze_status","digestStatus":"$digest_status","snapshots":$snapshot_count,"digest":"$digest_file","log":"$LOG_FILE"}
EOF

if [ "$fetch_status" -ne 0 ]; then
  echo "[$finished_at] run failed: fetch exit $fetch_status (see above)" >> "$LOG_FILE"
  exit "$fetch_status"
fi
if [ "$analyze_status" != "0" ]; then
  echo "[$finished_at] run failed: analyze exit $analyze_status (see above)" >> "$LOG_FILE"
  exit 1
fi

echo "[$finished_at] run ok: fetch=0 analyze=0 digest=$digest_status snapshots=$snapshot_count report=$SHARED_DIR/report.md" >> "$LOG_FILE"
