# ToolsBar 项目归档与续作清单

归档日期：2026-09-22  
归档范围：截至本地 Git `HEAD` 的仓库状态、已完成能力、验证入口和待办边界。

## 1. 交接快照

| 项目 | 状态 |
|---|---|
| 项目 | ToolsBar（中文网站、域名、IP 与网络诊断工具平台） |
| 当前分支 | `codex/tool-platform` |
| 当前基线 | `6ec4023` — `fix: adjust homepage and smoke test`（2026-09-12） |
| 应用版本 | `0.5.1` |
| 远端 | `origin`：`https://github.com/roykim26/ToolsBar.git` |
| 工作区 | 归档开始时 clean；无既有未提交代码或文件 |
| 本次 Git 操作 | 仅创建本归档文档并进行本地提交；不推送、不部署 |

生产状态不在本归档范围内。代码已提交或本地检查通过，不等同于已推送、已部署或线上已验证。

## 2. 已完成的产品能力

- 已形成 40 个工具的统一平台：公共模板、导航、工具 SEO 配置、目录页、自动化脚手架和公开路由管理。
- 网络诊断主线已覆盖 IP 查询、域名查询、DNS、HTTP Headers、HTTP 状态码、SSL 证书、CIDR/子网及网站综合诊断（Site Check）。
- IP 查询使用本地 `ip2region` IPv4/IPv6 xdb 数据库，不依赖第三方查询 API；当前公网 IP 与指定 IP 查询均受隐私约束，分析事件不记录输入值或完整查询结果。
- 已具备 SSRF 防护、网络查询超时和错误分类、限流、安全响应头、错误日志、静态资源缓存和 Site Check 分模块降级/缓存能力。
- 代码格式化工具在浏览器 Web Worker 运行，具备文件拖放、草稿恢复、复制/下载、错误行定位和性能检查。
- 已有文章、专题、Sitemap、canonical、结构化数据和 SEO 生成/审计流程；首页优先展示 Site Check、IP、Domain、DNS、SSL、HTTP 等网络主线入口。
- 已有百度统计和 51.la 的匿名使用事件；不采集 IP、域名、URL、文本或查询结果等敏感输入。

## 3. 最近完成记录

| 日期 | 提交 | 结果 |
|---|---|---|
| 2026-09-11 | `2143d99` | 版本升级至 `0.5.1`。 |
| 2026-09-11 | `1780da8` | 更新工具与相关文档。 |
| 2026-09-12 | `20371d2`、`27f2dd9`、`6ec4023` | 持续调整首页元数据/展示与 smoke test；当前基线为 `6ec4023`。 |

较早的重要里程碑：2026-08-27 完成网络诊断与 SEO 优先级梳理（`e563f4b`）；2026-08-28 完成工具平台 P0/P1 升级与 51.la 事件跟踪；2026-07-27 完成 HTTP/SSL、代码格式化平台和提词器 MVP。

## 4. 关键文档与代码入口

| 用途 | 入口 |
|---|---|
| 产品范围与发布门禁 | `docs/product-scope.md` |
| 历史执行交接与任务状态 | `docs/adsense/toolsbar-development-handoff-2026-08-31.md` |
| P0/P1/P2 执行基准 | `docs/adsense/toolsbar-p0-p1-p2-plan-2026-08-29.md` |
| IP 页面后续专项方案 | `docs/toolsbar-ip-page-optimization-plan-2026-09-11.md` |
| 工具与 SEO 配置 | `src/config/toolsSeo.js`、`src/config/publicRoutes.js` |
| 服务端与 API 路由 | `server.js` |
| 网络诊断服务 | `src/services/` |
| 文章内容 | `src/content/articles.js`、`src/content/articleExpansions.js` |
| 自动化检查 | `scripts/check-*.js`、`scripts/smoke-test.js`、`scripts/preflight.js` |

## 5. 待办队列与执行约束

按现有交接基准，后续按以下顺序推进；每项完成后停止并单独验收，未经确认不得自动进入下一项。

1. `P1-IP-CONTENT-01`：盘点现有 IP 内容，只处理确认存在的一个独立内容缺口；若不存在缺口，记录“无需新增”，不为凑数量新增文章。
2. `P1-DOMAIN-CONTENT-01`：在 IP 内容任务结束后，按同样的最小批次原则处理域名内容。
3. `P2-POST-01`：对邮编数据做只读质量审计，不修改页面、不生成地区 URL。
4. `P2-POST-02`：仅在 `P2-POST-01` 有明确结论后决定是否实施。
5. 发布与生产验证：须另获授权后才可 push、部署，并核对生产 SHA、核心工具 200、canonical/Sitemap、真实查询、PM2 和回滚路径。

商业化、Pro、监控和开放 API（历史计划 `P2-02` 至 `P2-05`）仍为 `SKIPPED`，需要新的立项与授权后才可开始。

### 不可突破的边界

- 不删除或变更已公开工具 URL；特别保护 `/tools/ip-lookup`、`/tools/domain-lookup` 和 `/` 的规范地址及 canonical。
- 网络主线优先；无真实需求、数据来源和维护责任时，不新增无关工具。
- 不为 SEO 批量生成同义工具页、低价值文章、地区页或未经审核的专题。
- Domain 只回答解析；HTTP/SSL 只提供自身摘要；跨模块诊断归 Site Check。单模块失败不得掩盖成功模块。
- 统计及日志不得记录用户查询输入和可识别的查询结果。
- 开发完成后至少执行本任务相关专项检查；发布前执行第 6 节的完整门禁。

## 6. 本地验证与发布前门禁

常用命令：

```powershell
npm run check
npm run seo:structure
npm run seo:final
npm run url:audit
npm run sitemap:audit
npm run preflight
```

按改动范围补充执行：`npm run formatter:check`、`npm run formatter:performance`、`npm run http:check`、`npm run network:check`、`npm run teleprompter:check`、`npm run articles`、`npm run sitemap`。生成文章或 Sitemap 会改写受管文件，执行前应确认工作区状态。

## 7. 下一次续作建议

1. 先阅读第 4 节列出的产品范围、执行基准和本归档，运行 `git status -sb` 确认接手基线。
2. 仅执行 `P1-IP-CONTENT-01` 的内容盘点，不直接改代码或批量写文章。
3. 如确认可实施，再将变更限定为一个最小批次，运行对应专项检查与完整门禁。
4. 完成后记录证据、提交本地 Git；push、部署与线上验证始终单独征求授权。
