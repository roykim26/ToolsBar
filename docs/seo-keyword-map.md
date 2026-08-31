# toolsbar.cn SEO Keyword Map

版本日期：2026-08-29

适用范围：新增公开页面、工具页 SEO 调整、文章与 Topic 立项
状态：P0 首批基线

## 1. 使用原则

- 关键词数据用于识别用户意图，不直接决定 URL、Title、H1 或页面数量。
- Bing 关键词研究中的搜索需求不等于 toolsbar.cn 已获得的曝光；评估时必须与 Search Performance 分开记录。
- 同一任务型意图只保留一个规范工具页。近义词、语序变化、长尾词和中英文变体默认由该页统一覆盖。
- 首页负责品牌定位和核心入口；工具页负责完成任务；Site Check 负责跨模块诊断；文章负责深度解释；Topic 负责知识路径与导航。
- 已存在的 DNS、SSL、HTTP 单项工具保留各自任务边界，不因 Site Check 覆盖相关模块而合并或创建重复诊断页。
- 本文件只定义页面归属与立项门禁，不授权新建、发布、重定向、合并或 noindex 任何页面。

## 2. 首批关键词到页面映射

| Page | Primary Intent | Main Keywords | Secondary Keywords | 页面职责与边界 | 禁止竞争页面 |
|---|---|---|---|---|---|
| `/tools/ip-lookup` | 查询指定 IP，或查看当前公网 IP | `ip查询`、`ip地址`、`ip地址查询`、`ip归属地查询`、`ip查询地址` | `查ip`、`我的ip`、`IPv4查询`、`IPv6查询`、`IP运营商查询` | 展示当前公网 IP 或指定 IP 的类型、公网/非公网、归属地、ISP、Reverse DNS、来源与更新时间，并提供基于结果的下一步。知识解释进入 IP 文章，不在工具页堆叠教程。 | 不创建 `/ip`、`/ip-query`、`/ip-address`、`/ip-location`、`/ip-lookup-cn` 或其他关键词变体页；`/ip/{value}` 只允许作为非竞争结果入口并统一 canonical/重定向到主工具页，不得进入 Sitemap。 |
| `/tools/domain-lookup` | 查询域名解析关系及对应 IP | `域名查询`、`域名解析`、`域名查询ip`、`域名解析查询`、`ip查询域名` | `ip域名查询`、`域名查询工具`、`域名解析记录`、`www域名解析` | 回答“这个域名解析到了什么”，以 A、AAAA、CNAME、NS、MX、TXT、SOA、对应 IP 和 www/根域关系为主体。HTTP/SSL 只显示摘要并进入 Site Check；完整问题诊断不在本页展开。 | 不创建 `/domain-ip`、`/domain-analysis`、`/domain-query`、`/ip-domain-query` 或关键词矩阵页；查询参数不得形成新的 canonical 或 Sitemap URL。 |
| `/tools/postcode-lookup` | 按邮编查询地区，或按地区/地址关键词查询邮编 | `邮编查询`、`邮政编码查询`、`邮编` | `地址查邮编`、`邮编查地址`、`地区邮编查询`、`城市邮编查询` | 只展示现有数据源真实支持的双向查询、覆盖范围、来源与更新时间。它是独立 SEO 增长资产，不进入网络诊断品牌主线。 | 不创建 `/postcode-query`、`/postal-code-query` 等同义入口；北京、上海、广东等地区词不得机械生成薄页面，只有独立需求、独立数据、足够信息和维护机制同时成立时才能另行立项。 |
| `/tools/site-check` | 检测网站是否存在跨 DNS、HTTP/HTTPS、Redirect、SSL 等技术问题 | `网站检测`、`网站诊断`、`域名检测` | `网站打不开检测`、`HTTPS检测`、`DNS检测`、`网站状态检测` | 回答“网站哪里有问题”，输出跨模块状态、发现、证据、严重程度、解释和下一步。Domain 负责解析关系；DNS、SSL、HTTP 单项工具负责单模块检查；Site Check 不复制它们的整页说明。 | 不创建 `/website-check`、`/site-diagnostics`、`/domain-check`、`/https-check-site` 等重复综合诊断页；不得以单个诊断关键词拆分综合报告页面。 |

## 3. 相邻页面边界

| 页面类型 | 允许内容 | 不允许内容 |
|---|---|---|
| 首页 `/` | 品牌定位、Site Check 主 CTA、IP/Domain 等核心入口 | 复制工具结果、完整诊断报告或长篇关键词内容 |
| 单项工具 | 完成单项查询，解释当前结果并引导下一步 | 复制 Site Check 的跨模块结论，或为近义词创建重复工具页 |
| Site Check | 汇总多模块证据并给出严重程度和行动建议 | 取代 Domain 的解析明细，或复制单项工具全部教程 |
| Article | 回答知识型问题、技术原理、限制和可验证排查步骤 | 承担查询器功能，或用关键词替换方式重复工具页 |
| Topic | 组织问题路径、工具链和阅读顺序 | 仅堆链接、复制文章正文或创建薄聚合页 |

## 4. 新页面立项门禁

任何公开 URL、文章或 Topic 在创建前必须按顺序完成以下检查：

1. 写明用户要完成的任务或要解决的问题，不先用关键词命名页面。
2. 在本 Map 和现有公开路由中检查是否已有页面覆盖相同 Primary Intent。
3. 若现有页面可以完成任务，结论为 `REJECT NEW URL`，改为原页增量或不做。
4. 若属于知识解释，先检查现有 Article 和 Topic；只在存在真实内容缺口时进入独立内容审查。
5. 若拟建页面与 IP、Domain、Postcode、Site Check 相邻，必须写明与主页面不同的输入、输出、数据或用户任务。
6. 新页面只有在具备独立意图、独立价值、可维护数据或内容、明确 canonical 方案和可测指标时，才能标记为 `ELIGIBLE FOR REVIEW`。
7. 获批前不得加入 `publicRoutes`、Sitemap、首页导航或生成器，也不得通过 `.html`、参数页或地区页绕过门禁。

立项记录至少包含：

| 字段 | 要求 |
|---|---|
| Proposed Page | 拟议规范 URL；尚未批准时只作为提案 |
| User Task | 用户需要完成的具体任务 |
| Existing Owner | 当前最接近的工具、文章或 Topic |
| Intent Difference | 与 Existing Owner 的实质差异 |
| Evidence | 本站 Search Performance、市场需求或产品使用证据，注明来源与时间窗 |
| Canonical Plan | 唯一 canonical、别名和参数处理方式 |
| Measurement | 成功率、CTR、下一步动作或其他可计算指标 |
| Decision | `REJECT NEW URL`、`IMPROVE EXISTING PAGE` 或 `ELIGIBLE FOR REVIEW` |

## 5. 路由与索引基线

| Page | Canonical | Sitemap | 允许的别名策略 |
|---|---|---|---|
| `/tools/ip-lookup` | `https://toolsbar.cn/tools/ip-lookup` | 只出现一次 | 已知 `.html`、尾斜杠及非竞争结果入口最多一次 301 到规范 URL；未完成收敛前也不得成为独立 canonical |
| `/tools/domain-lookup` | `https://toolsbar.cn/tools/domain-lookup` | 只出现一次 | 已知 `.html` 和尾斜杠最多一次 301；查询参数不改变 canonical |
| `/tools/postcode-lookup` | `https://toolsbar.cn/tools/postcode-lookup` | 只出现一次 | 已知 `.html` 和尾斜杠最多一次 301；查询参数不改变 canonical |
| `/tools/site-check` | `https://toolsbar.cn/tools/site-check` | 只出现一次 | 已知 `.html` 和尾斜杠最多一次 301；诊断输入不生成可索引结果 URL |

发布前必须确认：规范 URL 返回 200；www、`.html` 和尾斜杠不成为 canonical；Sitemap 不含别名或参数页；IP、Domain 的现有规范 URL不因相邻页面立项而改变。

## 6. 维护规则

- 新增或改变页面 Primary Intent 时，先更新本 Map，再进入代码 Task；仅更新文案但不改变意图时无需扩充关键词列表。
- 每次更新记录依据、日期和影响页面；删除映射前先确认没有现有 URL、内链、Sitemap 或搜索资产依赖它。
- Search Performance 显示多个词由同一页稳定覆盖时，继续合并管理；只有出现明确不同任务且现有页面无法满足时，才评估新 URL。
- 任何批量生成方案默认不通过，除非逐页满足立项门禁并具备持续更新机制。
