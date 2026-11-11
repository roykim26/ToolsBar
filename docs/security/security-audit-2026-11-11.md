# 安全审计基线留档（2026-11-11）

## 结论

**审计完成——未发现中等或更高严重度的已确认漏洞。**

本次为存量全量审计（非增量 diff），结论作为后续周期审计的对照基线。
周期审计的执行方式与复核项见 [periodic-audit-checklist.md](./periodic-audit-checklist.md)。

## 审计信息

| 项 | 内容 |
| --- | --- |
| 审计日期 | 2026-11-11 |
| 代码基线 | `532e673` — feat(traffic): compare checkpoints with baseline and previous runs（2026-11-09） |
| 审计范围 | 全仓库存量代码：服务端入口、服务层、脚本层、部署脚本、客户端渲染逻辑 |
| 判定阈值 | 严重度 ≥ MEDIUM，且具备可端到端论证的利用路径（攻击者可控输入 → 具体代码路径 → 影响） |
| 排除类目 | DoS/资源耗尽、过期依赖、日志注入、理论性/推测性风险、测试与文档内问题 |

## 一、架构与信任边界

- **运行形态**：单进程 Node.js HTTP 服务（`server.js`），默认仅监听 `127.0.0.1:3000`（`server.js:22`，`HOST` 环境变量可覆盖）。公网流量经 Nginx 反代进入。
- **信任边界**：Nginx → 应用间的 `X-Real-IP` 由 Nginx 以 `$remote_addr` 覆盖写入；客户端 IP 解析见 `server.js:819-834`，`X-Forwarded-For` 仅在直连对端为内网时采信。因应用只绑环回地址，公网直连 3000 端口无法伪造该头。
- **认证体系**：不存在。全站为公开工具站，无登录、无会话、无管理端点、无写操作接口，因此认证绕过、越权、IDOR、CSRF 类风险缺少存在前提。
- **数据层**：无数据库、无 ORM、无 SQL。配置来自仓库内 JS 模块；运行时仅 Bing Webmaster API 与汇率 API 两类出站调用，凭据走环境变量。
- **对外攻击面**：8 个公开 JSON API（`/api/*`）、静态资源服务、HTML 模板渲染、`/go/*` 推广跳转；另有服务器侧定时脚本（流量抓取、SEO 监测、飞书推送）与本地 Windows 定时任务。

## 二、分面审计结论

### 2.1 认证与访问控制

无可用缺口。全部端点设计为公开只读；诊断类 API 走独立限流桶，桶数量有硬上限并可回收（`server.js:838`、`server.js:862-872`），不存在因键无界增长导致的内存放大。

### 2.2 注入向量

- **SQL / NoSQL**：仓库内无数据库访问代码，不适用。
- **Shell 命令**：生产请求路径无 `child_process`；用户输入不进入任何命令拼接。定时脚本的 `.sh` / `.ps1` 参数均来自脚本内部与环境变量。
- **路径遍历**：三重防御——WHATWG URL 解析已归一化点段；`path.normalize` 后再剥离前导 `../`；拼接后必须仍以 `PUBLIC_DIR` 为前缀（`server.js:1077-1082`）。等值路径还先经 `publicRoutes` 白名单（`server.js:1029-1030`）。全程不对 `pathname` 做 `decodeURIComponent`，不存在二次解码绕过。
- **模板渲染**：模板变量替换仅接受受信配置值（`src/config/siteConfig.js:102`）；注入到 `<script>` 的统计 ID 经 `^[a-zA-Z0-9_-]+$` 白名单校验，不合法直接不渲染（`src/config/siteConfig.js:39`、`:56`）。
- **DOM XSS**：`public/assets/` 下共 13 处 `innerHTML`（`app.js` 12 处、`mbti-test.js` 1 处，其中 `app.js:952` 为注释），实际渲染处引用的动态值均经 `escapeText`，URL 经 `encodeURIComponent`；`mbti-test.js:310` 的数据来自静态配置。深链参数仅写入 `input.value` 与 `replaceState`，不参与 HTML 拼接。
- **代码执行**：无 `eval` / `new Function` / 不安全反序列化处理任何外部输入。

### 2.3 外部交互（SSRF）

诊断类 API 接受用户提供的 URL，防护链完整且逐层可验证：

1. 协议 / 端口 / 内嵌凭证白名单（`server.js:272-302`），客户端可区分错误码见 `server.js:326`。
2. 主机名与 IP 字面量校验，拒绝环回、私网、保留段与云元数据地址（`src/services/networkTargetPolicy.js:10`、`:61-109`）。
3. DNS 解析结果逐地址复核（`src/services/networkTargetPolicy.js:28-59`，`httpHeadersInspector.js:99`）。
4. 连接期地址固定：自定义 `lookup` 直接返回已校验地址，关闭二次解析，阻断 DNS rebinding（`httpHeadersInspector.js:259`）。
5. 重定向逐跳重新走完整校验，限制最大跳数（`httpHeadersInspector.js:111-115`）。

其余出站请求目标为固定端点（汇率 `open.er-api.com`、Bing Webmaster、IndexNow），无用户可控 host 或协议。

### 2.4 敏感数据处理

- `.env` 已被 `.gitignore` 忽略，仅 `.env.example` 入库；git 历史核查未发现凭据文件被提交。
- Bing API Key 在错误信息落盘 / 打印前统一脱敏，调用层与脚本兜底层各有一道（`src/traffic/sources/bing.js:62`、`scripts/fetch-traffic.js:154-156`）。
- 应用错误日志只记 `method` / `path` / 状态码，明确排除查询串，避免用户查询的域名 / IP 落入日志（`server.js:932-941`）。
- 部署与推送脚本从本机 `.env` 读取凭据，不回显、不入库。

## 三、已评估并排除的候选项

记录在此，避免后续审计重复投入。

| 候选项 | 位置 | 排除理由 |
| --- | --- | --- |
| IndexNow key 硬编码 | `scripts/submit-indexnow.js` | 该 key 按协议设计即公开验证凭据，同值以 `public/<key>.txt` 对外提供，不构成秘密泄露 |
| SSL 检测关闭证书校验 | `src/services/sslCertificateInspector.js` | 工具本职即读取并报告证书有效性，结果只回显给发起请求者，下游无信任决策依赖该连接 |
| `dnsCache` 无条目上限 | `src/services/dns-lookup` 相关缓存 | 仅在高频注入下增长，属资源耗尽 / DoS 类目，不在报告范围；如需加固可仿 `DiagnosticCache` 加 `maxEntries` |
| 推送脚本含服务器地址 | `deploy/*.ps1` | 仅含 `root@<IP>` 与路径，无密钥配合不构成可利用路径 |
| 推广跳转开放重定向 | `server.js:354-367` | `Location` 来自 `affiliateLinks` 配置映射，路径段仅作查表键，用户无法控制目标 URL |

## 四、遗留备注

- `src/services/diagnosticCache.js` 采用 LRU + TTL + 硬上限，是本仓库缓存实现的参照样板；其他缓存若新增，应对齐该模式。
- 本仓库已有 `check-*` 门禁体系，后续如需把安全约束固化为自动断言（如确认 `PUBLIC_DIR` 前缀校验、SSRF 校验函数仍被调用），可在此基础上扩展，无需另建框架。
