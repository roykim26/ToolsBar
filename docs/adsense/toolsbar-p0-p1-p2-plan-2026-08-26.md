# toolsbar.cn 下一阶段产品升级方案（P0/P1/P2）

方案日期：2026-08-26  
执行状态：仅方案，尚未实施。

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
| P0-01 | 线上落后仓库；先恢复发布可信度 | 修复 `utm-parameters-guide` 中文化门禁；建立构建后路由/Sitemap/版本核对；部署须单独审批 | `src/content/articles.js`、生成文章、`scripts/smoke-test.js`、发布脚本；新页面 No | Sitemap 从 72 更新到 88；不改已有 URL | 风险：部署覆盖错误。依赖：无。验收：完整 `npm run check` 通过，线上 health SHA 等于目标提交，32 文章/3 专题/Editorial 均 200 |
| P0-02 | www、`.html` 和尾斜杠不统一 | Nginx 与应用双层规范化：四种协议/域名一跳到 HTTPS 根域；已知 `.html` 一跳到规范路由；已知尾斜杠去除 | `deploy/nginx.toolsbar.conf.example`、`server.js`、URL 审计脚本；新页面 No | canonical、Sitemap 保持根域；记录 redirect regression | 风险：循环跳转或静态资源误跳。依赖 P0-01。验收：矩阵全部一跳 301；规范 URL 200；无链式跳转 |
| P0-03 | 产品范围继续发散 | 在产品配置和发布清单中明确网络诊断主线；暂停无数据杂项新增，所有旧工具保留 | `README.md`、产品文档、工具创建检查；新页面 No | 无 URL 变化；记录核心/其他入口点击 | 风险低。验收：后续路线图和首页设计统一采用核心定位 |
| P0-04 | 缺少旗舰诊断能力 | 新建 `/tools/site-check`、诊断编排、规则、缓存和分阶段结果；复用 DNS/IP/HTTP/SSL 服务 | 新建 `public/site-check.html`、`public/assets/site-check.js`、`src/services/siteDiagnostics.js`、`diagnosticRules.js`、`diagnosticCache.js`；修改路由、工具配置、`server.js`；新页面 Yes | 新 URL 入 Sitemap；SoftwareApplication/Breadcrumb；事件 `diagnostic_start/module_complete/complete/error` | 风险：SSRF、超时、外部负载。依赖 P0-02 安全与 URL 规范。验收：阶段展示、部分失败可用、8～10 秒上限、SSRF/缓存/规则测试通过 |
| P0-05 | IP 静态说明多、结果浅 | 展示已有 IP 类型、公开/私网、来源日期；增加 Reverse DNS；按结果动态推荐。ASN/云厂商仅在许可数据源确认后启用 | `src/services/ipLookup.js`、新 IP enrichment service、`public/ip.html`、`public/assets/app.js`、测试；新页面 No | 保留 `/tools/ip-lookup`；记录 submit/success/copy/next action | 风险：错误归因与数据许可。依赖 P0-07 埋点规范。验收：字段真实可解释；私网/IPv4/IPv6 分支正确；无未经证实的 VPN/CDN 断言 |
| P0-06 | 域名只能展示 A/AAAA/CNAME | 一次汇总 A/AAAA/CNAME/NS/MX/TXT/SOA；展示 www/non-www、解析状态；接入 SSL/HTTP 摘要和诊断结论 | 抽取 `src/services/dnsLookup.js`、修改 `server.js`、`public/domain-lookup.html`、`public/assets/app.js`、测试；新页面 No | 保留 `/tools/domain-lookup`；结果内链带当前域名但 canonical 无参数 | 风险：DNS 延迟和大 TXT。依赖 P0-04 公共规则。验收：查询→解释→发现→下一检测闭环完成 |
| P0-07 | 事件命名不一致，无法计算二次使用 | 统一共享事件；用 sessionStorage 保存匿名首次成功工具，下一工具成功时产生 `second_tool_use`；不采集输入 | `public/assets/tool-runtime.js`、`app.js`、各独立工具 JS、隐私说明；新页面 No | `tool_view/submit/success/error/result_copy/related_tool_click/second_tool_use/article_from_tool/tool_from_article` | 风险：重复计数和统计污染。依赖无。验收：每次动作只计一次，可计算使用率、成功率和第二工具率 |

## 6. P1 任务

| Task ID | 当前问题与目标 | 具体方案 | 预计文件 / 新页面 | SEO与埋点 | 风险、依赖与验收 |
|---|---|---|---|---|---|
| P1-01 | DNS 一次只查一种、无诊断 | 增加批量记录视图、可用 TTL、SPF/DMARC 解释、缓存与超时；保留单项查询模式 | `server.js`、DNS service、`dns-lookup.html`、`app.js`、测试；新页面 No | 原 URL 原地升级；记录记录类型和成功状态，不记录域名 | 风险：TXT 体积与错误解释。依赖 P0-04/06。验收：全记录和单记录均可用，超时分类正确 |
| P1-02 | HTTP、Redirect、SSL 各自独立 | 增强单页诊断摘要、严重程度和互相带参跳转；与 site-check 共享规则 | HTTP/SSL services 与前端、规则测试；新页面 No | 保留原 URL；统一模块事件 | 风险：规则重复。依赖 P0-04。验收：单项工具与综合诊断对同一证据给出一致结论 |
| P1-03 | 首页仍是综合在线工具箱 | 按本方案 Section 1～8 重组；核心网络入口优先，其他工具下沉 | `public/index.html`、`homeSeoRenderer.js`、样式、首页脚本；新页面 No | 首页 Title/Description/H1 重写；canonical 不变；记录诊断和核心入口 CTR | 风险：首页排名波动。依赖 P0 核心工具可用。验收：首屏明确网络定位；旧工具仍可在 `/tools` 找到 |
| P1-04 | 25 个基础工具及通用 FAQ 模板化 | 删除低信息量通用特点；FAQ 只保留真实问题；优先改核心网络页，其他弱页按数据决定深化、合并入口或维持 | `toolsSeo.js`、`toolSeoRenderer.js`、页面模板、内容审计脚本；新页面 No | 清理重复 Schema；不改 URL | 风险：批量内容变更。依赖 P0-07 数据。验收：核心页无通用 FAQ/特点，结构化数据只有一个主应用实体 |
| P1-05 | 网络内容只有 8 篇，案例多为示例 | 建立 IP、Domain/DNS、SSL/HTTPS、网站故障四个 Cluster；先写真实检测记录和排障流程，每批 3～5 篇 | `articles.js`、扩展数据、生成脚本、专题页；是否新建页面 Yes | Article/Breadcrumb/FAQ；真实 updatedAt；工具↔文章事件 | 风险：伪造案例。依赖核心工具稳定。验收：每篇有证据、步骤、限制与验证结果；不批量发布普通定义文 |
| P1-06 | 专题页偏聚合 | 将三个现有专题改为问题路径、诊断流程、工具链和阅读顺序；新增网站故障专题需数据证明后再定 | `public/topics/*` 或专题生成器；新页面视方案而定 | CollectionPage/Breadcrumb；保留现有 URL | 风险：薄聚合。依赖 P1-05。验收：专题不只是链接列表，能独立指导一条排障路径 |
| P1-07 | Sitemap lastmod 与分享元数据不准确 | lastmod 使用文章 `updatedAt` 和工具真实版本日期；增加 OG/Twitter 基础标签；补 Terms 或说明为何不设独立页 | 生成脚本、内容模型、页面 shell；Terms 可选新页面 | 不改变 canonical；建立 SEO 审计 | 风险：虚假更新时间。验收：lastmod 与真实修改一致，所有可索引页元数据完整 |

## 7. P2 任务

| Task ID | 当前问题与目标 | 具体方案 | 预计文件 / 新页面 | SEO与埋点 | 风险、依赖与验收 |
|---|---|---|---|---|---|
| P2-01 | 邮编有曝光但 CTR 低，且分类错位 | 专项分析 SERP 意图；改写 Title/Description；增加省/市入口和数据覆盖说明；保持原 URL | 邮编页面、数据构建脚本、工具配置；新页面按可索引价值决定 | 原 URL 不变；地区页禁止机械批量生成 | 风险：数据过期和薄地区页。依赖网络主线完成。验收：查询成功率、CTR 和有效覆盖可测 |
| P2-02 | 无 CPS 规则和披露 | 只在诊断发现与服务强相关时显示，建立“推广/合作推荐”标识、频控和归因 | 推荐规则、组件、披露文档；新页面 No | 记录 impression/click，不影响诊断排序 | 风险：损害信任。依赖诊断规则稳定。验收：无随机广告式推荐，用户可区分商业内容 |
| P2-03 | 无批量 Pro 基础 | 账号、权限、额度、CSV 校验、异步任务、导出和历史记录；先 IP/Domain 小规模试点 | 新数据层、auth、jobs、导出 API/页面；新页面 Yes | 账户页 noindex；营销页单独规划 | 风险：隐私、成本、滥用。依赖数据源许可和稳定 API。验收：配额、失败重试、导出和删除数据完整 |
| P2-04 | 无监控与变化历史 | 从 site-check 模块复用检测器，增加站点、计划、快照、差异和通知 | 数据库、调度器、worker、通知服务、监控 UI；新页面 Yes | 用户监控页 noindex；产品落地页单独规划 | 风险：误报、任务堆积、通知合规。依赖 P0-04、P2-03。验收：幂等调度、变化去重、告警恢复和暂停能力 |
| P2-05 | 内部 API 不具备商业开放条件 | 完成数据许可清单；设计 `/api/v1`、API Key、配额、版本、日志脱敏、文档和 SLA | API gateway、auth、metering、docs；新页面 Yes | API 文档可索引，控制台 noindex | 风险最高：数据再分发、滥用和成本。依赖许可、账号、缓存。验收：每个字段有来源/许可，密钥轮换和限流测试通过 |

## 8. 推荐实施顺序

```text
Gate 0：确认本报告
→ P0-01 修复质量门禁并消除线上/仓库漂移
→ P0-02 URL 与域名统一
→ P0-07 先统一埋点，建立改造前基线
→ P0-04 网站综合诊断基础
→ P0-05 / P0-06 原 URL 升级 IP 与 Domain
→ 观察查询成功率和第二工具使用
→ P1-01 / P1-02 深化 DNS、HTTP、SSL
→ P1-03 首页重定位
→ P1-04～P1-07 内容与 SEO 体系
→ 观察至少 3～4 周
→ 再评估 AdSense 复审
→ 最后进入 P2 增长与商业化
```

不要在 P0 完成前开发 Pro、监控或收费 API，也不要因线上版本落后而直接跳过测试强行部署。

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
