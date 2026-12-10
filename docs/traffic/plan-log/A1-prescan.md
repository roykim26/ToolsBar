# A1 预扫（12-09 下午，离线部分）

> 这是正式 A1 之前的**离线初查**，只记录已核实的仓库事实，不下结论。
> 正式 A1（12-14 前）要补的是「线上实际返回的状态码 / robots / canonical」与「Bing 侧实际收录了哪些 URL」。

## 已核实

| 事实 | 数值 | 证据 |
|---|---|---|
| sitemap 模板里的路由数 | 109 | `public/sitemap.xml`（`<loc>{{SITE_ORIGIN}}/...`，运行时渲染） |
| 其中 `/articles/*` | 39 | `grep -c "/articles/" public/sitemap.xml` |
| `/char/*` 在 sitemap 中 | **0** | `grep -o '/char/' public/sitemap.xml` 无命中 |
| 服务端是否存在 `/char/` 路由 | **无** | `grep -rn "/char/" server.js src/**/*.js` 无命中 |
| Bing 侧 inIndex（最新一天） | **1,612** | `data/traffic/2026-12-09.json` → `sources.*.crawlStats` 最新行 |
| inIndex 起点（7-19） | 35 | 同上，`crawlStats` 首行 |
| 索引 / 已发布页 比值 | **约 14.8 倍** | 1,612 ÷ 109 |

## 由此收窄的可能性

原本三条路线（`/char/*` 占大头 / 参数变体 / 未发布文章），现在可以**排除第一条**——仓库里根本没有 `/char/` 这个路由，sitemap 里也没有。剩下：

1. **参数变体**（最可能）：工具页是否吃 `?domain=` / `?ip=` / `?q=` 这类参数，且返回 200 + 自指 canonical？如果是，Bing 会把每个参数组合当独立页收录。`server.js:398` 有 `getCanonicalRedirect`，但只在「非规范路由」时重定向，**带参数访问规范路由时 `search` 被原样拼回**（`return \`${canonicalRoute}${search}\``），说明参数是被保留的，不是被收敛的。
2. **未发布/草稿页**：需要上线后 `curl` 抽查 404 与 `noindex` 头。
3. **名字子域**（`name-subdomain sitemap 2,115`）如果也被算进同一个 inIndex 口径，则 1,612 可能根本不是主站数字——**先确认 inIndex 的 siteUrl 口径**再谈膨胀。

## 正式 A1 的待办（交给 12-10 ~ 12-14 的日推进）

- [ ] 确认 `crawlStats.inIndex` 对应的 siteUrl 是 `https://toolsbar.cn/` 还是含子域（`sources` 里的 siteUrl 字段已记 `https://toolsbar.cn/`，需与 Bing 后台核对是否单站点口径）。
- [ ] 抽查 20 条 URL：6 条工具页带参数（`?domain=example.com` 等）、6 条文章、4 条不存在路径、4 条大小写/尾斜杠变体，记录 status / `robots` 元标签 / canonical / 是否与规范页内容重复。
- [ ] 用 Bing Webmaster 的「URL 检查」或 sitemap 对比，列出至少 10 个「被收录但不在 sitemap」的真实 URL，归类。
- [ ] 结论必须落到三条路线之一，并给出对应动作（参数变体 → canonical + 参数白名单；未发布页 → noindex + 移除请求；子域混淆 → 先修口径再谈优化）。

## 不要做的事

在 A1 出结论前**不要**动 robots.txt、不要批量 noindex、不要改 canonical 策略——11-14 那次多变量同改已经让归因失效过一次。
