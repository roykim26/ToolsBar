# toolsbar.cn AdSense P1 Pilot 工具页价值升级报告

日期：2026-08-14  
阶段：P1 Pilot  
范围：仅改造 5 个人工确认的首批核心工具：`json-format`、`base64`、`jwt-parser`、`dns-lookup`、`utm-builder`。未扩展到其他 35 个工具，未进入 P2。

## 1. 本阶段结论

P1 Pilot 已完成首批 5 个工具页的内容价值增强。每个工具页新增了围绕真实使用意图的结构化内容：

- 适合什么时候使用
- 可直接尝试的示例
- 结果怎么看
- 常见错误与排查
- 数据处理说明
- 更具体的差异化 FAQ

本阶段目标是验证工具页内容升级模板和数据结构是否可行，不代表全部工具页已完成 AdSense 内容价值整改，也不代表 AdSense 再申请一定通过。

## 2. 改造方式

### 数据层

- 涉及文件：`src/config/toolsSeo.js`
- 新增字段：`pilotContent`
- 覆盖范围：仅 5 个 Pilot 工具。
- 内容包含：`scenarios`、`example`、`resultFields`、`troubleshooting`、`dataHandling`。
- 同时为 5 个工具替换了前置 FAQ，减少“是否免费/是否注册”这类泛化 FAQ 的占比。

### 渲染层

- 涉及文件：`src/services/toolSeoRenderer.js`
- 新增逻辑：当工具存在 `pilotContent` 时，自动渲染 P1 Pilot 内容模块。
- 对没有 `pilotContent` 的其他工具无额外输出。

### 样式层

- 涉及文件：`public/assets/styles.css`
- 新增样式：`tool-pilot-content`、`tool-pilot-section`、`tool-pilot-card-list`、`tool-pilot-example`。
- 移动端：在小屏下卡片从双列降为单列，示例代码块允许局部横向滚动。

## 3. 单页改造摘要

### `/tools/json-format`

- 增加接口联调、配置检查、日志 JSON 排错、提交前压缩等场景。
- 示例使用压缩 JSON，帮助用户对比格式化和压缩输出。
- 解释对象/数组层级、字符串和数字、错误位置、压缩结果。
- 排查 `Unexpected end of JSON input`、`Unexpected token`、中文乱码、业务字段错误。
- 明确 JSON 格式化在浏览器本地处理，敏感数据建议脱敏。

### `/tools/base64`

- 增加接口字段传输、中文乱码、JWT 前两段、临时文本编码等场景。
- 示例使用中文文本 `实用工具吧 ToolsBar`。
- 解释编码结果、解码结果、填充等号、URL Safe 字符。
- 排查非法字符、中文乱码、内容截断、误把 Base64 当加密。
- 明确普通文本编码解码在浏览器本地完成。

### `/tools/jwt-parser`

- 增加 401 排查、用户声明核对、前端拿错 Token、学习 JWT 结构等场景。
- 示例使用演示 Token，并明确签名只是演示。
- 解释 Header、Payload、Signature、时间声明。
- 排查过期、签名错误、aud/iss 不匹配、Payload 解析失败。
- 明确页面只做本地解码，不宣称生产验签。

### `/tools/dns-lookup`

- 增加域名刚改解析、网站打不开、邮箱异常、TXT 验证等场景。
- 示例使用 `example.com` 查询多类记录。
- 解释 A/AAAA、CNAME、MX、TXT。
- 排查记录类型查错、缓存新旧不一致、CNAME 后仍打不开、IPv6 异常。
- 明确 DNS 查询需要服务器查询，结果代表查询时刻。

### `/tools/utm-builder`

- 增加社媒推广、广告素材 A/B、邮件/社群活动、发布前参数检查等场景。
- 示例使用 toolsbar 工具页 URL 和常见 UTM 字段。
- 解释 source、medium、campaign、content/term。
- 排查双问号、来源命名拆散、中文编码、站内 UTM 污染归因。
- 明确链接生成在浏览器本地完成，但不代表第三方统计平台已正确记录。

## 4. 验证结果

已通过：

```bash
npm run seo:structure
npm run preflight
npm run sitemap:audit
npm run check
```

页面渲染抽查：

- `/tools/json-format`：200，包含 `tool-pilot-content`、`适合什么时候使用`、`数据处理说明`
- `/tools/base64`：200，包含 `tool-pilot-content`、`适合什么时候使用`、`数据处理说明`
- `/tools/jwt-parser`：200，包含 `tool-pilot-content`、`适合什么时候使用`、`数据处理说明`
- `/tools/dns-lookup`：200，包含 `tool-pilot-content`、`适合什么时候使用`、`数据处理说明`
- `/tools/utm-builder`：200，包含 `tool-pilot-content`、`适合什么时候使用`、`数据处理说明`

## 5. 移动端抽查

抽查视口：390x844

截图路径：

- `output/playwright/p1-json-format-390.png`
- `output/playwright/p1-base64-390.png`
- `output/playwright/p1-jwt-parser-390.png`
- `output/playwright/p1-dns-lookup-390.png`
- `output/playwright/p1-utm-builder-390.png`

抽查结论：

- JSON 格式化页首屏正常，工具主体仍在页面上方。
- UTM 链接生成器表单和操作按钮在移动端正常换行，未见明显重叠。
- 新增 Pilot 内容模块使用卡片布局，小屏降为单列；示例代码块采用局部横向滚动。

## 6. 当前未进入的事项

本阶段未做：

- 未扩展到 15 个核心工具。
- 未改造剩余 35 个工具。
- 未新增文章、案例或专题页。
- 未建设 `article_type`、topic hub、editorial policy。
- 未修改服务器或部署配置。
- 未提交 AdSense。
- 未自动提交 Git。

## 7. 下一步建议

建议先人工确认 5 个 Pilot 页面在桌面端和移动端的内容体验。如果确认 Pilot 模板可接受，再进入 P1 扩展阶段，将同样结构扩展到 10 个额外核心工具，使核心工具总数达到 15 个。

建议下一批候选工具：

- `/tools/domain-lookup`
- `/tools/ip-lookup`
- `/tools/http-headers`
- `/tools/ssl-certificate`
- `/tools/cron-parser`
- `/tools/regex-tester`
- `/tools/timestamp`
- `/tools/javascript-formatter`
- `/tools/html-formatter`
- `/tools/sql-formatter`

扩展前建议先固定 Pilot 内容规范：每个工具至少 4 个使用场景、1 个可复现实例、4 个结果解释、4 个排错项、3 个数据处理说明和 4 个差异化 FAQ。
