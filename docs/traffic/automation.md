# toolsbar.cn SEO 计划：自动化运行说明

> 目的：让计划「到点自己动」，结果进飞书。人不在电脑边也能收到结论。
> 建立于 2026-12-09。

## 一、三层结构

| 层 | 触发时间 | 在哪台机器上跑 | 干什么 | 产物 / 出口 |
|---|---|---|---|---|
| L1 数据采集 | 每天 04:10 | Windows 任务计划「ToolsBar Traffic Digest Push」 | Bing Webmaster API 拉数据 + SEO 检查点 | `data/traffic/`、飞书早报 |
| L2 计划体检 | 每天 08:30 | Windows 任务计划「ToolsBar Plan Runner」 | 跑 KPI/体检/到期项，推飞书 | `docs/traffic/plan-log/`、飞书 |
| L3 自主推进 | 每个工作日 09:00 | DSH 定时任务（本会话） | 挑一件当天该做的事并做完，写台账 | `plan-log/`、`plan-state.json`、飞书（补充说明） |
| L4 周复盘 | 每周一 09:10 | DSH 定时任务（本会话） | 拉新数据 + 14 天对比 + 回填 changelog | `docs/traffic/weekly-*.md`、飞书 |

L1/L2 在 Windows 上，只要电脑开机就会跑（任务设置已开 `StartWhenAvailable`：错过会在开机后补跑一次）。
L3/L4 需要 DSH 在运行且本会话可被唤起；不满足时那一次会静默跳过，不会补历史。

## 二、文件清单

| 文件 | 作用 |
|---|---|
| `scripts/plan-state.json`（实际在 `docs/traffic/plan-state.json`） | 计划台账：10 个基线数、5 条口径规则、A1–C6 + D1 共 13 项的状态 |
| `scripts/plan-runner.js` | 体检 + 台账 + 可自动化项。`--run` / `--status` / `--mark ID=done` / `--item A3\|A5\|B4` |
| `scripts/plan-daily.ps1` | 每日本体：跑 runner，再把 latest.md 推飞书 |
| `scripts/plan-notify.ps1` | 飞书推送（lark-cli，bot 身份发给本人），带 hash 去重 |
| `scripts/setup-plan-task.ps1` | 注册/修复 Windows 定时任务（幂等） |
| `docs/traffic/changelog.md` | 改动日志（归因用），每次上线记一条 |
| `docs/traffic/plan-log/` | 每日报告 `YYYY-MM-DD.md`、`latest.md`、`A3-baseline.md`、`A5-timeline.md`、`runner.log` |

## 三、常用命令

```bash
NODE="D:/Program Files/nodejs/node.exe"

# 立刻体检一次（周一自动拉数据，其他日子跳过；--fetch 强制拉）
"$NODE" scripts/plan-runner.js --run
"$NODE" scripts/plan-runner.js --run --fetch

# 只看清单
"$NODE" scripts/plan-runner.js --status

# 标记完成 / 开阻塞
"$NODE" scripts/plan-runner.js --mark A1=done --note "20 条抽样，/char/* 占 17"
"$NODE" scripts/plan-runner.js --mark A2=blocked --note "缺 nginx 日志"

# 单独跑可自动化项
"$NODE" scripts/plan-runner.js --item A3   # 位次/CTR 日序列基线
"$NODE" scripts/plan-runner.js --item A5   # 改动时间线
"$NODE" scripts/plan-runner.js --item B4   # 14 天窗口对比

# 手动推一次飞书（-DryRun 只打印不发）
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/plan-notify.ps1 -File docs/traffic/plan-log/latest.md
```

## 四、怎么停 / 怎么改时间

```powershell
# 停
Disable-ScheduledTask -TaskName 'ToolsBar Plan Runner'
# 改时间
$t = Get-ScheduledTask -TaskName 'ToolsBar Plan Runner'
$t.Triggers[0].StartBoundary = '2026-12-10T09:00:00'
Set-ScheduledTask -TaskName 'ToolsBar Plan Runner' -Trigger $t.Triggers

# 彻底删
Unregister-ScheduledTask -TaskName 'ToolsBar Plan Runner' -Confirm:$false
```

DSH 的两个定时任务用 `schedule_list` 查 id，`schedule_edit` 改或停。

## 五、已知限制（不要假装没有）

1. **L3/L4 依赖 DSH 活着**。关机或 DSH 没开 → 那一次不执行，也不补。关键动作（上线、飞书公告）不要只押在 L3。
2. **飞书去重按内容 hash**。报告内容没变就不重发，所以连续两天数字一样时你只会收到一条——这是预期行为，不是掉了。
3. **抓取错误（A2）与索引操作必须有 nginx 日志 / Bing 后台登录**，机器做不到，会挂 blocked。
4. **Windows 任务的编码坑**（已修）：`.ps1` 必须 UTF-8 **带 BOM**，否则 PS 5.1 按 GBK 解析，中文注释会把语法打断；node 输出走管道前要先把 `[Console]::OutputEncoding` 钉成 UTF-8，否则中文变「瀹屾暣」。改动 `plan-daily.ps1` 后请确认 BOM 还在（`head -c 3 | od -An -tx1` 应为 `ef bb bf`）。
5. `plan-daily.ps1` 不要把自己的 stdout 重定向到 `logs/plan-notify.log`——那个文件由 `plan-notify.ps1` 自己写，两个句柄会抢文件报 WriteError。
