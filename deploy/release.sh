#!/usr/bin/env bash
#
# ToolsBar 一键部署脚本（在服务器上以 root 执行）
#
# 用法：
#   bash /root/deploy-toolsbar.sh                  # 部署 codex/tool-platform 的最新提交
#   bash /root/deploy-toolsbar.sh --keep 5         # 保留最近 5 个 release/backup（默认 3）
#   bash /root/deploy-toolsbar.sh --branch <分支>   # 临时部署其他分支
#
# 流程：克隆新版本到独立目录 → 复制 .env 并预建共享日志目录 → 装依赖 →
#       生成文章与 sitemap（按发布日过滤预排文章）→ 跑门禁 →
#       原子切换软链 → 重启 PM2 → 健康检查（SHA 不符自动回滚）→ 记录当前 release → 清理旧版本
#
# 安全保证：门禁在切换软链之前执行；脚本开头即启用 set -euo pipefail；
#          切换后若 /healthz 未报告本次 commit，会自动回滚软链并退出非 0。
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
SHARED_LOG_DIR="$APP_ROOT/toolsbar_logs"
STATE_FILE="/root/toolsbar_current_release.txt"
HEALTH_URL="http://127.0.0.1:3000/healthz"
PUBLIC_URL="https://toolsbar.cn"

STAMP="$(date +%Y%m%d_%H%M%S)"
RELEASE="$APP_ROOT/toolsbar_release_$STAMP"
BACKUP="$APP_ROOT/toolsbar_backup_$STAMP"

log() { printf '\n=== %s ===\n' "$*"; }

# 切换前的任何失败都清掉半成品目录，避免重复 .env 副本和磁盘残留堆积。
SWITCHED=0
cleanup_failed_release() {
  local code=$?
  if [ "$code" -ne 0 ] && [ "$SWITCHED" -eq 0 ] && [ -d "$RELEASE" ]; then
    echo "部署失败，清理未启用的版本目录：$RELEASE" >&2
    rm -rf "$RELEASE"
  fi
}
trap cleanup_failed_release EXIT

log "1/8 克隆 $BRANCH 到 $RELEASE"
GIT_SSH_COMMAND="ssh -i $GIT_KEY -o IdentitiesOnly=yes" \
  git clone --branch "$BRANCH" --single-branch "$REPO" "$RELEASE"
cd "$RELEASE"
git log -1 --oneline
SHA="$(git rev-parse HEAD)"

log "2/8 复制 .env 并预建日志目录"
cp "$LIVE_DIR/.env" "$RELEASE/.env"
# release 内的 logs 只放 PM2 的 stdout/stderr，随版本清理即可。
mkdir -p "$RELEASE/logs"
# 应用错误日志固定写到 release 之外，否则每次 prune 会把历史 error.log 一起删掉。
mkdir -p "$SHARED_LOG_DIR"
sed -i '/^ERROR_LOG_DIR=/d' "$RELEASE/.env"
printf '\nERROR_LOG_DIR=%s\n' "$SHARED_LOG_DIR" >> "$RELEASE/.env"

log "3/9 安装依赖"
npm ci --omit=dev

log "4/9 生成文章与 sitemap（按发布日过滤预排文章）"
npm run sitemap

log "5/9 门禁：preflight"
npm run preflight

log "6/9 门禁：check"
npm run check

start_or_restart() {
  # 不能用 pm2 startOrReload：它会沿用已存在进程记录的脚本路径，
  # 原子切换软链后仍会拉起旧 release 的代码，healthz 会继续报告旧 SHA。
  pm2 delete toolsbar >/dev/null 2>&1 || true
  pm2 start ecosystem.config.cjs --only toolsbar --update-env
}

rollback() {
  if [ -z "$PREVIOUS_TARGET" ] || [ ! -d "$PREVIOUS_TARGET" ]; then
    echo "错误：没有可回滚的上一个版本目录" >&2
    return 1
  fi
  ln -sfn "$PREVIOUS_TARGET" "$LIVE_DIR.prev"
  mv -T "$LIVE_DIR.prev" "$LIVE_DIR"
  cd "$PREVIOUS_TARGET"
  start_or_restart || true
  pm2 save || true
  echo "已回滚到 $PREVIOUS_TARGET" >&2
}

log "7/9 原子切换软链并重启 PM2"
PREVIOUS_TARGET=""
if [ -L "$LIVE_DIR" ]; then
  PREVIOUS_TARGET="$(readlink -f "$LIVE_DIR")"
  ln -sfn "$PREVIOUS_TARGET" "$BACKUP"
fi

# 先写临时软链再 rename，避免出现「站点目录不存在」的窗口被 Nginx 打成 404。
ln -sfn "$RELEASE" "$LIVE_DIR.next"
mv -T "$LIVE_DIR.next" "$LIVE_DIR"
SWITCHED=1

cd "$LIVE_DIR"
if ! start_or_restart; then
  echo "错误：PM2 启动失败，开始回滚" >&2
  rollback || true
  exit 1
fi
pm2 save
pm2 status

health_matches() {
  local body
  for _ in 1 2 3 4 5 6 7 8 9 10; do
    if body="$(curl -sf --max-time 5 "$HEALTH_URL" 2>/dev/null)"; then
      case "$body" in
        *"$SHA"*)
          printf '%s\n' "$body"
          return 0
          ;;
      esac
    fi
    sleep 1
  done
  return 1
}

log "8/9 健康检查"
if health_matches; then
  echo "本机 healthz 已报告 $SHA"
else
  echo "错误：健康检查未在 10 秒内报告 $SHA，开始回滚" >&2
  pm2 logs toolsbar --lines 30 --nostream >&2 || true
  rollback || true
  exit 1
fi
curl -I -s "$PUBLIC_URL" || true
curl -I -s "$PUBLIC_URL/articles" || true
curl -I -s "$PUBLIC_URL/sitemap.xml" || true
curl -s "$PUBLIC_URL/ads.txt" || true

log "9/9 记录当前 release 并清理旧版本"
echo "$RELEASE" > "$STATE_FILE"
cat "$STATE_FILE"

prune() {
  local prefix="$1" dir
  while read -r dir; do
    if [ "$dir" != "$RELEASE" ] && [ "$dir" != "${PREVIOUS_TARGET:-}" ]; then
      echo "删除旧版本：$dir"
      rm -rf "$dir"
    fi
  done < <(ls -1dt "$prefix"* 2>/dev/null | tail -n "+$((KEEP + 1))" || true)
}
prune "$APP_ROOT/toolsbar_release_"
prune "$APP_ROOT/toolsbar_backup_"

echo
echo "部署完成，当前版本目录：$RELEASE"
echo "应用错误日志：$SHARED_LOG_DIR/error.log"
if [ -n "$PREVIOUS_TARGET" ]; then
  echo "回滚到上一个版本："
  echo "  ln -sfn $PREVIOUS_TARGET $LIVE_DIR && cd $PREVIOUS_TARGET && pm2 delete toolsbar; pm2 start ecosystem.config.cjs --only toolsbar --update-env && pm2 save"
fi

if [ -f "$RELEASE/deploy/release.sh" ] && ! cmp -s "$0" "$RELEASE/deploy/release.sh"; then
  echo
  echo "提示：仓库里的部署脚本已更新，可重新安装以获得最新逻辑："
  echo "  install -m 755 $RELEASE/deploy/release.sh /root/deploy-toolsbar.sh"
fi