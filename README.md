# ToolsBar

ToolsBar 是一个中文网站、域名、IP 与网络诊断工具平台，同时保留开发调试、文本处理、转换和效率工具。当前提供 40 个工具，包括 IP、域名、DNS、邮编、HTTP Headers、HTTP 状态码、SSL 证书与 CIDR 子网查询，以及 JavaScript、CSS、HTML、SQL、JSON、编码转换、文本、营销和效率工具。代码格式化在浏览器 Web Worker 中完成，支持文件拖放、布局切换、错误行号定位、草稿恢复、复制和下载。

## 产品范围

网络诊断是当前产品主线，优先维护 IP、域名、DNS、HTTP、SSL 和 CIDR 等工具及其排障内容。其他已有工具继续保留并维护，不删除、不更换公开 URL；没有真实使用数据或明确问题场景的新工具暂缓创建。

## 文档与指南

网络知识、IP 与 DNS 排查等说明文档集中在 `docs/` 目录，指南索引见 [docs/network-guides](./docs/network-guides/README.md)。

## 本地运行

```powershell
npm install
npm start
```

默认访问：

```text
http://localhost:3000
```

## 项目检查

```powershell
npm run check
npm run preflight
npm run url:audit
npm run articles
npm run sitemap
```

`check` 会检查首页、IP 查询接口、本机 IP 接口、限流和安全响应头。

同时会检查 40 个工具页面、公共模板、首页入口、文章、导航和 Sitemap；四个代码格式化工具分别至少执行 10 个自动化用例，并检查接近 1 MB 输入的处理性能与主线程隔离；网络工具专项检查覆盖共享 SSRF 防护、SSL 错误分类、请求超时、连续异常稳定性、CIDR 计算和本地状态码知识库；提词器专项检查覆盖滚动计算、快捷键、参数边界、安全渲染、导入、触摸、镜像和全屏控制。

`preflight` 会检查上线必需文件是否存在，例如 IP 数据库文件、首页、sitemap 和 robots。

`articles` 会根据 `src/content/articles.js` 重新生成文章列表、文章详情页和首页最新文章模块；`sitemap` 会先生成文章，再将全部公开路由写入站点地图。

预排文章放在 `src/content/scheduledArticles.js`，按 `publishedAt` 到点上线：未到日期的文章不会进入列表、首页和 sitemap，详情页路由也直接返回 404；服务器每日任务见 `deploy/README.md` 的「定时发布」一节。

代码格式化专项检查：

```powershell
npm run formatter:check
npm run formatter:performance
npm run http:check
npm run network:check
npm run teleprompter:check
```

## 关键环境变量

复制 `.env.example` 后按实际域名修改：

```bash
cp .env.example .env
```

```text
PORT=3000
HOST=127.0.0.1
SITE_ORIGIN=https://toolsbar.cn
SITE_NAME=ToolsBar
SITE_BRAND_MARK=T
SITE_COPYRIGHT_YEAR=2026
SITE_ICP_BEIAN=黔ICP备2026012117号-1
SITE_PUBLIC_SECURITY_BEIAN=贵公网安备52011502010128号
BAIDU_TONGJI_ID=<your-baidu-tongji-id>
ADS_ENABLED=true
RATE_LIMIT_MAX=120
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_DIAGNOSTIC_MAX=30
RATE_LIMIT_MAX_BUCKETS=5000
DIAGNOSTIC_CONCURRENCY=6
TRUST_PROXY_HEADERS=1
```

含义：

- `PORT`：Node 服务监听端口。
- `SITE_ORIGIN`：正式网站域名，用于 canonical、sitemap 等 SEO 地址。
- `SITE_NAME`：网站名称，默认 ToolsBar，后续改品牌只需要改这里。
- `SITE_BRAND_MARK`：Logo 方块里的单字母或符号。
- `HOST`：监听地址，默认 `127.0.0.1`，只接受本机 Nginx 转发；仅当 Nginx 不在同一台机器上时才改为 `0.0.0.0`。
- `SITE_COPYRIGHT_YEAR`：页脚版权年份。
- `SITE_ICP_BEIAN`：ICP备案号，例如 `黔ICP备xxxxxxxx号-1`。
- `SITE_PUBLIC_SECURITY_BEIAN`：公安备案号，例如 `贵公网安备52011502010128号`。
- `BAIDU_TONGJI_ID`：百度统计 ID；不填时使用代码里的默认统计 ID，如需停用可留空并同步调整默认配置。
- `ADS_ENABLED`：广告位总开关，默认开启；设置为 `false` 时不渲染广告容器，也不占用页面空间。
- `RATE_LIMIT_MAX`：同一个访问 IP 在限流窗口内最多请求普通 API 的次数。
- `RATE_LIMIT_WINDOW_MS`：限流窗口，默认 60000 毫秒。
- `RATE_LIMIT_DIAGNOSTIC_MAX`：DNS、域名、HTTP Headers、SSL、综合诊断接口的单 IP 限流上限，默认 30 次/窗口。
- `RATE_LIMIT_MAX_BUCKETS`：限流桶表硬上限，默认 5000，超出后按过期优先、最旧优先淘汰，避免内存被伪造标识撑爆。
- `DIAGNOSTIC_CONCURRENCY`：同一进程内同时执行的诊断请求上限，默认 6；超出直接返回 503，防止出站连接堆积。
- `TRUST_PROXY_HEADERS`：是否信任反向代理转发头，默认 1。仅当直连对端是环回或内网地址时生效；客户端 IP 优先取 Nginx 覆盖写入的 `X-Real-IP`，只有 `X-Forwarded-For` 时取最右一跳。

这些配置会自动渲染到页面标题、品牌名称、页脚备案、sitemap、robots、canonical 和统计代码中。

项目启动时会自动读取根目录 `.env` 文件；服务器面板或 PM2 中设置的系统环境变量优先级更高。

查询工具会通过百度统计自定义事件上报查询结果，事件分类为 `tool_query`，操作为 `success` 或 `error`，标签为工具 slug（例如 `ip-lookup`）。事件不包含用户输入的 IP、域名、URL 或邮编关键词。

## IP 数据库

已接入 ip2region xdb 离线数据库：

```text
data/ip2region/ip2region_v4.xdb
data/ip2region/ip2region_v6.xdb
```

服务启动后会把 IPv4/IPv6 xdb 文件加载到内存中。查询不依赖第三方 API，适合长期免费工具站运营。

如果后续要更新 IP 数据库，从 ip2region 官方仓库下载新的 xdb 文件，替换上述两个文件后重启服务即可。

## 大陆服务器部署流程

### 1. 准备服务器

建议配置：

- 系统：Ubuntu 22.04 LTS 或 Debian 12
- 内存：至少 1GB，建议 2GB
- Node.js：18 或更高版本
- Nginx：用于域名反向代理和 HTTPS
- PM2：用于守护 Node 服务

### 2. 上传项目

把整个项目上传到服务器，例如：

```text
/www/wwwroot/toolsbar
```

确认这些文件存在：

```text
server.js
package.json
public/
data/ip2region/ip2region_v4.xdb
data/ip2region/ip2region_v6.xdb
```

### 3. 安装依赖

```bash
cd /www/wwwroot/toolsbar
npm install --omit=dev
npm run preflight
```

### 4. 设置环境变量

可以通过 PM2 环境变量、宝塔面板或系统服务配置设置：

```bash
export PORT=3000
export HOST=127.0.0.1
export SITE_ORIGIN=https://toolsbar.cn
export RATE_LIMIT_MAX=120
export RATE_LIMIT_WINDOW_MS=60000
```

### 5. 用 PM2 启动

```bash
npm install -g pm2
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

常用命令：

```bash
pm2 status
pm2 logs toolsbar
pm2 restart toolsbar
pm2 stop toolsbar
```

### 6. 配置 Nginx

参考文件：

```text
deploy/nginx.toolsbar.conf.example
```

把里面的 `toolsbar.cn` 替换为你的实际域名，把配置放到 Nginx 站点配置里。

Nginx 需要把请求转发到：

```text
http://127.0.0.1:3000
```

### 7. 配置 HTTPS

如果使用宝塔面板，可以在网站设置里申请 Let's Encrypt 免费证书。

如果手动部署，可以使用 certbot：

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d toolsbar.cn -d www.toolsbar.cn
```

### 8. 上线后检查

打开：

```text
https://toolsbar.cn/tools/ip-lookup
https://toolsbar.cn/tools/domain-lookup
https://toolsbar.cn/tools/dns-lookup
https://toolsbar.cn/tools/json-format
https://toolsbar.cn/tools/url-encode
https://toolsbar.cn/tools/base64
https://toolsbar.cn/tools/timestamp
https://toolsbar.cn/tools/uuid-generator
https://toolsbar.cn/tools/hash-generator
https://toolsbar.cn/tools/qr-generator
https://toolsbar.cn/tools/regex-tester
https://toolsbar.cn/tools/text-dedupe-sort
https://toolsbar.cn/tools/password-generator
https://toolsbar.cn/tools/utm-builder
https://toolsbar.cn/robots.txt
https://toolsbar.cn/sitemap.xml
```

接口检查：

```text
https://toolsbar.cn/api/ip-lookup?ip=39.156.66.10
https://toolsbar.cn/api/my-ip
```

## SEO 上线事项

上线前确认：

- `SITE_ORIGIN` 已设置为正式域名。
- `SITE_NAME` 已设置为正式网站名称。
- 如果部署在大陆服务器，`SITE_ICP_BEIAN` 已填写。
- `robots.txt` 可访问。
- `sitemap.xml` 可访问。
- 页面标题和描述符合站点名称。
- 百度站长平台提交 sitemap。
- 后续接入统计工具，例如百度统计、Google Analytics 或服务器访问日志分析。

## 稳定性和安全

服务端已内置：

- API 限流
- 错误日志
- 基础安全响应头（HSTS 由 Nginx 在边缘统一添加 `max-age=31536000`，应用层不再重复输出）
- 静态资源缓存头
- ip2region 离线查询，避免外部 API 依赖

错误日志位置：

```text
${ERROR_LOG_DIR}/error.log     # 未设置时回落到 logs/error.log
```

生产部署由 `deploy/release.sh` 把 `ERROR_LOG_DIR` 写成 `/www/wwwroot/toolsbar_logs`，日志独立于 release 目录，旧版本清理和回滚都不会删掉历史错误日志。本地开发不设置该变量即可。

PM2 日志位置：

```text
logs/pm2-error.log
logs/pm2-out.log
```

## 新工具与后续扩展

```text
src/services/ipLookup.js
src/services/phoneLookup.js
src/services/idCardLookup.js
public/tools/...
```

新增工具必须先有明确的问题场景、数据依据和维护责任；当前优先考虑网络诊断主线。请先阅读 `docs/product-scope.md`，再使用脚手架。工具配置、公共运行时、代码格式化工作台、SEO 内容生成和自动化验收已完成平台化。新增工具应复用 `src/config/toolsSeo.js`、公共工具运行时和脚手架，避免重新维护重复的目录、导航和 SEO 清单。
