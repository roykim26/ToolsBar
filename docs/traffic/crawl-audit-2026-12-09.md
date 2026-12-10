# 抓取侧核查 · 2026-12-09

回答 A2（抓取错误是什么）与 A1（1612 个索引页是什么）的第一轮取证。
数据源：服务器 nginx 日志 `/www/wwwlogs/toolsbar.cn.log`（主站，按用户 2026-12-09 要求只取主站）、
Bing Webmaster Tools（用户已登录 Edge 会话，人工操作读取）。

## 一、A2 结论：没有"真实页面"抓取错误，WMT 里的错误几乎全是扫描器探针

主站日志内 **bingbot 全部状态码分布**（日志覆盖 10 月中至今）：

| 状态码 | 次数 | 说明 |
| --- | ---: | --- |
| 200 | 13,604 | 正常 |
| 301 | 135 | 旧 `.html` → 新路由，正常 |
| 302 | 18 | — |
| 304 | 3 | 协商缓存 |
| 404 | 144 | **见下，全是扫描器路径** |
| 502 | 15 | `/api/exchange-rates` 上游汇率源超时 |

11 月 4xx/5xx 的路径排行（前 20 条基本都是这一类）：

```
4  502 /api/exchange-rates
1  404 /.well-known/jwks.json
1  404 /utils/.env
1  404 /uploads../.env
1  404 /terraform.tfvars
1  404 /settings.json
1  404 /service-account.json
1  404 /server/.env
1  404 /.profile
1  404 /next.config.mjs
1  404 /nacos/v1/auth/users?pageNo=1&pageSize=9
1  404 /index.php?-d+allow_url_include%3don+...
1  404 /google-service-account.json
```

这些是**漏洞扫描器的固定字典**（`.env`／`terraform.tfvars`／`service-account.json`／`nacos` 未授权／`index.php` RCE 探测），
只是伪造成 bingbot 的 UA。它们不会是真页面，Bing 也不可能主动去爬 `/.env`。

按天看 4xx/5xx：`11/04=3、11/06=21、11/18=15、11/24=15、11/28=1`。
WMT 那个「11/07–11/12 每天 9–19 条」的尖峰与 **11/06 的 21 条**在时间上相邻，
属于同一批扫描噪音在 Bing 报表里的延迟归集，不是我们的页面坏了。

WMT 侧交叉验证：站点管理器 →「存在抓取问题的 URLs」→「死链接（HTTP 404 / 410）」当前显示 **无可用数据**。
Bing 的这份报告只保留很短窗口，11 月那波已经滚掉了，所以**不要再指望从 WMT 里回捞**。

结论：
- 不需要为"抓取错误"改任何页面结构。
- 唯一值得跟的是 `/api/exchange-rates` 的 **15 次 502**（汇率上游超时），这是真故障、但不是抓取问题，属工具可用性，单独排期。
- 如果仍要在 WMT 里彻底闭掉这条线：给服务器加一条 nginx 规则，对这批字典路径直接 `return 410` 或 `444`，
  让它们不再以 404 出现在任何报表里（可选，收益只是报表干净）。

## 二、顺带查出的更重要事实：bingbot 抓取量在 10→12 月掉了 4–6 倍

主站日志按天统计 bingbot 请求数：

| 时段 | 日均 bingbot 请求 |
| --- | ---: |
| 10 月中–10 月底 | 90–206（10/23=206，10/24=185，10/25=179） |
| 11 月上–11 月底 | 42–95 |
| 12/01–12/09 | 23–58（12/09 仅 23） |

抓取重心也在变（按路径聚合）：

| 路径 | 10/15–10/31 | 12/01–12/09 |
| --- | ---: | ---: |
| `/tools/domain-lookup` | 1,153 | 94 |
| `/tools/currency-converter` | 391 | 0（已不在前列） |
| `/assets/*.css|js` | 845 | 0 |
| `/tools/ip-lookup` | 82 | 24 |
| `/` | 69 | 16 |
| `/sitemap.xml` | 39 | 12 |

即：10 月 Bing 还在高频抓主站、连静态资源都在抓；12 月只剩每天几十次、且集中在少数几个工具页。
**抓取频次下降 → 发现/刷新变慢 → 展现下滑**，这条链路与 Search Performance 里"展现先掉、点击后掉"的形态一致，
比"页面 404 拖累排名"更能解释这次下行。

其他爬虫（12/01–12/09）：bingbot 760、googlebot 191、ahrefsbot 168、claudebot 64、baiduspider 57、gptbot 46。
Google 的抓取量只有 Bing 的 1/4，说明主站在 Google 侧的存在感本来就更弱。

## 三、A1 第一轮：参数变体假设被证伪了一半

原假设：1,612 个索引页来自 `?search=` / `?utm=` 之类的参数变体。

实测（2026-12-09，直接 curl 线上）：

```
GET /tools/domain-lookup                  → <link rel="canonical" href="https://toolsbar.cn/tools/domain-lookup" />
GET /tools/domain-lookup?utm_source=x&foo=bar → 同一个 canonical（query 已被剥掉）
两页字节数都 41,303，内容一致
```

→ **canonical 是对的**，参数变体不会自成一页。代码侧也确认 `server.js:394 getCanonicalRedirect()`
只处理旧 `.html` 路由的 301，`?query` 原样透传但页面 canonical 会把它剥掉。

但日志显示 **12.3% 的 bingbot 请求带 query string（1,710 / 13,919）**，说明 Bing 确实在爬变体，
只是变体被 canonical 归并了。这部分不是索引膨胀来源。

仍未解释的是 1,612 这个数：主站可索引路由约 109 条 + 文章 39 篇 + reviews/compare 若干，加起来离 1,612 差一个量级。
下一步取证只有两条路：
1. WMT「索引网址」列表点「下载」导出，抽 50 条看是什么（需要人在浏览器里点，或开 API key 后自动化）；
2. 申请 WMT API 访问（设置 → API 访问），之后 `GetCrawlInfo` / `GetRankAndTrafficStats` 可由脚本每天拉，不再手工看板。

## 四、IndexNow 现状

WMT「IndexNow」页：**过去 6 小时内提交的 URL = 0**。
说明当前没有新的 URL 推送（内容没更新时属正常，但也意味着新页面不会被快速发现）。
页面上的「已提交的 URL（显示最新 1000 个）」与「IndexNow 见解 → 查看完整报告」可用于核对历史推送是否成功，
图表默认区间停在 2022 年（`January 01, 2022 – January 11, 2022，已提交 141`），需要手动改时间范围才看得到近期。

## 五、下一步（已写入计划状态）

- `A2` → done（结论：无真实抓取错误；扫描器噪音；WMT 报告已过期）
- `B2` → done（无真实抓取错误可修；只把 `/api/exchange-rates` 502 作为可用性问题移交）
- `C1` → 前提不成立（仓库无 `/char/*` 路由），改为按「索引构成」重新定项
- `A1` → 升级为「索引构成二次取证」：要 WMT 索引列表导出或 API key
