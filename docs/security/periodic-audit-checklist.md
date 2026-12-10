# 周期安全审计清单

适用于本仓库的周期性漏洞评估。目标与判定口径与基线存档一致：
只报告**严重度 ≥ MEDIUM** 且**具备可端到端利用路径**的已确认问题；理论性风险、DoS、过期依赖、日志注入不报告。

- 基线存档：[security-audit-2026-11-17.md](./security-audit-2026-11-17.md)（基线 commit `7bc8eb8`；上一基线 [2026-11-11](./security-audit-2026-11-11.md)，commit `532e673`）
- 判定阈值：攻击者身份 → 可控输入 → 确切代码路径 → 影响，四段齐全才算确认

## 一、何时执行

| 触发条件 | 范围 |
| --- | --- |
| 固定周期（建议每月一次） | 上一次审计基线 → 当前 HEAD 的增量 diff |
| 发布涉及服务端 / 脚本 / 部署改动 | 本次改动 diff，发布前执行 |
| 新增对外 API、新增出站请求目标、新增文件读写路径 | 该功能全量代码 |
| 新增环境变量或第三方凭据 | 该集成全量代码 |
| 距离上次审计超过 6 个月 | 全量复核（本清单全部条目） |

## 二、执行步骤

1. 确认范围：取 `LAST_AUDITED_COMMIT`（初始为 `7bc8eb8`，2026-11-17 审计后）到 `HEAD` 的 diff；无增量则做全量复核。
2. 沿 diff 梳理数据流：新增入口 → 是否经过既有校验助手 → 落到哪个 sink。
3. 按下列四组逐项复核，勾选通过项；任一项不通过即列为候选发现并做源码追踪。
4. 候选发现必须补齐「源侧证据 + 汇侧证据 + 既有防护是否被绕过」，缺一即丢弃。
5. 输出报告并更新基线 commit。

## 三、复核项

### A. 认证与访问控制

- [ ] **无认证前提仍成立**：仓库未新增登录、会话、角色、管理端点或写操作接口。新增了则必须单独审计认证逻辑。
- [ ] **客户端IP 解析未被放宽**：`getClientIp`（`server.js:819-834`）仍只在直连对端为内网时采信 `X-Forwarded-For`；应用仍默认绑定 `127.0.0.1`（`server.js:22`）。
- [ ] **限流桶仍有界**：桶数量上限与过期回收逻辑仍在（`server.js:838`、`server.js:862-872`），新增 API 已纳入限流分类。
- [ ] 若新增了 `/go/*` 类跳转：`Location` 仍只来自配置映射，路径参数仅作查表键。

**回归信号**：新增 `Authorization` 判断、新增写接口、新增 `X-Forwarded-For` 直采。

### B. 注入向量

- [ ] **路径遍历三重防御仍在**：`path.normalize` + 前导 `../` 剥离 + `PUBLIC_DIR` 前缀校验（`server.js:1077-1082`）；白名单路由（`server.js:1029-1030`）仍优先匹配。
- [ ] **未引入解码后拼接**：静态文件路径处理中没有对 `pathname` 追加 `decodeURIComponent`。
- [ ] **模板变量仅受信来源**：`src/config/siteConfig.js:102` 的替换仍只喂配置值；注入到 `<script>` 的动态值仍有字符白名单（参考 `siteConfig.js:39`、`:56`）。
- [ ] **客户端 HTML 拼接仍转义**：`public/assets/*.js` 中新增的 `innerHTML` / `insertAdjacentHTML` 引用的值经 `escapeText`，URL 经 `encodeURIComponent`。
- [ ] **无命令执行 / 动态求值**：生产请求路径无 `child_process`、`eval`、`new Function`；脚本层不把外部输入拼进命令行。
- [ ] 若新增数据库：SQL 必须参数化，禁用字符串拼接；该条自引入当次起生效。

**回归信号**：出现 `decodeURIComponent(pathname)`、`innerHTML = \`...${用户值}\``、`exec(` 拼接、`eval(`。

### C. 外部交互（SSRF / 出站）

- [ ] **校验链五道仍在**：协议端口白名单 → 主机名校验 → DNS 结果复核 → 连接期地址固定 → 重定向逐跳复检（`src/services/networkTargetPolicy.js:10/28/51/61`，`httpHeadersInspector.js:99/111-115/259`）。
- [ ] **新增出站请求**：host 与协议是否固定？用户可控只到 path（如查询参数）才可接受；可控 host/protocol 必须走 `networkTargetPolicy`。
- [ ] **重定向处理**：新增的 HTTP 客户端若有重定向，必须逐跳复检，不能整体跟随。
- [ ] **Webhook / 回调**：仓库若新增接收型端点，需校验来源签名或共享密钥；否则视为未授权入口。

**回归信号**：新增 `fetch(userInput)`、`axios.get(userInput)`、`maxRedirects: 0` 改为自动跟随、`rejectUnauthorized: false` 出现在非证书检测场景。

### D. 敏感数据

- [ ] **无凭据入库**：`git ls-files` 无 `.env`、`*.pem`、`*.key`、含明文 token 的配置文件；`.gitignore` 仍覆盖 `.env`。
- [ ] **日志不含查询串**：`logApiError`（`server.js:932-941`）仍只记 `method` / `path` / 状态码。新增日志点不得写入请求参数、域名、IP。
- [ ] **错误信息脱敏**：新增第三方 API 集成时，错误回显在落盘/打印前替换凭据（参考 `bing.js:62`、`fetch-traffic.js:154-156`）。
- [ ] **响应不过度暴露**：`/healthz`（`server.js:962` 起）仍只返回版本/uptime/时间戳，不含环境变量、路径、依赖版本明细。
- [ ] **加密与随机数**：新增安全相关随机必须用 `crypto`，禁止 `Math.random`；禁止 MD5/SHA1 用于安全目的。

**回归信号**：日志里出现 `url.search`、`req.url` 原值；新增 `content: JSON.stringify(process.env)`。

## 四、报告模板

```
审计日期：
基线 commit：            → 本次 commit：
范围：增量 diff / 全量

结论：未发现中等及以上已确认漏洞 / 发现 N 项

发现（按严重度降序）：
| # | 类别 | 标题 | 严重度 | 置信度 | 证据（源→汇） | 修复建议 | 位置 |
```

- 置信度低于 0.80 的候选直接丢弃，不进报告。
- 报告落 `docs/security/security-audit-YYYY-MM-DD.md`，并在文首写明本次基线 commit。
- 审计完成后更新本文件顶部的「基线 commit」，作为下次增量范围的起点。

## 五、当前已知的可选加固项

非漏洞，按需处理：

- `dns` 相关缓存无条目上限（对比 `src/services/diagnosticCache.js` 的 LRU+TTL+`maxEntries` 实现）。仅 DoS 类目，`DoS 类目见排除项`，可在低优先级排期。
