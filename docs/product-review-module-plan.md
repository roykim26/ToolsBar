# ToolsBar「测评」模块产品设计方案

状态：产品方向与栏目布局已定，待进入实现｜2026-09-23

**2026-09-28 修订：**依据三份外部文档（云服务测评模块调研报告、实施方案、云厂商推广产品信息汇总表）对已开发页面做差距分析后形成升级方案，见 §11。被本次修订覆盖的既有条目已在原处就地标注。分批实施清单：「第 1 批」产品库与跳转地基（已完成）、§12 第 2 批证据分级与佣金声明（已完成）、§13 第 3 批横向对比页（**已完成**，骨架于 2026-09-28 验收通过，首批两组对比内容已于 2026-09-29 录入，见 §13.7）、§14 语义化 key 映射与推广链接登记（**已完成**，13 条链接已于 2026-09-29 登记，见 §14.5）、§15 第 4 批分类排行页与首页大促专题位（**规划中**，2026-09-29 出方案待确认）。

已确认：栏目名称「选型测评」；首期场景「建站云服务」；已有合作资源。稳定路由仍建议使用 `/reviews`，避免将来更名时改变公开 URL。

## 1. 决策摘要

导航名称定为「选型测评」，以 `/reviews` 作为稳定路由。模块帮助网站站长、开发者和小团队选购与网站建设、网络诊断相邻的服务；收入来自已有合作资源的推荐或推广，展示广告作为补充。首期只做「建站云服务」决策链：云服务器、轻量应用服务器及建站套餐。CDN/网站加速、DNS、SSL 与网站监控保留为后续扩展类别，待首期验证后逐步接入。

现有产品主线是网站、域名、IP 与网络诊断，另有 38 篇工具指南。测评应该承接「用工具发现问题 → 理解原因 → 比较解决方案 → 前往服务商」的流程。它与 `/articles` 的教程、排障内容用途不同，使用独立内容库和栏目；现有公开 URL 保持不变。

**首期验收目标：**读者能按场景筛选，看到可核验的测试证据、适用与不适用人群、价格核对时间和推广关系，再自行决定是否前往服务商。

## 2. 用户与内容边界

| 人群 | 典型问题 | 内容入口 |
| --- | --- | --- |
| 个人站长/小团队 | 云服务器、CDN、DNS 怎么选，费用和维护成本如何 | 选型指南、横向对比 |
| 开发者/运维 | 某项服务对部署、解析、HTTPS、监控是否真的有帮助 | 单品实测、配置案例 |
| 已从工具页发现问题的用户 | 当前故障需要哪类服务，是否有无需购买的解决办法 | 工具结果页与排障文章中的相关测评链接 |

> 注（2026-09-28）：本节人群划分继续作为文章「适用/不适用人群」的措辞依据；栏目首页的场景轴已改为按用户意图划分，见 §11.4。

首批选题围绕建站云服务：① 新站如何选云服务器/轻量应用服务器；② 统一条件的服务对比；③ 单品部署与使用实测；④ 首年与续费总成本。后续优先考虑 CDN/网站加速、权威 DNS/域名解析、SSL 证书与网站监控。网络加速只采用可明确描述服务用途、适用地区和合法使用边界的产品；具体渠道及宣传文案在上线前逐项审核。其他类别须有真实用户场景、可复现测试条件和维护人。

不做泛品类商品导购。没有实际测试条件的稿件只能标为「资料对比」或「选型指南」，不能写成「实测」或给出缺乏依据的性能排名。

## 3. 信息架构与用户流程

```text
首页 / 工具页 / 文章指南
             ↓
       选型测评 /reviews
       ├─ 建站云服务专题 /reviews/category/cloud（内容充足后建设）
       ├─ 选型指南 /reviews/{slug}
       ├─ 横向对比 /reviews/{slug}
       └─ 单品实测 /reviews/{slug}
                    ↓
           官方产品页 / 合作购买链接
```

导航中将「选型测评」与「文章指南」并列。首页只放一个与建站云服务相关的精选测评区块，避免抢占免费工具的主要入口。工具结果页在用户完成查询后展示一条与问题相关的「如何选服务」链接；有相关教程时先引导排障，避免把工具结果直接解释成购买理由。文章指南页提供到测评栏目的交叉入口，但不把两类文章混入同一筛选器。

`/reviews` 首期首页结构：一句话说明栏目用途与商业关系 → 建站云服务场景入口（个人博客、业务官网、小型应用）→ 精选对比 → 单品实测 → 成本与部署指南 → 测试方法与合作说明。其他类别暂不展示空筛选项；内容量足够时再建立可索引的独立分类页。

> 注（2026-09-28）：首页区块顺序沿用，其中「场景入口」由身份卡改为四类意图卡（§11.4），并新增「最新更新」区与大促专题位（§11.8 第 4 批）。

## 4. 页面设计

> 注（2026-09-28）：本节三张页面的模块设计继续有效；页面矩阵已扩充为 6 类路由，新增横向对比页、分类排行页与 `/go/` 跳转中间页，见 §11.5。

| 页面 | 首屏必须回答 | 核心模块 |
| --- | --- | --- |
| 单品实测 | 测了什么、结论适用谁、是否含推广 | 结论摘要、适用/不适用、测试环境与日期、指标数据、优缺点、价格和限制、替代方案、官方链接 |
| 横向对比 | 按什么标准比较、不同场景如何选 | 统一测试条件、可横向比较表、逐项证据、场景建议、未覆盖项目、价格核对时间 |
| 选型指南 | 先确认哪些需求，怎样做决定 | 决策清单、预算/地区/规模分支、常见误区、候选方案与不购买选项 |

文章首屏示例：标题「三款轻量云服务器建站对比：首次部署、HTTPS 和一年成本」，下方显示「实测日期 2026-xx-xx｜价格核对 2026-xx-xx｜测试地区/网络｜作者」，接着显示「包含推广链接／广告」标识、简短结论和「查看测试方法」链接。购买按钮位于结论与证据之后，按钮文案写明「前往服务商查看当前价格」，不承诺站内价格持续有效。

不建议首期使用一个总分决定排名。可按服务类别展示有定义的维度，例如云服务的部署难度、稳定性、带宽/网络表现、总成本、支持与退出成本；展示原始数据和测量环境。若将来使用加权分数，必须公开权重、样本数量与计算方法。

移动端比较表改为逐产品卡片，可切换同一指标；披露标签、更新日期、核心结论和购买链接在手机上仍然可见。不要用悬浮按钮遮挡正文或测试数据。

## 5. 测评方法与编辑规则

每篇实测稿保留一份测试记录：测试账号/套餐、购买方式、地区、测试日期、客户端和网络环境、重复次数、原始截图或日志、费用口径、失败情况。公开页面至少交代足以复现结论的条件，并说明没有测试到的范围。性能数据区分「本站测得」与「官方宣称」；价格明确币种、税费、续费价与核对时间。服务条款或价格变化时更新文章并记录影响结论的改动。

建立一个简短的《测评方法与商业合作说明》页面，从栏目首页、每篇测评及现有内容方针进入。编辑保留最终结论权；赞助方可以核对事实，但不能以付费换取名次、删除缺点或指定「最佳」结论。合作文章与普通实测共用测试标准。广告或佣金关系在卡片及正文显著标示，不能仅藏在页脚。

中国《互联网广告管理办法》第九条明确：以消费测评等形式推销商品或服务并附加购买方式时，发布者应显著标明「广告」。因此有购买/合作链接的页面按该要求设计显著标识；正式发布前仍需按实际合作模式和品类复核。付费/合作出站链接标注 `rel="sponsored noopener"`。不得将合作按钮混作系统操作或工具结果。

## 6. 商业模式与指标

| 阶段 | 收入方式 | 设计约束 |
| --- | --- | --- |
| 首期 | 官方推荐计划、联盟佣金 | 逐个核验计划、结算规则、可用地区和链接有效性；不因佣金高低改变结论 |
| 验证后 | 明确标识的赞助测评/专题 | 单独记录合同、披露、审核和有效期；赞助不等于推荐名次 |
| 补充 | 现有展示广告 | 广告与正文、比较表和购买按钮视觉区分；控制密度 |

不要用预估佣金直接推算收入。先记录漏斗：测评入口曝光 → 文章阅读 → 证据区到达 → 出站点击 → 合作方确认的有效转化 → 实收佣金。首期按页面、品类、入口来源和合作方汇总；不采集用户输入的 IP、域名或诊断结果。核心指标是**每千次有效测评阅读的已确认收入**，辅以出站点击率、内容维护成本、读者反馈和链接失效率。由于不同合作方归因窗口和回传能力不同，无法确认的订单单独列示，不能当作零转化或已成交。

首期不用收入绝对值作为唯一成败标准。上线后观察 6–8 周：能否稳定产出真实测试、读者是否使用比较表、出站点击是否来自读完关键证据的用户、是否出现误导反馈。若主要流量只点促销按钮而忽略测试内容，应先改页面和选题，而非增加广告位。

## 7. MVP 范围与实施顺序

**第 0 步：梳理现有合作。**整理合作服务商、具体产品/套餐、推广链接、佣金与归因规则、有效期、可用地区、素材使用许可和联系人。筛选出至少 3 个能实际购买/试用且可复测的建站云服务方案；合作关系不替代实测证据。确定首批测试成本和维护责任人。

**第 1 步：内容与页面。**建立 `/reviews`、测评详情模板、方法说明页；首发建议 4–6 篇：两篇建站云服务单品实测、一篇统一条件的横向对比、一篇建站选型指南，余量用于首年/续费成本和部署体验。先形成「需求判断 → 方案比较 → 单品证据 → 前往服务商」的完整决策链，再扩充 CDN/DNS/监控。先不建登录、评论、用户评分和商家后台。

**第 2 步：接入现有站点。**在主导航、首页、相关文章和相关工具页接入；新建测评配置与生成器，复用现有页面壳、样式、静态路由、canonical、sitemap 和检查脚本。`src/content/articles.js` 继续管理教程，不把商业字段塞入原有文章模型。测评发布时至少校验 slug 唯一、标题摘要、披露状态、测试/价格日期、来源、外链域名、可访问性和相关工具绑定。

**第 3 步：运营闭环。**按价格/服务变更频率设置复核节奏，默认每月检查价格与链接、每季度复核结论；重大套餐或政策变化立即重测。合作归因、内容更新时间和失效链接检查进入同一运营清单。

## 8. 已定方向与执行输入

1. **已定：**栏目展示名「选型测评」；公开路由建议固定 `/reviews`。
2. **已定：**首期完整场景为「建站云服务」。
3. **已定：**已有合作资源。进入制作前需形成服务商与套餐清单，并逐一核对合同/计划条款、链接、归因和披露方式；具体合作方信息目前尚未写入本方案。
4. **已定：**栏目首页选择第二张「从建站场景出发」的布局方向；桌面详情页和手机端配套排版已补齐。

## 9. 已选排版与响应式规则

设计稿均为排版概念，示例文字、日期和服务类型不代表已完成实测，也不代表合作方信息。

| 页面 | 排版稿 | 信息顺序 |
| --- | --- | --- |
| 栏目首页桌面端 | [查看排版稿](./design/reviews/index-desktop.png) | 场景选择 → 三步决策 → 精选测评 → 测评入口 |
| 测评详情桌面端 | [查看排版稿](./design/reviews/detail-desktop.png) | 结论与披露 → 场景建议 → 测试条件 → 成本 → 商业链接 |
| 栏目首页手机端 | [查看排版稿](./design/reviews/index-mobile.png) | 两列场景选择 → 纵向三步 → 精选测评 → 测评入口 |
| 测评详情手机端 | [查看排版稿](./design/reviews/detail-mobile.png) | 披露 → 结论 → 逐场景建议 → 测试/成本 → 商业链接 |

实现时复用现有站点的蓝白视觉与导航。桌面内容最大宽度约 1160px；详情页正文保持舒适阅读宽度，目录与适用场景放右栏。手机端取消侧栏，将四个场景排为两列，不让比较表和选择卡片横向溢出。推广披露在标题附近可见；购买入口放在结论与证据之后，不遮挡正文。图稿中的图标和示意文案按实际测试记录及现有组件复核后再落地。

## 10. 开发任务清单

以下清单以“选型测评”首期上线为完成目标。首期只覆盖建站云服务；CDN、DNS、监控等后续品类不在本轮范围内。

> 注（2026-09-28）：本清单继续有效。其中 C 类的场景选择与手机端四场景排版、D 类的场景型选题，按 §11.4 的意图模型与 §11.5 的页面矩阵执行；新增页面与门禁任务见 §11.7、§11.8。

### A. 业务输入与测试准备

- [ ] 汇总已有合作服务商、产品/套餐、推广链接、佣金规则、归因窗口、可用地区、链接有效期、联系人与素材使用许可。
- [ ] 从合作资源中筛选至少 3 个可购买或试用、可重复测试的建站云服务方案。
- [ ] 明确首批测评维护责任人、测试预算和内容复核人。
- [ ] 建立统一测试环境：测试域名、建站程序/版本、测试地区和网络、监控方式、测试周期及异常记录规则。
- [ ] 确定公开测评维度：部署难度、稳定性、网络条件、支持能力、首年成本、续费成本、迁移/退出成本。
- [ ] 建立原始证据归档规则，保存套餐页快照、操作截图、日志、测试日期与价格核对日期。

**完成标准：**首批候选服务、测试环境和合作信息均可追溯；每个候选服务都有明确的测试与披露负责人。

### B. 内容模型与发布校验

- [ ] 新建独立测评内容配置和生成逻辑，不向现有 `src/content/articles.js` 教程模型增加商业字段。
- [ ] 定义内容类型：单品实测、横向对比、选型指南、成本说明。
- [ ] 为每篇测评配置 slug、标题、摘要、场景、作者/编辑、发布日期、更新时间、测试日期、价格核对日期和测试限制。
- [ ] 配置“30 秒结论”“适合谁”“可能不适合谁”“测试条件与限制”“替代方案”等固定内容模块。
- [ ] 配置合作披露状态、合作链接、链接域名和 `rel="sponsored noopener"` 属性。
- [ ] 增加发布校验：slug 唯一、必填元数据、披露状态、日期完整性、外链域名白名单、链接可访问性、相关工具/文章绑定。

**完成标准：**新测评可由配置生成页面；缺少披露、测试日期、价格核对日期或不合法链接时，校验会阻止发布。

### C. 页面与站点集成

- [ ] 开发 `/reviews` 首页，按已选版式提供建站场景选择、三步决策、精选测评和内容入口。
- [ ] 开发 `/reviews/{slug}` 详情模板，支持单品实测、横向对比、选型指南和成本说明四类内容。
- [ ] 开发“测试方法与商业合作说明”页面，并从首页、详情页和内容方针页互相链接。
- [ ] 在主导航添加“选型测评”，在首页、相关教程和相关工具页增加合适入口。（**主导航与首页入口已于 2026-09-30 上线，见 §22.5**；文章指南交叉入口仍未做，见 §22.6。）
- [ ] 复用现有页头、页脚、样式版本、静态路由、canonical、sitemap 与 SEO 模板。
- [ ] 按设计稿实现桌面与手机端：首页手机场景两列展示；详情页手机端取消侧栏，正文与商业入口按阅读顺序纵向排列。
- [ ] 将商业购买入口放在结论和证据之后，并使用“前往服务商查看当前价格”文案。

**完成标准：**栏目入口、详情页、方法页、sitemap 和移动端布局均可正常访问；公开 URL 不影响现有工具和文章页面。

### D. 首批内容与合规审核

- [ ] 发布建站云服务选型指南：个人博客、企业官网、小型应用和网站迁移的需求判断。
- [ ] 发布“轻量应用服务器与云服务器怎么选”对比指南。
- [ ] 发布至少两篇单品部署与使用实测。
- [ ] 发布统一测试条件下的横向对比。
- [ ] 发布首年与续费总成本说明，并明确价格核对日期和价格变动边界。
- [ ] 对每个含购买方式的页面显著标示“广告”或等效披露，并确认链接、文案、价格说明与合作规则一致。
- [ ] 人工核对测试证据、优缺点、适用范围、替代方案和链接落地页，确认没有用官方宣称替代实测结论。

**完成标准：**首批至少 4 篇可独立帮助决策的测评内容上线，形成“需求判断 → 对比 → 单品证据 → 前往服务商”的完整路径。

### E. SEO、统计与运营闭环

- [ ] 为栏目页和详情页输出标题、描述、面包屑、canonical、结构化数据和 sitemap 条目。
- [ ] 增加统计事件：栏目曝光、场景选择、文章阅读、测试证据区到达、合作链接点击。
- [ ] 确保事件不记录用户在现有工具中输入的 IP、域名或诊断结果。
- [ ] 建立链接与价格巡检：每月核对合作链接和价格，每季度复核结论；套餐或服务规则重大变更时立即重测或下线结论。
- [ ] 建立内容更新记录、失效链接处理和读者反馈处理流程。
- [ ] 上线后连续观察 6–8 周，按有效阅读、证据区到达、有效出站点击、确认佣金、维护成本和误导反馈评估首期效果。

**完成标准：**能按内容、场景和合作方追踪漏斗，且有固定的链接、价格和结论复核机制。

### 建议实施顺序

1. 完成 A，并锁定首批服务与测试计划。
2. 并行完成 B 和 C，先让无真实数据的页面模板可生成、可校验。
3. 用实际测试结果完成 D，再接入合作链接。
4. 完成 E 的上线检查后发布，并开始首期运营观察。

## 11. 升级方案（2026-09-28 修订）

本节依据三份外部文档，对已开发的「选型测评」模块（栏目首页、详情页、方法页）做差距分析后形成升级方案。**本轮只出方案，未改动任何代码。**

> **第 1 批实施状态（2026-09-28）：** 意图卡改造（§11.4）、产品库 510 条入库、`allowedOutboundHosts` 白名单填充、`affiliateLinks` 占位符表、`/go/` 中间页、门禁 5 条断言扩容已全部落地并通过整站回归；已提交为 commit `4ffa992`。本章「现状」按已落地状态理解。

### 11.1 输入来源

| 文档 | 类型 | 对本方案的关键输入 |
| --- | --- | --- |
| 云服务测评模块调研报告（二次修订版） | 飞书云文档 | 用户画像由「新站长建站」修订为存量站长的四类意图；主流量入口是域名解析结果页的分支化推荐；续费价是最核心的对比与决策字段；接入优先级 P0 阿里云+腾讯云、P1 RackNerd/Vultr，华为云暂停 |
| 云服务测评模块实施方案 | 飞书云文档 | 页面矩阵（列表 / 详情 / 对比 / 排行）；详情页固定六段结构；`/go/{key}/` 跳转中间页；内容分 P0 真实实测 / P1 资料整理两级；大促专题；三张数据表 |
| 云厂商推广产品信息汇总表 | 飞书电子表格（4 个子表） | 返利规则总览；阿里云·云大使返利产品 455 条；腾讯云 CPS·国内站返佣产品 48 条；腾讯云 CPS·国际站返佣产品 10 条。合计 513 条官方推广产品与链接（2026-09-30 更新，原 453/47/10 合计 510） |

原始链接：飞书目录 `https://my.feishu.cn/drive/folder/Y3wPfz7HwlqVGSdXPSPcnzpAnOe`；汇总表 `https://my.feishu.cn/sheets/EsOWsLLm3hhxcntO12zcso25nSf`。

### 11.2 已锁定决策（2026-09-28 确认）

| # | 决策项 | 结论 | 影响面 |
| --- | --- | --- | --- |
| 1 | 路由风格 | 保留现有 `/reviews/` 前缀，新增 `/reviews/compare/:pair/`、`/reviews/best/`、`/go/:key/` | 现有门禁、canonical、sitemap 逻辑零破坏，仅在 `src/config/publicRoutes.js` 增量派生 |
| 2 | 首页场景卡 | 替换原 4 张身份卡为 4 张意图卡 | `reviewScenarios` 全量改写 |
| 3 | 佣金声明 | 页面仅写「通过本文链接购买，我们可能获得佣金，不影响您的价格」，不出现任何比例数字 | 方法页同样只做机制说明，不列佣金比例 |
| 4 | 产品库范围 | 全量入库（510 条），页面仅精选引用 | 新增 `src/content/products.js` 作为内部选品底库 |
| 5 | 返利周期口径 | 页面统一写「以官方后台最新规则为准」，不出现具体周期与封顶数字 | 与决策 3 合并为「敏感数字不渲染」约束 |

**由决策 3、5 推导的硬约束：**汇总表中的佣金比例、返利周期、单客户封顶金额等数字，仅保留在内部数据字段中用于选品与内部评估，**一律不渲染到任何页面**。

### 11.3 本次修订覆盖的既有条目

| 原章节 | 原内容 | 修订结果 |
| --- | --- | --- |
| §2 人群表、§3 场景入口 | 按「个人博客 / 企业官网 / 小型应用 / 迁移网站」的身份分场景 | 改为按用户意图划分的四类场景（§11.4）；原身份信息不丢弃，降级为文章 `suitableFor` / `notSuitableFor` 的措辞依据 |
| §4、§7 页面矩阵 | 首页 + 详情页 + 方法页 3 类 | 扩充为 6 类路由（§11.5） |
| §9 排版表「栏目首页」行 | 手机端两列场景选择（身份卡） | 排版结构沿用，场景卡内容换为意图卡 |
| §10 C 类、D 类 | 场景选择、四场景选题 | 按 §11.4 / §11.5 执行；§10 其余条目继续有效 |
| §6 指标 | 漏斗与核心指标定义 | 保持有效，新增埋点事件见 §11.7 |

### 11.4 场景模型（决策 2 落地）

| 场景 id | 流量占比 | 承接内容 | 卡内文案基调 |
| --- | --- | --- | --- |
| `troubleshooting` | 约 40% | 排障指南、排查清单 | 「网站又打不开了？」 |
| `migration` | 约 15%（转化最高） | 迁移对比、续费价对比 | 「第二年涨价了，该换吗？」 |
| `config-check` | 约 25% | CDN / 对象存储横评 | 「配置到底合不合理？」 |
| `geo-decision` | 约 20% | 免备案主机、备案决策 | 「服务器该放国内还是海外？」 |

原「迁移网站」场景归入 `migration`。首页场景卡区、三步决策区文案、详情页眉标与侧栏「适合场景」卡同步改写。

### 11.5 页面矩阵（6 类路由）

| 路由 | 类型 | 派生条件 | 状态 |
| --- | --- | --- | --- |
| `/reviews/` | 栏目首页（意图卡改造） | `REVIEWS_PUBLISHED` | 改造 |
| `/reviews/{slug}` | 详情页（增分级标识与佣金声明） | 同上 | 改造 |
| `/reviews/method` | 方法页（口径改「以官方为准」） | 同上 | 改造 |
| `/reviews/compare/:pair/` | 横向对比页 | 同上 | 新增 |
| `/reviews/best/` | 分类排行页 | 同上 | 新增 |
| `/go/:key/` | 跳转中间页 | 同上 | 新增 |

`/go/:key/` 三条硬约束：

1. `REVIEWS_PUBLISHED=false` 时不注册该路由（返回 404），不在骨架期开放跳转通道。**2026-09-28 确认：严格 404，不提供本机或白名单旁路**；需要自查链接时临时开启发布开关，验证后立即复原并清理 `public/` 产物。
2. `noindex,nofollow`，并从 `src/config/publicRoutes.js` 与 `scripts/generate-sitemap.js` 中排除。
3. 302 跳转 + meta refresh 双保险；`affiliateLinks[key]` 缺失或失效时渲染「推广位维护中」页，不裸 404。

对比页固定行（在现有 `reviewDimensions` 基础上扩充）：新人首购价、**第二年续费价**、CPU/内存/带宽、备案时长、客服响应、CDN 是否附赠、SLA。顶部按人群 Tab 切换高亮，表下双列 CTA，底部给出分人群建议，不使用绝对化用语。

排行页 6 个分类：入门 VPS、免备案主机、CDN、对象存储、SSL 证书、建站 SaaS，每类 Top 3（产品名 + 一句话理由 + 续费价 + CTA），页顶固定「最后更新」日期。

### 11.6 数据契约变更

| 文件 | 字段 | 变更 | 说明 |
| --- | --- | --- | --- |
| `src/config/reviews.js` | `reviewScenarios` | 重写 | 4 身份卡 → 4 意图卡 |
| `src/config/reviews.js` | `reviewContentTypes` | 新增 | 增加 `promo-special`（大促专题，`canClaimTested: false`） |
| `src/config/reviews.js` | `reviewDimensions` | 扩充 | 增加第二年续费价、备案时长、CDN 附赠、SLA |
| `src/config/reviews.js` | `allowedOutboundHosts` | 填充 | 依据汇总表官方链接域名 |
| `src/config/reviews.js` | `reviewDetailCopy` | 新增 | 实测分级两套文案 + 佣金声明小字（无比例） |
| `src/content/reviews.js` | `scenarios` | 改 | 取值改为意图 id |
| `src/content/reviews.js` | `intentTag` | 新增 | 分支标识，供结果页推荐与列表分栏匹配 |
| `src/content/reviews.js` | `isRealTest` | 新增 | 区分 P0 自购实测 / P1 资料整理，驱动两套披露文案 |
| `src/content/reviews.js` | `outboundLinks` | 改 | `url` 改为占位符 `key`，渲染经 `/go/{key}/` |
| 新增 `src/config/affiliateLinks.js` | — | 新增 | `key → { url, status, lastCheckedAt }` 占位符映射表，替代实施方案中的数据库表 |
| 新增 `src/content/products.js` | — | 新增 | 510 条产品底库：顶层字段可渲染，`internal` 组仅内部使用 |
| 新增 `scripts/build-products.js` | — | 新增 | 由飞书导出数据生成 `products.js` 的可重复脚本，输出前断言 510 条且 `key` 唯一 |

产品库条目结构（双层字段，落实决策 3、5）：

```js
{
  key: "aliyun_lighthouse",     // 稳定唯一，命名规则见 scripts/build-products.js
  vendor: "aliyun",             // aliyun | tencent-cn | tencent-intl
  name: "轻量应用服务器",
  category: "云服务器",
  officialUrl: "https://...",
  internal: {                   // 仅内部使用，绝不渲染到页面（决策 3、5）
    rebateRate, rebateRaw, rebateType, condition, sourceSheet
  }
}
```

顶层字段即可渲染字段，`internal` 组为仅内部字段；文件由 `scripts/build-products.js` 生成，请勿手工编辑。

保留不动：`REVIEWS_PUBLISHED` 开关、`canClaimTested` 门禁、`testedAt` 与价格核对日期、`rel="sponsored noopener"`、披露三态、统一页脚校验。现有合规基建优于实施方案要求，升级在其之上做加法。

### 11.7 门禁与合规新增

在现有 `scripts/check-reviews.js` 上增加：

1. 禁用词正则扫描：最好、最佳、第一、No.1、最便宜、最强、顶级、极致、100%、永久、绝对、唯一、史上最；命中即失败。
2. 商业链接 `key` 必须存在于 `affiliateLinks`。
3. `/go/` 前缀不得出现在 sitemap。
4. 产品库完整性断言：条数为 513、`key` 无重复、每条 `officialUrl` 域名命中 `allowedOutboundHosts`。
5. 敏感数字检测：页面输出中不得出现佣金比例、返利周期、封顶金额（决策 3、5）。

埋点在现有事件基础上补充 `data-event` 钩子：栏目曝光、场景卡点击（带 branch 与 slug）、商业 CTA 点击（带 key 与位置）、跳转中间页记录（服务端日志）。

### 11.8 实施批次

```text
第 1 批：意图卡改造 → /go/ 中间页与 affiliateLinks → allowedOutboundHosts 填充 → 产品库全量导入
第 2 批：详情页实测分级标识 + 佣金声明（无比例） → 方法页口径改「以官方为准」
第 3 批：/reviews/compare/:pair/ 横向对比页（核心字段：第二年续费价）
第 4 批：/reviews/best/ 排行页 → 首页「最新更新」区 + 大促专题位 → 禁用词门禁 + 埋点钩子
第 5 批：分类精选内容填充（已完成 2026-09-29，见 §16；编号口径见下方说明）
第 6 批：域名解析结果页分支化推荐（跨模块，改动最敏感，单独评估后实施）
第 7 批：发布批（已完成 2026-09-29，见 §17；含 sitemap 重算与发布态复验）
```

> **编号口径（2026-09-29 确认，见 §16.2 决策 4）**：本节原把「第 5 批」列为「域名解析结果页分支化推荐」。因第 4 批只建了空骨架、内容为零，实际先插入了一个内容批次，故**本节的域名解析分支顺延为第 6 批**，「第 5 批」指 §16 的分类精选内容填充。

### 11.9 未决事项

1. 域名解析结果页分支化推荐的交互稿（第 6 批的前置产物）。
2. 原身份卡信息迁移为 `suitableFor` 措辞的逐条清单。
3. 调研报告与汇总表的关联周期口径不一致，页面层已模糊化为「以官方为准」，内部数据以汇总表为准。

## 12. 第 2 批详细实施清单（2026-09-28）

> **第 2 批实施状态（2026-09-28）：** 已全部落地并通过验证。4 个决策点均按推荐方案执行（分级标识放作者行、列表页卡片同步显示、文末声明区分商业与否、分级写入 JSON-LD）。渲染验证 11/11 通过，门禁 4 条断言逐条验证可触发，`reviews:check` / `check` / `preflight` 三连全绿。改动文件：`src/config/reviews.js`、`src/services/reviewRenderer.js`、`public/assets/styles.css`、`scripts/check-reviews.js`、`src/content/reviews.js`。

**目标**：详情页与列表页的「证据分级」标识、佣金透明声明、方法页口径对齐。
**范围**：`reviewRenderer.js` + `reviews.js` 配置层 + CSS + 门禁；**不碰 `server.js`**，不新增路由。

### 12.1 待决策（实施前需确认）

| # | 决策项 | 推荐方案 | 理由 / 备选 |
| --- | --- | --- | --- |
| 1 | 分级标识放哪 | **作者行（byline）内加胶囊**，始终可见 | 分级是编辑可信度标识，与商业披露是两件事。方案原文说「放在头部披露区」，但该区域 [仅在 isCommercial 时渲染](file:///e:/自建程序/Check_Tools_Hub_git/src/services/reviewRenderer.js#L251-L258)，非商业文章会看不到标识。备选：把头部右栏改为「分级卡 + 商业卡」两层堆叠（视觉更强，但需改现有 grid 的 `is-single` 布局） |
| 2 | 列表页卡片是否也显示分级 | **显示** | 让读者在列表阶段就能区分实测与资料整理，提升整栏可信度；改动小（复用同一胶囊样式） |
| 3 | 文末声明是否区分商业与否 | **仅商业文章显示**佣金声明；非商业文章显示「本文无推广链接」一句 | 信任对称：读者在两类文章都能确认商业关系；代价是多一套文案 |
| 4 | 分级是否写入 JSON-LD | **写入** | 详情页已有 `structuredData`，加一个自定义字段成本低，且对合规审计有利；但非 schema.org 标准字段，搜索引擎未必采纳 |

### 12.2 分级模型（`isRealTest` 为唯一真源）

| 分级 | `isRealTest` | 标识文案 | 颜色 | 必备字段 |
| --- | --- | --- | --- | --- |
| P0 | `true` | 自购实例实测 | 绿 | `testedAt` |
| P1 | `false` | 基于公开资料整理 | 灰 | 禁止 `testedAt` |

**门禁规则改动（重要）**：`testedAt` 的必填条件由「内容类型 `canClaimTested`」迁移到「`isRealTest`」。理由是方案允许 P1「资料整理」型的横向对比文章存在，而现有 [L134-L136](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-reviews.js#L134-L136) 会让所有 `comparison` 类型强制带测试日期，二者冲突。第 1 批的契约注释已按新规则写好，本批落实为代码。

### 12.3 文件级改动

**1. [src/config/reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/reviews.js)** — 配置层新增

- 新增 `reviewGrades` 配置：`{ realTest: { label, description }, curated: { label, description } }`，两套文案由配置驱动，渲染层不写死中文字符串。
- `reviewDetailCopy` 新增字段：`gradeTitle`、`commissionNote`（无比例数字）、`noLinkNote`。
- `reviewConditionPanels` 由常量数组改为函数 `getReviewConditionPanels(isRealTest)`：第 3 格「测试方式」按分级返回不同描述，其余 3 格不变。现行文案「基于公开资料、产品文档与实际使用体验的对比分析」对两个分级都含糊，需拆开。
- 方法页文案调整（[渲染在 L368](file:///e:/自建程序/Check_Tools_Hub_git/src/services/reviewRenderer.js#L368) 的「商业合作与广告标识」段）：补「佣金不影响结论，我们不公开具体返佣比例，返佣规则以各厂商官方后台最新规则为准」（落实决策 3、5）。

**2. [src/services/reviewRenderer.js](file:///e:/自建程序/Check_Tools_Hub_git/src/services/reviewRenderer.js)** — 渲染层

- `renderReviewPage`：作者行加入分级胶囊（插在 [L259-L263](file:///e:/自建程序/Check_Tools_Hub_git/src/services/reviewRenderer.js#L259-L263) 的 byline 内），按 `isRealTest` 取 `reviewGrades` 文案。
- `renderReviewPage`：正文尾部（FAQ 之后、侧栏之前）插入声明块 —— 商业文章用 `commissionNote`，非商业用 `noLinkNote`。
- `renderReviewPage`：`reviewConditionPanels` 调用改走 `getReviewConditionPanels(review.isRealTest)`。
- `renderReviewCard`：卡片眉标行（[L385](file:///e:/自建程序/Check_Tools_Hub_git/src/services/reviewRenderer.js#L385-L385)）追加分级胶囊（对应决策 2）。

**3. [public/assets/styles.css](file:///e:/自建程序/Check_Tools_Hub_git/public/assets/styles.css)** — 样式

- 新增 `.review-grade`（胶囊基类）+ `.is-real-test`（绿）/ `.is-curated`（灰）两个变体。可参照现有 [.review-disclosure-label L3086](file:///e:/自建程序/Check_Tools_Hub_git/public/assets/styles.css#L3086-L3086) 的胶囊写法，但**颜色必须与它区分**：现有披露胶囊是琥珀色，分级胶囊不能与之撞色，避免读者混淆「商业披露」与「编辑分级」。
- 新增 `.review-tail-note`：文末声明小字，可复用 [.review-price-note L3221](file:///e:/自建程序/Check_Tools_Hub_git/public/assets/styles.css#L3221-L3221) 的排版参数。
- 响应式：确认作者行加胶囊后无横向溢出（沿用既有断点）。

**4. [scripts/check-reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-reviews.js)** — 门禁

| 断言 | 说明 |
| --- | --- |
| `isRealTest` 必填且为布尔值 | 新增强制字段 |
| `isRealTest=true` → `testedAt` 必填 | 取代原 `canClaimTested` 规则 |
| `isRealTest=false` → 禁止出现 `testedAt` | 防止分级与日期互相矛盾 |
| `isRealTest=true` → `contentType.canClaimTested` 必须为 `true` | 不允许在「不宣称实测」的类型上标 P0 |
| 复检禁用词 | 两套分级文案 + 文末声明须过 [checkBannedWords](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-reviews.js#L328-L338) |
| 复检敏感数字 | 佣金声明不得带任何比例（同一行「百分比 + 佣金/返利」即报错） |

**5. [src/content/reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/src/content/reviews.js)** — 契约注释微调，标注 `isRealTest` 已由门禁强制。

### 12.4 验收标准

1. 分级胶囊在商业与非商业文章上**都可见**，绿/灰两态正确，与琥珀色商业披露胶囊不混淆。
2. 非商业文章显示「无推广链接」声明；商业文章显示佣金声明且**不含任何比例数字**。
3. 门禁新增 4 条 `isRealTest` 断言，且逐条验证可触发（用临时 fixture，验证后清理）。
4. `npm run reviews:check`、`npm run check`、`npm run preflight` 全绿，`REVIEWS_PUBLISHED` 保持 `false`。
5. 桌面与手机端作者行、文末声明无横向溢出（用 CDP 量测，沿用第 1 批的验证方式）。

### 12.5 风险

1. **门禁规则迁移会放松约束**：`testedAt` 从「内容类型强制」改为「分级强制」，意味着原先 `comparison` 类型必须有测试日期的约束消失。这是有意为之（支持 P1 对比文），但需确认没有现成内容依赖旧约束——当前 `reviews` 为空数组，**无影响**。
2. **胶囊撞色**：三类胶囊（商业披露、分级、卡片内容类型）若颜色接近会削弱可信度传达，需目视确认。
3. **文末声明位置**：放在 FAQ 之后会削弱可见性（读者可能已离开），但放在正文中间会打断阅读。取舍后选「正文尾部 + 侧栏 CTA 区」两处呼应，仍不打断正文。
4. **改 `reviewConditionPanels` 为函数**——已核查：全仓仅 [1 个调用点](file:///e:/自建程序/Check_Tools_Hub_git/src/services/reviewRenderer.js#L295) + 1 个导出点，无外溢，改造安全。

## 13. 第 3 批详细实施清单（2026-09-28）

> **第 3 批实施状态（2026-09-28）：** 代码骨架已全部落地并通过验证。4 个决策点均按推荐方案执行（不用 Tab 改行内人群徽标、对比页带证据分级、价格 90 天校验留第 4 批、首发对比对为空数组）。验收 5 条中 1/2/3/5 已实测通过，第 4 条（横向溢出）修复后已复测通过，详见下方「实施记录」。改动文件：`src/content/compare.js`（新增）、`src/config/reviews.js`、`src/services/reviewRenderer.js`、`scripts/generate-reviews.js`、`scripts/check-reviews.js`、`scripts/preflight.js`、`public/assets/styles.css`。
>
> **实施记录（2026-09-28）**
>
> | 验收项 | 结果 | 证据 |
> | --- | --- | --- |
> | ① 路由派生 | 通过 | 关闭态 `/reviews*` 路由为空；置 `REVIEWS_PUBLISHED=true` 且 `compares` 非空时派生 `/reviews/compare/aliyun-vs-tencent`（临时 fixture 实测 12/12 通过，验证后已还原并清理） |
> | ② sitemap 自动跟随 | 通过 | 未改 `generate-sitemap.js`，生成器输出 `Generated public/sitemap.xml with 98 URLs.` 且含 `{{SITE_ORIGIN}}/reviews/compare/aliyun-vs-tencent`；验证后 `sitemap.xml` 已还原 |
> | ③ 门禁断言可触发 | 通过 | `checkCompares()` 24 条断言逐条验证可触发；含渲染断言共 37/37 通过 |
> | ④ 无横向溢出 | 通过（修复后） | 552px 视口实测 `documentElement.scrollWidth === clientWidth === 537`；`.review-table-scroll` 宽 473px、`scrollWidth` 620px，表格在容器内横向滚动 |
> | ⑤ 三连门禁全绿 | 通过 | `reviews:check` / `preflight` 全绿，`REVIEWS_PUBLISHED` 保持 `false` |
>
> **④ 的排障结论（重要，勿回退）**：`.review-compare-body` 单列**隐式 `auto` 轨道**的下限会取项目 `min-content`（对比表 `min-width: 620px`），从而撑破轨道导致整页横向溢出；只加 `min-width: 0` 不足以修复，必须显式写 `grid-template-columns: minmax(0, 1fr)`。另注：`public/assets/*.css` 响应头为 `max-age=86400` 且版本号不含内容哈希，本地复测必须用带唯一查询串的 URL，否则浏览器会命中旧样式、误判修复无效。
>
> **遗留（不阻塞本批提交）**：`.review-body`（单品详情页）是同构的单列 grid，同样缺少 `minmax(0, 1fr)`，其证据表 `min-width: 520px` 在手机端有同类溢出风险。因 `reviews = []` 暂时无页面可复验，未在本批改动，留待录入真实测评内容时一并验证修复。

**目标**：新增横向对比页 `/reviews/compare/{pair}/`（方案 M2 目标），含对比表、人群分组、双列 CTA。
**范围**：新增内容模型 + 渲染函数 + 路由派生 + 生成器 + 门禁 + 样式。本批**首次扩 `publicRoutes` 派生链**，会连带影响 sitemap。

### 13.1 三个实现级发现（核对代码后得出）

**① 路由接入点只有一处，sitemap 自动跟随。** [`getReviewRoutes()`](file:///e:/自建程序/Check_Tools_Hub_git/src/config/reviews.js#L242-L255) 是全站测评路由的唯一真源，内部已内建 `REVIEWS_PUBLISHED` 门控；[publicRoutes.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/publicRoutes.js#L29-L32) 与 [generate-sitemap.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/generate-sitemap.js) 都从它派生。**因此对比页只需在该函数内加 3 行，骨架期自动不注册、sitemap 自动不含**，无需改动 sitemap 生成逻辑。

**② `preflight.js` 有受控文件清单需登记。** [requiredFiles](file:///e:/自建程序/Check_Tools_Hub_git/scripts/preflight.js#L10-L52) 是「必须存在」断言，新增源文件（如 `src/content/compare.js`）应登记入内，否则后续重构时文件被误删不会被发现。

**③ 骨架期对比页无法产出可发布内容（关键约束）。** 门禁 [checkOutboundLinks](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-reviews.js#L201-L253) 要求每条 CTA 的 `key` 命中 `affiliateLinks`，而该表按第 1 批决策**当前为空**。因此本批只能交付「代码骨架 + 空内容数组」，真实对比页要等 `affiliateLinks` 填充后才能过门禁。

> 注（2026-09-28 更新）：其中「语义化 key 不可读」一条已在 §14 解决（覆盖表 + 失效断言，`aliyun_lighthouse` / `aliyun_ssl` 等 8 个精选语义 key 已稳定）。**剩余唯一阻塞项是 `affiliateLinks` 尚无真实返佣链接**，见 §14.4。（2026-09-29 已解除：13 条链接登记完毕，见 §14.5。）

### 13.2 待决策

| # | 决策项 | 推荐方案 | 理由 / 备选 |
| --- | --- | --- | --- |
| 1 | 人群分组的实现方式 | **不用 Tab**：表格行内加人群徽标 + 表头图例 | 方案原文是「3 人群 Tab，切换时高亮该人群最关心的行」。但 Tab 需 JS 且会隐藏内容，对 SEO 不利。改为徽标可让全部内容留在 HTML 中、零 JS 依赖，视觉上同样达成「突出该人群关心的行」。备选：新增 `public/assets/review-compare.js`（项目有 18 个独立工具脚本的先例，不引入框架） |
| 2 | 对比页是否也带证据分级标识 | **带** | 对比页同样分「自购实测」与「资料整理」，复用第 2 批的 `isRealTest` 与 `reviewGrades`，保持整栏一致 |
| 3 | 本批是否带入价格 90 天时效校验 | **不带，留第 4 批** | 骨架期无真实数据，过早加时效断言只会误报；第 4 批排行页会统一处理价格时效 |
| 4 | 首发对比对 | **已录入两组**（2026-09-29）：`aliyun-swas-vs-tencent-lighthouse`、`aliyun-oss-vs-tencent-cos` | 骨架期保持空数组的约定不变；`affiliateLinks` 收到真实链接后，只录两侧都有返佣链接的对比对。腾讯云仅提供轻量/COS/云直播/网站建设 4 条链接，CVM 与 SSL 未申请，故首批发售的对比对为「轻量应用服务器」与「对象存储资源包」两组 |

### 13.3 数据契约（新增 `src/content/compare.js`）

```js
{
  pair: "aliyun-vs-tencent",       // 必填，小写连字符，唯一，不得占用 reservedReviewSlugs
  title / titleAccent / description / summary,
  isRealTest: false,               // 必填布尔值，复用第 2 批分级
  author / publishedAt / updatedAt / priceCheckedAt,
  vendors: [                       // 必填，恰好 2 个
    { key: "aliyun", name: "阿里云" },
    { key: "tencent-cn", name: "腾讯云" }
  ],
  rows: [                          // 必填，对比表行
    { dimension: "首年价格", values: ["…", "…"], audiences: ["solo"], note: "…" },
    { dimension: "第二年续费价", values: ["…", "…"], audiences: ["migration", "team"] },
    { dimension: "CPU·内存·带宽", … }, { dimension: "备案时长", … },
    { dimension: "客服响应", … }, { dimension: "CDN 附赠", … }, { dimension: "SLA", … }
  ],
  audienceGroups: [                // 必填，恰好 3 组
    { id: "solo", label: "个人开发者", description: "…" },
    { id: "team", label: "小团队", … }, { id: "newbie", label: "建站新手", … }
  ],
  recommendations: [ { audience: "solo", vendorKey: "aliyun", reason: "…" } ],
  outboundLinks: [ { key, label } ],   // 复用第 1 批契约，key 必须命中 affiliateLinks
  disclosure: "affiliate",
  faqs: [ … ]                      // 至少 2 条，复用现有结构
}
```

**约束**：`rows[].dimension` 必须包含「续费价」——这是调研报告认定的核心痛点字段，门禁强制至少有一行的维度名含「续费价」，防止对比页退化成只比首购价。

### 13.4 文件级改动

| # | 文件 | 改动 |
| --- | --- | --- |
| 1 | 新增 `src/content/compare.js` | 按 §13.3 契约，初版 `compares = []`；2026-09-29 录入首批两组对比对，见 §13.7 |
| 2 | [src/config/reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/reviews.js#L242-L255) | `getReviewRoutes()` 内新增 compare 路由派生；新增 `reviewCompareCopy` 配置（表头、图例、CTA 说明等文案） |
| 3 | [src/services/reviewRenderer.js](file:///e:/自建程序/Check_Tools_Hub_git/src/services/reviewRenderer.js) | 新增 `renderComparePage(compare)` 并导出；页面结构=眉标+双色 h1+30 秒结论 → 分级胶囊 → 对比表（行内人群徽标）→ 人群图例 → 分人群建议 → 双列 CTA → FAQ → 文末声明（复用第 2 批 `review-tail-note`） |
| 4 | [scripts/generate-reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/generate-reviews.js#L12-L16) | `pages` 数组追加对比页产物 `reviews/compare/{pair}.html` |
| 5 | [scripts/check-reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-reviews.js) | 新增 `checkCompares()`：pair 唯一性、vendors 恰好 2 个、audienceGroups 恰好 3 组、rows 含「续费价」维度、CTA key 命中 affiliateLinks（复用 `checkOutboundLinks`）、禁用词扫描 |
| 6 | [scripts/preflight.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/preflight.js#L19-L23) | requiredFiles 登记新增源文件 |
| 7 | [public/assets/styles.css](file:///e:/自建程序/Check_Tools_Hub_git/public/assets/styles.css) | 对比表样式（含横向滚动容器、`th` 固定列）、人群徽标、双列 CTA；复用第 2 批 `.review-grade` / `.review-tail-note` |

### 13.5 验收标准

1. `getReviewRoutes()` 在 `REVIEWS_PUBLISHED=false` 时返回空（对比页不注册），置 `true` 且 `compares` 非空时正确派生 `/reviews/compare/{pair}`。
2. sitemap 产物随 publicRoutes 自动包含对比页，**无需改 generate-sitemap.js**（需实测确认）。
3. `checkCompares()` 的 24 条新增门禁断言逐条验证可触发（临时 fixture，验证后清理）。
4. 对比表在桌面/手机端无横向溢出（手机端走横向滚动容器，用 CDP 量测）。—— **2026-09-29 实测通过**（无头 Chrome + CDP，`Emulation.setDeviceMetricsOverride` 精确视口）：桌面 1425px 下三个页面 `documentElement.scrollWidth === clientWidth`（无横向滚动条），对比表 1106px 全宽可见，三列 328/429/348；手机 390px 下三页同样无溢出，对比表容器 326px / 表格 620px 走容器内部横向滚动，维度列 `position: sticky` 生效，横滑时行标题不丢失。
5. 三连门禁全绿，`REVIEWS_PUBLISHED` 保持 `false`。

### 13.6 风险

1. ~~**内容缺口是本批最大风险**~~ **已解除（2026-09-29）**：语义化 key 已完成（§14），`affiliateLinks` 已登记 13 条真实链接（§14.5），首批两组对比页内容已录入（§13.7），门禁全绿。剩余约束是「两侧都必须有返佣链接」——腾讯云 CVM 与 SSL 未申请，这两组对比暂不可录。
2. **`/reviews/compare/` 目录本身无 index 页**，直接访问会 404。方案未要求该索引页，暂不处理，但需知晓。
3. **手机端对比表是最难的排版**：两列对比 + 9/7 行维度。**2026-09-29 实测并决策：形态不动**——390px 下容器 326px、表格 620px，首屏可见率 **53%**（维度列占 195px，约 60% 容器宽度），读者需横滑才能看到完整厂商列；维度列 sticky 已固定，横滑不丢行标题。**决策记为「接受该取舍、不改结构」**：模块未发布，改「按维度分组的卡片堆叠」会推翻 §13.3 数据契约的呈现方式、回归面大，收益不明。发布后若数据显示读者不读对比表或横滑率异常，再单开一批改为卡片堆叠；低成本备选是先收窄手机端维度列宽度与单元格内边距以提高可见率。
   - 附带核查：手机端卡片按钮显示为 28×28 箭头（文案隐藏），来自第 2 批既有的 `@media` 规则，非本批引入；本次新增的「查看逐项对比 →」在桌面端完整显示（135×40），手机端与既有测评卡片行为一致。
4. ~~**`reviews` 与 `compares` 是两个内容源**，列表页是否需要展示对比页入口需一并决定，否则对比页会成为孤岛（无内链入口）。~~ **已解决（2026-09-29）**：栏目首页在「三步」之后、精选测评之前新增「横向对比」区块，逐组渲染入口卡片（复用 `.review-card` 样式，卡片抬头为两个厂商名 + 分级胶囊 + 披露标签 + 更新时间），并把对比页一并写入首页 `ItemList` 结构化数据；`checkRenderedOutput()` 新增断言「每组对比必须能从栏目首页获得内链入口」，防止回归为孤岛。

### 13.7 首批对比页内容（2026-09-29 录入）

`compares` 由空数组填入两组，全部 `isRealTest: false`（基于官方文档与产品页公开资料整理，不宣称实测）：

| pair | 厂商 | rows | 续费价维度 | 商业链接 |
| --- | --- | --- | --- | --- |
| `aliyun-swas-vs-tencent-lighthouse` | 阿里云轻量应用服务器 / 腾讯云轻量应用服务器 | 9 行 | 第二年续费价 | `aliyun_lighthouse` + `tencent-cn_lighthouse` |
| `aliyun-oss-vs-tencent-cos` | 阿里云 OSS 资源包 / 腾讯云 COS 资源包 | 7 行 | 资源包续费价（到期与超量） | `aliyun_oss` + `tencent-cn_cos` |

内容口径（已写入 `src/content/compare.js` 文件头注释，后续新增对比对沿用）：

1. `isRealTest` 一律 `false`，不得用「实测」表述。
2. 只写能与官方文档/产品页对上的公开事实，`note` 里标明口径差异；**没核对到的数字（尤其资源包单价）不编造**，直接写「以官方页面为准」并在 FAQ 里解释原因。
3. `rows[].values` 顺序必须与 `vendors` 顺序一致（左=阿里云，右=腾讯云）。
4. 禁止出现返佣比例等敏感数字（门禁扫描「百分比 + 佣金/返利/封顶/关联周期」同行）。

已知内容缺口：**两家资源包/轻量的续费价均无公开固定金额**，只能指向官方定价页；阿里云轻量的入门档只有计费文档示例价（34 元/月），腾讯云侧有产品页标注价（45 元/月、459 元/年）。待取得可复核的官方续费价目表后补充数字。

## 14. 语义化 key 映射与推广链接待填清单（2026-09-28）

**目标**：解决第 1 批遗留的「213 条产品 key 回退为源表序号」问题，并把 `affiliateLinks` 从空表推进到「待填真实链接」状态。
**范围**：新增覆盖表配置 + 改造生成器；`affiliateLinks` 仅建立清单，等待人工提供真实返佣链接后填入。

### 14.1 问题与设计

[build-products.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/build-products.js#L96-L100) 的 slug 从产品名的 ASCII 字符提取，纯中文产品名（如「轻量应用服务器」「数字证书管理服务」）不足 2 字符会回退为 `item{序号}`，产生 `aliyun_item10` 这类不可读且不稳定的 key。对比页 CTA、`affiliateLinks` 都需要稳定语义 key。

**设计要点（三元组匹配）：** 覆盖表 [productKeyOverrides.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/productKeyOverrides.js) 的匹配键为 `vendor|name|officialUrl` 三元组。**必须含 URL**——汇总表存在 5 组「同名但官方链接不同」的产品（如「关系型数据库RDS(包月)」有 `/rds` 与 `/rds/mysql` 两个条目），仅用「厂商+产品名」会误配。

**失效防呆：** 生成阶段执行 [assertOverrides()](file:///e:/自建程序/Check_Tools_Hub_git/scripts/build-products.js#L162-L169)。若产品名或官方链接被改动导致某条覆盖配置失配，脚本直接 `exit 1`，避免 key 静默退回 `itemN`——这样配置失效会在生成时暴露，而不是等到页面出问题。

### 14.2 落地结果

新增 4 条覆盖配置，实际重命名 3 行产品 key（其余命中行为同名重复行，走 `allocate()` 冲突后缀）：

| 原 key | 现 key | 产品名 | 官方链接 |
| --- | --- | --- | --- |
| `aliyun_item10` | **`aliyun_lighthouse`** | 轻量应用服务器 | `https://www.aliyun.com/product/swas` |
| `aliyun_item313` | **`aliyun_ssl`** | 数字证书管理服务 | `https://yundun.console.aliyun.com/?p=cas_buy…` |
| `aliyun_item364` | `aliyun_lighthouse-2` | 轻量应用服务器（弹性计算分类，源表完全重复行） | `https://www.aliyun.com/product/swas` |

验证：总条数仍为 **510**（阿里云 453 / 腾讯云国内站 47 / 腾讯云国际站 10），key 无重复，官方链接全部为合法 https，`scripts/check-reviews.js` 的 `PRODUCT_LIBRARY_COUNT = 510` 断言通过；相同输入两次运行输出字节级一致。`slug 回退为 itemN` 由 213 条降至 **210 条**，覆盖日志为「4 条配置，命中 6 行产品」。

### 14.3 精选产品语义 key 清单（8 个）

以下 8 个 key 是第 3 批对比页与后续详情页 CTA 的引用目标，均为稳定语义 key：

| key | 厂商 | 产品名 | 官方链接 |
| --- | --- | --- | --- |
| `aliyun_lighthouse` | 阿里云 | 轻量应用服务器 | https://www.aliyun.com/product/swas |
| `aliyun_ecs` | 阿里云 | 云服务器ECS(包月) | https://www.aliyun.com/product/ecs |
| `aliyun_oss` | 阿里云 | 对象存储OSS资源包 | https://www.aliyun.com/product/oss |
| `aliyun_ssl` | 阿里云 | 数字证书管理服务 | https://yundun.console.aliyun.com/?p=cas_buy… |
| `tencent-cn_lighthouse` | 腾讯云 | 轻量应用服务器Lighthouse | https://cloud.tencent.com/product/lighthouse |
| `tencent-cn_cvm` | 腾讯云 | 云服务器CVM | https://cloud.tencent.com/product/cvm |
| `tencent-cn_cos` | 腾讯云 | COS资源包 | https://cloud.tencent.com/product/cos |
| `tencent-cn_ssl` | 腾讯云 | SSL证书 | https://cloud.tencent.com/product/ssl |

> 腾讯云侧 4 个 key 由产品名 ASCII（CVM / Lighthouse / COS / SSL）自然生成，无需覆盖配置，已核对现有产物确认可用。
>
> **⚠️ 本清单已被实际输入推翻（2026-09-28）**：用户实际提供的 8 条推广链接**全部为阿里云**（CDN、短信服务、万小智3.0、OSS、数字证书、RDS、秒悟、ECS），**不含任何腾讯云链接**，产品集也与上表不同。请以 §14.4.1 的实际链接与 §14.4.3 的命名方案为准，本表仅保留作为「对比对选题」的历史设想。

### 14.4 `affiliateLinks` 待填清单（阻塞项）

> **状态（2026-09-29）：阻塞已解除。** 13 条链接已登记，本节以下内容保留作为执行过程记录，现行事实见 §14.5。

[affiliateLinks.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/affiliateLinks.js) 当时为空表。**骨架期空表是刻意设计**：任何商业链接都会在 [checkOutboundLinks](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-reviews.js#L331-L383) 门禁失败，防止未核验就产生真实跳转。

填入时的字段规范：

```js
"aliyun_lighthouse": {
  url: "<含返佣参数的真实推广链接>",   // 跳转目标
  status: "active",                    // active 才跳转；paused 渲染「推广位维护中」页
  lastCheckedAt: "2026-09-28",         // 人工核验可用性日期
  note: "<内部备注，不渲染>"
}
```

#### 14.4.1 已收到的推广链接（2026-09-28 首次提供，2026-09-29 已登记，见 §14.5）

用户于 2026-09-28 提供 8 条阿里云推广链接，均为 `?userCode=zzo5y1mb` 返佣参数。**已逐条实测可达性：全部 HTTP 200，最终域名命中 `allowedOutboundHosts`**（`www.aliyun.com` / `wanwang.aliyun.com`），技术上可登记。

| 序号 | 产品 | 推广链接 | 拟用语义 key |
| --- | --- | --- | --- |
| 1 | 内容分发网络 CDN | `https://www.aliyun.com/product/cdn?userCode=zzo5y1mb` | `aliyun_cdn` |
| 2 | 短信服务 | `https://www.aliyun.com/product/sms?userCode=zzo5y1mb` | `aliyun_sms` |
| 3 | AI建站万小智3.0 | `https://wanwang.aliyun.com/website/index?userCode=zzo5y1mb` | `aliyun_wanxiaozhi` |
| 4 | 对象存储 OSS | `https://www.aliyun.com/product/oss?userCode=zzo5y1mb` | `aliyun_oss` |
| 5 | 数字证书管理服务 | `https://www.aliyun.com/product/cas?userCode=zzo5y1mb` | `aliyun_ssl` |
| 6 | RDS 存储包 | `https://www.aliyun.com/product/rds?userCode=zzo5y1mb` | `aliyun_rds` |
| 7 | 秒悟 | `https://www.aliyun.com/benefit/scene/meoo?userCode=zzo5y1mb` | `aliyun_meoo` |
| 8 | 云服务器（按量付费） | `https://www.aliyun.com/product/ecs?userCode=zzo5y1mb` | `aliyun_ecs` |

#### 14.4.2 与 §14.3 原假设的两处偏差（重要）

**① 本批 8 条全为阿里云，腾讯云侧 0 条。** §14.3 设想的首发对比对是 `aliyun-vs-tencent`（4 阿里云 + 4 腾讯云），**该选题在当前输入下无法落地**。要在第 3 批骨架之上产出真实对比页，需先补齐腾讯云侧链接，或另行确定选题。

**② 产品集与产品库并非一一对应**（当时 510 条，2026-09-30 起 513 条），登记前须知晓以下映射差异：

| 推广链接 | 产品库现状 | 差异说明 |
| --- | --- | --- |
| CDN `/product/cdn` | `aliyun_cdn`（2026-09-30 起） | 2026-09-30 前库内 0 条 CDN；源表补充行入库后已有同名条目「内容分发网络 CDN」 |
| 短信服务 `/product/sms` | `aliyun_sms`（2026-09-30 起） | 2026-09-30 前库内 0 条短信服务；源表补充行入库后已有同名条目，key 由覆盖表锁定（纯中文名不覆盖会退化成 `aliyun_item0`） |
| 万小智3.0 `/website/index` | `aliyun_item6`（万小智）<br>`https://wanwang.aliyun.com/website/xiaozhi` | **链接不同**（`/website/index` vs `/website/xiaozhi`），且 key 因产品名为纯中文退化为 `aliyun_item6` |
| 秒悟 `/benefit/scene/meoo` | `aliyun_item130`（秒悟）<br>`aliyun_meoo`（秒悟Meoo积分充值包） | 链接一致，但同名条目 key 退化为 `aliyun_item130` |
| 数字证书 `/product/cas` | `aliyun_ssl`<br>`https://www.aliyun.com/product/ssl-certificate` | **链接不同**：推广入口是 `/product/cas`，库内为产品页 `/product/ssl-certificate`（源表 2026-09-30 起已由控制台购买页改为该产品页） |
| OSS / RDS / ECS | `aliyun_oss` / `aliyun_rds` / `aliyun_ecs` | 完全对得上 |

#### 14.4.3 已确认决策（2026-09-28）

1. **登记时机**：本轮**不登记**任何链接，待腾讯云侧链接补齐后一次性填入，避免表被改两次、也避免用未齐备的输入去猜对比页选题。
   - ✅ **2026-09-29 已执行**：腾讯云侧 4 条 CPS 链接到手，连同阿里云侧 9 条（原 8 条 + 补上的轻量应用服务器）共 **13 条一次性登记**进 [affiliateLinks.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/affiliateLinks.js)，详见 §14.5。
2. **key 命名**：采用**独立语义 key 词表**（即上表「拟用语义 key」列）。这放宽了 [affiliateLinks.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/affiliateLinks.js) 现行注释「key 与 products.js 的条目 key 同名」「url 须与 products.js 同名条目一致」的约束——精选产品的推广入口与产品库 `officialUrl` **允许不同**，产品库仅作回溯参考。
   - 待登记时需同步放宽该文件注释，否则注释与实际契约不符。
   - 若希望产品库 key 也语义化（`aliyun_item6` → `aliyun_wanxiaozhi`、`aliyun_item130` → `aliyun_meoo`），应改 [productKeyOverrides.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/productKeyOverrides.js) 并重跑 `build-products.js`；**这是独立决策，本轮未做**。

#### 14.4.4 推广链接整理清单（2026-09-28 更新）

腾讯云返佣计划已申请通过，链接待整理。整理前先明确两个事实：

**① 腾讯云 4 个目标产品的库内 key 已是语义 key，无需覆盖配置**：`tencent-cn_lighthouse` / `tencent-cn_cvm` / `tencent-cn_cos` / `tencent-cn_ssl`（产品名含 ASCII，未退化为 `itemN`）。库内 47 条腾讯云国内站条目的域名**全部是 `cloud.tencent.com`**，该域名已在 [`allowedOutboundHosts`](file:///e:/自建程序/Check_Tools_Hub_git/src/config/reviews.js#L86-L111) 白名单内。

> ⚠️ **域名白名单风险**：若腾讯云后台生成的推广链接使用短链域名（如 `url.cn`）或独立推广域，将**不在白名单内**、门禁直接失败。届时需给 `allowedOutboundHosts` 加一行。请尽量使用 `cloud.tencent.com` 域下的链接。

**② 已到手的 8 条阿里云链接里，没有「轻量应用服务器」**，而它正是 §14.3 设想的首发对比对锚点产品。若首发仍要做「轻量服务器对比」，**需补一条阿里云轻量应用服务器的推广链接**（库内为 `aliyun_lighthouse`，官方链接 `https://www.aliyun.com/product/swas`）。

**可自然配对的 4 组对比对**（同品类跨厂商，是横向对比页的理想选题）：

| 品类 | 阿里云 key | 腾讯云 key | 配对状态 |
| --- | --- | --- | --- |
| 轻量应用服务器 | `aliyun_lighthouse` ✅ | `tencent-cn_lighthouse` ✅ | ✅ **两侧齐备** |
| 对象存储 | `aliyun_oss` ✅ | `tencent-cn_cos` ✅ | ✅ **两侧齐备** |
| 云服务器 | `aliyun_ecs` ✅ | `tencent-cn_cvm` | 腾讯云侧未申请 |
| SSL 证书 | `aliyun_ssl` ✅ | `tencent-cn_ssl` | 腾讯云侧未申请 |

**可选扩展**：已到手的阿里云链接还含 CDN、短信服务、RDS、万小智3.0、秒悟 5 个品类；腾讯云实际申请的 4 条是轻量应用服务器、COS、云直播、网站建设，**未覆盖 CDN / 短信 / 云数据库**，因此该 3 组扩展对比对暂无法配对。

**待办状态**：腾讯云 4 条链接已于 2026-09-29 到手并登记（另补阿里云轻量应用服务器 1 条），§14.4 阻塞项**已解除**。

> **第 3 批交付后的状态（2026-09-28）**：对比页的双列 CTA 已就绪，其 `outboundLinks[].key` 引用本表 key。因此**填齐推广链接是收录真实对比页的前置条件**——在此之前对比页只能保持空内容数组。

### 14.5 已登记推广链接（2026-09-29）

13 条链接已一次性登记进 [affiliateLinks.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/affiliateLinks.js)，全部 `status: "active"`、`lastCheckedAt: "2026-09-29"`。（第 14 条 `tencent-cn_imageweb` 于 2026-09-30 追加，见 §20；`tencent-cn_wdc` 于同日置 `paused`，见 §19。）

**登记前逐条实测**：全部 HTTP 200。腾讯云 CPS 链接最终域名仍为 `cloud.tencent.com`（**未跳到短链域**），阿里云为 `www.aliyun.com` / `wanwang.aliyun.com`——全部命中 `allowedOutboundHosts`，**无需扩充白名单**。`npm run reviews:check` 通过。

| key | 产品 | 链接 |
| --- | --- | --- |
| `aliyun_lighthouse` | 轻量应用服务器 | `https://www.aliyun.com/product/swas?source=5176.29345612&userCode=zzo5y1mb` |
| `aliyun_ecs` | 云服务器（按量付费） | `https://www.aliyun.com/product/ecs?userCode=zzo5y1mb` |
| `aliyun_oss` | 对象存储 OSS | `https://www.aliyun.com/product/oss?userCode=zzo5y1mb` |
| `aliyun_rds` | RDS 存储包 | `https://www.aliyun.com/product/rds?userCode=zzo5y1mb` |
| `aliyun_ssl` | 数字证书管理服务 | `https://www.aliyun.com/product/cas?userCode=zzo5y1mb` |
| `aliyun_cdn` | 内容分发网络 CDN | `https://www.aliyun.com/product/cdn?userCode=zzo5y1mb` |
| `aliyun_sms` | 短信服务 | `https://www.aliyun.com/product/sms?userCode=zzo5y1mb` |
| `aliyun_wanxiaozhi` | AI建站万小智3.0 | `https://wanwang.aliyun.com/website/index?userCode=zzo5y1mb` |
| `aliyun_meoo` | 秒悟 | `https://www.aliyun.com/benefit/scene/meoo?userCode=zzo5y1mb` |
| `tencent-cn_lighthouse` | 轻量应用服务器 | `https://cloud.tencent.com/act/cps/redirect?redirect=1079&cps_key=d9f58dd80ce97b538864779dbc22ef47&from=console` |
| `tencent-cn_cos` | 对象存储 COS 资源包 | `https://cloud.tencent.com/act/cps/redirect?redirect=1020&cps_key=d9f58dd80ce97b538864779dbc22ef47&from=console` |
| `tencent-cn_css` | 云直播 | `https://cloud.tencent.com/act/cps/redirect?redirect=1038&cps_key=d9f58dd80ce97b538864779dbc22ef47&from=console` |
| `tencent-cn_wdc` | 网站建设（**产品已停售 → 已置 `paused`**，见 §19） | `https://cloud.tencent.com/act/cps/redirect?redirect=2497&cps_key=d9f58dd80ce97b538864779dbc22ef47&from=console` |
| `tencent-cn_imageweb` | 云官网AI建站（2026-09-30 新增，见 §20） | `https://cloud.tencent.com/act/pro/imageweb?from=20421&from_column=20421&cps_key=d9f58dd80ce97b538864779dbc22ef47` |

**两点实现细节：**

1. **key 含连字符必须加引号。** 腾讯云 4 条沿用产品库的 `tencent-cn_` 前缀，写成对象字面量的裸键会触发 `SyntaxError: Unexpected token '-'`，已统一加引号。
2. **腾讯云两条纯中文产品的库内 key 已退化**（云直播 → `tencent-cn_item15`、网站建设 → `tencent-cn_item34`），本表按 §14.4.3 的独立语义 key 词表取 `tencent-cn_css` / `tencent-cn_wdc`（后缀取自官方链接 `/product/css`、`/product/wdc`）。若要让产品库 key 也语义化，需改 [productKeyOverrides.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/productKeyOverrides.js) 并重跑生成器——**仍属独立决策，本轮未做**。

> **注意：登记 ≠ 上线。** 骨架期 `REVIEWS_PUBLISHED = false`，[server.js](file:///e:/自建程序/Check_Tools_Hub_git/server.js#L876-L880) 不注册 `/go/` 路由，保持严格 404。链接要真正可跳转，仍需在发布开关打开后随内容一起上线。

## 15. 第 4 批详细实施清单（2026-09-29 规划）

**范围**：`/reviews/best/` 分类排行页 → 首页「最新更新」区 + 大促专题位 → 价格 90 天时效校验 → 埋点钩子。
**状态**：**已完成（2026-09-29）**。§11.8 把本批列为第 4 批；§13.2 决策 3 把「价格 90 天时效校验」显式推迟到本批统一处理。§15.2 的 5 个决策项均按推荐方案落地，实施记录与验收结果见 §15.7。

### 15.1 四个实现级发现（核对代码后得出）

1. **首页是「手写 HTML + 标记注入」，不是整体生成。** [public/index.html](file:///e:/自建程序/Check_Tools_Hub_git/public/index.html#L256-L269) 用 `<!-- HOME_ARTICLES_START -->` / `<!-- HOME_ARTICLES_END -->` 圈出文章区，由 [generate-articles.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/generate-articles.js#L299-L328) 的 `updateHomeArticleSection()` 每次运行就地替换标记之间的内容。→ 首页的「最新更新」区与大促专题位应**复用同一模式**（新增一对标记），不要另造生成器整体重写 `index.html`。
2. **首页门禁对现有内容有硬编码耦合。** [check-home-priority.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-home-priority.js#L50-L57) 断言了六卡顺序与主 CTA、统一文案「先用综合诊断建立全貌，再用 IP 与 Domain 确认目标」、`.featured-grid-network .featured-card { grid-column: span 4; }` 与响应式规则的先后顺序，以及 **sitemap 首页 lastmod 恰为 `2026-08-31`**。→ 本批任何首页改动都要同步更新这条 lastmod 断言，否则 `npm run check` 直接失败。
3. **`promo-special` 内容类型目前并不存在。** §11.6 规划过它，但 [reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/reviews.js#L48-L53) 的 `reviewContentTypes` 只有 single-test / comparison / selection-guide / cost-note。→ 本批需新增 `promo-special`（`canClaimTested: false`）。`reservedReviewSlugs` 已预留 `best` / `category` / `compare`，路由命名不必再讨论。
4. **全仓没有「今天」的唯一真源。** 现有日期字段全是静态 `YYYY-MM-DD`，门禁只校验格式与先后关系（如 `updatedAt >= publishedAt`），没有任何「距今 N 天」判断。→ 90 天价格时效与大促有效期都需要它，本批必须**先定一个 today 来源**，避免两个功能各写一套。

### 15.2 待决策（实施前需确认）

> **已确认（2026-09-29）**：5 项全部采纳「推荐方案」列，实施严格按该口径，不做替代方案。

| # | 决策项 | 推荐方案 | 理由 / 备选 |
| --- | --- | --- | --- |
| 1 | 排行页粒度 | **单页 `/reviews/best/`，页内分 3–6 个分类区块** | 内容量不足时，`/reviews/best/{category}` 会产出多个薄页，对 SEO 不利，且栏目首页只需一个入口。备选：分类多了（≥6 类且每类有独立内容）再拆成子页 |
| 2 | 首期做几个分类 | **3 类**：入门轻量服务器、对象存储、SSL 证书 | 这三类同时满足「有已登记返佣链接」+「有可核对的官方公开事实」；免备案主机、CDN、建站 SaaS 目前缺链接或缺可比口径，硬做只能编数字，违反证据分级。备选：先做 2 类（轻量 + 对象存储，与已上线的两组对比页同源） |
| 3 | 价格时效到期后的行为 | **门禁失败**，页面同时常显「价格与条款核对时间」 | 静态产物不会自己过期，门禁失败是唯一能强制人工复核的机制。备选：页面降级为「价格待复核」提示（更平滑，但等于允许过期数字静默在线） |
| 4 | 未发布 / 非活动期时首页两区的行为 | **标记区内渲染空字符串**，并新增门禁断言「`REVIEWS_PUBLISHED=false` 时首页不得出现任何 `/reviews` 链接」 | 骨架期首页若出现 `/reviews/...` 就是死链；空区比空壳更干净 |
| 5 | 排行页用语口径 | **「本类精选 3 款」+ 显式公开评选维度**，不写「第一 / 最佳 / 最强」 | 现有禁用词扫描把「第一」列为极限词，排行页的标题与理由最容易踩到。备选：用英文「Top 3」（不在禁用词表内，但仍属绝对化暗示，不建议） |

### 15.3 数据契约（两个新增内容源）

```js
// src/content/rankings.js —— 排行页。编辑推荐，不采信任何自动排序。
{
  slug: "lightweight-vps",        // 必填，小写连字符，页内锚点为 /reviews/best#{slug}
  label: "入门轻量服务器",
  intro: "…",                     // 一句话说明本类为什么这么排
  criteria: ["首年价与续费价", "带宽与月流量", "升级与退出成本"],  // 评选维度，必须显式公开
  items: [                        // 恰好 3 条
    { productKey: "aliyun_lighthouse", reason: "…", priceNote: "…", linkKey: "aliyun_lighthouse" }
  ],
  updatedAt: "YYYY-MM-DD",
  priceCheckedAt: "YYYY-MM-DD"
}
```

```js
// src/content/promos.js —— 大促专题位（首页区块 + 专题入口）
{
  id: "…", title: "…", description: "…",
  startsAt: "YYYY-MM-DD", endsAt: "YYYY-MM-DD",   // 活动有效期，渲染与门禁都据此判断
  items: [{ text: "…", linkKey: "…" }],
  disclosure: "affiliate",
  priceCheckedAt: "YYYY-MM-DD"
}
```

约定：`linkKey` 一律取 §14.5 已登记的 `affiliateLinks` key；`productKey` 必须存在于 `products.js`；`reason` 与 `intro` 不得使用绝对化用语；`items.length` 必须恰好 3。

### 15.4 文件级改动（预估）

| # | 文件 | 改动 |
| --- | --- | --- |
| 1 | 新增 `src/content/rankings.js`、`src/content/promos.js` | 内容源，初版空数组（与第 1、3 批骨架策略一致） |
| 2 | [src/config/reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/reviews.js) | `reviewContentTypes` 增 `promo-special`；新增价格时效常量与 today 真源 |
| 3 | [src/services/reviewRenderer.js](file:///e:/自建程序/Check_Tools_Hub_git/src/services/reviewRenderer.js) | 新增 `renderBestPage(rankings)` 与首页区渲染（复用 `.review-card` / `.review-grade` 等既有样式） |
| 4 | [public/index.html](file:///e:/自建程序/Check_Tools_Hub_git/public/index.html) | 新增 `<!-- HOME_REVIEWS_START/END -->` 标记对，位置在 `HOME_ARTICLES` 之前待定 |
| 5 | [scripts/generate-reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/generate-reviews.js#L20-L25) | 增加首页标记注入；需把「未发布就提前 return」的结构改成「未发布时注入空区，但测评页仍不落盘」 |
| 6 | [scripts/check-reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-reviews.js) | 新增 `checkRankings()`、`checkPromos()`、`checkPriceFreshness()`，以及「未发布时首页无 `/reviews` 链接」断言 |
| 7 | [scripts/check-home-priority.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-home-priority.js#L56) | **本批确认无需改动**：未发布态首页可见内容与 sitemap 完全不变（只多出空标记对），首页 lastmod 维持 `2026-08-31`，硬断言原样通过 |
| 8 | [scripts/preflight.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/preflight.js#L19-L31) | requiredFiles 登记新增源文件 |
| 9 | [public/assets/styles.css](file:///e:/自建程序/Check_Tools_Hub_git/public/assets/styles.css) | 排行页与首页测评区样式 |
| 10 | 埋点 | 渲染层补 `data-event` 钩子（栏目曝光、排行条目点击、大促位点击） |

### 15.5 验收标准

1. `REVIEWS_PUBLISHED=false` 时：`/reviews/best/` 不注册路由；首页标记区为空且整页不含任何 `/reviews` 链接；`reviews:check`、`npm run check`、`preflight` 三连全绿。
2. 置 `true` 且内容非空时：排行页与首页两区正确渲染，所有链接可解析到已登记 key。
3. 价格核对日期超过 90 天时门禁失败（用临时 fixture 验证可触发，验后清理）。
4. 大促专题在 `endsAt` 之后不再渲染，不残留死链。
5. 桌面与手机端无横向溢出（沿用第 3 批的无头 Chrome + CDP 量测方法，见 §13.5 第 4 条）。

### 15.6 风险

1. **首页是最敏感的页面**：`check-home-priority.js` 有 6 项硬断言，且首页是 SEO 主入口。任何注入都应先跑 `home:priority` 与 `preflight`，再动 sitemap。
2. **排行页的「客观感」风险**：Top 3 天然带比较暗示，而我们的证据是「资料整理」级（`isRealTest: false`）。必须显式公开评选维度，并写清哪些是官方公开事实、哪些是编辑判断，否则与 §5「不做泛品类导购」冲突。
3. **大促时效与静态站天然矛盾**：静态产物不会自己失效，没有门禁兜底，过期活动位会一直在线。
4. **today 真源一旦引入，`npm run check` 变成时间相关**：今天绿不代表三个月后绿。这是刻意的（强制复核），但必须在文档与交接说明里写清楚，否则会被当成偶发失败排查。

### 15.7 实施记录与验收结果（2026-09-29）

**落地清单**（§15.4 的 10 项全部完成，其中第 7 项按确认口径「无需改动」）：

1. 新增 [src/content/rankings.js](file:///e:/自建程序/Check_Tools_Hub_git/src/content/rankings.js) 与 [src/content/promos.js](file:///e:/自建程序/Check_Tools_Hub_git/src/content/promos.js)：空数组骨架 + 完整契约注释（字段、日期格式、`items.length === 3`、linkKey/productKey 归属）。
2. [src/config/reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/reviews.js)：`reviewContentTypes` 增 `promo-special`（`canClaimTested: false`）；新增 `getToday()`（`TOOLSBAR_TODAY` 可注入固定基准日，供测试）、`PRICE_FRESHNESS_DAYS = 90`、`getDateAgeInDays`、`isPriceCheckStale`、`isPromoActive`；新增 `reviewBestCopy` 与 `reviewHomeCopy` 两套固定文案；`getReviewRoutes()` 增 `/reviews/best` → `reviews/best.html`（仍在发布开关之内）。
3. [src/services/reviewRenderer.js](file:///e:/自建程序/Check_Tools_Hub_git/src/services/reviewRenderer.js)：新增 `renderBestPage(rankings)`（页内按分类分区块、`review-best-count`「本类精选 N 款」、`.review-best-criteria` 显式公开评选维度、`/go/{linkKey}` + `rel="sponsored noopener"` + `data-event="review_ranking_click"`、常显 `.review-price-note` 价格核对时间；空数据时 `.review-empty`）；新增 `renderHomeReviewSection({ reviews, compares, rankings, promos })`（`REVIEWS_PUBLISHED=false` 直接返回 `""`；合并 reviews+compares 按 `updatedAt` 倒序取 3 卡；`isPromoActive` 命中时渲染 `.home-review-promo` 大促卡，披露标签「广告」、`data-event="review_promo_click"`；区曝光 `data-event="review_home_impression"`）；`renderReviewIndex()` 在精选区头注入 `/reviews/best` 入口（`rankings` 非空时才渲染）。
4. [public/index.html](file:///e:/自建程序/Check_Tools_Hub_git/public/index.html)：在 `HOME_ARTICLES` 之前插入 `<!-- HOME_REVIEWS_START -->` / `<!-- HOME_REVIEWS_END -->`（最终 diff 仅 3 行）。
5. [scripts/generate-reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/generate-reviews.js)：结构由「未发布即 return」改为「先注入首页标记区，再 return 不落盘」；新增 `updateHomeReviewSection()` 就地替换标记（幂等，无变化不写盘）；pages 增 `reviews/best.html`。
6. [scripts/check-reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-reviews.js)：新增 `checkRankings()`（slug 唯一/不占保留路径、必填字段、`criteria.length >= 2`、`items.length === 3`、productKey 在产品库且不重复、reason/priceNote/linkKey 必填）、`checkPromos()`（id 唯一、`endsAt >= startsAt`、disclosure 命中且 `isCommercial`、items 非空、linkKey 校验）、`checkPriceFreshness()`（汇总 reviews/compares/rankings/promos 的 `priceCheckedAt`，超 90 天即失败）、`checkHomeReviewSection()`（两标记存在；`!REVIEWS_PUBLISHED` 时首页不得出现任何 `href="/reviews..."`）；重构 `checkAffiliateLink()` 统一 https + 白名单 + active + 已登记校验。
7. [scripts/check-home-priority.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-home-priority.js)：**未改动**（见 §15.4 第 7 行确认口径）。
8. [scripts/preflight.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/preflight.js)：requiredFiles 增 `src/content/rankings.js`、`src/content/promos.js`。
9. [public/assets/styles.css](file:///e:/自建程序/Check_Tools_Hub_git/public/assets/styles.css)：新增 `.review-best-*` 排行页全套与 `.home-reviews`、`.home-review-promo`、`.home-review-promo-actions`，含 760px 断点响应式（best item 按钮换行满宽）；沿用第 3 批「版本号不随本批改动」的做法。
10. 埋点：`review_home_impression`（首页测评区曝光）、`review_ranking_click`（排行条目点击）、`review_promo_click`（大促位点击）。

**验收结果**（对应 §15.5 五条标准）：

1. ✅ 未发布态：`npm run reviews:check` 全绿，通过日志「0 review(s), 2 compare pair(s), 0 ranking category(ies), 0 promo(s), 未发布（骨架阶段）」；`npm run reviews` 输出「Homepage review section is empty」且不落盘，index.html 幂等不变（3 行标记 diff）；`npm run check` 14 连跑全绿；`npm run preflight` 全绿；`npm run home:priority` 原样通过。
2. ✅ 发布态正向（临时 fixture 验证后清理）：置 `REVIEWS_PUBLISHED=true` + fixture 排行分类/大促条目后，`tmp-verify-batch4` 13 项断言全 true（含 `rel="sponsored noopener"`、`/go/` 链接、本类评选维度、「本类精选 3 款」、价格核对时间、首页两区渲染与三个 data-event、栏目首页 `/reviews/best` 入口）。
3. ✅ 价格时效门禁可触发：`TOOLSBAR_TODAY=2027-03-01` 时对 2 组对比页 + 排行分类 + 大促各报 153 天超 90 天，`reviews:check` 失败；验后 fixture 已清理，时效归零。
4. ✅ 大促过期不渲染：`TOOLSBAR_TODAY=2026-12-01`（fixture `endsAt=2026-10-31`）时大促卡不渲染，`/go` 链接数为 0，无死链。
5. ✅ 无横向溢出：无头 Chrome + CDP（视口 1425×900 与 390×844）量 `/` 与 `/reviews/best`，`scrollWidth <= innerWidth`；promo 卡宽 1160/362，best item 宽 1106/326、手机高 254（按钮换行满宽）。另以 `/articles`（本批未改动的既有页）作对照，确认既有整站 `menu-panel` 溢出清单与改动前完全一致，非本批引入。

**负向验证回放**（未发布态新断言确实可触发，验后已清理）：

- 把 `REVIEWS_PUBLISHED` 改回 `false` 但保留 published 态残留产物（`public/reviews.html`、`public/reviews/`、首页已注入内容）时，`npm run reviews:check` 如期失败，两条新断言均命中：
  - `REVIEWS_PUBLISHED 为 false，但 public/ 中已存在测评产物：public\reviews.html, public\reviews\method.html, ...`
  - `REVIEWS_PUBLISHED 为 false，但首页出现了测评链接（骨架期是死链）：/reviews, /reviews/best, ...`

**清理后 git 状态**：仅预期文件变更——7 个修改文件（styles.css、index.html、check-reviews.js、generate-reviews.js、preflight.js、reviews.js、reviewRenderer.js）+ 2 个新增（rankings.js、promos.js 骨架）。临时产物（`public/reviews.html`、`public/reviews/`、两个 `scripts/tmp-*.js`）已全部删除，无残留。

## 16. 第 5 批详细实施清单（2026-09-29 规划）：分类精选内容填充

**范围**：把 `/reviews/best` 的 3 个分类从空骨架填成真实内容（[src/content/rankings.js](file:///e:/自建程序/Check_Tools_Hub_git/src/content/rankings.js)），并按需补登记返佣链接、调整「每类款数」口径。
**状态**：**已完成并验收（2026-09-29）**。三分类共录入 7 条内容（入门轻量服务器 3 / 对象存储 2 / 自助建站与页面生成 2），门禁三连全绿，目视复验通过；`REVIEWS_PUBLISHED` 仍为 `false`，对外不可见。本批是 §15 的能力落地批——§15 只建了空骨架，内容为零。

### 16.1 五个实现级发现（核对已登记链接与代码后得出）

1. **已登记返佣 key 覆盖不住「3 类 × 3 款」。** 按 §14.5 的 13 条 key 逐类点数，与三类相关的只有：**入门轻量服务器 3 条**（`aliyun_lighthouse` / `tencent-cn_lighthouse` / `aliyun_ecs`）、**对象存储 2 条**（`aliyun_oss` / `tencent-cn_cos`）、**SSL 证书 1 条**（`aliyun_ssl`）。→ 对象存储差 1 条、SSL 差 2 条，「3 类 × 3 款」在现有链接下不成立。
2. **门禁与页面文案双重写死「3」。** [checkRankings](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-reviews.js#L381) 要求 `items.length !== 3` 即失败；页面固定文案 [reviewBestCopy.summary](file:///e:/自建程序/Check_Tools_Hub_git/src/config/reviews.js#L297) 写「每个分类只列 3 款」。→ 不补链接就必须同时改门禁与文案，属契约变更，不能悄悄放宽。
3. **产品库里的同产品多条目不是可用链接。** [products.js](file:///e:/自建程序/Check_Tools_Hub_git/src/content/products.js#L4607) 存在 `aliyun_oss-2/3/4`、`aliyun_lighthouse-2` 等条目，它们是推广信息表的原始行，**不是 `affiliateLinks` 条目**；而 `linkKey` 必须命中 `affiliateLinks` 且 `status: "active"`，所以不能拿这些条目凑第三款。
4. **编号口径与 §11.8 冲突。** §11.8 把「第 5 批」定义为「域名解析结果页分支化推荐（跨模块、最敏感）」；本次是内容批次。需要一个明确的编号口径，否则文档日后对不上。
5. **内容落盘 ≠ 内容可见。** `REVIEWS_PUBLISHED=false` 时 `getReviewRoutes()` 返回空、`/reviews/best` 不注册路由、首页不注入测评区。→ 只填 `rankings.js` 不改开关，线上与浏览器里完全看不到变化。

### 16.2 待决策（实施前需确认）

> **已确认（2026-09-29）**：决策 1–7 全部采纳「推荐方案」列，实施严格按该口径执行：
> 1. 款数放宽为 **2–3 款**，三分类照做；
> 2. 门禁与页面文案**同步放宽**；
> 3. 本批**保持 `REVIEWS_PUBLISHED=false`**，只落内容，发布单独作为下一批；
> 4. 本批命名为**「第 5 批（内容批）」**，§11.8 原第 5 批顺延为第 6 批；
> 5. 价格数字**沿用 §13.7 对比页口径**（只写已核对的公开数字 + `priceCheckedAt`）；
> 6. **第 3 类由「SSL 证书」改为「自助建站与页面生成」**（`slug: site-building`）；
> 7. 建站类**先落 2 款**（阿里云万小智3.0 + 秒悟），腾讯云款因停售剔除；日后若取得「云官网 AI 建站」推广链接再补第 3 款。
>
> **两次追加决策（实施中触发，均已确认，记录在案）**：
> - **否决「用产品页裸链代替返佣链接」**。用户提问「腾讯云 CPS 没有找到关于 SSL 的推广，可以用产品页裸链 `https://cloud.tencent.com/product/ssl` 代替吗」。结论是**不能**：`affiliateLinks` 是合作链接表，渲染层固定输出 `/go/{key}/` 并带 `rel="sponsored noopener"` 与「本文包含推广链接」披露文案，把非返佣的产品页登记进去会造成**披露不实**，`/go/` 的跳转语义也随之失真。→ 改为换第 3 类内容。
> - **腾讯云网站建设已停售**。官方购买指南标注「网站建设已于 2024-01-31 停止新购」，产品页 `https://cloud.tencent.com/product/wdc` 抓取返回 **404**；腾讯云当前在售的同类产品是「云官网 AI 建站」（`https://cloud.tencent.com/act/pro/imageweb`，抓取正常），但**没有对应的已登记返佣链接**。按「不推荐已停售产品」处理，建站类**剔除腾讯云款**，先落 2 款。
> - ~~**残留待办（本批不动）**：`tencent-cn_wdc`（CPS `redirect=2497`）登记的是「网站建设」推广位，而该产品已停售（跳转链接抓取失败，未能确认落地页）。是否将其改为 `status: "paused"` 需另行决策；本批未改动 `affiliateLinks.js`。~~ **已处理（2026-09-30）**：该 key 已置 `status: "paused"`，详见 §19。

| # | 决策项 | 推荐方案 | 理由 / 备选 |
| --- | --- | --- | --- |
| 1 | 每类款数口径 | **放宽为「2–3 款」**：入门轻量服务器 3 款、对象存储 2 款、SSL 证书 2 款（需补 1 条腾讯云 SSL 返佣链接） | 「精选」的本质是公开维度 + 编辑取舍，不是凑满 3 个；2 款仍可横向比较。备选：首期只做 2 类（轻量 3 + 对象存储 2），SSL 暂缓到有第二条链接 |
| 2 | 门禁与文案同步 | **同步放宽**：`checkRankings` 的 `items.length` 由「恰好 3」改为「2–3」；`reviewBestCopy.summary` 由「每个分类只列 3 款」改为「每个分类只列 2–3 款」 | 门禁与页面文案必须与数据口径一致，否则要么门禁拦死内容、要么页面写错数字。备选：维持严格 3 款，等链接补齐再一次性上 |
| 3 | 是否本批开启发布 | **保持 `REVIEWS_PUBLISHED=false`**，本批只落内容并过门禁；发布单独作为下一批（含 sitemap 重算、首页注入复核、全站预演） | 发布是不可逆的对外动作，且 §11.6/§12 要求发布前 A/D 阶段输入齐备（我们仍无自购实测记录，全部为「基于公开资料整理」级）；把「落内容」与「对线上可见」拆开，风险可控。备选：本批一并开启 |
| 4 | 编号口径 | **本批命名为「第 5 批（内容批）」**，§11.8 原列的第 5 批（域名解析结果页分支化推荐）顺延为第 6 批，并在 §11.8 就地注明 | 让文档顺序与实施顺序一致，避免「第 5 批」指代两个不同工作。备选：保持 §11.8 编号，本批记为「第 4.1 批」 |
| 5 | 价格数字口径 | **沿用 §13.7 对比页口径**：只写已与官方页面核对过的公开数字（如腾讯云轻量产品页标注的 45 元/月、459 元/年），并保留 `priceCheckedAt`；核对不到的一律写「以官方页面为准」 | 与已上线对比页的表述保持一致，读者不会看到两套口径。备选：排行页一律不写数字，只给维度 |

> 注：上表是**决策前**记录的原始推荐口径，其中第 1 行的「SSL 证书 2 款」在执行时已按上述追加决策改为「自助建站与页面生成 2 款」。**最终录入款数：入门轻量服务器 3 / 对象存储 2 / 自助建站与页面生成 2。**

### 16.3 内容口径（增量，沿用 §13.7 已确立的录入口径）

- `isRealTest` 语义在此不适用（排行分类没有该字段），但**结论必须与「资料整理级」一致**：不得宣称实测、不得给性能排名。
- `reason` 与 `intro` 不得出现绝对化用语（门禁扫描 `最好/最佳/第一/No.1/最强/顶级/极致/…`）；「第一年」必须写「首年」。
- `criteria` 至少 2 条且全部公开；`priceNote` 只描述计费口径，不写返佣比例（门禁扫描「百分比 + 佣金/返利/封顶/关联周期」同行）。
- `linkKey` 必须命中 `affiliateLinks` 且 `status: "active"`；新增链接须实测可达（HTTP 200、最终域名命中 `allowedOutboundHosts`）后才可置 active。
- `priceCheckedAt` 用实际核对日；一经录入即开始 90 天倒计时，`getToday()` 是唯一基准。

### 16.4 文件级改动（实际）

实际改动 **4 个文件**（第 4 批只落了空骨架与能力层，款数口径的放宽随本批一并落地）：

| # | 文件 | 改动 | 状态 |
| --- | --- | --- | --- |
| 1 | [src/content/rankings.js](file:///e:/自建程序/Check_Tools_Hub_git/src/content/rankings.js) | 由空骨架填充为 3 分类 7 条真实内容（本批主体），并更新文件顶部契约与内容口径注释 | 已改 |
| 2 | [scripts/check-reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-reviews.js#L380-L386) | `items.length !== 3` 放宽为「2–3」，并补款数口径注释 | 已改（本批） |
| 3 | [src/config/reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/reviews.js#L297) | `reviewBestCopy.summary` 由「每个分类只列 3 款」改为「每个分类只列 2–3 款」 | 已改（本批） |
| 4 | [docs/product-review-module-plan.md](file:///e:/自建程序/Check_Tools_Hub_git/docs/product-review-module-plan.md) | §11.8 编号注明 + §16 规划与结果回填 | 已改 |
| — | [src/config/affiliateLinks.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/affiliateLinks.js) | **未改动**：换类后不再需要 SSL 的第二条链接；7 条 `linkKey` 全部命中既有 13 条已登记 key | 只读 |
| — | [public/assets/styles.css](file:///e:/自建程序/Check_Tools_Hub_git/public/assets/styles.css) | **未改动**：目视复验确认 2 款分类的卡片宽度与 3 款分类一致（均 754px 桌面 / 296px 窄屏），无需处理 | 只读 |

### 16.5 验收标准与结果

| # | 验收标准 | 结果 |
| --- | --- | --- |
| 1 | `npm run reviews:check` / `npm run check` / `npm run preflight` 三连全绿（新内容通过 `checkRankings` 与 `checkPriceFreshness`） | ✅ `reviews:check` 输出 `0 review(s), 2 compare pair(s), 3 ranking category(ies), 0 promo(s), 未发布`；`check` 14 项全过；`preflight` 通过 |
| 2 | 临时置 `REVIEWS_PUBLISHED=true` 渲染，目视复验排行页各分类区块与移动端排版（`scrollWidth <= innerWidth`）；验后还原开关与产物 | ✅ 三分类区块、导语、`criteria`、条目卡（入选理由 + 价格口径）均正常；款数文案实测为「本类精选 3 款 / 2 款 / 2 款」；2 款分类卡片桌面 754px、窄屏 296px，与 3 款分类一致，无塌陷/拉伸/文字溢出；窄屏 `scrollWidth 848 <= innerWidth 863`，无横向溢出 |
| 3 | 所有 `/go/` 链接命中已登记 key，渲染含 `rel="sponsored noopener"` | ✅ 7 条 `linkKey` 全部命中 `affiliateLinks` 且 `status: "active"`，渲染层固定输出 `/go/{key}/` + `rel="sponsored noopener"` |
| 4 | 禁用词扫描与敏感数字扫描不报错；`TOOLSBAR_TODAY` 注入下 90 天时效对新增 `priceCheckedAt` 行为正确 | ✅ 无禁用词/敏感数字命中；`priceCheckedAt` 全部为 `2026-09-29`，在 90 天内 |

**未发布态回归**：复验把开关还原为 `false` 后，`REVIEWS_PUBLISHED 为 false 但 public/ 中存在测评产物` 断言如期命中（残留 `public/reviews.html`、`public/reviews/`），清理后恢复全绿；首页无任何 `/reviews` 链接（`grep` 零命中），`git status` 仅 4 个预期文件变更。

**遗留**：本批未开启发布。`/reviews/best` 的内容目前只在内存渲染中可见，浏览器与线上仍不可访问，需由发布批处理（见 §16.6 第 4 条）。

### 16.6 风险

1. **入选理由的主观性**：排行页的「客观感」依赖公开维度是否真的可核对（§15.6 第 2 条）；本批每条 `reason` 都要能追到官方页面或已上线对比页的对应行。
2. **90 天倒计时即刻生效**：`priceCheckedAt` 一录入，`npm run check` 就变成时间相关（§15.6 第 4 条）；三分类的 `priceCheckedAt` 均为 `2026-09-29`，**约 2026-12-28 后门禁将转红**，需在此之前复核价格并更新该字段。
3. ~~**2 款分类的说服力偏弱**（对象存储、自助建站）：已在各自 `intro` 里写明选取范围，避免读者误读为全市场结论；后续若补到可用返佣链接，再扩到 3 款。~~ **部分已处理（2026-09-30）**：自助建站类已扩到 3 款（补腾讯云 `tencent-cn_imageweb`，见 §20）；对象存储类仍为 2 款。
4. **内容已落但对外不可见**：`REVIEWS_PUBLISHED=false` 下这批内容没有任何线上效果。发布批需要一并处理：开关切换、`npm run sitemap` 重算、首页注入复核、`public/reviews*` 产物生成与预检。
5. ~~**`tencent-cn_wdc` 指向已停售产品**：该 key 目前仍是 `active`，虽未被本批内容引用，但其他位置若引用会导向停售产品；建议在发布批或单独一批中确认是否置 `paused`。~~ **已处理（2026-09-30）**：置 `paused`，`/go/tencent-cn_wdc` 改为渲染「推广位维护中」页，不再 302 到停售产品（§19）。

### 16.7 下一步（建议）

> **发布批的前置阻塞（2026-09-29 实测确认）**：把 `REVIEWS_PUBLISHED` 置 `true` 后 `node scripts/check-reviews.js` 立即失败：
> `REVIEWS_PUBLISHED 已开启，但没有任何测评内容。发布前必须有真实测试记录。`
> 原因是 `src/content/reviews.js` 的详情页数组为**空**（`const reviews = [];`），而 [checkPublishGate](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-reviews.js#L74-L77) 刻意要求发布态下**至少 1 篇详情页**。本批只填了排行页（`rankings.js`）与既有 2 组对比页，**不足以开启发布**。验证后开关已还原，未产生任何 `public/` 产物。
>
> **已解除（2026-09-29）**：补入首篇详情页 [src/content/reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/src/content/reviews.js)（slug `tencent-cloud-lighthouse`；`contentType: "selection-guide"`、`isRealTest: false`；4 段正文 / 3 条 FAQ / 7 行官方来源证据 / 1 条返佣链接 `tencent-cn_lighthouse`）。复验：置 `true` 后 `reviews:check` 输出 `1 review(s), 2 compare pair(s), 3 ranking category(ies), 已发布` 并通过；还原 `false` 后 `check`（14 项）与 `preflight` 全绿，无 `public/` 残留。**发布批现在具备执行条件。**

按优先级：

1. ~~**解除发布阻塞（必须先做）**~~ **已完成（2026-09-29）**：采用推荐方案——补了 1 篇真实测评详情页（`tencent-cloud-lighthouse`），未放宽 `checkPublishGate`。原本的备选「放宽发布门禁」已不再需要。
2. **发布批**：开关切换、`npm run sitemap` 重算、首页注入复核、`public/reviews*` 产物生成与 `npm run check` / `preflight` 全绿。
3. ~~**补建站类第 3 款**：从腾讯云 CPS 后台取「云官网 AI 建站」推广链接，实测可达后登记；建站类即从 2 款扩到 3 款（跨厂商）。~~ **已完成（2026-09-30）**：见 §20。
4. **扩分类**：运维/数据库等品类若已有可用链接，可新增第 4 个分类。
5. ~~**`tencent-cn_wdc` 状态清理**：确认停售后置 `paused`。~~ **已完成（2026-09-30）**：见 §19。

## 17. 第 7 批（发布批）实施与验收（2026-09-29）

**目标**：把第 4–6 批建成的测评能力与内容对外公开——此前 `REVIEWS_PUBLISHED=false`，浏览器与线上均不可见。
**前置**：第 5 批遗留的发布阻塞已由首篇详情页解除（见 §16.7）。

### 17.1 实施步骤

1. [src/config/reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/reviews.js#L12)：`REVIEWS_PUBLISHED` 由 `false` 改为 `true`。
2. `npm run reviews`：生成 `public/reviews.html`、`public/reviews/method.html`、`public/reviews/best.html`、1 篇详情页、2 组对比页，并注入首页测评区。
3. `npm run sitemap`：重算 `public/sitemap.xml`，新增 6 条测评 URL——`/reviews`、`/reviews/method`、`/reviews/best`、`/reviews/tencent-cloud-lighthouse`、`/reviews/compare/aliyun-swas-vs-tencent-lighthouse`、`/reviews/compare/aliyun-oss-vs-tencent-cos`。

### 17.2 验收结果

| # | 检查项 | 结果 |
| --- | --- | --- |
| 1 | `npm run reviews:check` | ✅ `1 review(s), 2 compare pair(s), 3 ranking category(ies), 0 promo(s), 已发布` |
| 2 | `npm run check`（14 项） | ✅ 全过（含 `check-reviews`） |
| 3 | `npm run preflight` | ✅ 通过 |
| 4 | 详情页渲染完整性 | ✅ 9 个区块（30 秒结论 / 适用与不适用 / 4 段正文 / 测试条件 / 替代方案 / 常见问题）、9 条目录项、证据表 7 行且来源列全部为「官方宣称」、3 条 FAQ（首条默认展开）、价格核对时间文案正确 |
| 5 | 商业链接与披露 | ✅ 详情页 1 条 `/go/tencent-cn_lighthouse`，`rel="sponsored noopener"`；正文含「基于公开资料整理」分级说明 |
| 6 | 禁用词扫描 | ✅ 对整页 `innerText` 匹配 `最好/最佳/第一/最强/顶级/极致/唯一/100%/永久/绝对/史上最`，**无命中** |
| 7 | 移动端（390px）无横向溢出 | ✅ 详情页 `scrollWidth 848 <= innerWidth 863` |
| 8 | 首页测评区 | ✅ 注入成功，含 `/reviews`、`/reviews/best`、1 篇详情页与 2 组对比页链接 |

### 17.3 附带发现（与本批无关的既有漂移）

`npm run sitemap` 会先执行 `npm run articles`，本次重跑暴露出 **7 篇文章页各 1 行的陈旧内容**：`/tools/ip-lookup` 的工具描述在 [toolsSeo.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/toolsSeo.js) 已更新，但 `public/articles/*.html` 仍是旧文案。重跑生成器即刷新为当前口径，属生成物与源文件的正常对齐，非本批引入的错误。

### 17.4 遗留与风险

1. **90 天时效**：全部 `priceCheckedAt` 为 `2026-09-29`，约 **2026-12-28** 后 `npm run check` 将转红（§16.6 第 2 条）。
2. **内容仍偏薄**：发布态下仅 1 篇详情页 + 2 组对比页 + 3 个排行分类；建议按 §16.7 第 3–4 条继续补内容。
3. ~~**`tencent-cn_wdc` 仍为 `active`**：对应产品已停售，未被任何内容引用，但建议清理（§16.6 第 5 条）。~~ **已处理（2026-09-30）**：置 `paused`，见 §19。
4. **回滚方式**：把 `REVIEWS_PUBLISHED` 改回 `false` 并重跑 `npm run reviews`，同时**必须删除 `public/reviews.html` 与 `public/reviews/`**，否则 `checkPublishGate` 会按「未发布态残留产物」报错（第 5 批已验证过该断言可触发）。
5. **线上仍是旧版本，且自动部署通道不可用（2026-09-29 抽查结论）**：
   - `https://toolsbar.cn/healthz` 返回 `version: 6ec4023`（2026-09-12 的 `fix: adjust homepage and smoke test`），**落后当前 21 个提交**；`/reviews`、`/reviews/tencent-cloud-lighthouse`、`/go/tencent-cn_lighthouse` 线上均为 **404**。即本批内容**尚未上线**。
   - [.github/workflows/deploy.yml](file:///e:/自建程序/Check_Tools_Hub_git/.github/workflows/deploy.yml) 为**手动触发**（`workflow_dispatch`），推送不会部署；且该 workflow 历史上仅运行 2 次（2026-07-20 / 2026-08-12），**两次均失败**，最近一次卡在 `Prepare SSH` 步骤——即 `DEPLOY_SSH_KEY` / `DEPLOY_KNOWN_HOSTS` 等 secrets 未配置。**点击 Run workflow 也不会成功**，需先补齐 secrets（另需 `DEPLOY_HOST` / `DEPLOY_USER` 与 `production` environment）。
   - 生产环境是 Node 服务（`/healthz` 返回 JSON 与 version），因此 `/go/{key}` 动态路由上线后可用——已在本地 `node server.js` 验证：`/go/tencent-cn_lighthouse`（含/不含尾斜杠）302 到带 `cps_key` 的正确链接，未登记 key 返回 200 维护页而非 404，`/reviews` 三个路由 200。**不存在「静态托管导致推广链接 404」的风险。**

## 18. 发布链路诊断（2026-09-29）

**仓库里写明的预期流程**（见 [deploy/README.md](file:///e:/自建程序/Check_Tools_Hub_git/deploy/README.md) 与 [scripts/ship.ps1](file:///e:/自建程序/Check_Tools_Hub_git/scripts/ship.ps1)）：
`npm run release "msg"` → 跑 preflight + check → commit → `git push origin main` → GitHub Actions `Test and deploy production`（SSH 上传 + PM2 原子发布）→ 轮询 `/healthz` 直到 `version` 等于本次 SHA。

**关于上面这套自动流程的实际状态：它从未被启用过（下表为证据），因此不能作为发布依据。** 四条证据如下：

| # | 事实 | 影响 |
| --- | --- | --- |
| 1 | [deploy.yml](file:///e:/自建程序/Check_Tools_Hub_git/.github/workflows/deploy.yml#L3-L4) 只有 `workflow_dispatch`，**没有 `push` 触发** | `ship.ps1` 推送到 main 后不会启动部署，脚本会等到 900 秒超时抛错 |
| 2 | `production` environment 与仓库级 secrets / variables **全部为空**（`gh secret list` / `gh variable list` 均无输出） | 即使手动 Run workflow 也会卡在 `Prepare SSH`（`test -n "$DEPLOY_SSH_KEY"` 判空失败），其后 6 步全部 skipped |
| 3 | [ship.ps1](file:///e:/自建程序/Check_Tools_Hub_git/scripts/ship.ps1#L48-L59) 要求当前分支必须是 `main`（`DEPLOY_BRANCH` 默认 main） | 当前分支 `codex/tool-platform` 会被直接拒绝；且 `main` 停在 `d1895d3`（2026-07-26），**落后本分支 57 个提交**，完全没有测评模块 |
| 4 | 线上 `/healthz` 报 `6ec4023`（2026-09-12），但该 workflow 历史上只有 2 次运行（2026-07-20 / 2026-08-12，**均失败**） | 该版本**不是通过 Actions 上线的**，说明 9 月那次是手动部署，具体路径未记录在仓库中 |

### 18.1 实际发布通道（2026-09-29 用户确认）

本项目的真实做法**不是**上面那套自动流程，而是：

1. 本地把代码 `git push` 到 `codex/tool-platform`；
2. 登录**宝塔面板终端**，在线上目录手动执行部署命令（拉取代码 → 安装依赖 → 跑门禁 → 重启 PM2），并自行验证结果。

因此 Actions workflow、`scripts/ship.ps1`、`deploy/deploy.sh`（`/srv/toolsbar` 原子发布）属于**未启用的另一套方案**，本项目中可视为冗余；§18 表格里的四条「断点」只是它从未被启用的表现，**不代表发布能力缺失**。

线上真实结构以 [README.md 的大陆服务器部署流程](file:///e:/自建程序/Check_Tools_Hub_git/README.md#L105-L179) 为准：目录 `/www/wwwroot/toolsbar` + PM2（[ecosystem.config.cjs](file:///e:/自建程序/Check_Tools_Hub_git/ecosystem.config.cjs)，进程名 `toolsbar`，绑定端口 3000）。`server.js` 在 `APP_VERSION` 为空时会回退到发布目录的 SHA，因此 `/healthz` 返回的 `version` 就等于线上目录的 git HEAD——这正是校验「有没有真正上线」的可靠依据。

**已固化（2026-09-29）**：宝塔终端那条部署命令已落成仓库脚本 [deploy/release.sh](file:///e:/自建程序/Check_Tools_Hub_git/deploy/release.sh)，安装与用法见 [deploy/README.md](file:///e:/自建程序/Check_Tools_Hub_git/deploy/README.md) 的「实际发布方式（宝塔终端，手动一行）」。安装 `install -m 755 /www/wwwroot/toolsbar/deploy/release.sh /root/deploy-toolsbar.sh`，日常发布 `bash /root/deploy-toolsbar.sh`。固化时修正了原命令的三处问题：① `set -e` 原先放在门禁之后，门禁失败仍会切换软链上线——脚本改为开头即 `set -euo pipefail`；② 三条 `curl -I` 的反引号在 bash 中是命令替换、会导致校验静默失败——脚本改为双引号；③ 新增旧 release/backup 清理（默认保留最近 3 个，`--keep` 可调）与 healthz 的 commit SHA 断言，并在结尾打印回滚命令。日常发布仍为手动一行，稳定一段时间后再评估转为自动发布（服务器侧 cron 轮询为推荐路线）。

**首次实机验证（2026-09-30）**：用该脚本完成第一次发布，8 步全部通过——克隆 `6bf87c0` 到 `toolsbar_release_20260930_101231` → 复制 `.env` 与预建 `logs/` → 装依赖 → 门禁 `preflight` / `check`（含 `Smoke test passed` 与 `Review module check passed: 1 review(s), 2 compare pair(s), 3 ranking category(ies), 0 promo(s), 已发布`）→ 切换软链并重启 PM2（`toolsbar` online，同机 `zjz-api` 不受影响）→ healthz 断言通过 → 清理历史 release/backup、保留最近 3 个。线上 `/healthz` 的 `version` 为 `6bf87c0184778ac701c6d3b1311ea6a90114d5a2`，与本机、远端 HEAD 完全一致；`/`、`/articles`、`/sitemap.xml`、`/reviews`、`/ads.txt` 均 200；脚本结尾未提示「脚本已更新」，说明新 release 内脚本与 `/root` 版本一致。引导安装时若提交尚未 push，`install` 会报 `cannot stat ... deploy/release.sh`，需先 push 再用临时克隆取出脚本（步骤见 [deploy/README.md](file:///e:/自建程序/Check_Tools_Hub_git/deploy/README.md)）。

**结论**：本批内容已于 2026-09-29 上线（release 目录 `/www/wwwroot/toolsbar_release_20260929_211913`），线上 `/healthz` 的 `version` 为 `43abcd0`。上线只需在宝塔终端手动执行部署命令，**不需要任何 GitHub secrets**。

### 18.2 上线验收（2026-09-29）

部署完成后从本机对生产站抽查，全部通过：

| 检查 | 结果 |
| --- | --- |
| `/healthz` | `version: 43abcd07fac70fae78085be36a5343c75699b797`（= 本次 HEAD `43abcd0`） |
| `/reviews`、`/reviews/best`、`/reviews/method`、详情页、2 组对比页 | 全部 **200**（部署前均为 404） |
| `/go/tencent-cn_lighthouse` | **302** → 腾讯云 CPS 链接（含 `cps_key`） |
| `sitemap.xml` | 含 6 条 `/reviews` URL |
| 详情页内容 | `rel="sponsored noopener"` 1 处、`/go/` 链接 1 条、证据表来源为「官方宣称」、4 处「基于公开资料整理」分级说明 |
| 禁用词扫描 | **去脚本后无命中**（注意事项见下） |
| 首页测评区 | 8 条 `/reviews` 链接（导航 + 卡片），0 条 `/go/` 链接 |

**验收注意事项（重要）**：直接对整页 HTML 做禁用词子串匹配会**误报**。页面内联了全站工具搜索索引 JSON，其中 UUID 生成器的关键词含「唯一标识符」，会命中禁用词清单里的「唯一」——这是站点级的既有文案（所有页面都有），**不是测评内容引入的问题**，无需处理。正确做法是先剥离 `<script>...</script>` 再扫描，剥离后本页无命中。日后编写自动校验时需注意这一点。

## 19. 无效返佣 key 下架（2026-09-30）

**背景**：`tencent-cn_wdc` 登记的是腾讯云「网站建设」推广位，该产品已于 2024-01-31 停止新购、产品页 404、跳转链接抓取失败无法确认落地页（§16.2 追加决策）。该 key 未被任何已发布内容引用，但保持 `active` 意味着一旦被引用就会导向停售产品，是 §16.6 第 5 条的遗留项。

**改动**：[affiliateLinks.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/affiliateLinks.js#L100-L105) 中该条 `status` 由 `active` 改为 `paused`，`lastCheckedAt` 更新为 `2026-09-30`，`note` 记录停售事实与决策日期。未新增或删除任何 key，其他条目未动。

**效果**：`/go/tencent-cn_wdc` 由 302 改为渲染「推广位维护中」页（不跳转、也不 404）。因该 key 未被任何内容引用，重跑 `npm run reviews` / `npm run sitemap` 后 `public/` 产物**零差异**——`git status` 仅 `affiliateLinks.js` 一处改动。

**验收**：`npm run reviews`、`npm run sitemap`（101 URLs）、`npm run check`（14 项，含 `Review module check passed: 1 review(s), 2 compare pair(s), 3 ranking category(ies), 0 promo(s), 已发布`）全部通过。

## 20. 建站类扩款与产品库同步（2026-09-30）

**目标**：落地 §16.7 第 3 条——自助建站类从 2 款扩到 3 款（跨厂商），顺带把产品库与飞书源表的漂移对齐。

**前置事实**：目标产品「云官网AI建站」（`https://cloud.tencent.com/act/pro/imageweb`）此前**不在产品库**——全库 `imageweb` / `云官网` 零命中，而 `rankings.js` 的 `productKey` 与 `tencent-cn_*` 前缀契约都要求命中产品库。已明确否决「复用 `tencent-cn_cloudpages`」与「手工追加 `products.js` + 改断言」两条旁路，采用**改飞书源表 + 重跑生成器**。

### 20.1 源表改动

在飞书表格《云厂商推广产品信息汇总表》的「腾讯云CPS·国内站返佣产品」子表（`sheet_id 1muOtG`）第 49 行追加：

| 列 | 值 |
| --- | --- |
| 序号 | 48 |
| 产品名称 | 云官网AI建站 |
| 返佣条件/说明 | 客户首购/沉睡客户新购返佣 |
| 佣金比例 | 新客20%-35%（含星级奖励） |
| 官方链接 | `https://cloud.tencent.com/act/pro/imageweb` |

样式与超链接沿用相邻行（微软雅黑 13px、`#BFBFBF` 细边框、左对齐、官方链接列为 `type: link` 富文本），已回读校验。

### 20.2 顺带发现的源表漂移（本次一并吸收）

重跑生成器时 [assertOverrides()](file:///e:/自建程序/Check_Tools_Hub_git/scripts/build-products.js) 与条数断言先后报错，暴露出源表在上次生成之后已被改过三处：

| # | 漂移 | 处理 |
| --- | --- | --- |
| 1 | 阿里云子表**新增「推广链接」第 8 列** | 不参与生成（生成器只读第 7 列 `官方链接`），无影响 |
| 2 | 「数字证书管理服务」官方链接由控制台购买页 `yundun.console…cas_buy` 改为产品页 `/product/ssl-certificate` | 更新 `productKeyOverrides` 的匹配键（三元组含 URL，不改会失配退出）；`aliyun_ssl` key 不变，`products.js` 该行 `officialUrl` 随之更新 |
| 3 | 阿里云子表末尾追加 2 行（「内容分发网络 CDN」「短信服务」，仅填名称/付费类型/官方链接/推广链接，序号与返利类别为空） | 计入产品库；`CDN` 自动 slug 恰为 `cdn`（仍显式锁定），`短信服务` 为纯中文名必须覆盖，否则退化成 `aliyun_item0`；序号已在 §20.6 补齐；返利类别经核验不可得，已回退留空（见 §20.6） |

**产品库条数由 510 增至 513**（阿里云 455 + 腾讯云国内站 48 + 国际站 10）。该结论已向用户确认后按「全量吸收源表现状」执行，未在生成器里加过滤白名单（保持生成器对源表的忠实映射）。

### 20.3 文件级改动

| # | 文件 | 改动 |
| --- | --- | --- |
| 1 | `src/content/products.js` | 重跑生成器：513 条。diff 为 1 行变更（`aliyun_ssl` 链接）+ 3 条新增记录 |
| 2 | [scripts/build-products.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/build-products.js#L12) | `EXPECTED_TOTAL` 510 → 513 |
| 3 | [scripts/check-reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/scripts/check-reviews.js#L36-L37) | `PRODUCT_LIBRARY_COUNT` 510 → 513，注释同步为 455/48/10 |
| 4 | [src/config/productKeyOverrides.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/productKeyOverrides.js) | 更新 SSL 匹配键；新增 `tencent-cn\|云官网AI建站\|…/act/pro/imageweb` → `imageweb`、`aliyun\|内容分发网络 CDN\|…` → `cdn`、`aliyun\|短信服务\|…` → `sms`（共 7 条配置，命中 9 行产品） |
| 5 | [src/config/affiliateLinks.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/affiliateLinks.js) | 新增 `tencent-cn_imageweb`（`active`，`lastCheckedAt: "2026-09-30"`）；同步 `aliyun_ssl` / `aliyun_cdn` / `aliyun_sms` 的 `note`（原先写「产品库无对应条目」已过时） |
| 6 | [src/content/rankings.js](file:///e:/自建程序/Check_Tools_Hub_git/src/content/rankings.js#L72-L98) | `site-building` 补第 3 条（`tencent-cn_imageweb`）；`intro` 「两款」→「三款」并补第三种交付形态；`updatedAt` / `priceCheckedAt` → `2026-09-30` |

### 20.4 内容口径

第 3 条 `reason` / `priceNote` 遵守 §16.3：不宣称实测（`contentType` 语义同「资料整理级」）、无绝对化用语、不写返佣比例；未取到可复核的固定套餐价，故写「以官方页面为准」，仅引用产品页可核对的资源配置（300 万 Token 额度、500 个页面、各 10000 条产品/文章容量、2 核 2G 3M 起可升配、可绑定 5 个域名）。页面中「AI建站快10倍」等宣传语未被引用。

### 20.5 验收结果

| # | 检查项 | 结果 |
| --- | --- | --- |
| 1 | `npm run reviews` / `npm run sitemap` | ✅ 生成 1 篇详情页、2 组对比页、`best.html`；sitemap 101 URLs |
| 2 | `npm run reviews:check` | ✅ `1 review(s), 2 compare pair(s), 3 ranking category(ies), 0 promo(s), 已发布` |
| 3 | `npm run check`（14 项） | ✅ 全过 |
| 4 | `npm run preflight` | ✅ 通过 |
| 5 | `/reviews/best` 渲染 | ✅ 自助建站类含 3 条；新条目输出 `/go/tencent-cn_imageweb` + `rel="sponsored noopener"` |
| 6 | `/go/tencent-cn_imageweb` 跳转 | ✅ 本地起服务实测 **302**，`Location` 为登记的原 CPS 链接（含 `cps_key`） |

**遗留**：`priceCheckedAt` 由 `2026-09-29` 改为 `2026-09-30`，自助建站类的 90 天倒计时顺延至约 2026-12-29；对象存储类仍为 `2026-09-29`（约 2026-12-28）。

### 20.6 源表补充行返利类别：推定 → 核实 → 回退（2026-09-30）

**问题**：§20.2 第 3 条吸收的阿里云补充行（「内容分发网络 CDN」「短信服务」）在源表中 A（序号）/ B（返利类别）/ C（返佣比例）/ D（产品大类）四列为空，导致库内 `category: ""`、`internal.rebateRate: null`，在 §2.1 的类别分档中无法归位。

**经过**：先按「公开规则推定」把 B 列填为「云资源产品」（25%，批注 + 本文档双层留痕）；随后用户要求核实回改，遂逐条核验官方公开来源——**未取得产品级类别，故回退**。

**核验结果（2026-09-30）**：

| 来源 | 结论 |
| --- | --- |
| 《云大使推广可奖励返佣产品明细》（`developer.aliyun.com/article/1526310`，即 `dashi.aliyun.com` 首页「查看返利产品列表」指向页） | 第十节「云资源产品（25%）」与第十一节「云资源其它产品（15%）」两档清单均为**可选中文本表格**（非图片），逐行读出后 **CDN / 内容分发网络 / 短信 / 短信服务 / 云通信 / DCDN 均未出现**。最接近的只有「网络」档的**全站加速（后付费）＝DCDN**、**边缘安全加速 ESA**，及第十一节「企业云服务通信」档的**信息查询服务-通用搜索** |
| 源表同表先例 | 检索 `0VKmke` 全表：`CDN` 仅命中补充行自身（E455/G455/H455）、`短信` 仅命中 E456——**表内无其它 CDN/短信先例** |
| 阿里云帮助中心（云大使推荐返现） | 口径为「未列入清单的产品不参与推广奖励活动」 |
| 云大使后台「推广素材 · 热门素材」 | 确有「短信服务」「CDN 云产品」卡片，但「我的奖励」为**通用文案**「新用户购买获最高 35% 返现」（三张卡一致，含 SSL 证书），**未给产品级返利比例**；个人中心需登录，未取得产品级数据 |

**结论**：**「可推广」（素材库有卡片、能生成关联链接）≠「有返佣」（在返利清单内按比例返现）**。两档官方清单均未列出二者、产品级类别不可得，填 25%（云资源产品）或 20%（Agent-E 类）均属编造，故留空。

**落地改动（回退）**：

| 对象 | 改动 |
| --- | --- |
| 源表 `B455` / `B456` | **清空**（返回空）；单元格批注改为「2026-09-30 核实后清空：官方返利明细第十节（25%）/ 第十一节（15%）两档均未列出；素材库可推广但文案为通用『最高 35%』、无产品级比例；依帮助中心口径类别存疑，暂留空，待后台 / 返利订单实测」 |
| 源表 `A455` / `A456` | 保留序号 454 / 455（§20.2 补入，与本次回退无关） |
| 源表 `C455` / `C456`、`D455` / `D456` | 仍留空 |
| [src/content/products.js](file:///e:/自建程序/Check_Tools_Hub_git/src/content/products.js) | 重跑生成器：`aliyun_cdn` / `aliyun_sms` 两条回到 `rebateRate: null`、`rebateType: ""`（与 §20.2 补入前一致）；总条数仍 513 |

**验收**：生成器日志 `已生成 513 条`、`rebateRate 为 null：63 条`（回退后回到 §20.2 补入前的基线）、覆盖表 7 条配置命中 9 行产品。

**遗留**：D 列产品大类仍为空；若日后从云大使后台或返利订单取得产品级比例，再回填并重跑生成器。

## 21. 对象存储类扩款：国际站第 3 款（2026-09-30）

**目标**：落地 §16.7 交接项——对象存储类从 2 款扩到 3 款。

**选型**：三候选中选定**腾讯云国际站 COS**（`tencent-intl_cosnew`，库内名称「COS标准存储容量包new」）。否决其余两项：`aliyun_oss-2`（对象存储 OSS 预留空间）与现有 `aliyun_oss` 同厂商同产品、仅计费形态不同，区分度弱；新厂商（华为云 OBS / 七牛 Kodo 等）库内无条目、也不在现有两家推广体系内，需先扩源表并开通推广通道。

**链接来源**：国际站后台「推广素材 → 自定义生成推广链接」生成的**产品级**跳转（`redirect=38668`），而非素材页仅有的两张**通用落地页**（「国际站-热门返佣产品专属页」`/act/pro/cps`、「国际站-全量产品大促页」`/act/pro/promo`）。

**一处判断更正**：国际站链接的**参数名为 `intl_cps_key`、域名为 `www.tencentcloud.com`，但 key 值与国内站同串**——此前「国内站 key 大概率不能复用」的判断不成立，实际是同一 key、换参数名与域名。

**佐证（未回写任何字段）**：国际站推广概览显示「全新客户 / 激活客户当月总返佣比 30%」，与库内 `tencent-intl_cosnew` 的 `internal.rebateRate: 30` 数量级一致。但该数字是**账号级当月总返佣比**，不是产品级返佣比例，故仅作交叉印证，未据此修改源表或产品库。

**源表改名（2026-09-30，方案①）**：排行条目标题直接渲染产品库 `name`（＝源表原值），原名「COS标准存储容量包**new**」会把 `new` 残留渲染到页面上。故将国际站子表 `2HONxk` 的 `B7` 由「COS标准存储容量包new」改为「COS标准存储容量包」（只改名称，未动序号 / 返佣条件 / 佣金比例 / 官方链接，写后回读校验）。

改名带来一处 key 漂移风险：`buildSlug()` 只取产品名中的 ASCII 字母数字，改名后 `COS标准存储容量包` 的 slug 只剩 `cos`，与同表「COS标准存储请求包」（原 key `tencent-intl_cos`）撞车，会连带改掉两条记录的行序 key。故在 `productKeyOverrides` 显式锁定 `cosnew`，使 `tencent-intl_cosnew` 保持不变、其余 9 条国际站记录 key 零漂移。

### 21.1 文件级改动

| # | 文件 | 改动 |
| --- | --- | --- |
| 1 | 飞书源表「腾讯云CPS·国际站返佣产品」`2HONxk!B7` | 「COS标准存储容量包new」→「COS标准存储容量包」 |
| 2 | [src/config/affiliateLinks.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/affiliateLinks.js#L113-L120) | 新增 `tencent-intl_cosnew`（`active`，`lastCheckedAt: "2026-09-30"`），并新增国际站分区注释（说明 `intl_cps_key` 参数名差异） |
| 3 | [src/config/reviews.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/reviews.js#L132-L165) | `allowedOutboundHosts` 新增 `www.tencentcloud.com`；白名单注释补该域名的加入理由 |
| 4 | [src/config/productKeyOverrides.js](file:///e:/自建程序/Check_Tools_Hub_git/src/config/productKeyOverrides.js#L28-L32) | 新增国际站 COS 覆盖项（锁定 `cosnew`），7 条配置 → 8 条 |
| 5 | [src/content/products.js](file:///e:/自建程序/Check_Tools_Hub_git/src/content/products.js#L7126-L7139) | 重跑生成器：**仅 1 行变更**（`tencent-intl_cosnew` 的 `name`），513 条不变 |
| 6 | [src/content/rankings.js](file:///e:/自建程序/Check_Tools_Hub_git/src/content/rankings.js#L49-L76) | `object-storage` 补第 3 条（`tencent-intl_cosnew`）；`intro` 由「两家」改为「两款国内站 + 一款国际站」；`criteria` 新增「计价站点与币种」；`updatedAt` / `priceCheckedAt` → `2026-09-30` |
| 7 | `public/reviews/best.html` | `npm run reviews` 重跑产物 |

**未改**：`build-products.js` 的 `EXPECTED_TOTAL`（仍 513）、`check-reviews.js` 的 `PRODUCT_LIBRARY_COUNT`（仍 513），以及同表其余两条 COS 记录（`tencent-intl_cosnew-2`、`tencent-intl_cos`）——它们的名称与 key 均未动。

### 21.2 内容口径

- `intro` 显式区分「国内站两款 / 国际站一款」，并新增评选维度「计价站点与币种」——深因是把独立结算的国际站产品与国内两款并列比较时，原有三维度（计费项覆盖、到期规则、同账号合并抵扣）全部隐含「国内同账号」前提，不补这一维会误导。
- 第 3 条 `reason` / `priceNote` 遵守 §16.3：不宣称实测、无绝对化用语、不写返佣比例；未取到可复核的固定单价，一律写「以官方定价页为准」；未断言计价币种（只写「按独立站点与币种结算」），未引用落地页促销语。
- 条目标题 `new` 后缀瑕疵已按方案①修复（见上）。

### 21.3 验收结果

| # | 检查项 | 结果 |
| --- | --- | --- |
| 1 | 链接可达性 | ✅ `curl -L` 实测 **HTTP 200**、`num_redirects=0`，最终域名 `www.tencentcloud.com` |
| 2 | 源表回读 | ✅ `A6:E9` 回读：`B7` = 「COS标准存储容量包」，同行序号 / 条件 / 比例 / 链接未变；`B8` 仍为「COS外网下行流量包new」 |
| 3 | 生成器 | ✅ `已生成 513 条`（阿里云 455 / 腾讯云国内站 48 / 国际站 10）、`语义 key 覆盖：8 条配置，命中 10 行产品`；`products.js` diff **仅 1 行**（`name`），key 未漂移 |
| 4 | `npm run reviews` | ✅ 生成 `best.html`，对象存储类显示「本类精选 3 款」，第 3 条标题 = 「COS标准存储容量包」 |
| 5 | `npm run check`（14 项） | ✅ 全过（`Review module check passed: 1 review(s), 2 compare pair(s), 3 ranking category(ies), 0 promo(s), 已发布`） |
| 6 | `npm run sitemap` | ✅ 101 URLs（无新增路由，产物不变） |
| 7 | `npm run preflight` | ✅ 通过 |
| 8 | `/reviews/best` 渲染 | ✅ 第 3 条输出 `/go/tencent-intl_cosnew` + `rel="sponsored noopener"` |

**遗留**：同表 `B8`「COS外网下行流量包new」仍有 `new` 后缀（该行未被任何页面引用，未改）；对象存储类 `priceCheckedAt` 由 `2026-09-29` 改为 `2026-09-30`，90 天倒计时顺延至约 2026-12-29，与自助建站类一致。

## 22. AI 建站测评批与导航入口收尾（2026-09-30）

### 22.1 背景与触发

生产环境 `/reviews` 底部按钮「查看建站云服务测评」点击无反应。定位结果：`src/services/reviewRenderer.js` 里 CTA 写死 `href="#review-featured"`，而该锚点就是按钮正上方的「精选测评」区块——同页自锚点不产生可见跳转（用户截图地址即 `https://toolsbar.cn/reviews#review-featured`）。

本批同时把内容扩成 AI 建站测评批：为已入选「自助建站与页面生成」分类的 3 款各补一篇选型指南详情页，CTA 一并改为指向新测评。

### 22.2 实现级发现

| # | 事实 | 影响 |
| --- | --- | --- |
| 1 | CTA 的 `href="#review-featured"` 目标就在按钮上方 | 点击后画面不变，被读成「按钮坏了」；改为指向具体页面才有可见反馈 |
| 2 | `checkRenderedOutput` 要求 rankings 非空时栏目首页必须含 `href="/reviews/best"` | 该链接由精选区标题右侧的「查看分类精选 →」提供，与 CTA 目标互不冲突，因此 CTA 可以安全改指详情页 |
| 3 | 三款的 `linkKey`（`aliyun_wanxiaozhi` / `aliyun_meoo` / `tencent-cn_imageweb`）均已登记且 `status: active`，域名 wanwang.aliyun.com、www.aliyun.com、cloud.tencent.com 均命中 `allowedOutboundHosts` | 本批**不需要**改动 `affiliateLinks.js` 与白名单 |
| 4 | 3 篇均为 `selection-guide` + `isRealTest: false`（无自购实例实测） | 标题/描述/摘要不得出现「实测」，证据表逐行标注 `official` |
| 5 | 秒悟与云官网AI建站的套餐价格随活动变化，未取得可复核的固定金额 | 沿用既有口径写「以官方页面为准」，不编造金额；万小智四档年费与灵感值单价是公开值，可写 |

### 22.3 文件级改动

| 文件 | 改动 |
| --- | --- |
| `src/content/reviews.js` | 新增 3 篇详情页：`aliyun-wanxiaozhi-site-builder`、`aliyun-meoo-app-builder`、`tencent-cloud-imageweb-site-builder` |
| `src/services/reviewRenderer.js` | 新增 `ctaHref`：取 `sorted[0].slug` 拼 `/reviews/{slug}`，无内容时回退 `/reviews/best`；CTA 的 `href` 由 `#review-featured` 改为 `ctaHref` |
| `public/reviews.html`、`public/reviews/*`、`public/sitemap.xml` | 由 `npm run reviews` 与 `npm run sitemap` 重新生成 |

### 22.4 验收结果

| # | 检查项 | 结果 |
| --- | --- | --- |
| 1 | `npm run reviews` | ✅ 生成 4 篇详情页 + 2 组对比页 + 方法页 + 分类精选页 |
| 2 | `npm run sitemap` | ✅ 104 URLs（较上批 101 新增 3 条测评路由） |
| 3 | `npm run check`（14 项） | ✅ 全过（`Review module check passed: 4 review(s), 2 compare pair(s), 3 ranking category(ies), 0 promo(s), 已发布`） |
| 4 | `npm run preflight` | ✅ 通过 |
| 5 | CTA 渲染 | ✅ `public/reviews.html` 输出 `href="/reviews/aliyun-wanxiaozhi-site-builder"`，不再是 `#review-featured` |
| 6 | 禁用词 / 敏感数字扫描 | ✅ 通过（新页面标题与摘要无「实测」表述、无「百分比 + 佣金/返利」同行） |

### 22.5 导航入口上线（commit `6a6a89b`）

- **改动**：`public/assets/app.js` 的 `PRIMARY_NAV_ITEMS` 在「文章指南」后新增 `{ label: "选型测评", href: "/reviews", match: ["/reviews", "/reviews/"] }`。根因是主导航由客户端脚本重建，服务端已渲染的 `/reviews` 入口不在其数据源里，所以线上看不到。
- **上线**：已推送并部署，线上 `/healthz` 的 `version` = `6a6a89b`；浏览器核对 8 项导航含「选型测评」，且在 `/reviews` 上带 `active` 与 `aria-current`。
- **注意**：`/tools/reviews` 不是合法路由，正确地址只有 `/reviews` 与 `/reviews/best`。

### 22.6 遗留

- 文章指南页到 `/reviews` 的交叉入口仍未做（对应「接入现有站点」条文里的交叉入口条目）。
- 源表产品「建站CloudPages」`tencent-cn_cloudpages` 仍未配推广链接、未入选精选，处理方式待定。
- 3 篇新内容与自助建站类排行的 `priceCheckedAt` = `2026-09-30`，90 天倒计时至约 2026-12-29。

## 参考依据

- [ToolsBar 产品范围](./product-scope.md)
- [ToolsBar 内容方针](../public/editorial-policy.html)
- [国家市场监督管理总局《互联网广告管理办法》](https://www.samr.gov.cn/cms_files/filemanager/1647978232/attach/20234/W020230320579023662253.pdf)
- [Google Search Central：撰写高质量测评](https://developers.google.com/search/docs/specialty/ecommerce/write-high-quality-reviews)
- [Google Search Central：标记付费出站链接](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links)
- [Google AdSense：原创且有价值的内容](https://support.google.com/adsense/answer/7299563)

升级方案（§11）的来源文档：

- [云服务测评模块调研报告（飞书云文档）](https://my.feishu.cn/drive/folder/Y3wPfz7HwlqVGSdXPSPcnzpAnOe)
- [云服务测评模块实施方案（飞书云文档）](https://my.feishu.cn/drive/folder/Y3wPfz7HwlqVGSdXPSPcnzpAnOe)
- [云厂商推广产品信息汇总表（飞书电子表格）](https://my.feishu.cn/sheets/EsOWsLLm3hhxcntO12zcso25nSf)
