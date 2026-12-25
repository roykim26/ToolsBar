# toolsbar.cn 改动日志（SEO 归因用）

> 规则：**每次上线单独一节**，写清「日期 / 改了什么 / 影响面 / 判断是否验证」。
> 唯一变量原则：同一天只改一个可能影响搜索表现的变量。
> 冻结窗口 2026-12-22 ~ 2027-01-04 期间只允许 P0 修复。

## 字段说明

- **影响面**：`全站模板` / `单页` / `路由` / `静态资源` / `sitemap` / `纯文档`
- **是否跟进**：`待观察` → 观察 14 天后回填 `已确认`（复盘时对照 14 天位次变化）

## 2026-12-25

| 日期 | 内容 | 影响面 | 判断 |
|---|---|---|---|
| 2026-12-25 | C3-T1 目标 #5 预写：新增文章 /articles/regex-tester-snippets-guide（titled「正则表达式在线测试：手机号、邮箱、日期常用写法与回溯风险排查」，description 136 字，5 节 + 3 问，relatedTools regex-tester / text-stats / batch-replace），toolArticleSelections 增加 /tools/regex-tester → regex-tester-snippets-guide 映射；publishedAt 2027-01-05，冻结期内并不上线 | 单页（新文章预写 + 工具页相关文章块） | **待发布**（随 C3-T1 于 2027-01-05 部署），部署后观察 28 天展现与点击 |

---

## 2026-12-23

| 日期 | 内容 | 影响面 | 判断 |
|---|---|---|---|
| 2026-12-23 | C3-T1 目标 #4 改写：把既有文章 /articles/json-to-csv-nested-guide 改写为任务型（「粘贴→预览表头→复制」操作顺序、嵌套对象与数组拍平、中文乱码 BOM、Excel 长数字、常见报错对照），description 146 字；toolArticleSelections 增加 /tools/json-to-csv → json-to-csv-nested-guide 映射（该文章 2026-12-08 已上线，本次改写只改仓库未部署，冻结期内线上不变） | 单页（既有文章改写 + 工具页相关文章块） | **待发布**（随 C3-T1 于 2027-01-05 部署），部署后观察 28 天展现与点击 |

---

## 2026-12-22

| 日期 | 内容 | 影响面 | 判断 |
|---|---|---|---|
| 2026-12-22 | 定时文章 timezone-meeting-scheduling-guide（publishedAt=2026-12-22）按计划自动上线；重生成文章索引（54 篇 / 43 已发布）与 sitemap（114 URL） | 单页（新文章 + sitemap/文章索引自动更新） | **已发布（定时自动）**，14 天观察到期 2027-01-05；冻结期内不另做站点改动 |
| 2026-12-22 | C3-T1 目标 #3 预写：新增文章 /articles/json-format-error-locate-guide（articles-c3-2027-01.js 第三条，publishedAt=2027-01-05，冻结期内不上线）；toolArticleSelections 增加 /tools/json-format → json-format-error-locate-guide 映射（文章 live 后才显示） | 单页（新文章 + 工具页相关文章块，均未上线） | **待发布**（随 C3-T1 于 2027-01-05 发布），观察 28 天展现 |

---

## 2026-12-21

| 日期 | 内容 | 影响面 | 判断 |
|---|---|---|---|
| 2026-12-21 | C3-T1 目标 #2 预写：新增文章 /articles/http-status-code-lookup-workflow（articles-c3-2027-01.js 第二条，publishedAt=2027-01-05，冻结期内不上线）；同时 `toolArticleSelections` 增加 /tools/ssl-certificate → ssl-certificate-expiry-check-guide、/tools/http-status-code → http-status-code-lookup-workflow 两条映射（文章 live 后才会显示） | 单页（新文章 + 两个工具页相关文章块，均未上线） | **待发布**（随 C3-T1 于 2027-01-05 发布），观察 28 天展现 |

---

## 2026-12-18

| 日期 | 内容 | 影响面 | 判断 |
|---|---|---|---|
| 2026-12-18 | C3-T1 目标 #1 预写：新增文章 /articles/ssl-certificate-expiry-check-guide（src/content/articles-c3-2027-01.js，注册进 src/content/articles.js），承接 /tools/ssl-certificate 的「SSL 证书到期查询 / 证书还有几天」任务词；publishedAt=2027-01-05，冻结期内不上线（isArticleLive 挡在列表/sitemap/路由之外）；description 150 字（145-168 门禁内） | 单页（新文章，未上线；不改已有页） | **待发布**（随 C3-T1 于 2027-01-05 发布），发布后推 IndexNow 并观察 28 天展现 |

---

## 2026-12-16

| 日期 | 内容 | 影响面 | 判断 |
|---|---|---|---|
| 2026-12-16 | C3-T1 前置：`toolArticleSelections` 新增 `/tools/domain-lookup` 与 `/tools/dns-lookup` 两条（此前两页默认展示同一批 3 篇）；零展现文章 dns-to-https-failure-case-study / site-check-report-reading-workflow / dns-timeout-vs-no-data-troubleshooting 从「只在零展现工具页出现」改为挂上两个高流量工具页 | 单页（2 个工具页的相关文章块） | **待发布**（随 C3-T1 于 2027-01-05 发布，不在 12-17/18 窗口），观察 14–28 天展现 |

---

## 2026-12-14

| 日期 | 内容 | 影响面 | 判断 |
|---|---|---|---|
| 2026-12-17 | A7 摘要意图分流：`domain-lookup` description 由 157 字改为 145 字，前 80 字含「域名注册信息与到期时间 see whois 页」，后段保留 DNS 解析；同步 `public/domain-lookup.html`、`src/config/toolsSeo.js`、SEO 快照三处 | 主力页 meta 摘要（标题不动） | **已发布 2026-12-17**（`release/a7` b3cdbae → release_20261217_090142；线上 description 145 字逐字一致，title/h1/相关文章未变=仅 A7 单变量），观察 7 天 CTR。12-21 复盘：12-18 周 domain-lookup 周 CTR 11.45%（12-11 周 12.91%、12-04 周 16.40%），「域名查询」CTR 2.94%（目标 ≥4.8%），数据截至 12-18 仅含上线后 2 天，**无法归因，观察未到期** |

---

## 2026-12-10

| 日期 | 内容 | 影响面 | 判断 |
|---|---|---|---|
| 2026-12-10 | B8 承接「域名 whois/注册信息」意图：新建 /tools/whois-lookup 页并接入工具索引/sitemap（**补记：上线当日漏写本日志，2026-12-21 复盘补记**） | 单页（新页） | **已发布 2026-12-10**，14 天观察到期 2026-12-24：12-24 中间复查——12-18 周曝光 747、点击 15、位次 7，核心词 14 天内 8 天在榜最高 #5，近期 9–10；判定初步确认有效（收录+曝光成立，点击偏低），完整 14 天数据待 12-25 后新周复核 |

---

## 2026-12-09

| 日期 | 内容 | 影响面 | 判断 |
|---|---|---|---|
| 2026-12-09 | 建立流量归因分析、行动计划、本日志与自动化巡检（仅仓库文档与脚本，站点零改动） | 纯文档 | 不影响搜索表现 |

### 历史改动（从 git 补录，2026-10-15 起）

由 `scripts/plan-runner.js --item A5` 自动生成，完整表见 [plan-log/A5-timeline.md](plan-log/A5-timeline.md)。
以下为可能影响搜索表现的 ★ 项：

| 日期 | 提交 | 内容 |
|---|---|---|
| 2026-11-14 | ddfc888 | feat(seo): 精简测评簇、补充证据分级与工具页/文章页内链 |
| 2026-11-09 | 15fcba9 | fix(traffic): bust page cache when verifying deployed SEO markers |
| 2026-11-09 | 1b2e36d | feat(traffic): add SEO checkpoint monitor with Feishu push |
| 2026-11-09 | 04874b4 | feat(content): add long-tail explainers for five priority tool pages |

---

## 待归位的日期（需人工确认）

搜索表现的时间线有三处台阶，但 git 提交时间与之不完全对齐，需人工确认当时是否还有非 git 的改动（服务器配置、CDN、DNS、机器人规则）：

- [ ] **2026-09-01 ~ 09-04**：周曝光 18,590 → 5,745（-69%），CTR 3.4% → 7.6%。这是第一级台阶，必须归位。
- [ ] **2026-10-19 前后**：周曝光 11,752 → 8,005（-32%）。
- [ ] **2026-11-07 ~ 11-12**：抓取错误 9–19 条/天，之后回落到常态。
