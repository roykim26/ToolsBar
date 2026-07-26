# ToolsBar 工具平台基线

记录日期：2026-07-26
基线版本：0.1.6
底座改造目标版本：0.2.0

## 改造前基线

- 已启用工具：30 个。
- 工具分类：6 个。
- 公开路由：50 条。
- 浏览器端主脚本：`public/assets/app.js`，改造前 3858 行。
- 服务端：Node.js 原生 HTTP 服务。
- 生产依赖：`ip2region.js`。
- 基线检查：`npm run check`、`npm run preflight`、`npm run seo:structure` 全部通过。

## 工具分布

| 分类 | 数量 | 工具 |
| --- | ---: | --- |
| network | 4 | ip-lookup、domain-lookup、dns-lookup、postcode-lookup |
| developer | 10 | json-format、json-to-csv、url-parser、base64、timestamp、uuid-generator、hash-generator、regex-tester、jwt-parser、cron-parser |
| marketing | 3 | utm-builder、utm-analyzer、keyword-grouper |
| text | 5 | text-stats、text-dedupe-sort、character-limit、batch-replace、case-converter |
| converter | 4 | currency-converter、timezone-converter、color-converter、url-encode |
| productivity | 4 | qr-generator、password-generator、mbti-test、running-pace-calculator |

## 0.2.0 底座约束

- `src/config/toolsSeo.js` 是启用状态、路由、页面文件、分类和 SEO 的唯一工具配置源。
- `src/config/publicRoutes.js` 根据启用工具自动生成工具路由。
- `window.TOOL_GROUPS` 由服务端根据同一配置注入，`app.js` 不再维护第二份工具目录。
- 新工具默认以禁用草稿创建，完成实现和相关推荐后才允许启用。
- 工具 slug 和路由必须唯一，且不能占用分类 slug；多个入口可以复用同一个页面模板。
- 工具事件只允许记录工具、动作、操作名称和错误类型，不得记录用户输入。

## 常用命令

```powershell
npm run tool:new -- sample-tool --name=示例工具 --category=developer
npm run tool:new -- sample-tool --dry-run
npm run tool:check
npm run check
npm run preflight
```

脚手架会生成工具 HTML、独立脚本和禁用状态的配置草稿。将草稿内容审核并加入 `src/config/toolsSeo.js` 后，路由、目录、分类和 Sitemap 才会公开该工具。
