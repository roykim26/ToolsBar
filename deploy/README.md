# ToolsBar 自动发布配置

完成一次服务器初始化和 GitHub 配置后，日常发布只需在 Windows 项目目录运行：

```powershell
.\scripts\ship.ps1 "feat: 本次修改说明"
```

也可以运行：

```powershell
npm run release -- "feat: 本次修改说明"
```

脚本会执行 preflight、冒烟测试、提交、推送，并等待正式站点的 `/healthz` 返回本次 commit SHA。仅提交但不等待线上结果时，可以增加 `-SkipWait`。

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
