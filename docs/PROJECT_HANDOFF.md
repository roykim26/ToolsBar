# ToolsBar 完整项目交接手册

> **用途：** 本文件是后续开发工具/维护者的首读文档。目标是仅阅读本文件即可理解项目的业务目标、代码边界、当前状态、操作方式和下一步优先级；需要细节时再按文末索引进入源文件或专项资料。  
> **快照日期：** 2026-09-26  
> **代码基线：** `b9bb7393450180292a7f6318fffa5ac707abedc0`（`docs: add review module delivery checklist`，2026-09-23）  
> **分支/版本：** `codex/tool-platform` / `0.5.1`  
> **远端：** `origin` → `https://github.com/roykim26/ToolsBar.git`

---

## 1. 一句话理解项目

ToolsBar（站点展示名通常为“实用工具吧”）是一个中文免费在线工具站。它的长期主线是**网站、域名、IP 与网络诊断**：用户可以查询 IP、域名、DNS、HTTP 响应头、SSL、CIDR 和网站综合诊断；站内还兼容保留开发调试、文本处理、编码转换、运营和效率类工具。

项目不是通用 SaaS，也不是用户账号系统：没有数据库、登录、支付、后台或用户上传持久化。它是一个 Node.js 原生 HTTP 服务提供的静态页面工具平台，少量后端 API 负责本地 IP 数据、DNS/网络检查和汇率。SEO 内容、工具目录、导航和公开路由均有配置化/生成化机制。

当前应把它理解为：

```text
免费工具解决即时问题
        ↓
文章/专题解释排查路径
        ↓
（待实施）选型测评帮助用户选择相邻的建站服务
```

## 2. 当前事实快照与状态判断

| 项目 | 当前事实 |
| --- | --- |
| 应用形态 | Node.js 原生 HTTP 服务 + `public/` 静态 HTML/CSS/JS；无 Express、无前端构建框架 |
| 运行要求 | Node.js `>=18`；GitHub Actions 使用 Node 22 |
| 生产依赖 | `ip2region.js`、`prettier`、`sql-formatter` |
| 已公开工具 | 41 个；由 `src/config/toolsSeo.js` 管理 |
| 已生成文章 | 38 篇；由 `src/content/articles.js` 管理并生成到 `public/articles/` |
| 公开规范路由 | 95 条；由 `src/config/publicRoutes.js` 派生，Sitemap 同源生成 |
| 主要网络能力 | IP、DNS、域名、HTTP Headers、HTTP 状态码、SSL、CIDR、Site Check |
| 上线状态 | **未知，未在本次交接中验证。** 本地提交/检查通过不等于已 push、部署或线上生效。 |
| 最新提交内容 | 仅新增“选型测评”产品方案及 4 张设计稿；没有新增测评页面、路由、数据模型或商业链接。 |

### 已实现的核心能力

1. **工具平台化。** 工具目录、分类、SEO 元数据、相关工具、FAQ、JSON-LD、面包屑、客户端目录和公开路由都由统一配置驱动；新增工具不应手写一套孤立页面体系。
2. **网络诊断链。** IP 使用本地 IPv4/IPv6 ip2region xdb；域名/DNS 查询有超时与缓存；HTTP/SSL/Site Check 共用 SSRF 防护和诊断规则。Site Check 并发运行 DNS、IP、HTTP、HTTPS、SSL 模块，允许局部失败并保留成功结果。
3. **浏览器端工具。** 绝大多数工具在浏览器执行；四个代码格式化器使用 Web Worker，支持拖放、草稿恢复、复制、下载、错误行定位和性能检测。
4. **SEO 与内容链。** 统一 canonical、结构化数据、robots、sitemap、工具目录、专题页和文章生成。首页优先展示网络主线入口。
5. **基础运行保障。** API 内存限流、响应安全头、错误日志、静态缓存、健康检查、PM2、Nginx、GitHub Actions 原子发布和发布后 SHA 验证均已实现。
6. **匿名统计。** 百度统计、51.la 与站内事件埋点已接入；约束是不上传用户输入、IP、域名、URL、Token、文本或可识别查询结果。

## 3. 产品边界：什么该做、什么不能顺手做

### 3.1 当前优先级

优先维护和扩展以下网络诊断闭环：

- IP、域名、DNS、HTTP Headers、HTTP 状态码、SSL、CIDR、网站综合诊断。
- 围绕解析、连通性、HTTPS、响应头和常见站点故障的真实排障内容。
- 能把工具结果自然导向下一步诊断/解释的入口。

开发调试、文本、营销、转换和效率工具属于**兼容保留范围**：继续可用、继续维护，但不应因主线收缩而删除、合并或改公开 URL。

### 3.2 不可突破的约束

- 不删除、不改名、不合并已公开 URL，尤其保护 `/`、`/tools/ip-lookup`、`/tools/domain-lookup` 的规范地址和 canonical。
- `/ip/{value}` 是遗留入口，只能 301 到 `/tools/ip-lookup?ip=...`；`.html` 别名和尾斜杠由服务器统一收敛，不能制造重定向链。
- 没有真实用户问题、数据/搜索依据、数据许可和维护责任时，不新增工具；脚手架生成的新工具配置默认禁用。
- 不为 SEO 批量制造同义工具页、地区页、空专题或低价值文章；内容缺口不存在时要明确记录“无需新增”。
- Domain 只解释 DNS 解析；HTTP/SSL 只提供各自摘要；跨模块归因、严重级别和下一步建议由 Site Check 负责。不能把超时写成“无记录/NXDOMAIN”。
- 网络探测必须维持 SSRF 防护：只接受公共目标、HTTP/HTTPS 和 80/443 标准端口；禁止绕过私网、回环、保留地址、携带凭据的 URL 或重定向校验。
- 日志和统计不得记录查询参数、请求头/正文、用户输入或识别性查询结果。服务端 API 异常日志仅保留路径和错误代码。
- 未获得明确授权时，只做本地代码和验证；**不 push、不触发生产部署、不修改生产配置**。

### 3.3 新的“选型测评”边界（已规划，未实现）

已确定导航名称“选型测评”，稳定路由建议 `/reviews`，首期只做“建站云服务”（云服务器、轻量应用服务器、建站套餐）。其定位是承接“诊断问题 → 理解原因 → 比较方案 → 自主前往服务商”，不是泛商品导购。

- 首期尚无服务商清单、测试证据、测评内容、页面或代码；设计稿文字不是测试结论。
- 必须用独立测评内容模型，**不能**把商业字段塞进 `src/content/articles.js` 的教程模型。
- 无真实测试的内容只能称“资料对比/选型指南”，不能称“实测”或给出无依据排名。
- 含购买方式、联盟或合作链接的页面要显著披露广告/合作关系；出站链接使用 `rel="sponsored noopener"`；结论不能由佣金决定。
- 上线前先完成合作资源、测试环境、证据归档、责任人、预算及合规审查。详细待办以 `docs/product-review-module-plan.md` 为准。

## 4. 架构地图

```text
浏览器
  ├─ public/*.html + public/assets/*              工具 UI 和纯前端计算
  ├─ GET /api/*                                   查询/检测 API
  └─ 匿名统计事件（不含用户输入）
                 │
server.js ───────┼─ 规范 URL/历史 URL 301、静态页、模板变量、健康检查
                 ├─ API 限流、响应安全头、错误日志
                 └─ src/services/* 网络检查与结果规则
                       ├─ ip2region 离线 xdb
                       ├─ DNS/HTTP/TLS 网络访问（SSRF 防护）
                       └─ Site Check 局部降级/内存缓存

src/config/* ───── 工具/分类/路由/站点/SEO/分析配置
src/content/* ──── 文章结构化内容
scripts/* ───────── 生成、检查、预发布门禁
deploy + .github ── PM2/Nginx/GitHub Actions 原子部署
```

### 4.1 最重要的代码入口

| 目标 | 首选文件 | 维护提示 |
| --- | --- | --- |
| HTTP 服务、路由、API、重定向、健康检查 | `server.js` | 项目核心入口；先理解规范化和 API 错误映射，再改接口。 |
| 站点环境变量和 HTML 渲染 | `src/config/siteConfig.js` | 读取 `.env`，注入站点变量、统计、广告和带内容指纹的静态资源版本。 |
| 工具、分类、SEO、目录页 | `src/config/toolsSeo.js` | 41 个启用工具的单一事实来源。 |
| 公开路由 | `src/config/publicRoutes.js` | 从工具/文章等派生；路由、Sitemap 和校验必须同步。 |
| 页面注入/SEO 增强 | `src/services/pageEnhancer.js`、`toolSeoRenderer.js`、`toolsDirectoryRenderer.js` | 统一注入工具目录、SEO 模块、JSON-LD、广告及社交 metadata；避免页面自己重复输出。 |
| IP 查询 | `src/services/ipLookup.js` | 依赖本地 `data/ip2region/ip2region_v4.xdb` 与 `ip2region_v6.xdb`。 |
| 网络目标安全 | `src/services/networkTargetPolicy.js` | 所有新网络请求必须复用。 |
| HTTP/SSL/Site Check | `httpHeadersInspector.js`、`sslCertificateInspector.js`、`siteDiagnostics.js`、`diagnosticRules.js` | 超时、重定向、错误分类和局部失败语义不能退化。 |
| 文章源 | `src/content/articles.js`、`articleExpansions.js` | 编辑后运行文章生成器，不直接只改生成产物。 |
| 公共前端逻辑 | `public/assets/app.js`、`tool-runtime.js`、`styles.css` | 工具事件、通用交互、首页入口等在此。 |

### 4.2 API 一览

所有 API 只允许 `GET`，共用基于客户端 IP 的进程内限流（默认每 60 秒 120 次）。响应为 JSON，并设置 `no-store`。

| 路径 | 用途 | 关键注意事项 |
| --- | --- | --- |
| `/api/ip-lookup?ip=` | 指定 IPv4/IPv6 归属地 | 走本地 xdb，不依赖第三方。 |
| `/api/my-ip` | 当前访问者 IP 与可用归属地 | 依赖反代转发头正确设置。 |
| `/api/dns-lookup?domain=&type=` | 单类或 `ALL` DNS 查询 | 有 2 秒超时与内存缓存。 |
| `/api/domain-lookup?domain=` | 多记录域名查询及 www/根域比较 | 仅回答解析信息。 |
| `/api/http-headers?url=` | HTTP 响应头检测 | 公共目标/协议/端口限制与重定向校验。 |
| `/api/ssl-certificate?target=` | TLS 证书检查 | 使用同一目标安全策略。 |
| `/api/site-check?target=&refresh=true` | 聚合网站诊断 | 默认缓存完整报告 180 秒；刷新参数绕过缓存；模块失败不能抹掉其他模块。 |
| `/api/exchange-rates` | USD 基准实时汇率 | 唯一依赖外部服务的 API；1 小时内存缓存，失败可返回陈旧缓存或页面参考值。 |
| `/healthz` | 应用健康与版本 SHA | `GET`/`HEAD`；发布流程以返回版本校验生产是否真正切换。 |

## 5. 页面、内容与生成规则

### 工具页面

- 工具清单来自 `toolsSeo`，当前分为 network、developer、marketing、text、converter、productivity 等目录分类。
- `public/tools-directory.html` 和分类目录为统一目录入口；工具 HTML 在 `public/`，规范访问路径为 `/tools/{slug}`。
- 通用增强器会对工具页注入面包屑、相关工具、FAQ/SEO 模块和三段 JSON-LD（SoftwareApplication、FAQPage、BreadcrumbList）。原生页面已提供相同模块时不得重复注入。
- 四种格式化器（JavaScript/CSS/HTML/SQL）共用 `public/code-formatter.html` 和 formatter 配置/Worker；改其中之一必须回归四种语言。

### 文章与专题

- 文章唯一内容源是 `src/content/articles.js`；当前 38 篇文章是生成产物，输出为 `public/articles.html`、`public/articles/*.html`，同时更新首页最新文章区域。
- 运行 `npm run articles` 会重写上述文件；编辑文章后必须运行它，并检查生成差异。
- `npm run sitemap` 会先生成文章再重写 `public/sitemap.xml`；不要手改 sitemap。
- 已有专题：`/topics/domain-dns`、`/topics/developer-debug`、`/topics/website-operations`。
- `src/config/seoDates.js` 决定 sitemap 的内容日期，不应退回为文件 mtime。

### 统计、广告、隐私

- 匿名事件入口在 `public/assets/tool-runtime.js`；第二工具使用状态只能存在当前标签页的 `sessionStorage`。
- 允许记录工具 slug、动作、成功/错误类别等聚合信息，禁止记录用户的查询值或返回结果。
- 广告全局开关为 `ADS_ENABLED`；关闭时不应保留占位空白。`ads.txt` 是公开资源，修改广告配置时一并核对。
- `public/privacy.html`、`public/editorial-policy.html`、`public/disclaimer.html` 是对外承诺的一部分；涉及数据、广告、内容或合作机制的修改应同步审阅。

## 6. 本地开发、验证与发布

### 6.1 启动

```powershell
npm install
npm start
# http://localhost:3000
```

常用本地守护命令：`npm run local:start`、`npm run local:status`、`npm run local:restart`、`npm run local:stop`。`.env.example` 是可提交模板；根目录 `.env` 是本地/服务器配置，不能提交或复制到文档、日志和截图中。

关键变量包括 `PORT`、`SITE_ORIGIN`、站点显示信息、备案信息、统计 ID、`ADS_ENABLED`、`RATE_LIMIT_MAX`、`RATE_LIMIT_WINDOW_MS`。服务器面板/PM2 的系统环境变量优先于 `.env`。`SITE_ORIGIN` 同时影响 canonical、robots 和 sitemap，改它是高风险 SEO 变更。

### 6.2 验证分层

先运行与改动最接近的专项检查，再运行完整门禁：

```powershell
# 完整功能回归（工具、网络、格式化器、统计、首页、提词器、冒烟）
npm run check

# SEO / URL / 生成与上线前检查
npm run seo:structure
npm run seo:final
npm run url:audit
npm run sitemap:audit
npm run preflight
```

按改动选择补充命令：

```powershell
npm run formatter:check
npm run formatter:performance
npm run http:check
npm run network:check
npm run network:consistency
npm run domain:comparison
npm run site-check:check
npm run analytics:check
npm run teleprompter:check
npm run tool:check
npm run env:check
npm run env:history

npm run hooks:install   # 把 core.hooksPath 指到 .githooks/，安装 pre-commit 凭据拦截
npm run articles
npm run sitemap
```

提交前钩子：`npm run hooks:install` 之后，`pre-commit` 会扫**本次暂存内容**（含「是否包含本地 `.env` 的真实值」这一条最强的判据），命中即拒绝提交。换机器或重装 git 后必须重跑一次；`git config core.hooksPath` 应等于 `.githooks`。

`npm run env:history` 是只读审计：扫全部提交与工作区，确认真实密钥从未进入 git 历史（值一律打码）。

注意：`npm run check` 已包含 `env:check`——`.env.example` 里出现真实凭据（32 位 hex 密钥、`ou_` 开头的飞书 ID、真实 `user@IP`）会直接失败，并只回显掩码后的长度。

注意：`articles` 和 `sitemap` 会改写受管静态文件；运行前后均查看 `git status`，只提交预期差异。

### 6.3 生产发布（仅在获得明确授权后）

发布分支默认是 `main`，而当前交接分支是 `codex/tool-platform`；不能在当前分支直接把 `npm run release` 当作部署命令。发布脚本会要求目标分支、工作区无冲突，执行 `preflight` 与 `check`，提交、push，并等待 `/healthz` 返回目标 SHA。

生产体系：

```text
服务器 /root/deploy-toolsbar.sh（2026-12-10 实测可用）
  → 克隆 codex/tool-platform 最新提交到 /www/wwwroot/toolsbar_release_<stamp>
  → 装依赖 + 生成文章与 sitemap + 跑门禁
  → 原子切换软链 → PM2 reload
  → 本机 + 公网 /healthz SHA 校验
  → 失败则回滚 previous release

CI 入口（2026-12-10 修复可用）：.github/workflows/deploy.yml 为 workflow_dispatch，
先在本机跑 preflight + check，再 SSH 到服务器执行 /root/deploy-toolsbar.sh，
最后从公网校验 /healthz 报告的就是本次 SHA。依赖 5 个 secret：
DEPLOY_SSH_KEY / DEPLOY_KNOWN_HOSTS / DEPLOY_HOST / DEPLOY_USER / DEPLOY_PORT。
专用部署密钥为 ~/.ssh/toolsbar_ci_deploy（公钥已写入服务器 /root/.ssh/authorized_keys），
换机器或轮换密钥时同步更新 DEPLOY_SSH_KEY。
注意：deploy/deploy.sh（假设 /srv/toolsbar/releases 布局）与线上实际布局
（/www/wwwroot/toolsbar 软链 + toolsbar_release_* + PM2 进程名 toolsbar）不一致，
不要直接用它，以免在 3000 端口起第二个进程。
```

- 工作流：`.github/workflows/deploy.yml`（仅手动触发）。
- 服务器初始化、密钥和回滚说明：`deploy/README.md`。
- 反代示例：`deploy/nginx.toolsbar.conf.example`；必须传递 `Host`、`X-Real-IP`、`X-Forwarded-For`、`X-Forwarded-Proto`。
- PM2 配置：`ecosystem.config.cjs`；日志在 `logs/pm2-*.log`，应用错误日志由 `ERROR_LOG_DIR` 指定（生产为 `/www/wwwroot/toolsbar_logs/error.log`，未设置时回落到 `logs/error.log`）。
- 生产验证至少检查目标 SHA、核心工具 200、真实查询、canonical/robots/sitemap、HTTP→HTTPS 和 www 收敛、PM2 状态与回滚路径。
- 日常实际发布用法（本机 SSH 一条龙、缓存穿透校验、回滚）：见 6.4。

### 6.4 本机一条龙发布（日常实际用法，2026-12-10 实测）

日常发布**不走 CI**：本机 git-bash 里提交、push，再通过 `.env` 的 `TOOLSBAR_SSH_HOST` 免交互 SSH 调服务器部署脚本。前提是 SSH 密钥可用（`ssh -o BatchMode=yes "$(grep TOOLSBAR_SSH_HOST .env | cut -d= -f2-)" 'echo ssh_ok'` 应返回 `ssh_ok`），本机 Node 为 `D:/Program Files/nodejs/node.exe`（v24.14.0）。

```bash
cd /e/自建程序/Check_Tools_Hub_git
npm run check && npm run preflight && npm run seo:final        # 门禁
git add -A && git commit -m "<type>(<scope>): <what>" && git push origin codex/tool-platform
ssh "$(grep TOOLSBAR_SSH_HOST .env | cut -d= -f2-)" 'bash /root/deploy-toolsbar.sh --keep 3'
```

脚本输出会给出：新 release 目录 `/www/wwwroot/toolsbar_release_<stamp>`、应用错误日志路径、**上一版目录与可直接复制的回滚命令**。回滚即复制那条 `ln -sfn … && pm2 delete toolsbar; pm2 start ecosystem.config.cjs --only toolsbar --update-env && pm2 save`。

**校验必须带缓存穿透参数**，否则会读到旧 HTML 而误判「部署没生效」（真实踩过：站点页面存在约 5 分钟的 URL 级缓存）：

```bash
V=$(date +%s)
curl -s "https://toolsbar.cn/healthz?v=$V"        # version 应等于本次 commit SHA
curl -s -o /dev/null -w "%{http_code}\n" "https://toolsbar.cn/tools/<slug>?v=$V"
```

sitemap 有新 URL 后用 `npm run indexnow` 提交（读 `public/sitemap.xml`，打印提交数量与 HTTP 状态）。

CI（`.github/workflows/deploy.yml`）是同一条服务器脚本的远端包装，五个 secret 见 6.3；只在这台机器不可用时才需要。两条路最终都落到 `/root/deploy-toolsbar.sh`，**不要手写 rsync/scp 部署**，也不要使用 `deploy/deploy.sh`（布局与线上不一致）。

**换机器时必须配齐的三个变量**（`.env` 不入库，`.env.example` 只是模板；值从原机器 `.env` 手工搬）：

| 变量 | 缺了会怎样 |
| --- | --- |
| `TOOLSBAR_SSH_HOST` | 6.4 的一条龙发布直接失败：`grep` 取空 → `ssh` 目标为空 |
| `BING_WEBMASTER_KEY` | `scripts/plan-runner.js` 拉 Bing 数据的部分整体失败，日报只剩日志章节 |
| `TRAFFIC_DIGEST_LARK_OPEN_ID` | 飞书日报内容照常生成但**静默不送达**，最容易漏 |

本机另有三类会自动读写仓库的定时任务，改动前先看 `docs/traffic/plan-state.json`：

- Windows 计划任务：`ToolsBar Plan Runner`（每日 08:30，跑 `scripts/plan-runner.js`）、`ToolsBar SEO Monitor`（04:25）、`ToolsBar Traffic Digest`（04:10）；产物在 `docs/traffic/plan-log/`。
- DSH 定时任务：如 `schedule-997a0bd2-26f1-4ce7-ac77-b3a3a23e5bf2`（2026-12-17 09:00 复查 whois 收录），到点在原会话执行。
- 这些任务会自己 `git commit` 素材文件；动手改代码前先 `git status`，避免把自动提交混进功能提交。


## 7. 后期工作队列（截至本快照）

### 第一优先：选型测评 MVP（尚未开始代码）

这是最新、已明确的产品方向。严格按 `docs/product-review-module-plan.md` 的 A→E 顺序执行，不跳过业务证据直接搭“评测/购买”页面：

1. 先拿到合作服务商/套餐/链接/佣金规则/可用地区/许可/联系人，以及至少 3 个可实际购买或试用并复测的候选服务。
2. 确定测试环境、预算、维护人、复核人、测试维度和原始证据存档规则。
3. 建独立内容模型、生成器、发布校验；完成 `/reviews`、`/reviews/{slug}`、方法与商业合作说明页，再接导航、首页和有关工具/文章。
4. 用真实结果写首批 4–6 篇内容，随后才接入合作链接。
5. 加入 SEO、sitemap、匿名漏斗事件、链接/价格巡检与 6–8 周观察。

**本项当前缺少业务输入，不能自行假设服务商、价格、佣金、测试数据或“最佳”结论。**

### 第二优先：既有 IP/Domain 内容的最小批次盘点

历史队列保留 `P1-IP-CONTENT-01 → P1-DOMAIN-CONTENT-01 → P2-POST-01 → P2-POST-02`。它们不是“按数量写内容”：先盘点已有工具、文章和真实搜索缺口；没有独立缺口即结束并留证据。邮编任务先做只读数据质量审计，不能自动生成地区 URL。

`docs/toolsbar-ip-page-optimization-plan-2026-09-11.md` 是 IP 页专项方案，不是“直接全量实施”授权；文档规定每个子任务单独审计、改动、专项回归、验收后停止。现有代码已包含该方案的大量能力，开始前必须重新审计真实差异。

### 暂缓/需重新立项的事项

- Pro、商业化后台、监控、开放 API、登录、评论、用户评分。
- 与网络主线无关的新工具。
- CDN/DNS/SSL/监控类测评扩品（待建站云服务首期验证后）。
- 批量 SEO 扩张、地区页面和未经审核专题。

## 8. 接手后的推荐操作顺序

1. 执行 `git status -sb`、`git log -1`，确认本文件中的基线是否仍然成立；若不同，以代码和更新提交为准并更新本文件。
2. 阅读本文件的边界和第 10 节“必读索引”，再只打开与任务相关的服务/页面/检查脚本。
3. 区分“计划文档”和“已实现代码”：尤其 `/reviews` 只是计划，不能把设计稿描述为已上线功能。
4. 先做只读审计，列出最小改动文件和相关验证项；不要借一个任务顺手重构全站。
5. 实施后运行专项检查与必要完整门禁，检查生成文件和规范 URL 差异。
6. 完成时记录：基线 SHA、改动范围、验证命令和结果、未验证项、是否改变生成产物。除非明确授权，不提交推送/部署以外的外部动作。

## 9. 常见维护陷阱

| 陷阱 | 正确做法 |
| --- | --- |
| 直接修改 `public/articles/*.html` | 改 `src/content/articles.js` 后执行 `npm run articles`。 |
| 手改 sitemap 或工具目录 | 改路由/配置来源后执行对应生成和校验。 |
| 新工具只加 HTML | 同步工具 SEO 配置、路由、客户端目录、测试、内容与审核；优先用 `npm run tool:new` 生成草稿。 |
| 给单个工具加重复 FAQ/相关工具/JSON-LD | 先看 `pageEnhancer` 与原页面，确保只留一种来源。 |
| 新网络请求自行 `fetch`/`https.request` | 复用 `networkTargetPolicy` 和既有 inspector 的 DNS/重定向/超时防护。 |
| 把 Site Check 失败当成全失败 | 保留完成模块；响应语义是 `complete` 或 `partial`。 |
| 在统计或错误日志中加入输入值 | 只记录工具 slug、动作和错误类别；禁止原始查询对象。 |
| 只因旧文档写“当前基线”就相信它 | `docs/project-archive-2026-09-22.md` 已滞后于当前 `b9bb739`，仅作历史记录。 |
| 把工作区当前状态等同生产状态 | 通过生产 `/healthz` 的 SHA、PM2 和真实页面/API 验证。 |
| 为测评先写推荐/价格/购买按钮 | 先有可复现测试、披露和合规输入；没有证据只能写范围受限的指南。 |
| 以为开了 GitHub push protection 就万事大吉 | 私有仓库未购买 Secret Protection 时该能力不可用（API 返回 422 `Secret scanning is not available for this repository`）；本地靠 `.githooks/pre-commit` 兜底，远端靠每周 `env:history` 审计。 |
| 把 `.env` 的真实值拷进 `.env.example`、文档或提交信息 | 模板只写占位符（`KEY=<your-key>`）或留空；`npm run check` 的 `env:check` 会按密钥形态拦截并打印掩码，但**已进入 git 历史的值无法撤销**，必要时轮换密钥。 |
| 对 `server.js`、`src/content/articles.js` 这类巨文件跑 `prettier --write` | 只手工改需要改的几行，改完看 `git diff --stat`；整文件重排会产生上千行假差异（实测 1868+/437−）并可能连带触发其它门禁。 |
| 对 `public/*.html` 共享外壳页跑 `prettier --write` | 页头/页脚由脚本统一注入，格式化会重排共享片段，`preflight` 报 `missing or inconsistent shared footer`；用 `git checkout -- <page>` 回退后再手工最小插入。 |
| 部署后用不带参数的 URL 校验页面 | 站点有约 5 分钟的 URL 级缓存，必须带 `?v=$(date +%s)` 再读，否则会把旧 HTML 当成部署失败。 |
| 用双引号包 `node -e "..."` 生成含反引号的 Markdown | 反引号会被 shell 当命令替换执行，正文被吞并刷出 `command not found`；把段落写成脚本/临时文件再拼接，或用单引号包脚本。 |

## 10. 必读资料索引（按接手顺序）

1. **本文件**：`docs/PROJECT_HANDOFF.md`。
2. **产品范围与发布门禁**：`docs/product-scope.md`。
3. **当前代码入口**：`README.md`、`package.json`、`server.js`、`src/config/toolsSeo.js`、`src/config/publicRoutes.js`。
4. **最新待实施模块**：`docs/product-review-module-plan.md`，以及 `docs/design/reviews/` 下的桌面/移动端概念稿。
5. **历史归档（不是当前基线）**：`docs/project-archive-2026-09-22.md`；用于了解此前完成项和旧队列。
6. **历史内容路线/约束**：`docs/adsense/toolsbar-development-handoff-2026-08-31.md`、`docs/adsense/toolsbar-p0-p1-p2-plan-2026-08-29.md`。
7. **IP 专项方案**：`docs/toolsbar-ip-page-optimization-plan-2026-09-11.md` 与 `docs/toolsbar-ip-serp-adjustment-2026-09-11.md`；先审计，不要直接批量执行。
8. **部署**：`deploy/README.md`、`.github/workflows/deploy.yml`、`deploy/deploy.sh`、`ecosystem.config.cjs`。
9. **验收实现**：`scripts/preflight.js`、`scripts/smoke-test.js`、`scripts/check-tool-platform.js` 和其余 `scripts/check-*.js`。这些脚本是现状行为的可执行说明。
10. **公开政策页**：`public/privacy.html`、`public/editorial-policy.html`、`public/disclaimer.html`；改统计、广告、内容或合作功能时必读。

## 11. 交接完成定义

新的维护者在开始改动前，应能明确回答以下问题：

- 这个项目为何把网络诊断作为主线，哪些旧工具必须兼容保留？
- 哪些 URL 和 SEO 资产绝不能改，生成文件应从哪里改起？
- 网络 API 如何避免 SSRF、如何表达超时和局部失败？
- 哪些用户数据永远不能进入分析/日志？
- 如何在本地验证、何时才能部署、如何确认线上实际 SHA？
- 为什么“选型测评”还不是功能，以及它开始实现前缺少什么业务输入？

若任一项无法回答，应回到第 10 节的相应资料，而不要靠猜测改代码。
