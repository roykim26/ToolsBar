# toolsbar.cn 网站优化需求 · 技术实现方案与评估

| 项目 | 内容 | 项目 | 内容 |
|-|-|-|-|
| 方案版本 | V1.0 | 编制日期 | 2026-10-01 |
| 需求来源 | 《toolsbar.cn 网站优化需求文档（V1.0）》 | 本轮范围 | **仅方案与评估，不改代码** |
| 状态 | 待开发执行 | 决策状态 | 3 项关键决策已确认（见 §1.3） |

---

## 1. 结论与决策

### 1.1 需求可行性分档

需求共 19 条（HOME 5 + REV 5 + ART 2 + TOOL 2 + SEO 2 + 隐含埋点），按落地难度分三档：

| 档位 | 需求 ID | 说明 |
|-|-|-|
| **A：现状已满足** | HOME-01 | 顶部导航栏早已存在且已含「选型测评」，需求 P-01 描述与事实不符 |
| **B：内容/配置层可做，不动架构** | HOME-02、HOME-03、HOME-05、REV-01、REV-02、ART-01、ART-02、TOOL-01、SEO-01、SEO-02 | 改配置与渲染函数，全部走既有生成链路 |
| **C：与现有数据模型冲突，需决策** | REV-03、REV-05、HOME-04 | 已在本方案 §1.3 给出决策，落地路径见 §3 |

### 1.2 核心风险

**需求把「高返佣」当作排序与内容取舍依据，与站点现行合规口径冲突。**

- 站点披露文案写明「佣金不会影响结论」（`src/config/reviews.js` 的 `reviewDetailCopy.commissionNote`）；
- 门禁 `scripts/check-reviews.js` 含敏感数字扫描（同一行出现「百分比 + 佣金/返利/封顶/关联周期」即失败），返佣数据不得进入内容；
- 产品级返佣比例目前无可靠来源（阿里云 CDN/短信的返佣类别此前已回退留空）。

因此排序依据必须改为与佣金无关的口径，详见决策 1。

### 1.3 已确认的三项决策

| # | 事项 | 决策 |
|-|-|-|
| **决策 1** | REV-02 内容排序依据 | **不按返佣排序**。改为「品类优先级 + 搜索意图价值」：云服务器 > 对象存储/CDN > AI 建站。需求文档中「高返佣优先」的措辞需同步删除，避免留下把佣金作为排序依据的书面记录 |
| **决策 2** | REV-03 best 页架构 | **方案 B**：保留现有「分类精选」内容，**新增独立的「场景推荐」数据文件与页面区块**。不推翻 `rankings` 模型，两个信息架构并存 |
| **决策 3** | HOME-05「首页区块 ≤10」计数口径 | 见 §2.2 的口径定义；按此口径现状为 17 个，本方案落实到 9 个 |

---

## 2. 现状核对

### 2.1 需求描述 vs 代码实际

| 需求原文 | 代码实际 | 判定 |
|-|-|-|
| P-01「无顶部主导航栏」 | `public/assets/app.js` L6-14 定义 `PRIMARY_NAV_ITEMS`（工具分组 + 文章指南 + **选型测评**）；L262-265 在每页客户端重建导航并按 `match` 高亮当前页；60 个静态页面均已含 `.primary-nav` | ❌ **前提错误，HOME-01 已完成** |
| P-02「选型测评排第 12 区块」 | `public/index.html` 中为第 15 个 DOM 区块（扣除 2 个 hidden 后约第 13 个可见区块） | ⚠️ 近似，但首页实际可见区块约 17 个，非 15 个 |
| P-03「工具重复出现 4 次」 | 核心网络入口 + 其他常用工具 + 工具分类入口（`src/services/homeSeoRenderer.js` L113-116 动态注入）+ 工具目录；另有第 5 处 `#legacy-tools`（`aria-hidden="true"`） | ✅ 属实 |
| P-04「3/4 篇是 AI 建站」 | 首页 3 张卡全为 AI 建站；测评库 4 篇 review + 2 篇 compare | ✅ 属实 |
| P-05「/reviews/best 未在列表页展示」 | `src/services/reviewRenderer.js` L132 已渲染「查看分类精选 →」入口；`public/reviews/best.html` 已有 3 分类内容 | ❌ **前提错误，入口已在** |
| P-07「工具页无反向引导」 | 工具页经 `src/services/toolSeoRenderer.js` 注入「相关工具 aside + 相关文章」，但确无测评推荐位 | ✅ 属实 |
| P-09「列表页标题未覆盖关键词」 | `reviewRenderer.js` L87 为「选型测评 - 建站云服务选型与实测记录」 | ✅ 属实，且**「实测记录」与全站 `isRealTest:false` 矛盾** |
| REV-03「best 已存在但需激活内容」 | `src/content/rankings.js` 3 分类内容完整；`check-reviews.js` L383 强制每类 2–3 款 | ❌ 前提错误，且模型是「**分类**精选」不是「**场景**推荐」 |

### 2.2 首页区块计数口径（决策 3）

**口径定义**：计入首页 `<main>` 内、默认可见（无 `hidden` 属性、无 `aria-hidden="true"`）的顶层 `<section>`；条件渲染的「我的收藏 / 最近打开」与 `#legacy-tools` 不计入；被压缩为区块内一行链接的入口不单独计为区块。

**现状（17 个可见区块）**：

| # | 区块 | 来源 | 现状 |
|-|-|-|-|
| 1 | Hero | 静态 | 保留 |
| 2 | 核心网络入口 | 静态 | 保留（工具入口 1） |
| 3 | 其他常用工具 | 静态 | 删除 |
| 4 | 产品价值 | 静态 | 压缩为 3 要点 |
| 5 | 工具覆盖数字带 | 静态 | 合并进产品价值 |
| 6 | 使用场景 | 静态 | 压缩为图标行 |
| 7 | 代码处理专题 | 注入 | 删除，入口并入工具目录 |
| 8 | 工具分类入口 | 注入 | 删除，入口并入工具目录 |
| 9 | 工具目录 | 静态 | 保留（工具入口 2，吸收 #7/#8 入口） |
| 10 | 数据与隐私 | 静态 | 保留 |
| 11 | 热门任务 | 静态 | 删除（与工具目录功能重叠） |
| 12 | 专题路径 | 静态 | 压缩为选型测评区内一行文字链接 |
| 13 | 选型测评 | 注入 | 保留并前置至第 2 屏 |
| 14 | 文章指南 | 注入 | 保留 |
| 15 | 更新与典型需求 | 静态 | 合并进常见问题 |
| 16 | 常见问题 | 静态 | 保留 |
| 17 | 使用体验 | 静态 | 删除（与产品价值重复） |

**目标结构（9 个区块，满足 ≤10）**：

| 位置 | 区块 | 说明 |
|-|-|-|
| 第 1 屏 | Hero | — |
| **第 2 屏** | **选型测评** | HOME-02；含「查看全部」与「分类精选」入口 |
| 3 | 核心网络入口 | 工具入口 1（6 个网络工具） |
| 4 | 产品价值 | 3 要点，吸收工具覆盖数字 |
| 5 | 使用场景 | 图标行 |
| 6 | 工具目录 | 工具入口 2；含分类 Tab、搜索、完整列表 |
| 7 | 数据与隐私 | — |
| 8 | 文章指南 | — |
| 9 | 常见问题 | 含「近期更新」条目 |

> 验收：工具入口恰为 2 处（核心网络入口 + 工具目录），符合 HOME-03 验收标准。

---

## 3. 逐条技术方案

### 3.1 首页结构（HOME-01 ~ 05）

#### HOME-01 顶部导航栏 —— 无需开发

顶部导航已由 `public/assets/app.js` 在客户端全站重建，已含「选型测评」与当前页高亮。原需求 P-01 不成立，**建议在需求文档中删除该条**。

可选收尾（非必需）：`public/index.html` 的静态兜底导航仍是旧的 5 个锚点链接（`#network-tools` 等）。这些锚点在测评页、文章页、工具页点击无效，属现存小 bug。建议把静态兜底同步为与 `app.js` 一致的链接。

#### HOME-02 选型测评前置至第 2 屏

**成本极低，零架构改动。**

- 测评区块由 `<!-- HOME_REVIEWS_START -->` / `<!-- HOME_REVIEWS_END -->` 标记包裹；
- `scripts/generate-reviews.js` 的 `updateHomeReviewSection()` 做「就地替换」，位置完全由标记位置决定；
- **只需把这对标记整体从「专题路径」之后搬到 Hero 之后**，生成脚本无需改动，幂等性不变。

卡片数量从 3 改 4 需同步调整 `src/services/reviewRenderer.js` 的 `renderHomeReviewSection()` 中 `slice(0, 3)`，并确认 `review-card-grid` 的 CSS 网格在 4 列下不错行。

#### HOME-03 删除重复工具入口

按 §2.2 口径，删除 3 个工具相关区块（其他常用工具、代码处理专题、工具分类入口），工具入口收敛为 2 处。

- 「其他常用工具」是静态 HTML，直接删除；
- 「代码处理专题」与「工具分类入口」由 `src/services/homeSeoRenderer.js` 的 `renderCodeProcessingSpotlight()` 与 `renderHomeSeoHub()` 运行时注入，需改代码；
- 两者承载的 SEO 内链（指向 `/tools/{category}` 与开发类工具）**需转移进「工具目录」区块**（分类 Tab 或一行分类链接），避免丢失内链。

#### HOME-04 「网站运营」专题处理

**不合并内容，只做入口收敛。**

理由：`/topics/website-operations` 是独立路由（`src/config/publicRoutes.js` L13）+ 独立页面 + 已进 sitemap + 被文章引用。合并等于改路由、改 sitemap、做 301 重定向，且两个模块语义并不重叠（专题是「UTM/URL/Sitemap 发布检查」，测评是「云服务选型」）。

**方案**：首页删除独立「专题路径」大区块，压缩为选型测评区内一行文字链接指向三个专题页；`/reviews` 列表页沿用既有场景卡（`reviewScenarios`）承载场景入口。原专题页内容与路由保持不变。

#### HOME-05 首页压缩

按 §2.2 的目标结构执行，删除 5 个区块、合并 2 组、压缩 2 个区块，最终 9 个可见区块。

**注意**：需求文档称现状 15 个区块，实际为 17 个，删除范围比原需求更大，需在评审时同步确认删除清单。

### 3.2 选型测评（REV-01 ~ 05）

#### REV-01 新增《阿里云轻量应用服务器选型指南》

**最高确定性的一项，建议优先执行。**

落地步骤：

1. 素材已归档：`E:\自建程序\站外内容\20261001-阿里云轻量选型文章\阿里云轻量应用服务器选型指南.md`。
2. 在 `src/content/reviews.js` 新增条目，字段映射：

   | 文章素材 | 配置字段 | 值 |
   |-|-|-|
   | slug 建议 | `slug` | `aliyun-swas` |
   | 正文 10 章节 | `sections` | 逐节转换（≥3 节，门禁要求） |
   | 数据表 10 行 | `evidence` | 每行 `source: "official"` |
   | 常见问题 5 条 | `faqs` | ≥2 条 |
   | — | `contentType` | `selection-guide` |
   | — | `isRealTest` | `false` |
   | — | `disclosure` | `affiliate` |
   | — | `outboundLinks` | `[{ key: "aliyun_lighthouse", label: "查看阿里云轻量应用服务器" }]` |
   | 价格核对 2026-10-01 | `priceCheckedAt` | `2026-10-01` |
   | — | `scenarios` | `["config-check", "migration"]` |
   | — | `relatedTools` | 需为真实存在的工具路由 |

3. 推广链接已就绪：`src/config/affiliateLinks.js` 的 `aliyun_lighthouse` 状态为 `active`，域名为 `www.aliyun.com`，命中 `allowedOutboundHosts` 白名单。
4. 价格保鲜期：`PRICE_FRESHNESS_DAYS = 90`，2026-10-01 起算，2026-12-30 前无需复核。
5. 路由与展示自动生效：`getReviewRoutes()` 派生路由，`generate-reviews.js` 生成页面，列表页与首页精选自动纳入。

#### REV-02 内容排序调整（决策 1）

**需新增排序键。**

现状：列表页与首页精选**均只按 `updatedAt` 倒序**（`reviewRenderer.js` L38、L643），无任何权重概念。

方案：

1. 在 review / compare 条目新增可选字段 `homePriority`（数值，越小越靠前），或使用 `categoryRank` 表达品类优先级；
2. 排序改为「品类优先级 → `updatedAt` 倒序」；
3. 品类优先级：云服务器 = 1，对象存储/CDN = 2，AI 建站 = 3；
4. AI 建站类增加独立分类标签，列表页可归入后半部分；
5. 门禁 `check-reviews.js` 增加可选字段的格式校验（缺省时按 2 处理，保证向后兼容）。

**禁止**引入返佣比例字段或按佣金排序。

#### REV-03 best 聚合页（决策 2，方案 B）

保持 `rankings` 模型不动，新增并行的「场景推荐」结构：

1. 新增数据源 `src/content/scenarios.js`（或复用 `reviews.js` 中的场景字段），模型建议：

   ```
   { slug, label, description, items: [{ productKey, reason, priceNote, linkKey }], updatedAt, priceCheckedAt }
   ```

2. 在 `renderBestPage()` 中新增「按场景推荐」区块，放在现有「分类精选」之前；
3. 页面标题调整为覆盖两类内容（如「云服务器推荐：按场景选 · 分类精选」）；
4. 场景覆盖：个人博客 / 企业官网 / AI 部署 / 小程序后端 / 测试环境（≥4 个）；
5. `check-reviews.js` 新增 `checkScenarios()`，复用 `checkRankings` 的校验逻辑（productKey 命中产品库、linkKey 命中 affiliateLinks、criteria 公开、价格核对时效）。

#### REV-04 测评方法页入口前置

低风险。在 `renderReviewIndex()` 的 Hero 区增加「我们如何测评」文字链接，指向 `/reviews/method`。

#### REV-05 新增横向对比（需调整）

- ① 《阿里云 ECS vs 腾讯云 CVM 入门档对比》：走 `compare` 模型，可行。需注意 `compare` 约束较硬——`vendors` 恰好 2 个、`rows` 每行恰好 2 个值、**必须含「第二年续费价」维度**、`audienceGroups` 恰好 3 组、≥2 条 FAQ。
- ② 《AI 建站 vs 自建服务器》：**不适配 compare 模型**。两者不是同维度可比的厂商，硬套会产出无意义的对比表。**建议改为 `selection-guide` 类型的普通文章**（如《什么场景该选 AI 建站、什么场景该自建服务器》），仍可实现「把 AI 建站流量导向高返佣服务器」的目标。

### 3.3 转化链路（ART-01 ~ 02）

#### ART-01 推广链接增至 3–4 处

`outboundLinks` 已是数组，渲染统一经 `/go/{key}/`。需改造详情页渲染，植入位置：

1. 「30 秒结论」末尾；
2. 「分人群推荐」每条推荐后；
3. 「替代方案」处；
4. 文末 CTA（已有）。

注意事项：

- 每处链接的 key 必须 `status: "active"`，否则 `checkAffiliateLink()` 直接失败；
- 文案改为行动导向（如「查看阿里云轻量应用服务器价格」），替代当前的中性表述；
- 同一 key 多处出现不受门禁限制（现有查重仅针对 rankings 内 `productKey`）；
- 「已有 6 篇」= 4 篇 review + 2 篇 compare，compare 页需一并处理。

#### ART-02 相关测评互链

- 在 review / compare 条目新增 `relatedReviews`（同品类测评 slug 数组）；
- 详情页「相关内容」区渲染为「相关测评 + 相关工具」双栏；
- 门禁新增校验：每个 slug 必须真实存在、≥2 篇、与当前文章品类一致。

### 3.4 工具页与互链（TOOL-01 ~ 02）

#### TOOL-01 5 个建站相关工具页推荐卡片

**成本低，有现成挂钩。**

`src/services/toolSeoRenderer.js` 的 `insertToolSeoContent()` 已为每个工具页注入「工具指南 + 相关工具 aside + FAQ」，`tool-seo-layout` 已有侧边栏容器，直接插入卡片即可。

目标页与路由（均已存在）：

| 工具 | 路由 |
|-|-|
| 网站综合诊断 | `/tools/site-check` |
| 域名查询 | `/tools/domain-lookup` |
| DNS 查询 | `/tools/dns-lookup` |
| SSL 证书检测 | `/tools/ssl-certificate` |
| HTTP Headers 查看器 | `/tools/http-headers` |

布局：桌面端放侧边栏，移动端放结果区下方。卡片样式复用现有 `review-card` 视觉，不干扰工具主功能。

#### TOOL-02 页脚导流链接

**注意约束：页脚是受门禁保护的标准页脚。**

`scripts/check-reviews.js` L46 定义了 `standardFooter` 常量，`scripts/preflight.js` 会**逐页比对**页脚字符串。改页脚需同步修改 60+ 个静态页面 + 3 个渲染器（`reviewRenderer`、`generate-articles`、`repair-tool-pages`）+ 模板，属全站改动。

建议：**单独排期**，不要并入「第 3 周顺手做」。可与 TOOL-01 解耦，先做 TOOL-01。

### 3.5 SEO（SEO-01 ~ 02）

#### SEO-01 列表页标题与描述

修改 `reviewRenderer.js` L87 一行。三点修正：

1. 站名使用 `{{SITE_NAME}}` 占位符，不硬编码「实用工具吧」；
2. 「2026」建议用年份变量，避免每年手工维护；
3. **顺带修掉现存的合规问题**——当前标题含「实测记录」，而全站测评均为 `isRealTest: false`，与「基于公开资料整理」的分级标识矛盾。

新标题建议：

```
2026 云服务器推荐与阿里云腾讯云对比 - 选型测评 | {{SITE_NAME}}
```

#### SEO-02 URL 命名规范

按需求执行，无需改动现有 URL：

- 新增单品：`/reviews/aliyun-swas`（与 `/reviews/tencent-cloud-lighthouse` 对称）
- ECS 单品：`/reviews/aliyun-ecs`；CVM 单品：`/reviews/tencent-cloud-cvm`
- 已有 URL 全部保持不变，避免死链。

`aliyun-swas` 未占用 `reservedReviewSlugs`（`method` / `category` / `compare` / `best`），无冲突。

---

## 4. 建议补充的门禁

需求中多条验收标准目前**无对应门禁**，只能人工点验，容易回退。建议在 `scripts/check-reviews.js` 增加：

| 新增门禁 | 校验内容 |
|-|-|
| `checkLinkDensity` | 每篇测评正文渲染后的商业链接 ≥3 处 |
| `checkHomeCardMix` | 首页精选卡片中云服务器类 ≥50%，总数 3–4 |
| `checkRelatedReviews` | `relatedReviews` 每项 slug 真实存在、≥2 篇、品类一致 |
| `checkScenarios` | 新增场景推荐的数据契约（决策 2 配套） |
| `checkHomeBlockCount` | 首页可见区块数 ≤10，按 §2.2 口径统计 |

---

## 5. 排期建议

| 阶段 | 原计划内容 | 调整后 |
|-|-|-|
| 第 1 周 | 导航、首页前置、新文章 | **删除导航**；首页标记前置（HOME-02）+ REV-01 新文章 → 可完成 |
| 第 2 周 | 删区块、排序、best、ART-01 | 三项决策已定，排序（REV-02）与场景推荐（REV-03 方案 B）可并行 |
| 第 3 周 | 工具页、专题、页脚、SEO | 专题只做入口收敛；**页脚改动单独排期** |
| 第 4 周 | ECS 对比、互链、方法页、验收 | 第 2 篇改为普通文章；补齐 §4 门禁 |

整体可压缩：B 档需求集中在 2 周内完成。

---

## 6. 需求文档需修订的条目

| 需求 ID / 问题 | 修订建议 |
|-|-|
| P-01 / HOME-01 | 删除。顶部导航已存在且已含「选型测评」 |
| P-05 / REV-03 | 修改前提描述。/reviews/best 已有内容与列表页入口，实际需求是新增「场景推荐」架构 |
| REV-02 | 「高返佣优先」改为「品类优先级」 |
| REV-05 第 ② 篇 | 从横向对比改为选型指南文章 |
| HOME-04 | 从「合并专题」改为「首页入口收敛，专题路由不变」 |
| HOME-05 | 「首页区块 15 → 9-10」改为「17 → ≤10」，并按 §2.2 明确计数口径与删除清单 |
| TOOL-02 | 补充说明：页脚为受门禁保护的标准页脚，需单独排期 |
| 全局 | 补充 §4 的门禁清单作为自动化验收依据 |

---

## 7. 关联文件索引

| 文件 | 作用 |
|-|-|
| `src/config/reviews.js` | 栏目配置、内容类型、白名单、价格时效 |
| `src/content/reviews.js` | 测评文章内容源 |
| `src/content/compare.js` | 横向对比内容源 |
| `src/content/rankings.js` | 分类精选内容源 |
| `src/config/affiliateLinks.js` | 推广链接 key 映射表 |
| `src/services/reviewRenderer.js` | 测评全套页面渲染 |
| `src/services/homeSeoRenderer.js` | 首页动态注入区块 |
| `src/services/toolSeoRenderer.js` | 工具页增强 |
| `src/config/publicRoutes.js` | 公开路由表 |
| `scripts/generate-reviews.js` | 页面生成与首页标记注入 |
| `scripts/check-reviews.js` | 测评模块门禁 |
| `public/assets/app.js` | 全站客户端导航重建 |
| `public/index.html` | 首页静态结构 |

---

**文档结束。** 后续需求变更或优先级调整，在评审会确认后更新本文档版本号。
