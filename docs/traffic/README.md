# 流量数据接入与诊断报告

用站点自己的搜索流量数据定位问题，替代凭感觉猜。当前已接入 Bing Webmaster；
百度统计的数据 API 需要账号 + 密码 + token 类凭据，适配层已预留，凭据齐备后再实现。

## 一、准备凭据

Bing Webmaster API Key 的获取路径：

1. 打开 https://www.bing.com/webmasters 并登录（需已添加并验证 toolsbar.cn）；
2. 进入「设置 → API 访问（API access）」；
3. 生成 API Key；
4. 以环境变量方式提供，**不要写进代码或提交到仓库**：
   - 本地：写入仓库根目录的 `.env`（该文件已被 `.gitignore` 忽略）
   - 生产：写入 PM2 启动环境（`ecosystem.config.cjs` 的 `env`，或服务器上的环境变量）

需要的变量：

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `BING_WEBMASTER_API_KEY` | 是 | Bing Webmaster API Key（标准名） |
| `BING_WEBMASTER_KEY` | 兼容 | 同上，作为简写别名；脚本内部统一读取，两个名字都认，前者优先 |
| `BING_WEBMASTER_SITE_URL` | 否 | 站点在 Bing 登记的地址，默认 `https://toolsbar.cn/` |

## 二、命令

```bash
npm run traffic:fetch      # 抓当天的快照，写入 data/traffic/<YYYY-MM-DD>.json
npm run traffic:analyze    # 基于已有快照生成 docs/traffic/report.md
npm run traffic:report     # 两步一起跑
```

可选参数：

```bash
npm run traffic:fetch -- --source=bing          # 只抓 Bing
npm run traffic:fetch -- --date=2026-11-09      # 指定快照文件名（补抓）
npm run traffic:analyze -- --out=docs/traffic/report.md
```

退出码：`0` 至少一个数据源成功；`1` 全部失败；`2` 没有任何可用凭据。

## 三、抓取内容与落盘结构

`data/traffic/<YYYY-MM-DD>.json`：

```json
{
  "schemaVersion": 1,
  "captureDate": "2026-11-09",
  "capturedAt": "2026-11-09T01:00:00.000Z",
  "sources": {
    "bing-webmaster": {
      "siteUrl": "https://toolsbar.cn/",
      "data": {
        "daily": [{ "date": "2026-11-08", "clicks": 0, "impressions": 0 }],
        "queries": [{ "query": "", "impressions": 0, "clicks": 0, "ctr": 0, "avgImpressionPosition": 0, "avgClickPosition": 0 }],
        "pages": [{ "page": "", "impressions": 0, "clicks": 0, "ctr": 0, "avgImpressionPosition": 0, "avgClickPosition": 0 }],
        "crawlStats": [{ "date": "2026-11-08", "crawledPages": 0, "crawlErrors": 0, "inIndex": 0 }],
        "crawlIssues": [{ "url": "", "httpCode": 404, "issues": [], "date": "" }]
      },
      "errors": []
    }
  }
}
```

单个端点失败不会中断整次抓取，失败原因记录在 `errors` 中。

## 四、报告内容

`docs/traffic/report.md` 至少覆盖：

1. 概览：数据窗口、累计展现/点击、整体点击率；
2. 整体点击与展现趋势：最近 14 天明细 + 最近 7 天与前 7 天对比；
3. 高展现低点击的查询词与页面；
4. 排名下滑页面（与至少 6 天前的快照对比平均展现排名）；
5. 抓取错误与 404；
6. 未获得展现的工具页与测评页；
7. 建议动作。

数据为空或量级很小时报告照常生成，并显式标注置信度限制。

> 口径提醒：Bing 的 `GetPageStats` 只返回 Top 页面，"未出现在统计中" 不等于 "零流量"，
> 需结合收录状态判断。报告里按这个口径表述。

## 五、新增数据源

在 `src/traffic/sources/` 下实现同一组接口，并在 `index.js` 登记：

```js
{ id, label, implemented, isConfigured, describeMissingConfig, fetchSnapshot }
```

抓取与分析脚本不感知具体来源，只消费统一快照结构。
百度统计的占位实现见 `src/traffic/sources/baidu.js`。

## 六、生产每日自动抓取

生产部署是手工的，所以每天的任务由服务器 cron 调用仓库内的
`deploy/traffic-daily.sh`，一次跑完抓取 + 分析，不依赖常驻进程。
cron 样式见 `deploy/traffic-cron.example`。

### 6.1 上线时执行什么

1. 确认生产 `.env` 里有非空 Key（`.env` 在仓库根目录，`deploy/release.sh` 发布时会复制到新 release）：

   ```bash
   grep -c '^BING_WEBMASTER_API_KEY=..*' /www/wwwroot/toolsbar/.env   # 1 = 已配置
   ```

2. 手动跑一次，确认能产出快照和报告：

   ```bash
   /bin/bash /www/wwwroot/toolsbar/deploy/traffic-daily.sh; echo "exit=$?"
   cat /www/wwwroot/toolsbar_traffic/last-run.json
   ```

3. 安装 cron（服务器 root 终端）：

   ```bash
   crontab -l > /tmp/crontab.bak 2>/dev/null || true   # 先备份
   crontab -e
   # 粘贴下面一行（默认每天 03:20，按服务器时区）
   # 20 3 * * * /bin/bash /www/wwwroot/toolsbar/deploy/traffic-daily.sh >/dev/null 2>&1
   crontab -l | grep traffic-daily                     # 确认已安装
   ```

   cron 的 `PATH` 很短，找不到 `node` 时改用显式路径（`which node` 的结果）：

   ```cron
   20 3 * * * NODE_BIN=/www/server/nodejs/v20.18.0/bin/node /bin/bash /www/wwwroot/toolsbar/deploy/traffic-daily.sh >/dev/null 2>&1
   ```

### 6.2 数据与日志落点

| 内容 | 生产路径 |
| --- | --- |
| 每日快照 | `/www/wwwroot/toolsbar_traffic/data/<YYYY-MM-DD>.json` |
| 分析报告 | `/www/wwwroot/toolsbar_traffic/report.md` |
| 本次运行状态 | `/www/wwwroot/toolsbar_traffic/last-run.json` |
| 运行日志 | `/www/wwwroot/toolsbar_logs/traffic-daily.log` |

为什么写到 release 之外：`/www/wwwroot/toolsbar` 是发布软链，
`deploy/release.sh` 每次发布都会切换软链并清理旧 release（只保留最近 3 个），
放在 release 内的快照会随发布丢失。软链路径本身稳定，所以 cron 里写
`/www/wwwroot/toolsbar/...` 不用随版本改动。

本地手动执行（未设置 `TRAFFIC_DATA_DIR` / `TRAFFIC_REPORT_PATH` 时）仍写仓库内
`data/traffic/` 与 `docs/traffic/report.md`；要改落点，设这两个环境变量即可。

### 6.3 失败如何发现

三处信号，任一异常都需要人工介入：

1. **`last-run.json`**：`fetchStatus` 非 `0`、`analyzeStatus` 非 `"0"`，或 `snapshots` 长期不增长；
2. **日志关键词**：`run failed`、`failed: node not found`、`failed: app dir not found`；
3. **cron 退出码**：脚本失败会透传 `fetch` 的退出码（非 0），日志同一条以 `run failed` 结尾。

日常检查命令：

```bash
cat /www/wwwroot/toolsbar_traffic/last-run.json
tail -n 50 /www/wwwroot/toolsbar_logs/traffic-daily.log
ls -lt /www/wwwroot/toolsbar_traffic/data | head
```

`fetch` 退出码 `2` 表示没有可用凭据，通常是 `.env` 没进当前 release 或变量名写错；
`1` 多为网络/鉴权/站点未验证。日志里的 Key 会被脚本替换为 `[redacted]`。
`flock` 保证不会并发叠加，上一轮未结束时本轮记 `skipped` 并以 `0` 退出。

### 6.4 停用或改时间

```bash
crontab -e                        # 删除或注释掉该行
crontab -l | grep traffic-daily   # 无输出即已停用
```

只改执行时间时，改 cron 的 `20 3`（分 时）即可，脚本无需改动。

### 6.5 本地定时（可选，Windows）

本地不常驻，用「任务计划程序」每天调用一次 npm 命令：

- 程序/脚本：`powershell.exe`
- 参数：`-NoProfile -Command "Set-Location 'E:\自建程序\Check_Tools_Hub_git'; npm run traffic:report"`
- 起始于：`E:\自建程序\Check_Tools_Hub_git`
- 触发器：每天 09:20（本地时间）

「起始于」必须填仓库根目录，否则 npm 解析不到命令。
任务计划不会自动重试，失败排查看「上次运行结果」以及仓库内快照日期是否更新。

## 七、每日飞书摘要推送

每日抓取完成后额外生成一份手机一屏可读完的摘要，并通过飞书 bot 推送给本人。

### 7.1 数据流

```text
03:20 服务器 cron → fetch + analyze → report.md / data/*.json / digest.txt
04:10 本机任务计划 → ssh 读取 last-run.json + digest.txt → lark-cli（bot）推送
```

推送放在本机的原因：服务器上未安装 `lark-cli`，且 bot 登录态在本机。推送是独立步骤，
服务器只负责抓取与落盘；推送失败不影响 `fetchStatus` / `analyzeStatus`。

### 7.2 服务器侧

`deploy/traffic-daily.sh` 在分析成功后调用 `scripts/traffic-digest.js`，把摘要写到
`/www/wwwroot/toolsbar_traffic/digest.txt`，并在 `last-run.json` 里增加
`digestStatus`（`0` 成功 / `1` 失败 / `skipped` 未执行）与 `digest` 路径。
摘要生成失败只记录日志，不改变抓取任务的退出码。

本地预览摘要：

```bash
npm run traffic:digest
```

### 7.3 本机推送任务

- 任务名：`ToolsBar Traffic Digest Push`
- 时间：每天 04:10（晚于服务器 03:20）
- 执行：`powershell -NoProfile -ExecutionPolicy Bypass -File deploy\traffic-digest-push.ps1`
- 日志：`logs/traffic-digest-push.log`
- 去重：同一份摘要只发一次，状态在 `logs/.digest-last-sent`

脚本会先校验服务器 `last-run.json`：只有 `fetchStatus=0`、`analyzeStatus=0`、
`digestStatus=0` 且 `finishedAt` 是服务器当天时才发送，避免推送旧摘要。

手动测试：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File deploy\traffic-digest-push.ps1
```

### 7.4 凭据

接收人 open_id 与 SSH 目标都放在本机 `.env`：

```text
TRAFFIC_DIGEST_LARK_OPEN_ID=ou_xxx
TOOLSBAR_SSH_HOST=user@your-server
```

`.env` 已被 git 忽略，日志与报告中不会输出这些值；两个脚本也接受对应环境变量
（`TRAFFIC_DIGEST_LARK_OPEN_ID`、`TOOLSBAR_SSH_HOST`）或命令行 `-SshHost` 覆盖。
缺少 SSH 目标时脚本直接失败并记日志，不会回退到任何硬编码地址。
`lark-cli` 使用 bot 身份发送，脚本会优先从 PATH 查找，找不到时回退到 Trae 插件目录。

### 7.5 失败如何发现

1. `logs/traffic-digest-push.log` 出现 `failed:`；
2. 本机任务计划「上次运行结果」非 `0`；
3. 服务器 `last-run.json` 的 `digestStatus` 为 `1` 或 `digest.txt` 未更新；
4. 连续多天没收到飞书消息时，先看本机是否开机、任务是否执行。
