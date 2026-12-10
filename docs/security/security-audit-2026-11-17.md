# 周期安全审计存档（2026-11-17）

## 结论

**审计完成——未发现中等或更高严重度的已确认漏洞。**

## 审计信息

| 项 | 内容 |
| --- | --- |
| 审计日期 | 2026-11-17 |
| 基线 commit | `532e673`（2026-11-11 基线） → 本次 `7bc8eb8c3f2188afe2ec463f78f393d5346923f9` |
| 范围 | 基线以来增量 diff（3 个提交、101 文件）+ 运行时关键面全量复核 |
| 判定阈值 | 严重度 ≥ MEDIUM，且具备可端到端论证的利用路径（攻击者可控输入 → 具体代码路径 → 影响） |
| 排除类目 | DoS/资源耗尽、过期依赖、日志注入、理论性/推测性风险 |

## 一、基线以来增量变更逐项复核（3 提交）

| 提交 | 变更 | 安全面复核结果 |
| --- | --- | --- |
| `8d0601b` feat(promo) | SSL/DNS/site-check 页新增腾讯云 CPS 推广位；`app.js` 新增推广位曝光/点击埋点 | 埋点仅上报 placement/device/vendor/relevance，promoId 经 `^[a-z0-9-]{1,40}$` 校验（app.js:171-173），不携带用户查询内容；相关性判定只产出 "hit"/"miss" dataset 值，无 HTML 拼接；推广链接为静态配置 URL |
| `ddfc888` feat(seo) | 测评簇精简、证据分级；`server.js` 新增 `reviewRetiredRedirects` 301 跳转；`generate-articles.js` 相关测评链接 | 跳转目标来自配置 Map（src/config/reviews.js:143），路径仅作查表键，非开放重定向；`reviewRenderer.js` 与文章生成的新增插值均经 `escapeHtml`；校验失败即构建失败 |
| `7bc8eb8` fix(dns) | `readAndScrubQueryParams` 从函数作用域提升到全局（app.js:688-705） | 纯作用域修复；深链参数仍只写入 `input.value` 与 `replaceState`，先读后立即从地址栏移除 |

`deploy/*.ps1` 同批移除了硬编码的服务器地址，改从 `TOOLSBAR_SSH_HOST` 环境变量或本机 `.env` 读取——敏感面收敛的改进。`.env.example` 仅新增占位符。`git log --all -- .env` 确认凭据文件从未入库。

## 二、运行时关键面全量复核（当前 HEAD）

### A. 认证与访问控制
- 无登录/会话/角色/管理端点/写接口的前提仍成立；3 个新增提交均未引入。
- `getClientIp`（server.js:819-834）仍只在直连对端为内网时采信转发头；应用默认仍绑 `127.0.0.1`（server.js:22）。
- 限流桶硬上限与过期回收仍在（server.js:836-873）；诊断类 API 独立配额 + 进程内并发槽（server.js:188-200、875-883）。

### B. 注入向量
- 路径遍历三重防御仍在（server.js:1087-1099）：WHATWG URL 归一化 → `path.normalize` + 前导 `../` 剥离 → `PUBLIC_DIR` 前缀校验；全程不对 pathname 做解码。
- 全仓唯一的 `decodeURIComponent` 在 `/ip/` 旧链路由（server.js:1020），输出经 `encodeURIComponent` 后仅作跳转查询参数，不进文件路径。
- 模板变量仍只喂受信配置（siteConfig.js:99-103）；统计 ID 仍走 `^[a-zA-Z0-9_-]+$` 白名单（siteConfig.js:39、:56）。
- 客户端 13 处 `innerHTML` 的动态值均经 `escapeText`，URL 经 `encodeURIComponent`（app.js:1838-2098、3002、3201-3203）；`mbti-test.js:310` 数据来自静态配置。
- 生产请求路径无 `child_process`/`eval`/`new Function`；唯一 spawn 在 scripts/local-service.js:56，参数固定。

### C. 外部交互（SSRF）
- 五道校验链完整（当前 HEAD 逐行确认）：协议/端口/凭证白名单（httpHeadersInspector.js:173-199）→ 主机名与 IP 黑名单（networkTargetPolicy.js:10-26、61-109，覆盖环回/私网/CGNAT/元数据/保留段）→ DNS 结果逐地址复核（networkTargetPolicy.js:51-59）→ 连接期自定义 `lookup` 固定已校验地址、关 `autoSelectFamily`，阻断 DNS rebinding（httpHeadersInspector.js:259-268）→ 重定向逐跳复检 + 循环检测（httpHeadersInspector.js:89-124）。
- site-check、SSL 检测复用同一策略层（siteDiagnostics.js:18-29、sslCertificateInspector.js:107-134）。
- 其余出站请求目标固定：汇率 `open.er-api.com`（server.js:79）、Bing Webmaster（bing.js:12）、IndexNow；无用户可控 host。
- 新增提交未引入任何出站请求或接收型端点。

### D. 敏感数据处理
- `.env` 在 `.gitignore`（第 8 行）且历史无提交记录。
- Bing API Key 双层脱敏仍在：调用层（bing.js:62）与脚本兜底层（fetch-traffic.js:154-156）。
- 应用错误日志只记 method/path/状态码，明确排除查询串（server.js:932-941）。
- 新增推广埋点符合最小化口径，不携带域名/IP/查询内容（app.js:168-182）。
- `/healthz` 仍只返回版本/uptime/时间戳（server.js:898-911）。

## 三、本次评估并排除的候选项

| 候选项 | 位置 | 排除理由 |
| --- | --- | --- |
| retired 测评 301 跳转开放重定向 | server.js:1029-1037 | `retiredTarget` 取自 `reviewRetiredRedirects` 配置 Map（src/config/reviews.js:143-149），pathname 仅作查表键，用户无法控制 Location |
| 推广埋点泄露查询内容 | app.js:168-182 | 上报字段白名单化且 promoId 有正则校验，detail 不含用户输入 |
| `affiliateLinks` 原型链查表 | server.js:354-356 | 普通对象字面量，伪造 key 命中 `constructor` 后 `link.status === "active"` 不成立，落到维护页 |
| DNS 缓存无条目上限 | server.js:648-651 | 仅高频注入下增长，属 DoS 类目，维持基线排除口径；已有 500 条触发清理的软约束 |

## 四、遗留备注

- 与基线一致的可选加固项：`dnsCache` 可对齐 `diagnosticCache.js` 的 LRU + `maxEntries` 模式（非漏洞）。
- 下次周期审计起点：`7bc8eb8c3f2188afe2ec463f78f393d5346923f9`（已同步更新 periodic-audit-checklist.md）。
