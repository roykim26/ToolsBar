# A5 改动时间线（2026-10-15 起，生成于 2026-12-09）

共 28 个提交。标记 ★ 的是可能影响搜索表现的提交。

| 提交 | 日期 | 说明 |
| --- | --- | --- |
| 7bc8eb8 | 2026-11-14 | fix(dns): 修复深链参数函数作用域导致的查询误报错 |
| ddfc888 | 2026-11-14 | ★ feat(seo): 精简测评簇、补充证据分级与工具页/文章页内链 |
| 8d0601b | 2026-11-14 | feat(promo): add Tencent CPS placements to SSL, DNS, and site-check pages |
| 177bf4e | 2026-11-11 | docs(security): add 2026-11-11 audit baseline and periodic checklist |
| 532e673 | 2026-11-09 | feat(traffic): compare checkpoints with baseline and previous runs |
| 15fcba9 | 2026-11-09 | ★ fix(traffic): bust page cache when verifying deployed SEO markers |
| 1b2e36d | 2026-11-09 | ★ feat(traffic): add SEO checkpoint monitor with Feishu push |
| 04874b4 | 2026-11-09 | ★ feat(content): add long-tail explainers for five priority tool pages |
| d5f9616 | 2026-11-09 | feat(traffic): add daily Feishu digest push |
| 760954c | 2026-11-09 | ★ feat(traffic): add Bing Webmaster pipeline and refresh ip-lookup SEO |
| be3e5c3 | 2026-10-28 | feat(content): add scheduled publishing for the next six months |
| 13e3bc7 | 2026-10-25 | content(home): add domain lookup rewrite to recent updates |
| 000a624 | 2026-10-25 | content(domain-lookup): rewrite guide copy and align FAQ schema |
| 6fd6f81 | 2026-10-25 | chore: ignore .trae workspace directory |
| 6f64482 | 2026-10-24 | fix(network): avoid uncaught ENETUNREACH when connecting to pinned IPv6 addresses |
| cb0bd18 | 2026-10-24 | chore(deploy): add logrotate config for the external error log |
| ef80888 | 2026-10-24 | ★ fix(analytics): stop reporting user input from deep links and tool events |
| 2b62501 | 2026-10-24 | feat(logging): keep error logs outside release directories |
| 5549149 | 2026-10-23 | fix(diagnostics): honor abort signals so timed-out probes release their sockets |
| 03be667 | 2026-10-23 | fix(logging): keep stack and request context for API errors |
| 4bd941f | 2026-10-23 | docs(deploy): fix rollback hint to restart PM2 |
| e153492 | 2026-10-23 | fix(deploy): restart PM2 so the new release path is loaded |
| b4f65e3 | 2026-10-23 | fix(security): drop duplicate app-level HSTS header |
| f3994fc | 2026-10-23 | fix(cache): version vendor asset URLs by dependency version |
| e280116 | 2026-10-23 | fix(deploy): fail hard and roll back when health does not match |
| a5d09fe | 2026-10-23 | feat(security): send HSTS on every response |
| f09eda4 | 2026-10-23 | fix(security): bind app to loopback by default |
| 82882f4 | 2026-10-23 | fix(security): harden client IP trust and outbound diagnostic limits |

## 已知的三次关键上线

- 2026-10-28 `be3e5c3` 上线「未来六个月定时发布」
- 2026-11-09 `04874b4` 给 5 个重点页加长尾解释段
- 2026-11-14 `ddfc888` 同日改内链 + 精简测评簇 + 加 CPS 位（三变量同时改，无法归因）
