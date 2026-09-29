#!/usr/bin/env bash
#
# ToolsBar 一键部署脚本（在服务器上以 root 执行）
#
# 用法：
#   bash /root/deploy-toolsbar.sh                  # 部署 codex/tool-platform 的最新提交
#   bash /root/deploy-toolsbar.sh --keep 5         # 保留最近 5 个 release/backup（默认 3）
#   bash /root/deploy-toolsbar.sh --branch <分支>   # 临时部署其他分支
#
# 流程：克隆新版本到独立目录 → 复制 .env → 装依赖 → 跑门禁 → 切换软链 →
#       重启 PM2 → 健康检查 → 记录当前 release → 清理旧版本
#
# 安全保证：门禁（preflight / check）在切换软链之前执行；脚本开头即启用
#          set -euo pipefail，任何一步失败都会立即中止，线上版本保持不变。
#
# 首次安装（在宝塔终端执行一次）：
#   install -m 755 /www/wwwroot/toolsbar/deploy/release.sh /root/deploy-toolsbar.sh

set -euo pipefail

BRANCH="codex/tool-platform"
KEEP=3

while [ $# -gt 0 ]; do
  case "$1" in
    --branch) BRANCH="${2:?--branch 需要参数}"; shift 2 ;;
    --keep)   KEEP="${2:?--keep 需要参数}";     shift 2 ;;
    -h|--help) sed -n '2,19p' "$0"; exit 0 ;;
    *) echo "未知参数：$1（可用：--branch / --keep / --help）" >&2; exit 2 ;;
  esac
done

REPO="git@github.com:roykim26/ToolsBar.git"
GIT_KEY="/root/.ssh/toolsbar_deploy"
APP_ROOT="/www/wwwroot"
LIVE_DIR="$APP_ROOT/toolsbar"
STATE_FILE="/root/toolsbar_current_release.txt"
HEALTH_URL="http://127.0.0.1:3000/healthz"
PUBLIC_URL="https://toolsbar.cn"

STAMP="$(date +%Y%m%d_%H%M%S)"
RELEASE="$APP_ROOT/toolsbar_release_$STAMP"
BACKUP="$APP_ROOT/toolsbar_backup_$STAMP"

log() { printf '\n=== %s ===\n' "$*"; }

log "1/8 克隆 $BRANCH 到 $RELEASE"
GIT_SSH_COMMAND="ssh -i $GIT_KEY -o IdentitiesOnly=yes" \
  git clone --branch "$BRANCH" --single-branch "$REPO" "$RELEASE"
cd "$RELEASE"
git log -1 --oneline
SHA="$(git rev-parse HEAD)"

log "2/8 复制 .env 与预建日志目录"
cp "$LIVE_DIR/.env" "$RELEASE/.env"
mkdir -p "$RELEASE/logs"

log "3/8 安装依赖"
npm install --omit=dev

log "4/8 门禁：preflight"
npm run preflight

log "5/8 门禁：check"
npm run check

log "6/8 切换软链并重启 PM2"
mv "$LIVE_DIR" "$BACKUP"
ln -s "$RELEASE" "$LIVE_DIR"
pm2 delete toolsbar 2>/dev/null || true
pm2 start ecosystem.config.cjs --only toolsbar --update-env
pm2 save
pm2 status

log "7/8 健康检查"
if HEALTH="$(curl -sf --max-time 10 "$HEALTH_URL")"; then
  echo "$HEALTH"
  case "$HEALTH" in
    *"$SHA"*) echo "本机 healthz 已报告 $SHA" ;;
    *) echo "警告：healthz 未报告 $SHA，请执行 pm2 logs toolsbar 排查" >&2 ;;
  esac
else
  echo "警告：healthz 无法访问，请执行 pm2 logs toolsbar 排查" >&2
fi
curl -I -s "$PUBLIC_URL"
curl -I -s "$PUBLIC_URL/articles"
curl -I -s "$PUBLIC_URL/sitemap.xml"
curl -s "$PUBLIC_URL/ads.txt"

log "8/8 记录当前 release 并清理旧版本"
echo "$RELEASE" > "$STATE_FILE"
cat "$STATE_FILE"

prune() {
  local prefix="$1" dir
  while read -r dir; do
    if [ "$dir" != "$RELEASE" ]; then
      echo "删除旧版本：$dir"
      rm -rf "$dir"
    fi
  done < <(ls -1dt "$prefix"* 2>/dev/null | tail -n "+$((KEEP + 1))" || true)
}
prune "$APP_ROOT/toolsbar_release_"
prune "$APP_ROOT/toolsbar_backup_"

echo
echo "部署完成，当前版本目录：$RELEASE"
echo "回滚到上一个版本："
echo "  rm $LIVE_DIR && ln -s $BACKUP $LIVE_DIR && pm2 delete toolsbar && cd $BACKUP && pm2 start ecosystem.config.cjs --only toolsbar --update-env && pm2 save"

if [ -f "$RELEASE/deploy/release.sh" ] && ! cmp -s "$0" "$RELEASE/deploy/release.sh"; then
  echo
  echo "提示：仓库里的部署脚本已更新，可重新安装以获得最新逻辑："
  echo "  install -m 755 $RELEASE/deploy/release.sh /root/deploy-toolsbar.sh"
fi