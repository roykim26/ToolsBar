# toolsbar.cn AdSense P0 技术质量整改报告

日期：2026-08-14  
阶段：P0 技术与基础质量整改  
范围：仅修复 `docs/adsense/adsense-audit-before.md` 中已确认的 P0 明确问题，不进入 P1/P2 内容价值改造。

## 1. 本阶段结论

P0 明确技术问题已完成小范围整改与快速验收：

- SEO 结构校验脚本已同步当前 40 个工具目录。
- 首页工具数量文案已从旧的 30 个/30 多个同步为 40 个。
- 线上 `/robots.txt` 与 `/sitemap.xml` 已确认输出真实 `https://toolsbar.cn` 地址，不含 `{{SITE_ORIGIN}}` 占位符。
- 移动端局部触控尺寸已做小范围修正，并完成 390x844 代表页面截图抽查。
- `seo:structure`、`sitemap:audit`、`preflight` 均已通过。

本阶段只说明技术基线问题已收敛，不代表 AdSense Low Value Content 已经解决，也不代表 AdSense 再申请一定通过。

## 2. 修复项

### P0-1 SEO 结构校验脚本与当前工具目录不同步

- 修复状态：已修复。
- 涉及文件：`scripts/check-tools-seo.js`
- 变更内容：营销分类期望列表补入 `xiaohongshu-cover`，与 `src/config/toolsSeo.js` 当前配置一致。
- 涉及 URL：`/tools/marketing`、`/tools/xiaohongshu-cover`
- 验证结果：`npm run seo:structure` 通过。
- 改动风险：低。

### P0-2 首页工具数量文案不一致

- 修复状态：已修复。
- 涉及文件：`public/index.html`
- 变更内容：首页 meta description 中的“30 多个”改为“40 个”；首页 hero eyebrow 中的“30 个轻量在线工具”改为“40 个轻量在线工具”。
- 涉及 URL：`/`
- 验证结果：额外检查确认 `public/index.html` 不再包含 `30 个` 或 `30 多个`，并包含 `40 个` 文案。
- 改动风险：低。

### P0-3 Sitemap / Robots 线上占位符风险

- 修复状态：无需代码修复，已完成线上确认。
- 涉及文件：`public/sitemap.xml`、`public/robots.txt`、`server.js`、`src/config/siteConfig.js`
- 涉及 URL：`/robots.txt`、`/sitemap.xml`
- 线上确认结果：
  - `https://toolsbar.cn/robots.txt` 返回 `Sitemap: https://toolsbar.cn/sitemap.xml`
  - `https://toolsbar.cn/sitemap.xml` 返回 `200`
  - sitemap 含 `https://toolsbar.cn`
  - sitemap 不含 `{{SITE_ORIGIN}}`
  - sitemap URL 数量为 72
  - 第一条 URL 为 `https://toolsbar.cn/`
- 改动风险：无本轮代码改动；后续部署仍需保留该检查。

### P0-4 移动端触控尺寸局部不足

- 修复状态：已做小范围修正。
- 涉及文件：`public/assets/styles.css`
- 变更内容：将首页热门词按钮、代码格式化布局切换按钮、HTTP 状态码快捷按钮、文章筛选按钮、使用场景/处理卡片内链接、工具目录统计标签和侧栏分类入口等低于 40px 的触控控件提升到约 40px。
- 涉及 URL：`/`、`/tools/javascript-formatter`、`/tools/http-status-code`、`/articles`、`/tools`
- 验证结果：390x844 移动端代表页面截图抽查未发现明显遮挡、重叠或首屏布局挤压。
- 改动风险：中低；后续如继续改 UI，应保留移动端视觉回归。

## 3. 验证命令

已通过：

```bash
npm run seo:structure
npm run sitemap:audit
npm run preflight
```

关键输出：

- `Tools SEO structure check passed.`
- `Sitemap URL audit passed with 72 public routes.`
- `Preflight passed.`

## 4. 移动端抽查

抽查视口：390x844

抽查页面：

- `/`
- `/tools/javascript-formatter`
- `/tools/http-status-code`
- `/articles`
- `/tools`

截图路径：

- `output/playwright/p0-home-390.png`
- `output/playwright/p0-js-formatter-390.png`
- `output/playwright/p0-http-status-390.png`
- `output/playwright/p0-articles-390.png`
- `output/playwright/p0-tools-dir-390.png`

抽查结论：

- 首页热门词按钮增高后未遮挡搜索框或信任行，横向热门词区域保持局部滚动。
- JavaScript 格式化页的布局切换按钮正常显示，无文字重叠。
- HTTP 状态码页快捷按钮多行换行正常，未挤压结果卡片。
- 文章列表页筛选按钮正常，未见明显重叠或布局挤压。
- 工具目录页统计标签和分类卡片显示正常。

## 5. 当前未进入的事项

本阶段未处理以下 P1/P2 内容价值问题：

- 未改造工具页内容深度。
- 未新增真实示例、错误排查、FAQ 或结果解释模块。
- 未批量生成文章。
- 未建设 topic hub、case study、comparison 或 editorial policy。
- 未提交 AdSense。
- 未自动提交 Git。

## 6. 残留状态与注意事项

- 工作区在本阶段前已有 `public/sitemap.xml` 修改，本阶段未覆盖该既有修改。
- `docs/adsence/` 是既有未跟踪目录，包含项目总体整改规范。
- `docs/adsense/` 为本轮审计与 P0 报告目录。
- Playwright Chromium 浏览器缓存已安装到本机用户缓存目录，用于移动端截图复核；未修改项目依赖。

## 7. 下一步建议

建议进入 P1 Pilot 前先由人工确认本 P0 报告与截图。如果确认通过，下一阶段应只选择 5 个核心工具做 P1 Pilot，不要一次性扩展到全部 40 个工具。

建议首批候选工具：

- `/tools/json-format`
- `/tools/base64`
- `/tools/jwt-parser`
- `/tools/dns-lookup`
- `/tools/utm-builder`

P1 Pilot 的目标不是堆字数，而是为每个核心工具补齐真实场景、可点击示例、结果解释、常见错误排查、差异化 FAQ、相关指南和数据处理说明。
