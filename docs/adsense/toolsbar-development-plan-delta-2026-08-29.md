# 《2026-08-29 开发计划差异调整报告》

报告日期：2026-08-29

对照基线：`toolsbar-self-audit-2026-08-26.md`、`toolsbar-p0-p1-p2-plan-2026-08-26.md`

新增依据：`toolsbar.cn Bing关键词数据诊断后的开发计划调整需求说明书｜2026-08-29.md`
本轮边界：只整合方案，不修改产品代码、页面、路由、部署配置或线上环境。

## 1. 调整结论

上一版“网站、域名、IP 与网络诊断工具平台”的定位继续有效，不推倒重建。8 月 27～28 日仓库已经完成上一版大部分 P0/P1 能力，因此新版计划不再重复安排 Site Check、IP、Domain、DNS、HTTP、SSL、首页和内容体系的整页重构。

本次只调整研发重心：

```text
旧计划：工程稳定 → Site Check → IP / Domain → 埋点 → P1

新计划：工程上线验证
       → IP 搜索资产增量优化
       → Domain 排名保护与边界验证
       → Site Check MVP 性能/并发硬化
       → 补齐诊断漏斗
       → 首页局部排序与 Topic Cluster
       → 邮编专项
```

核心战略调整为：

> IP / Domain 负责承接已验证的搜索需求，Site Check 与 DNS / SSL / HTTP 工具链负责提升查询后的使用深度，Postcode 作为独立的第二增长曲线管理。

## 2. 当前可验证基线

### 2.1 仓库状态

- 分支：`codex/tool-platform`
- 审计 HEAD：`2ca9d858187b095905db8051609882ccbe4e66f2`
- 当前版本：`0.4.5`
- 当前工作树只有用户提供的 Bing 调整需求文档未跟踪；本次检查未产生代码变更。

### 2.2 已通过的本地检查

| 检查 | 2026-08-29 结果 |
|---|---|
| `npm run check` | 通过；41 个启用工具，Smoke Test 通过 |
| `npm run site-check:check` | 通过 |
| `npm run seo:structure` | 通过 |
| `npm run seo:final` | 通过；41 工具、7 目录、36 文章、93 公开路由 |
| `npm run sitemap:audit` | 通过；93 公开路由 |
| `npm run preflight` | 通过 |
| `npm run url:audit` | 通过；93 个规范路由、84 个 HTML 别名 |

以上只能证明当前仓库基线有效，不等同于生产环境已经部署到该 SHA。生产部署与线上 SEO 响应仍需在 Gate 0 单独确认。

## 3. 上一版任务完成状态

### 3.1 P0

| 旧 Task ID | 当前状态 | 证据与处理决定 |
|---|---|---|
| P0-01 | 已完成，不重做 | 质量门禁已恢复；当前完整 `npm run check` 通过，内容规模已从旧快照的 40/32/88 更新为 41/36/93 |
| P0-02 | 仓库侧已完成；生产待验证 | 已有 Nginx/应用规范化和 URL 审计；不再重写规则，只在 Gate 0 核对生产一跳、canonical 与 SHA |
| P0-03 | 已完成，不重做 | `README.md` 与 `docs/product-scope.md` 已明确网络诊断主线和新工具门槛 |
| P0-04 | MVP 已完成，不重做 | `/tools/site-check`、缓存、规则、SSRF 防护、DNS/IP/HTTP/SSL 模块和部分失败报告均已存在；只补总时限、并发和诊断事件缺口 |
| P0-05 | 功能主体已完成，不重做 | IP 页已有当前公网 IP、指定 IP、IPv4/IPv6、范围、地区、ISP、Reverse DNS、来源、更新时间和结果后动作；只做 SEO 与分支动作增量 |
| P0-06 | 功能主体已完成，不重做 | Domain 已汇总 A/AAAA/CNAME/NS/MX/TXT/SOA、IP 信息、HTTP/SSL 摘要、发现项和下一步；只补排名保护与 www/根域对照缺口 |
| P0-07 | 大部分完成，补缺口 | 已有 `tool_submit/success/error`、复制、相关工具点击和 `second_tool_use`；Site Check 仍缺明确的 `diagnostic_start` 与 `diagnostic_complete` |

### 3.2 P1

| 旧 Task ID | 当前状态 | 证据与处理决定 |
|---|---|---|
| P1-01 | 已完成，不重做 | DNS 已支持全部常见记录、单项/批量、缓存、超时、SPF/DMARC 基础解释 |
| P1-02 | 已完成主体，不重做 | HTTP/SSL 单页已有分级发现并共享诊断规则；后续只做一致性回归 |
| P1-03 | 首页重定位已完成 | 首页已突出网站诊断主线；Bing 新数据只要求把 IP 提升到核心网络区，不再重构整页 |
| P1-04 | 核心网络页已完成，其他页转数据驱动 | 核心网络页已替换通用 FAQ/特点；不再批量处理剩余工具，改用 Opportunity Score 决策 |
| P1-05 | 已有基础，继续增量 | 当前 36 篇文章，已有 IP、Domain/DNS、SSL、网站故障内容；不按关键词矩阵批量扩写，只补真实问题缺口 |
| P1-06 | 已完成基础升级 | 3 个 Topic 已有问题路径和阅读顺序；后续只按 Cluster 缺口更新 |
| P1-07 | 主要完成 | Sitemap lastmod 已由真实日期配置驱动，OG/Twitter 已统一增强；保留为发布回归项，不另起重构 |

### 3.3 P2

| 旧 Task ID | 当前状态 | 证据与处理决定 |
|---|---|---|
| P2-01 | 功能基础强于旧计划假设 | 邮编页已支持“邮编 → 地区”和“地区/地址关键词 → 邮编”，数据集约 3,841 条；不重写查询器，改做数据来源、更新时间、覆盖与 SERP/CTR 专项 |
| P2-02～P2-05 | 未启动，继续延后 | CPS、Pro、Monitor、API 顺序不变，不抢占 IP/Domain/Site Check 资源 |

## 4. Bing 数据带来的优先级变化

需要改变的是资源分配，不是产品定位。

| 项目 | 上一版位置 | 调整后位置 | 原因 |
|---|---|---|---|
| IP 查询页 | Site Check 之后的 P0 | Gate 0 后第一项 P0 | Bing 市场需求最大，且当前排名/CTR 仍有明显空间 |
| Domain | P0 功能增强 | P0 排名保护 + P1 小幅产品增量 | 已有 Top 2～4/高 CTR 资产，首要目标从“建设”转为“保护” |
| Site Check | P0 首个大型产品任务 | 已完成 MVP；排在 IP/Domain 后做硬化 | 旗舰能力已存在，不应重复建设；当前只补并发、总时限与事件 |
| 首页 | P1 整页重构 | P1 局部调整 | 主体定位已完成，只需让 IP 进入核心网络区并验证 CTA 顺序 |
| IP Topic Cluster | P1 内容任务之一 | P1 内容最高优先 | IP 搜索市场最大，但必须按真实问题建设，禁止关键词替换文 |
| Domain Topic Cluster | P1 | 继续 P1，重在保护内链与补缺口 | 已有排名与内容基础，无需做关键词矩阵 |
| Postcode | P2 末端专项 | P2 第一项、可提前做只读数据审计 | 市场需求和已有曝光已验证；仍不是品牌主线 |
| 其他 35+ 工具 | 平均维护风险 | P3/观察池 | 仅按真实 Search Performance 与产品相关度获得资源 |

## 5. 对需求说明书 10 个问题的正式回答

### 5.1 今天新的 Bing 数据改变了哪些优先级？

IP 从“核心工具之一”升为 Gate 0 后第一开发优先级；Domain 从“继续增强”调整为“先保护排名，再补缺口”；Site Check 从“新建旗舰”调整为“现有 MVP 硬化”；Postcode 调整为 P2 第一增长专项；其他工具停止平均分配资源。

### 5.2 上一版哪些 Task 保持不变？

- 产品定位、保留已有 URL、禁止推倒重建保持不变。
- Gate 0 的质量检查、SHA、canonical、Sitemap、回滚要求保持不变。
- Domain 与 Site Check 的职责边界保持不变。
- DNS/SSL/HTTP 共享 service/rule 的原则保持不变。
- 商业化顺序 `CPS → Pro → Monitor → API` 保持不变。
- 一个 Task 一个提交、SEO 高风险页面可单独回滚的要求保持不变。

### 5.3 哪些 Task 需要提前？

- IP 页 SEO 自查、规范 URL 收敛与结果后动作优化提前到 P0 第一批。
- 关键词 → 页面 SEO Map 提前到所有新页面/文章之前。
- Domain 排名保护回归提前到任何 Domain 页面改动之前。
- Postcode 数据审计可在 P0 观察期并行进行，但实际改版仍排 P2。

### 5.4 哪些 Task 需要延后？

- Site Check Advanced 新模块不再作为 P0 阻塞项；现有 MX/TXT/SOA、DMARC、安全头能力可以保留，但不继续扩展 ASN、CDN、云厂商、Proxy/VPN 推断。
- 首页进一步视觉改动延后到 P1，并限定为局部排序。
- 非核心工具内容升级、地区页、新杂项工具、商业化全部延后。

### 5.5 P0-04 Site Check 是否需要拆成 P0 MVP + P1 Advanced？

在计划语义上需要拆分，但不应回退或重写现有实现：

- `P0-SITE-MVP`：视为已完成基线，验收只依赖 DNS、IP、HTTP/HTTPS、Redirect、SSL、问题分级、部分失败、SSRF 与 8～10 秒目标。
- `P1-SITE-ADV`：SPF/DMARC、MX 深度、安全头、ASN/CDN 等增量能力。仓库已提前具备其中一部分，保留即可；P0 不以这些模块是否继续深化为完成条件。

### 5.6 IP 查询页需要增加哪些任务？

不是重做查询功能，而是补四类增量：

1. 基于 `ip查询 / IP地址 / IP地址查询 / IP归属地查询 / 我的IP` 重审 Title、Description、H1 与首屏信息层级。
2. 停止查询后把浏览器地址改成可抓取的 `/ip/{value}`，或为该入口建立严格 noindex/重定向策略；唯一 SEO 主页面保持 `/tools/ip-lookup`。
3. 在现有公网/非公网动作基础上补 IPv4、IPv6 的差异化下一步，不增加未经证实的 VPN/CDN 断言。
4. 建立 IP Query Success Rate 与 IP Next Action Rate 看板口径。

### 5.7 Domain 是否存在和 Site Check 重复风险？

存在。当前 Domain 已包含 HTTP/SSL 摘要和发现项，边界如果继续扩张就会与 Site Check 重叠。必须固定：

- Domain 负责“解析到了什么”，详细展示 DNS 关系和对应 IP。
- HTTP/SSL 在 Domain 只显示摘要与跳转。
- Site Check 负责“哪里有问题”，展示跨模块证据、严重程度、影响和下一步。
- 两页继续共享 service/rule，不复制规则或大段诊断文案。

### 5.8 Postcode 应调整到什么位置？

保持 P2，但升为 P2 第一项，并解除“必须等全部网络 P1 完成后才能做只读审计”的限制。它是独立 SEO 增长资产，不进入首页首屏或网络诊断品牌主线。现有双向查询不重写，优先检查数据覆盖、来源许可、更新时间、匹配质量与 SERP CTR。

### 5.9 首页信息架构是否需要再调整？

需要局部调整，不需要再重构。当前首页已经以网站诊断为主，但核心网络卡片区未把 IP 放在前列，IP 反而位于普通热门工具区。P1 只需：

- 保留 Site Check 主 CTA；
- 把 IP、Domain 提升为紧邻的次级核心入口；
- 核心网络区按 `Site Check / IP / Domain / DNS / SSL / HTTP` 展示；
- 其他工具继续下沉，不删除。

### 5.10 哪些旧任务需要修改 Task ID 或验收条件？

| 旧 Task ID | 新处理方式 |
|---|---|
| P0-01/P0-02/P0-03 | 冻结为已完成历史；生产验证统一进入 `G0-01` |
| P0-04 | 映射为“已完成的 P0 MVP 基线” + `P0-SITE-01` 硬化；Advanced 归入 P1，不重建 |
| P0-05 | 冻结功能建设；新增 `P0-IP-01` SEO/URL 收敛和 `P0-IP-02` 下一步增量 |
| P0-06 | 冻结主体功能；新增 `P0-DOMAIN-01` 排名保护，www/根域增量放 P1 |
| P0-07 | 改为 `P0-DATA-01`，验收增加 `diagnostic_start/complete` 与四项新漏斗指标 |
| P1-01/P1-02 | 冻结已完成建设；合并为共享能力一致性回归，不再各写一套 |
| P1-03 | 改为 `P1-HOME-01` 局部排序，不做第二次整页重构 |
| P1-04～P1-06 | 改为按 Opportunity Score 和 Cluster 缺口增量执行 |
| P2-01 | 改为 `P2-POST-01/02`，先数据审计、后页面小改，不重写双向查询 |

## 6. 明确不再重复建设的内容

- 不重建 `/tools/site-check` 页面、缓存、规则引擎或基础 SSRF 防护。
- 不重写 IP 查询器、当前公网 IP、Reverse DNS 和公网/非公网识别。
- 不重写 Domain 的全记录查询、IP enrichment、HTTP/SSL 摘要和结果后入口。
- 不重写 DNS 全记录模式、HTTP Headers、SSL 证书链或通用事件运行时。
- 不重构首页整体布局，不删除其他工具。
- 不重新批量生成通用 FAQ、特点、文章或地区页。
- 不创建 `/ip-query`、`/ip-address`、`/domain-ip`、`/domain-analysis` 等竞争 URL。

## 7. 调整后的开发顺序

```text
G0-01 生产基线与 SEO 响应验证
→ P0-SEO-01 建立关键词到页面映射和竞争页门禁
→ P0-IP-01 / P0-IP-02 IP 增量
→ P0-DOMAIN-01 Domain 排名保护
→ P0-SITE-01 Site Check 性能、并发和部分失败硬化
→ P0-DATA-01 补齐诊断漏斗并建立基线
→ 观察核心指标
→ P1-DOMAIN-01 / P1-NET-01 小幅产品增量与共享能力回归
→ P1-HOME-01 首页局部排序
→ P1-IP-CONTENT-01 / P1-DOMAIN-CONTENT-01 Topic Cluster 增量
→ P2-POST-01 / P2-POST-02 邮编专项
→ P2 商业化评估
```

详细任务定义、依赖、验收与回滚见 `toolsbar-p0-p1-p2-plan-2026-08-29.md`。

## 8. 本轮边界确认

本报告只完成规划整合。未修改代码、页面、URL、Nginx、Sitemap、埋点、线上服务或 AdSense 状态，也未执行提交或部署。
