# ToolsBar 正式开发交接说明

交接日期：2026-08-31

## 1. 唯一执行基准

后续开发只以 `docs/adsense/toolsbar-p0-p1-p2-plan-2026-08-29.md` 为任务基准。本交接说明用于记录实际执行进度，不替代计划中的 Problem、Goal、Implementation、Files、Dependency、Risk、Acceptance 和 Rollback。

以下文件只作为支持材料：

- `docs/seo-keyword-map.md`：核心页面意图、禁止竞争页和新页面检查流程。
- `docs/adsense/toolsbar-opportunity-score-2026-08-31.md`：41 个工具的 S/A/B/C 分级与数据缺口。
- `docs/adsense/toolsbar-development-plan-delta-2026-08-29.md`：新版计划形成时的历史差异。
- `docs/adsense/toolsbar.cn Bing关键词数据诊断后的开发计划调整需求说明书｜2026-08-29.md`：关键词与 Search Performance 判断来源。
- `toolsbar-p0-p1-p2-plan-2026-08-26.md` 及旧报告：仅为历史参考，不得直接作为开发指令。

## 2. 仓库交接点

| 项目 | 当前状态 |
|---|---|
| 分支 | `codex/tool-platform` |
| HEAD | `e563f4b11a9385521007837693b205120d701caa` |
| 提交说明 | `feat: enhance network diagnostics and SEO prioritization` |
| 应用版本 | `0.5.0` |
| 远端关系 | 本地领先 `origin/codex/tool-platform` 1 个提交 |
| Push | 未执行 |
| 生产部署 | 未执行；不得假设 `e563f4b` 已在线 |
| 最近完整门禁 | 全部 PASS，见第 6 节 |

交接文档生成前工作区为 clean。本文件是交接阶段新增文档；若尚未另行提交，新会话应保留它，不得用清理工作区命令删除。

注意：用户上一轮明确要求把全部累计变更统一提交，所以 `e563f4b` 同时包含多个已完成 Task。计划中的“一个 Task 一个提交”无法追溯应用到这批历史变更；如需回滚，应按下文列出的功能文件选择性回退，不要直接假设整个提交只对应一个 Task。

## 3. 当前计划进度

状态定义：

- `COMPLETED`：已经执行并通过本地验收，不得重复开发。
- `FROZEN`：计划认定的历史完成基线，只做回归，不得重新执行。
- `NEW`：尚未执行。
- `BLOCKED`：前置 Task 未完成，当前不得执行。
- `SKIPPED`：新版计划明确延后/不排期，必须重新立项才能执行。

### Gate 0

| Task ID | 状态 | 交接结论 |
|---|---|---|
| `G0-01` | COMPLETED | 先前 Gate 阶段已确认 PASS；仓库质量、URL 规范化和发布检查能力已建立。当前 `e563f4b` 未 push/部署，因此该提交对应的生产 SHA、重定向矩阵和线上 canonical/Sitemap 仍只能在获得部署授权后复验。 |

### P0

| Task ID | 状态 | 完成证据 / 边界 |
|---|---|---|
| `P0-01` | FROZEN | 质量门禁历史基线。 |
| `P0-02` | FROZEN | URL 规范化历史基线。 |
| `P0-03` | FROZEN | 产品定位历史基线。 |
| `P0-SEO-01` | COMPLETED | `docs/seo-keyword-map.md`；核心 URL、意图与禁止竞争页已固定。 |
| `P0-04` | FROZEN | Site Check MVP 历史基线。 |
| `P0-SITE-01` | COMPLETED | Site Check 并发、总时限、模块超时、partial 隔离、缓存旁路与降级已完成；专项检查为 `scripts/check-site-diagnostics.js`。 |
| `P0-05` | FROZEN | IP 查询主体历史基线。 |
| `P0-IP-01` | COMPLETED | `/tools/ip-lookup` 意图与元数据调整；`/ip/{value}` 收敛到带参规范工具页；canonical/Sitemap 未新增竞争入口。 |
| `P0-IP-02` | COMPLETED | 公网 IPv4、IPv6、非公网及 Domain 来源的差异化下一步已完成；不输出无依据的 VPN/CDN/Proxy 判断。 |
| `P0-06` | FROZEN | Domain 查询主体历史基线。 |
| `P0-DOMAIN-01` | COMPLETED | Domain SEO/路由快照、页面职责和 Site Check 交接边界已锁定；无竞争 URL。 |
| `P0-07` | FROZEN | 共享事件主体历史基线。 |
| `P0-DATA-01` | COMPLETED | 诊断生命周期事件、五项指标口径、匿名标签页会话边界和输入隐私检查已完成。 |

### P1

| Task ID | 状态 | 完成证据 / 下一关系 |
|---|---|---|
| `P1-01` | FROZEN | DNS 能力历史基线。 |
| `P1-02` | FROZEN | HTTP/SSL 能力历史基线。 |
| `P1-NET-01` | COMPLETED | DNS/HTTP/SSL/Domain/Site Check 状态与职责一致性回归已建立。 |
| `P1-DOMAIN-01` | COMPLETED | www/根域 DNS 对照与准确解释已完成；Domain 未扩张为综合诊断。 |
| `P1-03` | FROZEN | 首页定位历史基线。 |
| `P1-HOME-01` | COMPLETED | 首页核心顺序为 Site Check / IP / Domain / DNS / SSL / HTTP，其他工具保留。 |
| `P1-04` | FROZEN | 核心页通用内容清理历史基线。 |
| `P1-OPP-01` | COMPLETED | 41 个工具 Opportunity Score 与 S/A/B/C 清单已建立；无数据不计 0、不自动扩张。 |
| `P1-05` | FROZEN | 现有网络文章为冻结内容基线，不得恢复批量文章方案。 |
| `P1-IP-CONTENT-01` | NEW | **当前下一个可执行 Task。** 必须先盘点现有 IP 内容缺口，再决定最小内容批次；不得自动发布。 |
| `P1-DOMAIN-CONTENT-01` | NEW | 在 `P1-IP-CONTENT-01` 完成并停止后再执行。 |
| `P1-06` | FROZEN | Topic 结构历史基线。 |
| `P1-07` | FROZEN | lastmod 与社交元数据历史基线。 |

### P2

| Task ID | 状态 | 依赖 / 边界 |
|---|---|---|
| `P2-01` | FROZEN | Postcode 查询器和约 3,841 条数据为历史基线。 |
| `P2-POST-01` | NEW | 只读数据审计；建议在两个 P1 内容 Task 后进入。不得改页面或生成地区 URL。 |
| `P2-POST-02` | BLOCKED | 依赖 `P2-POST-01` 审计结论。 |
| `P2-02` | SKIPPED | CPS 未排期，需重新立项。 |
| `P2-03` | SKIPPED | Pro 未排期，需重新立项。 |
| `P2-04` | SKIPPED | Monitor 未排期，需重新立项。 |
| `P2-05` | SKIPPED | API 未排期，需重新立项。 |

## 4. 下一步唯一执行内容

下一 Task：`P1-IP-CONTENT-01`。

新会话开始后只执行以下流程：

1. 读取新版计划中 `P1-IP-CONTENT-01` 的完整定义、`docs/seo-keyword-map.md` 的 IP 页面职责，以及本交接说明。
2. 检查 `git status`、HEAD 和版本；保留本交接文档及任何用户变更。
3. 盘点 `src/content/articles.js`、`src/content/articleExpansions.js` 和 `/topics/domain-dns` 中已存在的 IP 内容，先做重复意图检查。
4. 已确认存在的内容至少包括：公网/内网 IP、IP 查询结果解释、域名解析到 IP 后的排查、AAAA/IPv6 可达性。不得换标题重复生成。
5. 重点验证尚未充分覆盖的候选，而不是直接认定缺口：IP 定位误差与数据库更新边界、Reverse DNS/PTR 的作用和限制、IP 与域名关系。只有确有独立问题意图和足够技术内容时才进入最小批次。
6. 一个批次只处理一个确认缺口；必须包含真实技术逻辑、验证步骤、限制、相关工具入口和真实 `updatedAt`，不得伪造案例。
7. 不创建 IP 关键词变体工具页，不改变 `/tools/ip-lookup` URL、canonical、Title/H1，不批量生成文章或 Topic，不上线未审核内容。
8. 运行当前内容专项检查、`npm run check`、`npm run seo:structure`、`npm run seo:final`、`npm run sitemap:audit` 和 `npm run preflight`。
9. 对照 Acceptance 后停止，不自动进入 `P1-DOMAIN-CONTENT-01`，不 push、不部署。

若盘点后没有真实独立缺口，应将 Task 结果报告为“无新增内容，现有覆盖已满足”，不得为了完成 Task 强行写文章。

## 5. 已完成实现的关键边界

- 高价值规范 URL 仍为 `/tools/ip-lookup`、`/tools/domain-lookup` 和 `/`；不得更名、合并、noindex 或删除。
- `/ip/{value}` 为历史入口，只允许一次重定向到 `/tools/ip-lookup?ip=...`；参数不改变 canonical。
- Domain 回答“解析到了什么”；HTTP/SSL 只显示摘要；跨模块问题、严重程度、证据与建议属于 Site Check。
- Site Check 的单模块失败不得清空成功模块；超时不能写成 NXDOMAIN、无记录或未配置。
- 事件不得采集 IP、域名、URL、文本、Token 或查询结果；匿名第二工具状态只在标签页 `sessionStorage` 中存在。
- Opportunity Score 中无数据是 `N/A`，不是 0；C 级不自动获得内容或开发资源。
- 未审核文章、专题和仓库内容不得因“线上数量落后”而自动发布。

## 6. 最近验证结果

以下命令在版本 `0.5.0`、提交 `e563f4b` 创建前全部 PASS：

```text
node --check（25 个变更 JavaScript 文件）
npm run check
npm run seo:structure
npm run seo:final
npm run url:audit
npm run sitemap:audit
npm run preflight
git diff --cached --check
```

关键结果：41 个工具、7 个目录页、36 篇文章、93 条公开路由；URL 审计覆盖 93 个规范路由和 84 个 HTML 别名。

## 7. 发布状态与后续生产验证

当前不要把本地完成状态写成生产 PASS。`e563f4b` 尚未 push、尚未部署。只有用户明确授权部署后，才能：

1. push/部署目标提交；
2. 核对生产 `/healthz` SHA 等于目标提交；
3. 验证 HTTP/HTTPS、www/根域、`.html` 和尾斜杠的一跳矩阵；
4. 验证 `/tools/ip-lookup`、`/tools/domain-lookup`、`/tools/site-check` 返回 200；
5. 验证 canonical、Sitemap、真实查询、PM2 状态和回滚路径。

未获得授权时只做本地开发与测试。

## 8. 建议给新会话的启动指令

```text
当前唯一执行基准是 docs/adsense/toolsbar-p0-p1-p2-plan-2026-08-29.md。
先完整读取 docs/adsense/toolsbar-development-handoff-2026-08-31.md，并核对 Git 状态与 HEAD。
已完成或 FROZEN 的 Task 不得重新执行。当前只执行下一个 NEW Task：P1-IP-CONTENT-01。
先盘点现有内容并确认一个真实独立缺口；没有缺口则不要强行新增。一次只处理一个最小内容批次，完成专项及全量验收后停止。
本轮不 push、不部署、不进入 P1-DOMAIN-CONTENT-01，不修改 IP/Domain 规范 URL，不批量上线未审核内容。
```

## 9. 后续队列建议

```text
P1-IP-CONTENT-01
→ P1-DOMAIN-CONTENT-01
→ P2-POST-01
→ P2-POST-02
→ 获得授权后统一做当前目标提交的生产发布与验证
```

商业化 Task `P2-02`～`P2-05` 不在当前队列中。
