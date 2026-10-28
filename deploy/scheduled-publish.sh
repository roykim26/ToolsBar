#!/usr/bin/env bash
#
# 定时发布：重建文章产物，把已到 publishedAt 的预排文章正式发布上线。
#
# 安装（宝塔终端，执行一次）：
#   install -m 755 /www/wwwroot/toolsbar/deploy/scheduled-publish.sh /root/publish-scheduled-content.sh
#   crontab -e
#   # 每天 08:10 检查一次（追加下面一行）
#   10 8 * * * bash /root/publish-scheduled-content.sh >> /www/wwwroot/toolsbar_logs/scheduled-publish.log 2>&1
#
# 逻辑：未到期的文章不会进入文章列表、首页推荐与 sitemap；到期当天重建后重启应用生效。
#       产物没有变化时不重启，避免每天无意义的中断。

set -euo pipefail

LIVE_DIR="/www/wwwroot/toolsbar"
LOG_DIR="/www/wwwroot/toolsbar_logs"
HEALTH_URL="http://127.0.0.1:3000/healthz"

# cron 的 PATH 很短，宝塔安装的 Node 常在 /www/server/nodejs/*/bin，找不到时补上。
if ! command -v npm >/dev/null 2>&1; then
  NODE_BIN_DIR="$(ls -d /www/server/nodejs/*/bin 2>/dev/null | tail -n 1 || true)"
  if [ -n "$NODE_BIN_DIR" ]; then
    export PATH="$NODE_BIN_DIR:$PATH:/usr/local/bin"
  fi
fi

stamp() { date '+%F %T'; }

cd "$(readlink -f "$LIVE_DIR")"
mkdir -p "$LOG_DIR"

echo "[$(stamp)] 检查预排文章（发布目录：$(pwd)）"
npm run sitemap

if [ -z "$(git status --porcelain -- public)" ]; then
  echo "[$(stamp)] 没有到期的预排文章，跳过重启"
  exit 0
fi

echo "[$(stamp)] 检测到新发布内容，重启应用"
pm2 restart toolsbar --update-env
pm2 save

for _ in $(seq 1 10); do
  if curl -sf --max-time 5 "$HEALTH_URL" >/dev/null 2>&1; then
    echo "[$(stamp)] 健康检查通过：$(curl -sf --max-time 5 "$HEALTH_URL")"
    exit 0
  fi
  sleep 1
done

echo "[$(stamp)] 错误：重启后健康检查失败，请检查 pm2 logs toolsbar" >&2
exit 1
