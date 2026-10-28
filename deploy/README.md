# ToolsBar 部署与发布

## 实际发布方式（宝塔终端，手动一行）

当前线上使用宝塔面板 + PM2 部署，目录结构是 `/www/wwwroot/toolsbar`（软链 → `/www/wwwroot/toolsbar_release_<时间戳>`）。发布流程为：本地 `git push` 到 `codex/tool-platform`，然后在**宝塔面板终端**执行下面这一行。

首次安装（只需执行一次，把仓库脚本装成固定入口）：

```bash
install -m 755 /www/wwwroot/toolsbar/deploy/release.sh /root/deploy-toolsbar.sh
```

日常发布（每次 push 之后执行一行）：

```bash
bash /root/deploy-toolsbar.sh
```

脚本会依次执行：克隆 `codex/tool-platform` 最新提交到独立目录 → 复制 `.env` → `npm ci --omit=dev` → `npm run sitemap`（按发布日过滤预排文章）→ 跑 `preflight` / `check` 门禁 → 以「临时软链 + rename」原子切换 → 重启 PM2 → 健康检查并核对 commit SHA → 记录当前 release → 清理旧版本。脚本开头即启用 `set -euo pipefail`，**门禁在切换软链之前**，任何一步失败都会中止，线上版本保持不变；切换后若 `/healthz` 在 10 秒内没有报告本次 commit，脚本会**自动回滚软链到上一个版本并以非 0 退出**，不会留下「部署成功但跑着旧代码」的状态。

可选参数：

```bash
bash /root/deploy-toolsbar.sh --keep 5          # 保留最近 5 个 release/backup（默认 3）
bash /root/deploy-toolsbar.sh --branch main     # 临时部署其他分支
bash /root/deploy-toolsbar.sh --help            # 查看用法
```

回滚到上一个版本（脚本结尾也会打印这条命令）：

```bash
ln -sfn /www/wwwroot/toolsbar_release_<上一个时间戳> /www/wwwroot/toolsbar
cd /www/wwwroot/toolsbar_release_<上一个时间戳>
pm2 delete toolsbar
pm2 start ecosystem.config.cjs --only toolsbar --update-env
pm2 save
```

发布后验证：

```bash
curl -s https://toolsbar.cn/healthz      # version 应等于刚推送的 commit SHA
pm2 status
pm2 logs toolsbar --lines 50
cat /root/toolsbar_current_release.txt   # 当前 release 目录
tail -n 20 /www/wwwroot/toolsbar_logs/error.log   # 应用错误日志（跨版本保留）
```

应用错误日志写在 `/www/wwwroot/toolsbar_logs/error.log`：脚本每次部署会把 `ERROR_LOG_DIR` 写进 release 里的 `.env`，因此清理旧 release 和回滚都不会丢失历史错误。PM2 的 `pm2-*.log` 仍在各 release 的 `logs/` 下，随版本清理，需要长期留存请自行外置。

该日志长期保留，需要自行轮转。配置见 `deploy/logrotate.toolsbar.conf`，首次部署后安装一次：

```bash
install -m 644 /www/wwwroot/toolsbar/deploy/logrotate.toolsbar.conf /etc/logrotate.d/toolsbar
logrotate -d /etc/logrotate.d/toolsbar   # 预演，确认没有语法与权限错误
```

脚本本身随仓库更新。若脚本结尾提示「仓库里的部署脚本已更新」，重新执行一次上面的 `install` 命令即可。

## 定时发布（预排文章）

文章支持按 `publishedAt` 定时上线：预排文章写在 `src/content/scheduledArticles.js`，构建阶段会生成全部详情页，但未到日期的文章不会进入文章列表、首页推荐和 sitemap，路由层也会对未到期详情页直接返回 404。

到期当天需要重建列表与 sitemap 才会在首页和列表页露出，因此服务器需要一条每日任务。安装一次：

```bash
install -m 755 /www/wwwroot/toolsbar/deploy/scheduled-publish.sh /root/publish-scheduled-content.sh
crontab -e
# 追加下面一行，每天 08:10 检查一次
10 8 * * * bash /root/publish-scheduled-content.sh >> /www/wwwroot/toolsbar_logs/scheduled-publish.log 2>&1
```

脚本逻辑：进入当前 release 目录 → `npm run sitemap` 重建文章列表、首页文章区块与 sitemap → 产物有变化时 `pm2 restart toolsbar` 并做健康检查；没有到期文章时直接跳过，不会每天无意义重启。查看执行记录：

```bash
tail -n 50 /www/wwwroot/toolsbar_logs/scheduled-publish.log
```

`deploy/scheduled-publish.sh` 随仓库更新，仓库版本变化后重新执行一次 `install` 命令即可。预排文章到 2027-04 为止；新增下一批内容时，继续在 `scheduledArticles.js` 中按每月 2 篇补充，并重新执行 `npm run sitemap` 后发布。

## 附：GitHub Actions 自动发布方案（未启用，供参照）

下面这套流程（`scripts/ship.ps1` + GitHub Actions + `/srv/toolsbar` 原子发布）是早期设计的全自动方案，目前**尚未启用**：workflow 只有 `workflow_dispatch` 手动触发且 Secrets 未配置，`ship.ps1` 还要求当前分支必须是 `main`。实际发布请使用上面的「宝塔终端」方式。以下内容保留作为日后转自动发布时的参照。

该方案的日常入口是：

```powershell
.\scripts\ship.ps1 "feat: 本次修改说明"
```

或 `npm run release -- "feat: 本次修改说明"`。脚本会执行 preflight、冒烟测试、提交、推送，并等待正式站点的 `/healthz` 返回本次 commit SHA；仅提交但不等待线上结果时加 `-SkipWait`。

## 一、准备服务器

服务器需要 Node.js 18 或更高版本、npm、PM2、curl、tar 和 `flock`。初始化脚本必须使用今后运行 PM2 和接收 SSH 发布的同一个 Linux 用户执行，不要在 root 和普通用户之间混用 PM2。

先把 `deploy/server-setup.sh` 上传到服务器，然后执行：

```bash
bash server-setup.sh /srv/toolsbar /www/wwwroot/toolsbar 3000
```

参数依次为：

1. 新的原子发布根目录，推荐 `/srv/toolsbar`。
2. 当前线上项目目录，默认 `/www/wwwroot/toolsbar`。
3. Node 服务端口，默认 `3000`。

脚本会将当前线上版本复制成可回滚的 bootstrap release，保留原目录不动，把 `.env` 放到 `/srv/toolsbar/shared/.env`，并让 PM2 切换到 `/srv/toolsbar/current`。

执行后检查：

```bash
pm2 status
curl -I http://127.0.0.1:3000/
```

## 二、创建部署 SSH 密钥

建议为 GitHub Actions 创建独立、无口令的部署密钥，并只授权给部署用户。把公钥加入服务器部署用户的 `~/.ssh/authorized_keys`，私钥全文保存为 GitHub Secret `DEPLOY_SSH_KEY`。

获取服务器 host key：

```bash
ssh-keyscan -p 22 your-server.example.com
```

核对指纹后，将输出全文保存为 `DEPLOY_KNOWN_HOSTS`。不要用 `StrictHostKeyChecking=no`。

## 三、配置 GitHub

在仓库 `Settings → Secrets and variables → Actions` 中配置 Secrets：

| 名称 | 内容 |
| --- | --- |
| `DEPLOY_HOST` | 服务器 IP 或域名 |
| `DEPLOY_USER` | 拥有 `/srv/toolsbar` 且运行 PM2 的用户 |
| `DEPLOY_PORT` | SSH 端口；不填时使用 22 |
| `DEPLOY_SSH_KEY` | 部署私钥全文 |
| `DEPLOY_KNOWN_HOSTS` | 已核对的 SSH host key |

可选配置 Variables：

| 名称 | 默认值 |
| --- | --- |
| `DEPLOY_PATH` | `/srv/toolsbar` |
| `PRODUCTION_URL` | `https://toolsbar.cn` |
| `APP_PORT` | `3000` |

建议在 GitHub 中创建名为 `production` 的 Environment，并将上述 Secrets 放在该 Environment 下。如果不创建，仓库级 Secrets 也可使用。

## 四、首次发布

服务器初始化及 Secrets 配置完成后，在本地运行：

```powershell
.\scripts\ship.ps1 "chore: enable automated deployment"
```

也可以在 GitHub Actions 页面手动运行 `Test and deploy production`。

发布流程会串行执行：测试、打包、上传、新 release 安装依赖、再次测试、PM2 reload、本机健康检查、公网 commit SHA 检查、确认发布。公网检查失败时会自动切回 previous release 并 reload PM2。

## 五、日常排查

```bash
readlink -f /srv/toolsbar/current
cat /srv/toolsbar/state/last-success
pm2 status
pm2 logs toolsbar --lines 100
curl -s https://toolsbar.cn/healthz
```

工作流只保留最近 5 个 release。测试失败不会切换线上版本；部署阶段失败会恢复 previous；只有公网返回的版本和 GitHub commit SHA 完全一致时，发布才会被确认。
