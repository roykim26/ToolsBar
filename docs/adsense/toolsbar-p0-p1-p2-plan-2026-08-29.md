# toolsbar.cn 下一阶段产品升级方案（P0/P1/P2）

方案日期：2026-08-29
执行状态：差异调整后计划；已完成旧 Task 为 `frozen/completed`，仅增量任务与生产验证任务待执行。

## 1. 产品定位

建议下一阶段正式定位为：

> 网站、域名、IP 与网络诊断工具平台。

已有开发、文本、营销、转换和效率工具继续保留，不删除、不更换已有 URL；暂停没有真实数据依据的杂项工具扩张，把新增研发资源优先投入网络诊断主线。

## 2. 产品架构关系

```text
                         首页
                          │
             ┌────────────┴────────────┐
             │                         │
        网站综合诊断                  核心工具
        /tools/site-check              │
             │             ┌───────────┼───────────┐
             │             │           │           │
            DNS           IP        Domain        SSL
             │             │           │           │
             └─────────────┴────HTTP───┴───────────┘
                                      │
                                  Redirect
                                      │
                                  诊断结论
                                      │
                         ┌────────────┴────────────┐
                         │                         │
                       指南                    下一工具
```

用户流转原则：

```text
搜索进入 IP/域名页
→ 完成查询
→ 页面解释关键结果
→ 根据真实结果生成下一步建议
→ 进入 DNS/SSL/HTTP 或综合诊断
→ 得到问题分级和解决建议
→ 阅读对应排障指南
```

推荐不是“猜你喜欢”，而是由当前结果触发。例如发现证书 20 天后过期，才推荐 SSL 续期指南；域名没有 AAAA 时只显示 IPv6 提示，不判定为严重故障。

## 3. 网站综合诊断产品结构

推荐规范 URL：`/tools/site-check`。命名短、与现有 `/tools/*` 风格一致，不影响已有高价值 URL。

### 3.1 输入

- 用户输入域名或完整首页 URL，如 `example.com`、`https://example.com`。
- 规范化为 ASCII 域名、小写、无尾点；记录用户希望检测的协议和 www 形式。
- 不允许任意端口、账号密码、超长路径或非 HTTP/HTTPS 协议。

### 3.2 请求流程

```text
输入校验与域名规范化
→ DNS A/AAAA/CNAME/NS/MX/TXT/SOA 并发查询
→ 对公开 IP 做 IP/ISP/ASN（有可靠数据源时）查询
→ HTTP 与 HTTPS 并发探测
→ 跟踪完整 Redirect 链
→ SSL 证书和证书链检测
→ Security Headers 检测
→ SPF/DMARC 与 IPv6 基础判断
→ 规则引擎汇总结论
→ 分阶段返回模块结果与最终报告
```

### 3.3 输出结构

1. 总览：状态、检测时间、缓存状态、耗时、正常项数、关注项数。
2. 重点发现：按严重程度排序，每项包含现象、证据、影响、建议和相关入口。
3. DNS：记录、解析状态、www/non-www、查询时间；TTL 能获取时才展示。
4. IP：地址、IPv4/IPv6、地区、ISP、ASN/网段（数据许可满足后）。
5. SSL：可用性、颁发者、有效期、剩余天数、域名匹配、信任和链状态。
6. HTTP：HTTP/HTTPS 状态、最终 URL、耗时、内容类型、Server。
7. Redirect：每一步状态码、起点和终点。
8. Security Headers：HSTS、CSP、X-Frame-Options、X-Content-Type-Options、Referrer-Policy、Permissions-Policy。
9. Mail：MX、SPF、DMARC；不把“未配置邮件”自动视为网站故障。
10. 下一步：根据发现动态生成工具、指南与处理动作。

### 3.4 严重程度规则

| 等级 | 典型规则 |
|---|---|
| 正常 | 检测通过，且不存在需要用户关注的证据 |
| 提醒 | 未启用 IPv6、缺少可选安全头、无 DMARC、证书剩余 8～30 天 |
| 警告 | HTTPS 不可用、证书剩余不超过 7 天、5xx、重定向过多、证书链不可信 |
| 严重 | 证书已过期或域名不匹配、重定向循环、域名无法解析、HTTP/HTTPS 均不可达 |

所有规则必须保留 `evidence`、`checkedAt` 和 `confidence`。CDN、云厂商、Proxy/VPN 等推断必须标注“仅供参考”，无可靠证据则不输出。

### 3.5 错误处理

- 域名不存在：结束依赖网络访问的模块，明确 DNS 层失败。
- DNS 超时：显示模块超时，不把它写成 NXDOMAIN。
- SSL 不可访问：保留 DNS/HTTP 已完成结果，单独标记 SSL 失败原因。
- HTTP 超时：保留 DNS、IP、SSL 结果，不显示整页通用失败。
- IPv6 不可用：区分“无 AAAA”“有 AAAA 但连接失败”“当前检测环境无法验证”。
- CDN 导致 IP 不确定：列出已解析 IP，说明调度差异，不给唯一源站结论。
- 部分模块失败：最终报告状态为 partial，不丢弃成功模块。

### 3.6 性能设计

- 页面提交后 300ms 内显示阶段列表和运行状态，不能空白等待。
- DNS 完成后立即显示，IP、SSL、HTTP 各自完成后逐块更新。
- DNS 典型预算 2 秒；SSL/HTTP 各 5～8 秒；整体硬上限 8～10 秒。
- 在当前原生 Node 架构中可采用 NDJSON 分块响应；代理层关闭该接口缓冲。若分块不稳定，降级为模块并发请求 + 最终汇总接口。
- 所有模块用 `Promise.allSettled` 隔离故障，禁止单个模块拖垮整次诊断。

### 3.7 缓存设计

| 数据 | 建议 TTL | 说明 |
|---|---:|---|
| DNS | 60～300 秒 | 优先参考记录 TTL，并设置上下限 |
| IP 地理/ISP | 7～30 天 | 按 XDB 数据版本失效 |
| ASN/网段 | 1～7 天 | 取决于授权数据源更新频率 |
| SSL | 1～6 小时 | 证书临近到期时缩短 |
| HTTP/Redirect/Headers | 2～5 分钟 | 状态变化较快 |
| 最终报告 | 2～5 分钟 | 不超过最短关键模块 TTL |

第一阶段使用有界 LRU 内存缓存；未来多进程或监控系统再迁移 Redis。缓存键必须包含规范域名、协议、检测版本和数据源版本。

### 3.8 安全边界

- 复用现有 SSRF 策略，禁止 localhost、RFC1918、回环、链路本地、保留网段、IPv6 非全局单播和云元数据地址。
- 每次重定向都重新解析并再次验证目标，防止 DNS Rebinding 和跳转进内网。
- 只允许 80/443；禁止 URL 用户名密码；限制输入长度、重定向次数、响应头和响应体大小。
- 网络连接固定到已验证 IP，同时保留正确 Host/SNI。
- 按访问 IP、目标域名和接口设置并发/速率限制；综合诊断不能只沿用全站单一 120 次/分钟限制。
- 不记录完整输入、响应体、Cookie、Authorization 或用户隐私字段。

## 4. 新首页信息架构草案

| Section | 内容 | 解决的问题 | 用户 | 主要行为 |
|---|---|---|---|---|
| 1 | IP、域名、DNS 与网站诊断主标题 + 域名输入框 | 首屏定位模糊 | 站长、开发、运维 | 开始综合诊断 |
| 2 | 网站综合诊断旗舰入口与报告示例 | 不知道从哪个工具开始 | 故障排查用户 | 输入域名 |
| 3 | IP、Domain、DNS、SSL、HTTP 五个核心工具 | 快速单项查询 | 搜索直达用户 | 打开核心工具 |
| 4 | “网站打不开、DNS 未生效、HTTPS 异常”等问题入口 | 用户按问题而非术语寻找答案 | 非专业用户 | 进入诊断路径 |
| 5 | 网络排障流程与真实案例 | 缺乏可信的解决过程 | 站长、开发 | 阅读并使用工具 |
| 6 | Domain/DNS、网站故障专题 | 内容关系不清 | 学习型用户 | 深入专题 |
| 7 | 其他工具 | 保留既有资产 | 原有用户 | 浏览全部工具 |
| 8 | 数据来源、隐私、内容方针 | 建立信任 | 全部用户 | 查看说明/反馈 |

“其他工具”不删除，但从首屏和高权重导航降低视觉比重。

## 5. P0 任务

| Task ID | 当前问题与目标 | 具体方案 | 预计文件 / 新页面 | SEO与埋点 | 风险、依赖与验收 |
|---|---|---|---|---|---|
| G0-01 | 仓库检查通过不等于目标提交已在生产生效，需要单独验证工程稳定与发布一致性 | 按 8.1 Gate 0 执行质量检查、生产 `/healthz` SHA、www/HTTPS/`.html`/尾斜杠一跳收敛、canonical、Sitemap、公开路由和回滚路径验证；不强制发布未审核内容 | 现有检查脚本、`deploy/nginx.toolsbar.conf.example`、`server.js`、发布配置；新页面 No | 只验证现有 URL 与索引信号，不以文章或专题数量作为通过条件 | 依赖单独部署授权。风险：生产与仓库漂移、重定向循环、回滚不可用。验收以 8.1 为准；失败只修复对应工程或发布问题。回滚：恢复上一稳定发布与配置 |
| P0-01 | `frozen/completed`：质量门禁已经恢复 | 当前完整 `npm run check` 及独立 SEO/上线前检查通过的状态作为冻结基线；不得重新执行旧修复任务 | 现有实现仅用于回归；新页面 No | 不强制上线未审核的 12 篇文章和 3 个专题 | 不再执行；生产一致性统一由 `G0-01` 验证 |
| P0-02 | `frozen/completed`：仓库侧 URL 规范化已经完成 | Nginx/应用规范化与 URL 审计能力作为冻结基线；不得重写既有规则 | 现有实现仅用于回归；新页面 No | canonical、Sitemap 与规范 URL 状态只在 `G0-01` 做生产核对 | 不再执行；发现生产差异时只修复验证失败项 |
| P0-03 | `frozen/completed`：产品定位已经收敛 | “网站、域名、IP 与网络诊断工具平台”及新工具门槛作为冻结基线；保留全部既有工具和 URL | 现有文档仅用于回归；新页面 No | 无 URL 变化 | 不再执行；后续增量不得恢复平均扩张策略 |
| P0-SEO-01 | 关键词与页面职责尚未形成可维护的唯一映射，新页面可能与既有高价值 URL 竞争 | 建立关键词→页面 SEO Map，首批固定 IP、Domain、Postcode、Site Check 的 Primary Intent、Main Keywords、Secondary Keywords 与禁止竞争页面；所有新增页面和文章在立项前先检查已有页面能否覆盖同一意图；关键词只用于理解意图，不机械决定 URL、Title 或 H1 | 新建 `docs/seo-keyword-map.md`，必要时补充只读审计规则；不修改页面，不新建公开 URL | 固定 `/tools/ip-lookup`、`/tools/domain-lookup`、`/tools/postcode-lookup`、`/tools/site-check` 的职责；本 Task 无新增埋点 | 依赖 Gate 0，可先于所有页面和内容增量执行。风险：Map 与实际路由脱节、把相邻知识意图错误合并。验收：四个核心页面均包含完整字段和禁止竞争页；新页面检查流程可执行；与 canonical、Sitemap 和现有 URL 一致；不因关键词数据生成变体页。回滚：删除 Map 与门禁增量即可，不影响生产页面 |
| P0-04 | `frozen/completed`：Site Check P0 MVP 已经完成 | `/tools/site-check`、诊断编排、缓存、规则、SSRF 防护、DNS/IP/HTTP/HTTPS/Redirect/SSL 模块、问题分级和部分失败报告均作为冻结基线；不得重建页面、缓存、规则引擎或基础服务 | 现有实现仅用于回归；新页面 No | 保留 `/tools/site-check` 及现有 canonical、Schema、Sitemap 状态 | 不再执行。P0 后续只允许 `P0-SITE-01` 做性能、并发、总时限和部分失败硬化；SPF/DMARC、MX 深度、安全头、ASN/CDN 等 Advanced 能力不作为 P0 完成条件 |
| P0-SITE-01 | MVP 主体已可用，但仍需把整体耗时、并发隔离和部分失败行为固化为可验证的生产级边界 | 保持现有模块和页面结构，补齐诊断整体 8～10 秒硬上限、模块级超时与取消、并发上限、`Promise.allSettled` 故障隔离、partial 汇总、缓存旁路和降级路径；任何单模块超时或失败不得清空其他成功结果；不在本 Task 扩展 Advanced 模块 | `src/services/siteDiagnostics.js`、`src/services/diagnosticCache.js`、`src/services/diagnosticRules.js`、`public/assets/site-check.js`、`server.js`、`scripts/check-site-diagnostics.js`；新页面 No | URL、Title、canonical、Schema 和 Sitemap 不变；本 Task 只保留诊断生命周期所需事件接口，不在此补做完整漏斗 | 依赖 Gate 0 与冻结的 P0-04 MVP。风险：外部网络抖动、取消逻辑误伤成功模块、并发限制过严或缓存掩盖故障。验收：DNS/HTTP/HTTPS/Redirect/SSL 并发执行；正常主要流程在 8～10 秒硬上限内结束；单模块超时返回明确状态而非 NXDOMAIN/通用失败；partial 报告保留全部成功模块；SSRF、缓存、规则、超时和并发回归通过。回滚：新增时限、并发与降级策略可独立回退到冻结 MVP，不修改公开 URL |
| P0-05 | `frozen/completed`：IP 功能主体已经完成 | 当前公网 IP、指定 IP 查询、IPv4/IPv6、公网/私网、归属地、ISP、Reverse DNS、数据来源、更新时间和基础结果后动作均作为冻结基线；不得重新建设 | 现有实现仅用于回归；新页面 No | 唯一 SEO 主页面继续为 `/tools/ip-lookup` | 不再执行。后续仅允许由 `P0-IP-01`、`P0-IP-02` 修改明确的增量范围 |
| P0-IP-01 | IP 已获得真实搜索需求，但主词排名与 CTR 仍有提升空间；同时必须避免结果 URL 形成竞争入口 | 审计并自然调整 Title、Description、H1 和首屏信息层级，统一覆盖“IP地址查询、IP归属地、IPv4/IPv6、我的 IP、指定 IP 查询”意图；查询结果保留在 `/tools/ip-lookup`，停止生成可抓取的 `/ip/{value}` 结果地址，并为既有入口采用严格重定向或 noindex 收敛策略；不得创建关键词变体页 | `src/config/toolsSeo.js`、`public/ip.html`、IP 前端脚本、`server.js`、URL/SEO 审计脚本；新页面 No | canonical 和 Sitemap 只保留 `/tools/ip-lookup`；事件沿用 `tool_view/tool_submit/tool_success/tool_error`，建立 IP Query Success Rate 口径 | 依赖 Gate 0。风险：Title/H1 改动导致排名波动、结果 URL 收敛错误。验收：旧主 URL 不变且 200；Title/Description/H1 自然匹配双重查询意图；canonical/Schema/Sitemap 唯一；不存在可索引的 IP 结果页或关键词竞争页；SEO 与 URL 回归通过。回滚：IP 页面元数据、前端 URL 行为和路由规则可作为本 Task 单独回滚 |
| P0-IP-02 | 当前已有结果后入口，但公网 IPv4、IPv6、私网和来源场景的下一步仍需细分 | 在不增加无可靠依据字段的前提下，根据真实结果生成差异化下一步：公网 IPv4 可进入 Reverse DNS/Domain/DNS 路径，IPv6 提供协议与可达性解释，私网地址明确不代表公网地址并引导查看当前公网 IP，来自 Domain 的用户保留返回解析路径；不输出未经证实的 VPN、CDN、Proxy 或云厂商判断 | `src/services/ipLookup.js`、`public/ip.html`、IP 前端脚本、`public/assets/tool-runtime.js`、相关回归测试；新页面 No | 记录 `related_tool_click` 与 `second_tool_use`；建立 IP Next Action Rate、IP → 第二工具 CTR，且不采集查询输入 | 依赖 `P0-IP-01` 和统一事件运行时。风险：错误推荐、重复计数、把提示误写成诊断结论。验收：公网 IPv4、IPv6、私网及 Domain 来源分支均可验证；同一动作只计一次；推荐由结果证据触发；无未经证实的网络属性断言。回滚：结果后动作与新增事件可独立关闭，不影响 IP 查询主体 |
| P0-06 | `frozen/completed`：Domain 功能主体已经完成 | A/AAAA/CNAME/NS/MX/TXT/SOA 汇总、对应 IP enrichment、HTTP/SSL 摘要、发现项和结果后入口均作为冻结基线；不得重新建设查询器或复制 Site Check 诊断能力 | 现有实现仅用于回归；新页面 No | 唯一 SEO 主页面继续为 `/tools/domain-lookup` | 不再执行。www/根域对照等产品增量进入 P1；P0 只执行 `P0-DOMAIN-01` 排名保护 |
| P0-DOMAIN-01 | `/tools/domain-lookup` 已形成高排名、高 CTR 搜索资产，任何增量开发前必须先固定意图、URL 和页面边界 | 建立改动前 SEO/路由快照，锁定 `/tools/domain-lookup` 覆盖“域名查询、域名解析、域名查询 IP”等统一意图；禁止创建 `/domain-ip`、`/domain-analysis`、`/domain-query` 等竞争页；固定 Domain 回答“解析到了什么”，DNS 关系和对应 IP 为主体，HTTP/SSL 只保留摘要与进入 `/tools/site-check` 的入口，不复制完整诊断结论或规则 | `src/config/toolsSeo.js`、`public/domain-lookup.html`、Domain 前端脚本、`server.js`、URL/SEO 审计与网络工具回归脚本；新页面 No | 保持原 URL、canonical 和 Sitemap；核对 Title、Description、H1、Schema 及结果参数不改变 canonical；记录 Domain → Site Check CTR，但不采集域名输入 | 依赖 Gate 0 和冻结的 P0-06。风险：页面意图漂移、关键词蚕食、Domain 与 Site Check 内容重叠、带参结果被索引。验收：原 URL 200 且唯一可索引；Title/Description/H1 继续匹配域名解析查询意图；无竞争 URL；带参结果 canonical 回主页面；Domain 以 DNS/IP 为主体且 HTTP/SSL 仅为摘要；Site Check 入口可用；路由、canonical、Schema、Sitemap 与网络工具回归通过。回滚：Domain 的 SEO、边界和入口变更可作为单独 Task 回滚，不影响冻结查询主体 |
| P0-07 | `frozen/completed`：共享事件主体已经完成 | `tool_submit/success/error`、复制、相关工具点击与 `second_tool_use` 作为冻结基线；不得重写事件运行时或扩大输入采集 | 现有实现仅用于回归；新页面 No | 保留既有事件与匿名会话口径 | 不再执行；只由 `P0-DATA-01` 补诊断事件和指标缺口 |
| P0-DATA-01 | Site Check 缺少明确的诊断开始/完成事件，新增 SEO 与产品漏斗尚未形成统一可计算口径 | 在共享事件运行时上补 `diagnostic_start`、`diagnostic_complete`，校验开始、完成、partial、error 与重复提交的去重；定义 IP Query Success Rate、IP Next Action Rate、Domain → Site Check CTR、IP → 第二工具 CTR、Diagnostic Completion 的分母、分子与匿名会话边界；不采集 IP、域名、URL 或其他输入 | `public/assets/tool-runtime.js`、`public/assets/site-check.js`、IP/Domain 前端脚本、隐私说明、事件回归测试；新页面 No | 统一使用既有事件体系，不改变 URL、canonical 或 Sitemap | 依赖 `P0-IP-02`、`P0-DOMAIN-01`、`P0-SITE-01` 的最终交互。风险：重复计数、partial 误算完成、统计污染。验收：每次生命周期动作只计一次；五项指标可由事件直接计算；错误与 partial 分类明确；事件载荷不含用户输入。回滚：新增事件和指标映射可独立撤回，不影响工具功能 |

## 6. P1 任务

| Task ID | 当前问题与目标 | 具体方案 | 预计文件 / 新页面 | SEO与埋点 | 风险、依赖与验收 |
|---|---|---|---|---|---|
| P1-01 | `frozen/completed`：DNS 批量记录、缓存、超时及 SPF/DMARC 基础解释已经完成 | 现有 DNS 能力作为冻结基线，不重新建设 | 现有实现仅用于回归；新页面 No | 原 URL 不变 | 不再执行；共享能力一致性只由 `P1-NET-01` 回归 |
| P1-02 | `frozen/completed`：HTTP/SSL 单页诊断摘要与共享规则主体已经完成 | 现有 HTTP、Redirect、SSL 能力作为冻结基线，不复制规则 | 现有实现仅用于回归；新页面 No | 原 URL 不变 | 不再执行；共享能力一致性只由 `P1-NET-01` 回归 |
| P1-NET-01 | DNS、HTTP、SSL、Domain 与 Site Check 已共享部分能力，需要防止后续增量产生规则或结论漂移 | 对同一证据执行跨页面一致性回归；单项工具负责单项解释，Domain 只保留 HTTP/SSL 摘要，Site Check 负责跨模块问题、证据、严重程度与下一步；只修复确认的不一致，不新增 Advanced 推断 | DNS/HTTP/SSL services、`src/services/diagnosticRules.js`、网络工具与 Site Check 回归脚本；新页面 No | 保留全部既有 URL 和索引信号 | 依赖 `P0-SITE-01`、`P0-DOMAIN-01`。风险：修复一处导致多页结论变化。验收：同一证据的状态和严重程度一致，页面职责不重叠，回归通过。回滚：一致性修复按模块独立回滚 |
| P1-DOMAIN-01 | Domain 主体已完成，但 www 与根域的解析关系仍需在不扩张诊断职责的前提下小幅补齐 | 增加 www/根域对照和差异解释，复用现有 DNS service；HTTP/SSL 仍只显示摘要并跳转 Site Check，不新增竞争 URL | Domain 页面与前端、DNS service、网络工具回归脚本；新页面 No | 保留 `/tools/domain-lookup`、canonical 和 Sitemap；沿用 Domain → Site Check CTR | 依赖 `P0-DOMAIN-01`、`P1-NET-01`。风险：额外 DNS 延迟、边界再次扩张。验收：www/根域结果可区分且解释准确；超时不误写无记录；不复制完整诊断。回滚：对照模块可独立关闭 |
| P1-03 | `frozen/completed`：首页网络诊断定位已经完成 | 现有首页定位与 Site Check 主 CTA 作为冻结基线；不得第二次整页重构 | 现有实现仅用于回归；新页面 No | 首页 URL、canonical 与主体定位不变 | 不再执行；局部排序只由 `P1-HOME-01` 完成 |
| P1-HOME-01 | IP 已成为最高 SEO 增长机会，但当前首页核心网络区未将其放在足够靠前的位置 | 只调整核心入口排序和文案层级：保留 Site Check 主 CTA，使 IP、Domain 成为紧邻的次级入口，核心网络区按 Site Check / IP / Domain / DNS / SSL / HTTP 展示；其他工具继续下沉但不删除 | `public/index.html`、`src/services/homeSeoRenderer.js`、首页样式或脚本；新页面 No | canonical 不变；记录 Site Check、IP、Domain 核心入口 CTR | 依赖 P0 增量稳定。风险：首页排名或入口 CTR 波动。验收：不重构整页；主 CTA 保留；核心顺序正确；旧工具仍可访问。回滚：首页局部排序可单独回滚 |
| P1-04 | `frozen/completed`：核心网络页的通用 FAQ/特点清理已经完成 | 现有核心页内容与结构化数据基线冻结；不再批量改造其他工具 | 现有实现仅用于回归；新页面 No | 不改 URL | 不再执行；其他工具只由 `P1-OPP-01` 决定是否获得增量资源 |
| P1-OPP-01 | 其他 35+ 工具缺少数据驱动的统一资源排序 | 建立 Opportunity Score，至少记录实际曝光、平均排名、CTR 空间、搜索需求和产品相关度，并将工具分为 S/A/B/C；只形成排序与候选清单，不自动生成 FAQ、文章、地区页或新工具 | 新增评估文档或数据配置；新页面 No | 使用真实 Search Performance 与关键词研究数据，区分市场需求和本站曝光 | 依赖可用搜索数据。风险：数据周期不一致、公式制造虚假精度。验收：字段、来源、时间窗和分级可追溯；S/A 优先；C 级不因无数据自动扩张。回滚：移除评分产物 |
| P1-05 | `frozen/completed`：网络内容体系与首批文章已经具备 | 现有文章作为冻结内容基线；不得按关键词矩阵批量扩写 | 现有内容仅用于审查与回归 | 保留现有合格 URL；未审核内容不强制上线 | 不再执行旧批量建设方案；真实缺口分别进入 `P1-IP-CONTENT-01`、`P1-DOMAIN-CONTENT-01` |
| P1-IP-CONTENT-01 | IP 搜索市场最大，但新增内容必须补真实知识和排障缺口 | 依据 SEO Map 和现有文章盘点，优先补公网/私网、IPv4/IPv6、定位误差、Reverse DNS、IP 与域名关系等未覆盖问题；每篇必须有真实技术逻辑、验证步骤、限制与工具入口，禁止关键词替换文 | `src/content/articles.js`、必要的文章扩展与现有 IP Topic；是否新建页面由独立内容审查决定 | 工具与文章双向内链；真实 `updatedAt`；不拆分 IP 工具关键词页 | 依赖 `P0-SEO-01`、IP 增量稳定与内容审核。风险：重复内容、伪造案例。验收：只补确认缺口；每篇可验证且职责不与工具页重复；未审核不发布。回滚：每批内容独立回滚 |
| P1-DOMAIN-CONTENT-01 | Domain 已有排名和内容基础，需要保护内链并只补问题路径缺口 | 围绕多 IP、A/AAAA/CNAME、DNS 未生效、解析成功但网站打不开、www/根域、DNS 与 CDN、域名→IP→HTTP 路径补缺；同步维护现有 Domain/DNS Topic 的阅读顺序，不建立域名关键词矩阵页 | `src/content/articles.js`、必要的文章扩展与现有 Domain/DNS Topic；是否新建页面由独立内容审查决定 | 保护 `/tools/domain-lookup` 主意图与内链；真实 `updatedAt` | 依赖 `P0-SEO-01`、`P0-DOMAIN-01` 与内容审核。风险：关键词蚕食、薄聚合。验收：新内容对应真实问题缺口；Topic 能指导完整路径；未审核不发布。回滚：每批内容或 Topic 增量独立回滚 |
| P1-06 | `frozen/completed`：三个 Topic 已具备问题路径和阅读顺序 | 现有 Topic 结构作为冻结基线，不重新建设聚合页 | 现有实现仅用于回归；新页面 No | 保留现有 URL | 不再执行；后续只随 Cluster 缺口小幅更新 |
| P1-07 | `frozen/completed`：Sitemap lastmod 与 OG/Twitter 基础升级已经完成 | 现有元数据生成和审计能力作为冻结基线 | 现有实现仅用于发布回归；新页面 No | canonical 不变 | 不再执行；只在实际内容修改时更新真实日期 |

## 7. P2 任务

| Task ID | 当前问题与目标 | 具体方案 | 预计文件 / 新页面 | SEO与埋点 | 风险、依赖与验收 |
|---|---|---|---|---|---|
| P2-01 | `frozen/completed`：Postcode 双向查询功能基线已经具备 | 现有“邮编→地区”和“地区/地址关键词→邮编”查询器及约 3,841 条数据作为冻结基线；不得为 SEO 重写查询器或虚构数据能力 | 现有实现仅用于回归；新页面 No | 唯一 SEO 主页面继续为 `/tools/postcode-lookup` | 不再执行。后续只允许 `P2-POST-01` 数据审计和 `P2-POST-02` 页面小改 |
| P2-POST-01 | 邮编已有实际曝光和搜索需求，但数据来源、许可、更新时间、覆盖范围与匹配质量尚需形成可验证基线 | 对现有数据集做只读审计：记录来源与许可、数据版本和更新时间、省市区覆盖、重复/缺失/异常项、邮编→地区与关键词→邮编匹配质量；抽样检查典型城市、同名地区、模糊地址和无结果场景；输出缺口清单，不在本 Task 改页面或批量生成地区 URL | `public/assets/postcodes.json`、`scripts/build-postcode-data.js` 仅作为审计输入；新增审计报告；不改产品代码，不新建公开 URL | 对照 SEO Map 验证 `/tools/postcode-lookup` 的唯一职责；无页面和索引变化，无新增埋点 | 可在 P0 指标观察期并行执行，不依赖全部网络 P1 完成。风险：来源许可不清、历史数据过期、抽样不足。验收：来源/许可/更新时间/覆盖/质量均有结论；问题可复现并分级；明确哪些能力真实可用；没有修改查询器和公开页面。回滚：只移除审计产物 |
| P2-POST-02 | 邮编页已接近第一页但 CTR 较低，需要在真实数据能力内改善 SERP 意图匹配和查询体验 | 依据 `P2-POST-01` 审计结论，小幅调整 Title、Description、H1、输入提示、双向查询说明、数据覆盖与更新时间展示、无结果解释；省/市入口先做需求与信息量评估，只有具备独立数据、独立搜索需求、足够信息和维护机制时才单独立项，禁止机械生成薄地区页 | `src/config/toolsSeo.js`、`public/postcode-lookup.html`、邮编前端脚本、数据构建与 SEO 回归脚本；默认新页面 No | 保留 `/tools/postcode-lookup`、canonical 和 Sitemap；记录查询提交、成功、无结果和结果后动作，不采集完整地址输入；观察曝光、点击、CTR、平均排名和查询成功率 | 依赖 `P2-POST-01` 与 `P0-SEO-01`。风险：数据边界与页面承诺不一致、Title 改动引起排名波动、地区入口形成薄页。验收：双向查询表述与真实能力一致；来源、覆盖和更新时间可见；主 URL 与 canonical 不变；无机械地区页；查询回归和 SEO 审计通过；上线后按周观察趋势。回滚：页面 SEO、说明和交互增量可单独回滚，不影响冻结查询主体 |
| P2-02 | `deferred/not scheduled`：CPS | 保留“与真实诊断发现强相关、明确披露、频控和归因”的旧方向，本版不进入开发 | 无；新页面 No | 无 | 延后到 Postcode 与核心漏斗验证之后，必须重新立项 |
| P2-03 | `deferred/not scheduled`：Pro | 保留账号、额度、批量任务和导出的旧方向，本版不进入开发 | 无；新页面 No | 无 | 不抢占 IP、Domain、Site Check 资源；必须重新完成许可、隐私与成本评估后立项 |
| P2-04 | `deferred/not scheduled`：Monitor | 保留复用 Site Check 检测器、快照、差异和通知的旧方向，本版不进入开发 | 无；新页面 No | 无 | 依赖 Pro 基础与稳定诊断能力，必须重新立项 |
| P2-05 | `deferred/not scheduled`：API | 保留 `/api/v1`、密钥、配额、版本和数据许可的旧方向，本版不进入开发 | 无；新页面 No | 无 | 商业化顺序仍为 CPS → Pro → Monitor → API；API 最后评估并重新立项 |

## 8. Gate 0 与执行原则

### 8.1 Gate 0

Gate 0 只验证工程稳定和发布一致性，不重新开发已经完成的产品能力，也不承担内容扩张任务：

- 确认完整质量检查通过，并核对生产 `/healthz` SHA 与目标发布提交一致。
- 验证 www 到根域、HTTP 到 HTTPS、已知 `.html` 别名和尾斜杠入口按既定规则一跳收敛。
- 验证规范 URL 返回 200，canonical、Sitemap 与实际公开路由一致，并确认发布回滚路径可用。
- 线上版本落后只属于发布一致性风险，不定义为 AdSense“低价值内容”的首要原因，也不以此替代页面价值、产品深度和内容质量判断。
- Gate 0 不强制上线尚未完成内容审核的 12 篇文章和 3 个专题；是否发布必须经过独立内容审查，未通过时继续保持不上线。

Gate 0 通过后，才按差异调整报告进入新增任务；生产验证失败时只修复对应的工程或发布问题，不扩大为批量内容发布。

### 8.2 执行原则

- 差异调整报告已确认完成的旧 Task 统一标记为 `frozen/completed`。它们只作为历史基线和回归依据，不得重新排期、重新实施或用新 Task 重复建设。
- 旧表中的任务描述用于保留上下文；实际执行只接受差异调整报告列出的增量 Task 与生产验证 Task。
- 表格继续沿用旧版合并列以保持衔接：Priority 由所在 Gate/P0/P1/P2 章节表示；“当前问题与目标”对应 Problem + Goal；“具体方案”对应 Implementation；“预计文件 / 新页面”对应 Files；“SEO与埋点”对应 SEO Impact + Analytics；末列对应 Dependency + Risk + Acceptance + Rollback。新增可执行 Task 必须完整写出这些信息，冻结或延后 Task 只保留状态和边界。
- 后续顺序为：Gate 0 生产验证 → IP 增量 → Domain 排名保护 → Site Check 硬化 → Analytics 补缺 → P1 增量 → P2 评估。
- 一个 Task 对应一个独立提交；IP、Domain、首页等 SEO 高风险页面必须能够单独回滚。
- 不因线上版本落后跳过测试或强行部署，不在 P0 增量任务完成前开发 Pro、监控或收费 API。

## 9. 重点产品指标

| 指标 | 计算 |
|---|---|
| Tool Usage Rate | 工具成功使用人数 / 工具页访问人数 |
| Query Success Rate | 成功查询 / 全部提交 |
| Second Tool Usage | 首次成功后继续成功使用第二工具的会话 / 首次成功会话 |
| Tool → Tool CTR | 动态下一步点击 / 结果成功展示 |
| Tool → Article CTR | 结果指南点击 / 结果成功展示 |
| Article → Tool CTR | 文章工具点击 / 文章访问 |
| Diagnostic Completion | 完成最终汇总 / 开始诊断 |
| Returning User Rate | 继续使用现有统计口径观察趋势 |
| Pages per User | 验证工具链是否从当前约 1.8 提升 |

不为这些指标采集域名、IP、URL、文本、Token 或其他用户输入。

## 10. 风险与回滚策略

### SEO

- `/tools/ip-lookup`、`/tools/domain-lookup` 原地升级，禁止改 URL。
- 每批只处理一个可验证主题；部署前保存 Sitemap、canonical 和路由快照。
- 新诊断页独立上线，不替代旧工具；出现问题可从导航撤下并保留旧页。

### 技术

- 诊断模块分别设 Feature Flag；某模块异常时关闭该模块，不下线整个站点。
- 缓存支持旁路；规则引擎版本写入结果，发现误判可回滚规则版本。
- Nginx 重定向变更先在测试域执行完整矩阵，保留上一版配置。

### 数据与许可

- 每个外部字段记录 provider、license、更新时间、是否允许商业展示/再分发。
- 无法确认许可的 ASN、Proxy/VPN、CDN 数据不进入收费功能。

### 发布

- 每个 P0/P1 Task 单独提交和部署。
- 部署后检查 `/healthz` SHA、核心 URL、Sitemap 数量和一组真实查询。
- 保留上一稳定提交和 PM2/Nginx 快速回滚路径。

## 11. AdSense 再申请条件

以下不是 Google 官方硬指标，而是本项目内部质量门槛：

1. 线上版本与目标提交一致，P0 自动化全部通过。
2. www、`.html`、尾斜杠和 canonical 已统一。
3. 网站综合诊断可用，IP/域名形成结果解释和下一步闭环。
4. 首页清晰表达网络诊断定位。
5. 核心网络页不再依赖通用 FAQ 和空洞特点支撑内容量。
6. 具备真实诊断案例，而非只增加示例文章。
7. 有 3～4 周稳定运营数据，查询成功率、第二工具使用和回访趋势可观察。

满足后再决定是否复审，不承诺 AdSense 必然通过。

## 12. 当前执行边界

本文件仅定义任务、架构、依赖、风险和验收标准。尚未修改代码、部署配置、线上页面、广告或 AdSense 状态。
