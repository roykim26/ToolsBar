# toolsbar.cn AdSense P2 内容体系前置设计

日期：2026-08-14

## 1. 设计范围

本文档只覆盖 P2 内容体系的前置设计，不进入代码实施、页面生成、文章批量生产或 AdSense 再申请。

本阶段目标是把后续要建设的内容结构先定清楚，避免继续用单一“指南文章 + 工具页 SEO 文案”的模式扩展内容。

已确认现状：

- 当前文章数据位于 `src/content/articles.js`。
- 当前文章生成逻辑位于 `scripts/generate-articles.js`。
- 当前文章模型已有 `slug`、`title`、`description`、`category`、`publishedAt`、`updatedAt`、`readingMinutes`、`summary`、`sections`、`faqs`、`relatedTools`。
- 当前未见 `article_type` 字段。
- 当前未见独立 `/topics/domain-dns/`、`/topics/developer-debug/`、`/topics/website-operations/` 页面。
- 当前未见独立 `/editorial-policy/` 或 `/about/editorial/` 页面。

## 2. P2 建设目标

P2 不是继续堆工具页说明，而是补齐站点的长期内容体系：

- 用 `article_type` 区分文章目的，减少所有文章都像普通教程的同质化风险。
- 建立 troubleshooting、case-study、comparison 三类高价值内容结构。
- 建立 topic hub，让工具、文章、排查路径和推荐阅读顺序形成专题体系。
- 建立 editorial policy，说明内容如何创建、验证、修订和纠错。
- 明确真实经验、测试数据、示例数据、推断内容之间的边界，避免把推断包装成事实。

## 3. article_type 设计

建议在文章模型中新增字段：

```js
article_type: "guide" | "troubleshooting" | "case-study" | "comparison" | "reference"
```

前端展示映射：

| article_type | 展示名称 | 内容目的 | 适合页面 |
| --- | --- | --- | --- |
| `guide` | 使用指南 | 解释概念、操作步骤、注意事项 | JSON 格式化、UTM 参数、Cron 写法 |
| `troubleshooting` | 故障排查 | 从症状出发，给出检查顺序和修复方法 | DNS 生效异常、Base64 乱码、二维码扫不出 |
| `case-study` | 实战案例 | 记录一个真实或明确标注的模拟案例过程 | 网站打不开排查、投放链接追踪问题复盘 |
| `comparison` | 对比测试 | 按标准比较方案、工具或结果差异 | Base64 vs URL 编码、IPv4 vs IPv6、DNS 解析器差异 |
| `reference` | 知识参考 | 稳定术语、字段、规范型内容 | DNS 记录类型、JWT 字段、HTTP Header 说明 |

最小实现建议：

- 第一轮只新增必填 `article_type`，不强制改动所有展示 UI。
- `scripts/generate-articles.js` 增加枚举校验，防止新增文章遗漏类型。
- 文章列表页可先显示一个类型标签，后续再支持类型筛选。

暂不建议第一轮加入过多字段。可以预留但不强制：

```js
evidenceLevel: "tested" | "example" | "reference" | "inferred"
lastVerifiedAt: "YYYY-MM-DD"
primaryTool: "/tools/..."
relatedTopics: ["domain-dns"]
```

## 4. troubleshooting 内容结构

适用目标：用户已经遇到问题，需要按步骤排查。

建议结构：

1. 问题症状
2. 先确认影响范围
3. 快速检查清单
4. 常见原因
5. 分步骤修复
6. 如何验证修复完成
7. 如何避免再次出现
8. 相关工具与延伸阅读

字段建议：

```js
diagnosis: {
  symptoms: [],
  quickChecks: [],
  commonCauses: [],
  fixSteps: [],
  verification: [],
  prevention: []
}
```

首批可规划但不在本阶段生成的选题：

- `base64-chinese-garbled-text`：Base64 解码中文乱码排查。
- `json-format-error-guide`：JSON 格式化报错排查。
- `domain-resolves-but-site-unreachable`：域名解析正常但网站打不开。
- `qr-code-not-scanning`：二维码扫不出来的尺寸、容错率和内容排查。
- `jwt-expired-or-invalid-token`：JWT 过期、格式错误和签名校验失败排查。

## 5. case-study 内容结构

适用目标：用一个具体过程体现真实经验和判断路径。

必须原则：

- 真实案例可以写真实现象、排查记录和最终结论。
- 模拟案例必须明确标注为“示例场景”。
- 不得伪造客户、收入、流量、官方反馈或 Google 判定原因。
- 涉及线上数据时，需要写明采集时间、工具、限制条件。

建议结构：

1. 背景与目标
2. 初始现象
3. 初步假设
4. 使用的工具
5. 排查过程
6. 被排除的原因
7. 最终原因
8. 修复动作
9. 验证结果
10. 经验总结

字段建议：

```js
caseStudy: {
  scenarioType: "real" | "example",
  context: "",
  toolsUsed: [],
  timeline: [],
  findings: [],
  resolution: "",
  limitations: ""
}
```

首批可规划但不在本阶段生成的选题：

- DNS A 记录正常但 HTTPS 访问失败的排查复盘。
- UTM 链接参数不一致导致统计归因混乱的修正复盘。
- sitemap 已生成但线上提交前发现域名占位符的修复复盘。

## 6. comparison 内容结构

适用目标：帮助用户在多个方案、格式或工具之间做判断。

必须原则：

- 对比标准要先声明。
- 测试条件要写清楚。
- 没有真实测试的数据不得写成测试结论。
- 推荐结论要带适用边界。

建议结构：

1. 对比对象
2. 适用场景
3. 评估标准
4. 测试或示例条件
5. 对比表
6. 差异解释
7. 推荐选择
8. 限制与例外
9. 相关工具

字段建议：

```js
comparison: {
  items: [],
  criteria: [],
  testConditions: "",
  matrix: [],
  recommendation: "",
  limitations: ""
}
```

首批可规划但不在本阶段生成的选题：

- Base64 编码和 URL 编码有什么区别。
- IPv4 和 IPv6 查询结果怎么看。
- 10 位和 13 位 Unix 时间戳的差异。
- UTM Builder 和 UTM Analyzer 分别适合什么场景。

## 7. Topic Hub 规划

Topic Hub 不能只是链接集合。每个专题页至少包含：

- 专题说明
- 新手路径
- 常见问题
- 核心工具
- 核心指南
- 典型故障
- 推荐阅读顺序

### 7.1 域名与 DNS

建议 URL：`/topics/domain-dns/`

核心工具：

- `/tools/dns-lookup`
- `/tools/domain-lookup`
- `/tools/ip-lookup`
- `/tools/http-headers`
- `/tools/ssl-certificate`

核心内容：

- DNS 记录类型说明。
- 域名解析到 IP 后如何排查。
- 域名解析正常但网站打不开。
- 公网 IP 与内网 IP 区别。
- SSL 证书与 HTTPS 检查。

推荐阅读顺序：

1. DNS 记录类型。
2. 域名查询到 IP 后怎么排查。
3. 域名解析正常但网站打不开。
4. HTTP Headers 与 SSL 证书检查。

### 7.2 开发调试

建议 URL：`/topics/developer-debug/`

核心工具：

- `/tools/json-format`
- `/tools/base64`
- `/tools/jwt-parser`
- `/tools/regex-tester`
- `/tools/timestamp`
- `/tools/url-parser`
- `/tools/hash-generator`

核心内容：

- JSON 报错排查。
- Base64 中文乱码。
- JWT 三段结构和过期时间。
- 正则常用示例。
- 时间戳 10 位和 13 位差异。

推荐阅读顺序：

1. JSON 格式化报错排查。
2. Base64 编码解码与乱码处理。
3. JWT Header、Payload、Signature。
4. 时间戳单位与时区。
5. 正则表达式常见示例。

### 7.3 网站运营

建议 URL：`/topics/website-operations/`

核心工具：

- `/tools/utm-builder`
- `/tools/utm-analyzer`
- `/tools/url-parser`
- `/tools/dns-lookup`
- `/tools/http-headers`
- `/tools/text-dedupe-sort`

核心内容：

- UTM 参数命名规范。
- UTM 链接生成与检查。
- robots.txt、sitemap、canonical 的基础检查。
- 推广链接解析与参数排查。
- 网站上线后的基础技术检查清单。

推荐阅读顺序：

1. UTM 参数设置指南。
2. UTM Builder 与 Analyzer 的使用边界。
3. URL 解析与参数检查。
4. Sitemap、robots.txt、canonical 基础检查。

## 8. Editorial Policy 设计

建议新增 URL：`/editorial-policy/`

页面目的：

- 解释 toolsbar.cn 的内容来源和维护方式。
- 明确 AI 是否参与内容草拟。
- 说明人工和程序校验边界。
- 提供纠错和联系路径。
- 增强站点信任度，但不伪造“专家团队”或不存在的资质。

建议页面结构：

1. 网站维护者说明
2. 内容创建流程
3. AI 辅助使用说明
4. 人工审核与程序校验
5. 数据来源与限制
6. 更新时间与修订记录
7. 错误反馈与联系方式
8. 广告与独立性说明
9. 隐私与本地处理说明

推荐表述边界：

- 可以说明：toolsbar.cn 是一个独立维护的在线工具项目。
- 可以说明：部分内容会使用 AI 辅助整理初稿，但发布前需要人工检查。
- 可以说明：工具页测试、SEO 检查和站点构建通过脚本校验。
- 不应说明：Google 已认可本站内容质量。
- 不应说明：有不存在的专家团队、官方授权、客户案例或内部数据。

可选新增作者页：`/about/editorial/`

该页可以作为站点维护说明页，和 `/editorial-policy/` 互相链接。

## 9. 与现有代码的衔接方案

建议后续实施顺序：

1. 在 `src/content/articles.js` 为 20 篇现有文章补 `article_type`。
2. 在 `scripts/generate-articles.js` 增加 `article_type` 枚举校验。
3. 在文章列表卡片和文章详情页显示类型标签。
4. 新增 editorial policy 数据或静态页面生成脚本。
5. 新增 topic hub 配置与生成逻辑。
6. 将 topic hub 加入 sitemap、导航或相关内容入口。
7. 再开始逐篇扩充 troubleshooting、case-study、comparison 内容。

建议现有文章初始类型映射：

| slug | 建议 article_type |
| --- | --- |
| `json-format-error-guide` | `troubleshooting` |
| `unix-timestamp-10-vs-13` | `comparison` |
| `base64-chinese-garbled-text` | `troubleshooting` |
| `jwt-three-parts-explained` | `reference` |
| `dns-record-types-guide` | `reference` |
| `utm-parameters-guide` | `guide` |
| `cron-expression-examples` | `guide` |
| `text-deduplicate-sort-guide` | `guide` |
| `public-ip-vs-private-ip` | `comparison` |
| `domain-resolves-but-site-unreachable` | `troubleshooting` |
| `ip-address-lookup-results-guide` | `guide` |
| `domain-ip-lookup-troubleshooting-guide` | `troubleshooting` |
| `common-regex-examples-guide` | `guide` |
| `uuid-vs-hash-identifiers` | `comparison` |
| `password-length-and-strength` | `guide` |
| `qr-code-not-scanning` | `troubleshooting` |
| `javascript-formatting-guide` | `guide` |
| `css-formatting-guide` | `guide` |
| `html-formatting-guide` | `guide` |
| `sql-formatting-guide` | `guide` |

## 10. 验收标准

P2 实施完成后建议至少满足：

- 20 篇现有文章全部具备合法 `article_type`。
- 文章生成脚本会校验 `article_type`。
- 文章列表或详情页能让用户看出内容类型。
- 至少 3 个 topic hub 可访问并进入 sitemap。
- 每个 topic hub 不只是链接列表，包含专题说明、新手路径、常见问题、核心工具、核心指南、典型故障、推荐阅读顺序。
- `/editorial-policy/` 可访问并进入 sitemap。
- 内容中明确区分真实测试、示例场景、经验总结和推断。
- 不把技术测试通过写成 AdSense 一定通过。

## 11. 风险与边界

- P2 设计和实施只能降低 Low Value Content 风险，不能保证 AdSense 一定通过。
- case-study 必须避免伪造真实客户、真实收入、真实流量或 Google 官方判断。
- comparison 如涉及速度、准确率、覆盖率等结论，必须有测试条件或明确标注为示例。
- topic hub 若只堆链接，仍然可能被视为低价值聚合页。
- editorial policy 应真实、克制、可验证，不能写成品牌包装文案。

## 12. 下一阶段建议

下一步建议进入 P2-1 最小实现：

1. 为 `src/content/articles.js` 的 20 篇文章补充 `article_type`。
2. 在 `scripts/generate-articles.js` 增加枚举校验。
3. 在文章列表和详情页展示内容类型标签。
4. 运行现有生成、SEO、sitemap 和 preflight 检查。

完成 P2-1 后，再进入 `/editorial-policy/` 与 3 个 topic hub 的页面建设。
