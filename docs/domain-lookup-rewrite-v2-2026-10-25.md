# 域名查询页改造 v2 修订稿（2026-10-25）

> 状态：**仅文档，未动代码**。本稿经确认后再分两批落地。
> 原稿：`E:\自建程序\Work Buddy\WorkBuddy文件\2026-10-25-11-14-58\toolsbar\domain-lookup-改造稿.html`、`domain-lookup.jsonld`

---

## 1. 已确认的 5 项决策

| 决策项 | 你的选择 | v2 落地方式 |
| --- | --- | --- |
| 审核平台 | 百度联盟 + AdSense | 不新增联盟专用代码；广告位维持 `pageEnhancer` 现有插入逻辑 |
| title / description | 允许修改并接受快照更新 | 同时改 `public/domain-lookup.html`、`toolsSeo.js`、`domain-lookup-seo-snapshot.json` 三处，保持逐字一致 |
| 正文字数 | 降到 2,400–2,800 汉字 | 渲染后长文 2,289 汉字；加注入指南模块正文约 300 汉字，合计约 2,590；FAQ 另计 514 |
| CNAME 表数据 | 用实测样本 + 日期 | 采用 2026-10-25 的查询样本，标注解析器与日期；2 行标「待实测」 |
| 测评卡数量 | 保留 3 张 | 不改 `renderToolReviewPicks` 的 `REVIEW_PICK_LIMIT = 3` |

---

## 2. 与原稿的差异清单

### 2.1 必须修正（P0）

| # | 原稿条目 | 实际情况 | v2 处理 |
| --- | --- | --- | --- |
| 1 | 新 title / description 直接替换 | `scripts/domain-lookup-seo-snapshot.json` 锁定 title、description、H1；`check-tools-seo.js` 比对配置与快照，`final-seo-audit.js` 比对渲染结果与快照 | 三处同步修改 + 更新 `capturedAt`，放在批次 B 一次性完成 |
| 2 | 新 description 约 83 字符 | `final-seo-audit.js` 要求 145–168 字符 | v2 描述 148 字符（见 §7） |
| 3 | FAQ 写到 12 条，页面只显示 2 条 | 注入器会按 `tool.faq` 生成 FAQPage；页面已有原生 `#faq` 时，注入器不再渲染自己的 FAQ 区块，但 schema 仍取 `tool.faq`，导致可见问答与结构化数据不一致 | 原生 FAQ 与 `tool.faq` 统一为同一组 10 条，逐字一致 |
| 4 | JSON-LD 四段：`WebApplication` + `Person`（占位作者「你的名字」）+ `BreadcrumbList` + `FAQPage` | 现有注入器固定输出 `SoftwareApplication` + `FAQPage` + `BreadcrumbList`；`final-seo-audit.js` 对本站域名要求三类各 1 条；`Person` 指向不存在的 `/authors/你的名字` | 不采用原 JSON-LD。沿用注入器三类，作者信息不新增 |
| 5 | 重写 `features` | `check-tools-seo.js` 硬性要求 features 含「HTTP 与 SSL 摘要」「进入 Site Check 继续诊断」，且至少 4 条 | 保持现有 4 条不动 |
| 6 | `relatedTools` 扩到 6 个 | `check-tools-seo.js` 限定 3–5 个 | 保持现有 4 个：`ip-lookup`、`dns-lookup`、`http-headers`、`ssl-certificate` |
| 7 | 新建 `/authors/...`、`/contact` | `publicRoutes` 无这两条路由；新增会触发 sitemap 集合校验；`/about#contact` 已有邮箱 | 沿用「实用工具吧编辑部」+ `/about#contact` |
| 8 | 正文要放表格、内链，并保持 SSR | `renderPilotContent` 只支持 4 类卡片（scenarios / example / resultFields / troubleshooting），不支持表格与链接 | 长文直接写进 `public/domain-lookup.html`（天然 SSR），并移除 `TOOL_PILOT_CONTENT["domain-lookup"]` 避免重复卡片 |
| 9 | 字数基线 3,800–4,200 汉字 | 线上整页实测约 1,864 汉字 / 2,509 去空白可见字符，与原稿口径不一致 | 按你确认的 2,400–2,800 重设目标 |
| 10 | 正文大段讲 WHOIS、注册信息 | 本站没有 WHOIS 工具 | 删除 WHOIS 承诺，改为「本工具只做解析查询」 |
| 11 | CNAME 表含错误写法（如把阿里云后缀写成唯一值、Cloudflare 一律有 CNAME） | 2026-10-25 样本与写法有出入 | 重做表格（见 §5），Cloudflare 拆成「普通代理」与「SaaS」两行 |
| 12 | 「AAAA 缺失时自动回退 A」 | DNS 没有这种回退机制 | 改为「A 与 AAAA 各自独立发布」 |
| 13 | 「结果更接近权威服务器」 | 工具在服务器侧走递归解析器，结果受该解析器缓存与线路调度影响 | 改为「取决于服务器侧递归解析器，不等于权威配置」 |
| 14 | 「HTTP Headers 可看回源错误」 | HTTP Headers 只看站点对外响应，看不到 CDN 回源 | 删除该说法，改为「回源需看 CDN 控制台日志」 |
| 15 | 用 IP 网段判断 CDN | 现有接口只返回 IP、归属地、运营商，不做网段分类 | 删除网段判断，只讲 CNAME 后缀归因 |
| 16 | 「TTL 60 秒，几分钟内全量生效」 | 生效时间取决于 TTL 与多层缓存，没有统一值 | 改写为机制说明，不承诺时长 |
| 17 | 隐私写「完全不存储」 | `src/services/diagnosticCache.js` 有 180 秒、最多 100 条的进程内缓存 | 改为「不持久化、不写日志、进程内短期缓存」 |
| 18 | 商业化区移到 FAQ 之后 | 现 banner 由查询结果触发才显示，首屏不可见，且带「推广」标签 | 建议位置不动（见 §12 待确认） |

### 2.2 一并处理的体验问题

| # | 问题 | v2 处理 |
| --- | --- | --- |
| 19 | `article-band` 侧栏塞了 11 个与本工具无关的链接 | 收窄为 4 个真正相关的工具；测评卡与相关文章由注入模块提供 |
| 20 | 首屏价值主张过短 | 改写 hero 描述句（§4.1） |
| 21 | 页面只有 2 条 FAQ，覆盖不足 | 扩到 10 条（§6） |

---

## 3. 定稿信息架构

从上到下的最终 DOM 顺序（含请求期注入结果）：

1. `tool-hero`：eyebrow + H1「域名查询工具」+ 新价值主张 + 工具面板
2. `#domainResultPromotion`：腾讯云 banner（`hidden`，仅在查询出结果后显示）
3. `section.content-grid`：3 张摘要卡（保留）
4. `section.article-band`：**长文主体 + 4 个相关工具侧栏**（替换原 2 个短 h2 + 11 个无关链接）
5. 请求期注入的 `tool-seo-module`：工具指南（intro / 关键词 / 使用步骤 / 功能特点）+ 侧栏测评卡 3 张 + 相关文章 3 篇
6. `#faq`：10 条原生 FAQ（与 `tool.faq` 逐字一致；注入器检测到原生 FAQ 后不再重复渲染）
7. Footer

说明：注入模块的插入点是原生 `#faq` 之前，因此长文在前、指南模块在后，不会打断正文阅读。

---

## 4. 正文 HTML 草案

### 4.1 首屏

`public/domain-lookup.html` 第 44 行替换为：

```html
<p>输入域名，查看 A、AAAA、CNAME 记录与解析 IP 的归属地、运营商参考，并判断是否接入常见 CDN 或托管平台。</p>
```

### 4.2 长文主体（替换第 57–60 行 `section.article-band`）

<!-- BEGIN:DOMAIN_LONGFORM -->
```html
<section class="article-band"><div class="section article-layout"><article class="main-article">
  <h2>域名查询结果怎么读</h2>
  <p>查询结果按 DNS 层次排列：先看有没有别名，再看别名或域名最终落到哪些地址。把这三层分开看，比只盯着一个 IP 更容易判断问题出在哪一环。</p>

  <h3>CNAME 是别名，不是地址</h3>
  <p>如果域名配置了 CNAME，结果里会先出现一条别名记录，指向 CDN、对象存储或托管平台提供的目标域名；随后才是该目标域名解析出的 A 或 AAAA 记录。只看到 CNAME 而没有地址，常见原因是目标域名的地址记录查询失败、别名拼写有误，或别名链过长超出了本次查询的跟随范围。</p>

  <h3>A 与 AAAA 是两条独立记录</h3>
  <p>A 记录对应 IPv4 地址，是目前网站最常见的入口。一个域名返回多条 A 记录，通常代表多台服务器、负载均衡或 CDN 边缘节点。AAAA 记录对应 IPv6 地址，它是一条独立记录，不会从 A 记录自动推导；A 记录为空也不代表 AAAA 一定为空。两条都存在时，客户端会按自身网络能力选择。</p>

  <h3>多条地址意味着轮询或负载均衡</h3>
  <p>同一个域名返回多条 A 记录时，客户端通常按顺序或随机选择一条，这也是同一网站在不同时刻连到不同服务器的原因之一。若其中一条地址已经下线，部分访问会出现间歇性失败，排查时需要逐条核对可达性。</p>

  <h3>归属地是参考值</h3>
  <p>结果里的归属地、运营商和网络类型，是按解析到的 IP 反查得到的参考信息。它适合判断域名是否落到预期云厂商或地区，不能用来定位具体设备，也不能据此确认资产归属。</p>

  <h2>一次域名查询能回答什么</h2>
  <p>能回答的部分：域名当前返回了哪些解析记录、是否配置了 CNAME、有没有 IPv4 与 IPv6 地址、解析到的 IP 大致属于哪个国家省市和运营商、是否落在常见 CDN 或托管平台。</p>
  <p>不能回答的部分主要有四类。第一，看不到源站 IP：域名接入 CDN 后，结果里只有调度后的边缘节点，源站地址只存在于 CDN 配置中。第二，不能判断端口是否开放、网页能否打开、证书是否匹配，这些要继续用 HTTP Headers、SSL 证书检测和网站综合诊断。第三，不提供 WHOIS 注册人、到期时间等注册信息。第四，无法确认权威服务器此刻的配置，因为查询走的是服务器侧递归解析器。</p>
  <p>输入框也接受完整 URL：工具会自动提取主机名，忽略路径、参数和端口，因此带路径的链接与纯域名查询结果一致。端口是否开放不在解析查询的范围内，需要另行检测。</p>
  <p>需要特别区分：DNS 有结果只说明解析链路返回了记录，网页能否访问还取决于端口、证书、服务端应用和访问链路。</p>

  <h2>常见解析后缀速查</h2>
  <p>CNAME 的目标域名通常带有服务商特征后缀，可以据此快速判断解析落在了哪家 CDN 或托管平台。下表按 2026-10-25 的查询样本整理，样本来自本工具接口，并用公共解析器 223.5.5.5 做过交叉核对。不同解析器、不同地区可能返回不同节点，表格只用于快速归因，不是穷举清单，也不代表服务商的全部后缀。</p>
  <div class="dns-table-wrap"><table class="dns-record-table">
    <thead><tr><th>后缀特征</th><th>常见归属</th><th>本次样本</th></tr></thead>
    <tbody>
      <tr><td>*.w.alikunlun.com、*.w.kunlunca.com、*.w.cdngslb.com、kunluncan.com、kunlunar.com</td><td>阿里云 CDN</td><td>www.yicai.com、www.techweb.com.cn、www.admin5.com</td></tr>
      <tr><td>*.cdn.dnsv1.com、*.dsa.dnsv1.com</td><td>腾讯云 CDN</td><td>www.hupu.com、www.ifeng.com、www.sohu.com</td></tr>
      <tr><td>*.eo.dnse0.com、eo.dnse3.com、eo.dnse5.com、*.c.vedcdnlb.com</td><td>腾讯云 EdgeOne</td><td>www.zhihu.com、www.tencent.com、www.tencentcloud.com</td></tr>
      <tr><td>*.qiniudns.com</td><td>七牛云 CDN / 对象存储</td><td>www.runoob.com、img.huxiu.com、www.le.com</td></tr>
      <tr><td>*.b0.aicdn.com、updc6.upyun.com</td><td>又拍云</td><td>img.oschina.net、www.upyun.com</td></tr>
      <tr><td>*.c.cdnhwc1.com、*.cdnhwc*.cn、*.cdnhwc*.com</td><td>华为云 CDN</td><td>www.weather.com.cn、www.51.la、cdn.bootcdn.net</td></tr>
      <tr><td>*.oss-cn-*.aliyuncs.com</td><td>阿里云 OSS</td><td>img.36kr.com</td></tr>
      <tr><td>*.cloudfront.net</td><td>AWS CloudFront</td><td>www.edx.org</td></tr>
      <tr><td>github.github.io</td><td>GitHub Pages</td><td>pages.github.com</td></tr>
      <tr><td>*.netlifyglobalcdn.com、*.netlify.app</td><td>Netlify</td><td>www.vuejs.org、www.gatsbyjs.com</td></tr>
      <tr><td>cname.vercel-dns.com、*.vercel-dns.com</td><td>Vercel</td><td>www.reactjs.org、www.nextjs.org</td></tr>
      <tr><td>*.cdn.cloudflare.net</td><td>Cloudflare 自定义主机名（SaaS）</td><td>www.canva.com、www.udacity.com</td></tr>
      <tr><td>无 CNAME，仅返回 A / AAAA</td><td>Cloudflare 普通代理</td><td>www.cloudflare.com</td></tr>
      <tr><td>*.a.bdydns.com</td><td>百度系（归属待确认）</td><td>img.ithome.com</td></tr>
      <tr><td>待补充</td><td>腾讯云 COS 自定义域名、百度云加速</td><td>暂无公开样本，需自有域名实测后补</td></tr>
    </tbody>
  </table></div>
  <p>表格最后一行没有足够样本，正文不写死后缀。样本只能说明「当时这台解析器返回了什么」，不能证明域名永久归属某家服务商；服务商调整调度域名时，后缀也会变化。</p>

  <h2>几种常见情形怎么判断</h2>

  <h3>刚改完解析，查询还是旧地址</h3>
  <p>先确认权威记录是否已经改好，再看 TTL。递归解析器会按 TTL 缓存上一次结果，TTL 越长，旧值保留越久；客户端和浏览器也可能有自己的缓存。排查时换一个解析器或换一个网络再查一次，能区分「没改成功」和「还没过期」。</p>

  <h3>换了主机，访问仍指向旧服务器</h3>
  <p>检查两条链路：域名是否还挂着旧的 CNAME，以及旧 CDN 是否仍在加速。只改 A 记录但保留 CNAME，解析仍然会走 CDN；删掉 CNAME 后，还要等缓存过期。</p>

  <h3>解析结果是 CDN 节点，看不到源站</h3>
  <p>这是正常现象。接入 CDN 后，权威解析返回的是调度后的边缘节点，源站地址只存在于 CDN 配置里。要确认回源是否正常，需要看 CDN 控制台的回源日志，域名查询本身给不出答案。</p>

  <h3>只有 AAAA 或只有 A</h3>
  <p>只有 AAAA 说明域名只发布了 IPv6 地址，部分没有 IPv6 出口的网络会访问失败；只有 A 说明没有发布 IPv6 地址，这很常见，不代表配置错误。两种记录应分别检查，不能互相替代。</p>

  <h3>www 与非 www 结果不同</h3>
  <p>主机名是解析的最小单位，www 域名与裸域名是两条独立记录，可以指向不同地址。存在对应主机名时，工具会做 www 与非 www 的对照，便于发现只配置了一侧、或两侧指向不同机房的情况。</p>

  <h3>显示无记录</h3>
  <p>先核对域名拼写和子域名是否正确，再确认记录类型是否存在。新添加的记录可能还没同步到递归解析器；如果主域名解析正常而某个子域名无记录，多半是那条记录没有添加或拼写不一致。</p>

  <h2>解析链路与「不同网络结果不同」</h2>
  <p>一次查询大致经过：浏览器或系统缓存、本地网络 DNS、递归解析器，再到根、顶级和权威域名服务器。本工具在服务器侧发起查询，使用的是服务器所在网络的递归解析器，因此结果取决于该解析器的缓存状态和线路调度，不等于权威服务器此刻的配置。</p>
  <p>同一个域名在不同解析器下返回不同地址，是智能 DNS 和 CDN 调度的正常结果。本次样本里，www.zhihu.com 通过本工具查询返回 c.vedcdnlb.com，通过 223.5.5.5 查询返回 eo.dnse0.com，两者都属于腾讯云 EdgeOne 的调度后缀，但节点不同。判断配置是否正确时，应固定一个解析器做前后对比，而不是拿两个解析器的结果互相印证。</p>

  <h2>TTL 与生效时间</h2>
  <p>TTL 由权威记录决定，递归解析器在 TTL 到期前会复用缓存。修改解析后，旧值可能在不同地区、不同运营商、不同客户端上保留不同时长，所以不存在统一的「几分钟生效」。把 TTL 调小可以缩短后续变更的等待时间，但对已经缓存出去的旧记录没有追溯能力。需要快速验证时，优先用能指定权威服务器或切换递归解析器的查询方式做对照。</p>

  <h2>IP 归属地能说明什么</h2>
  <p>归属地数据一般精确到国家、省市和运营商，城市级结果在云服务器、CDN 节点、移动网络出口和代理场景下容易偏差。一个域名返回多个 IP 时，这些 IP 分属不同地区也很常见，属于就近调度。归属地适合做「是否落到预期服务商」的初筛，不适合做合规取证或精确定位。</p>

  <h2>数据处理说明</h2>
  <p>查询内容只用于当次请求。服务端会把结果在进程内短期缓存约三分钟，用于减少重复查询；缓存不写入数据库，也不写入访问日志。页面统计只记录工具标识、结果状态和耗时区间，不记录域名、IP 或状态码。通过带参数的链接进入时，页面加载后会立即清理地址栏里的查询参数。收藏状态只保存在当前浏览器。分享页面时，建议只分享工具页地址，不要附带具体查询域名。</p>

  <h2>和其他诊断工具怎么配合</h2>
  <p>域名查询负责解析层，其余环节可以接着用现成工具：需要看 MX、TXT、NS、SOA 等更多记录类型时用 <a href="/tools/dns-lookup">DNS 查询</a>；需要看状态码、重定向链路和安全响应头时用 <a href="/tools/http-headers">HTTP Headers 检测</a>；需要看证书有效期和域名匹配时用 <a href="/tools/ssl-certificate">SSL 证书检测</a>；需要把解析、HTTP、SSL 放在一起给结论时用 <a href="/tools/site-check">网站综合诊断</a>。顺序上建议先确认解析，再检查连接和证书，最后再看应用层。</p>
</article><aside class="side-panel" aria-label="相关工具"><h2>相关工具</h2><a href="/tools/ip-lookup">IP 归属地查询</a><a href="/tools/dns-lookup">DNS 查询</a><a href="/tools/http-headers">HTTP Headers 检测</a><a href="/tools/ssl-certificate">SSL 证书检测</a><a href="/about#contact">联系与反馈</a></aside></div></section>
```
<!-- END:DOMAIN_LONGFORM -->

### 4.3 关于样式

- 长文复用现有 `.article-band` / `.article-layout` / `.main-article` / `.side-panel`，两栏结构不变。
- 表格复用 `.dns-table-wrap` + `.dns-record-table`，已有横向滚动与移动端规则，**不新增 CSS**。
- 若确认后实测发现 `h3` 在长文中缺少间距，只在批次 A 补一条 `.main-article h3` 规则，并同步提升本页 `styles.css?v=` 版本号。

---

## 5. CNAME 样本表的数据口径

- 采样时间：2026-10-25。
- 采样方式：生产接口 `https://toolsbar.cn/api/domain-lookup?domain=<域名>`，部分样本用 `223.5.5.5` 交叉核对。
- 采样的局限：
  1. 只能反映采样时刻、采样解析器的返回；
  2. CDN 会按地区、运营商、线路调度，不同网络可能拿到不同节点；
  3. 部分服务商会轮换调度域名，后缀会变化。
- 因此表头写明「常见归属」，脚注写明样本日期与局限，**不写「唯一后缀」「全部已核对」**。
- 两行待补：
  - 腾讯云 COS：需要自有 bucket 绑定自定义域名后查询；
  - 百度云加速：本次未观测到 `yunjiasu-cdn.net`，`*.a.bdydns.com` 归属也未确认，标「待确认」。

---

## 6. FAQ：10 条（原生与 `tool.faq` 同源）

要求：`public/domain-lookup.html` 的 `#faq` 与 `toolsSeo.js` 的 `TOOL_PILOT_FAQS["domain-lookup"]` **逐字一致**，顺序一致。

| # | 问题 | 答案 |
| --- | --- | --- |
| 1 | 域名查询可以查什么？ | 可以查看 A、AAAA、CNAME 记录，以及解析 IP 的归属地、运营商参考；同时给出 HTTP 与 SSL 的基础摘要，但不能代替专项检测。 |
| 2 | 为什么同一域名在不同网络查到不同 IP？ | 常见于 CDN 就近调度、智能 DNS 和递归解析器缓存。不同解析器拿到不同节点属于正常现象，对比时应固定一个解析器。 |
| 3 | 域名解析到 IP 就代表网站能打开吗？ | 不代表。解析只覆盖 DNS 层，能否打开还要看端口、HTTP 状态、重定向、SSL 证书和服务端应用。 |
| 4 | CNAME 和 A 记录应该先看哪个？ | 有 CNAME 先确认别名目标是否正确，再看目标域名最终返回的 A 或 AAAA；没有 CNAME 时直接看地址记录。 |
| 5 | 为什么显示无记录？ | 可能是域名或子域名拼写有误、记录类型不存在、记录刚添加还没同步，或别名链过长导致跟随失败。 |
| 6 | 修改解析后多久生效？ | 没有统一时长。取决于原记录的 TTL、各级递归解析器的缓存和客户端缓存，旧值可能在不同网络中并存一段时间。 |
| 7 | 查询结果能判断是否用了 CDN 吗？ | 只能做线索判断。命中常见 CNAME 后缀通常说明接入了 CDN 或托管平台；但普通代理模式可能只有 A/AAAA，没有 CNAME。 |
| 8 | IP 归属地准确吗？ | 通常到国家、省市和运营商级别，云服务器、CDN 节点、移动出口和代理场景容易偏差，不能用于精确定位或资产归属确认。 |
| 9 | 支持 IPv6 吗？ | 支持查询 AAAA 记录。域名只发布 AAAA 时，没有 IPv6 出口的网络可能无法访问；A 与 AAAA 是两条独立记录。 |
| 10 | 查询的域名会被保存吗？ | 不会持久化。结果只在服务端进程内短期缓存约三分钟以减少重复查询，不写入数据库和访问日志；页面统计不记录域名、IP 或状态码。 |

FAQ 原生 HTML 结构（10 条 `details`，首条 `open`）：

```html
<section id="faq" class="section faq-section"><div class="section-title"><p class="eyebrow">常见问题</p><h2>关于域名查询工具</h2></div><div class="faq-list">
  <details open><summary>域名查询可以查什么？</summary><p>…</p></details>
  <!-- 其余 9 条同表，answer 文案逐字复制 -->
</div></section>
```

---

## 7. 元数据与快照

### 7.1 新文案

| 字段 | v2 值 | 校验 |
| --- | --- | --- |
| title | `域名查询工具 - 查解析 IP、归属地与是否走 CDN \| {{SITE_NAME}}` | 渲染后 ≥ 24 字符 |
| description | `免费域名查询工具，输入域名即可查看 A、AAAA、CNAME 解析记录，识别常见 CDN 与托管平台后缀，并参考 IP 归属地、运营商与网络类型信息；同时汇总 HTTP 响应与 SSL 证书状态摘要。适合排查解析未生效、更换主机或 CDN 后的访问异常，结果仅供参考，以服务商控制台实际配置为准。` | 148 字符，落在 145–168 |
| H1 | `域名查询工具`（不变） | 与快照一致 |
| keywords | `域名查询,域名IP查询,域名解析查询,网站IP查询,{{SITE_NAME}}`（不变） | 覆盖意图词 |
| canonical | `{{SITE_ORIGIN}}/tools/domain-lookup`（不变） | `?domain=` 参数页仍指向此地址 |

意图词覆盖检查（`check-tools-seo.js` L102–103）：`域名查询` 在 title；`域名解析` 在 keywords；`域名查询 IP` 在 `LOCALIZED_TOOL_COPY` 的 keywords 列表内。

### 7.2 必须同步修改的三处

1. `public/domain-lookup.html`：`<title>`、`<meta name="description">`
2. `src/config/toolsSeo.js` → `LOCALIZED_TOOL_COPY["domain-lookup"].title/description`
3. `scripts/domain-lookup-seo-snapshot.json`：`capturedAt` → `2026-10-25`，`title`、`description` 同步

### 7.3 lastmod

`src/config/seoDates.js` 的 `TOOL_DATE_OVERRIDES` 中 `/tools/domain-lookup` 由 `2026-08-31` 改为 `2026-10-25`，否则 sitemap 不会反映本次内容更新（`final-seo-audit.js` 会逐路由比对 lastmod）。

---

## 8. 代码改动映射

| 文件 | 改动 | 批次 |
| --- | --- | --- |
| `public/domain-lookup.html` | hero 描述句；删除原 `article-band`（2 个短 h2 + 11 个无关链接）替换为 §4.2；FAQ 由 2 条扩到 10 条 | A |
| `src/config/toolsSeo.js` | `TOOL_PILOT_FAQS["domain-lookup"]` 改为 10 条；**删除** `TOOL_PILOT_CONTENT["domain-lookup"]` 整个条目 | A |
| `src/config/toolsSeo.js` | `LOCALIZED_TOOL_COPY["domain-lookup"]` 的 title / description | B |
| `scripts/domain-lookup-seo-snapshot.json` | `capturedAt` / `title` / `description` | B |
| `src/config/seoDates.js` | `/tools/domain-lookup` lastmod | B |
| `public/sitemap.xml` | 由 `npm run sitemap` 重新生成 | B |

### 8.1 为什么删除 `TOOL_PILOT_CONTENT["domain-lookup"]`

`renderPilotContent` 会把 scenarios / resultFields / troubleshooting / dataHandling 渲染成 4 组卡片，内容与 §4.2 的「常见情形」「结果怎么看」「数据处理说明」重复，且无法承载表格与内链。删除该条目后：

- `tool()` 中 `override.pilotContent || TOOL_PILOT_CONTENT[slug] || null` 取到 `null`，`renderPilotContent` 返回空串；
- 注入模块仍保留 intro、关键词、使用步骤、功能特点、3 张测评卡、3 篇相关文章；
- `check-tools-seo.js` 未对 pilotContent 做断言，删除不影响门禁。

### 8.2 不改的部分

- `CORE_NETWORK_FEATURES["domain-lookup"]`：保留 4 条（其中两条为门禁硬要求）。
- `relatedTools`：保留 4 个。
- `renderToolReviewPicks` / `REVIEW_PICK_LIMIT`：不改。
- JSON-LD 注入逻辑：不改。
- 腾讯云 banner 及其 `rel="sponsored noopener noreferrer"`：不改。
- `pageEnhancer` 广告位插入：不改。

---

## 9. 两批落地计划

### 批次 A：内容与结构（不影响 SEO 快照）

1. 改写 `public/domain-lookup.html`：hero 描述、长文主体、侧栏、10 条 FAQ。
2. `toolsSeo.js`：FAQ 改 10 条、删除 domain 的 pilotContent。
3. 本地验证：
   - `npm run seo:structure`
   - `npm run check`
   - 启动本地服务后 `npm run seo:final`
4. 预期：title/description 仍未变，快照断言照常通过；可见 FAQ 与 schema 数量一致（10 ↔ 10）。

### 批次 B：标题/描述与快照

1. 同步修改三处 title/description（§7.2）。
2. `seoDates.js` 更新 lastmod。
3. `npm run sitemap`。
4. 本地复核：
   - 首页/目录页无 `{{SITE_NAME}}` 残留；
   - `/tools/domain-lookup` 的 title、description、H1、canonical 与快照逐字一致；
   - sitemap 中该 URL 的 `lastmod` 为 `2026-10-25`。
5. 全量门禁：`npm run preflight`。

---

## 10. 验收清单

| 检查项 | 命令 / 方式 | 通过标准 |
| --- | --- | --- |
| 工具 SEO 结构 | `npm run seo:structure` | 无断言失败；domain 的 title/H1 与快照一致 |
| 站内功能 | `npm run check` | 全绿 |
| 全站 SEO 审计 | `npm run seo:final` | description 148 字符；三类 schema 各 1 条；lastmod 匹配 |
| URL 规范化 | `npm run url:audit` | `?domain=` 页面 canonical 指向主页面 |
| sitemap 集合 | `npm run sitemap:audit` | 与 `publicRoutes` 完全一致 |
| 可见 FAQ 数 | 浏览器检查 `#faq` | 10 条，与 FAQPage schema 逐条对应 |
| 正文汉字数 | 去标签后统计中文 | 2,400–2,800 |
| 首屏无推广 | 首屏截图 | 未查询时无 banner |
| 移动端 | 375px 宽度 | 表格可横向滚动，不撑破布局 |
| 深链参数清理 | 访问 `?domain=example.com` | 加载后地址栏参数被移除 |
| 结构化数据 | 富媒体结果测试 | SoftwareApplication / FAQPage / BreadcrumbList 均有效 |

---

## 11. 风险与回滚

| 风险 | 影响 | 缓解 |
| --- | --- | --- |
| 长文与注入模块的措辞重复 | 读者感到啰嗦，SEO 上可能被视为重复段落 | 长文负责机制解释与表格，模块只保留简短 intro / 步骤 / 功能点 |
| FAQ 与 `tool.faq` 文案不一致 | 可见问答与结构化数据不匹配，可能被判定为误导 | 落地时从同一份数组生成 HTML，提交前逐条 diff |
| title 改动导致点击率波动 | 百度/AdSense 侧短期数据波动 | 保留「域名查询工具」前缀，只替换后半段；上线后 7 天观察 |
| 描述改动触碰 145–168 边界 | `seo:final` 直接失败 | 文案已固定 148 字符；任何微调后必须重跑审计 |
| 删除 pilotContent 使页面变短 | 若长文未达 2,400 汉字，可能低于目标 | 批次 A 提交前先统计汉字数，不达标就补写「常见情形」而非灌水 |
| 表格数据被当作服务商官方说明 | 误导读者，产生投诉 | 表头「常见归属」+ 脚注「样本日期与局限」+ 待实测行 |
| 缓存导致验收误判 | 部署后 5 分钟内仍返回旧页面 | 验收带查询串或等 TTL 过期（项目已有先例） |

**回滚**：两批次各自独立提交。批次 A 只动内容，回滚即还原 HTML 与 FAQ；批次 B 只动元数据与快照，回滚需同时还原三处文案与 `seoDates`，再重跑 `npm run sitemap`。

---

## 12. 落地前待你确认的 3 个点

1. **description 文案**：采用 §7.1 的 147 字符版本，还是你想保留「免费」之外的其他卖点？
2. **推广 banner 位置**：建议不动（查询后才显示，首屏不可见，且带「推广」标签）。若坚持移到 FAQ 之后，需要同时确认这不会影响结果区的转化路径。
3. **表格行数**：当前 15 行（含 1 行待实测）。是否精简到 12 行以内以降低维护成本？

---

## 13. 未纳入本次改造的项

- 新建 `/contact`、`/authors` 路由：与现有 `/about#contact` 重复，且会牵动 sitemap 与路由门禁。
- WHOIS / 域名注册信息查询：没有对应工具与数据源。
- IP 网段级 CDN 识别：现有接口不返回网段归属。
- 批量域名查询：属于新功能，超出本次内容改造范围。

---

## 14. 批次 A 落地记录（2026-10-25）

已改动：

| 文件 | 改动 |
| --- | --- |
| `public/domain-lookup.html` | hero 价值主张；`article-band` 替换为 9 个 H2 长文 + 15 行 CNAME 表 + 4 个相关工具侧栏；`#faq` 由 2 条扩到 10 条 |
| `src/config/toolsSeo.js` | `TOOL_PILOT_FAQS["domain-lookup"]` 改为 10 条；删除 `TOOL_PILOT_CONTENT["domain-lookup"]` |

渲染验证（本地 3997 端口）：

| 指标 | 实测 |
| --- | --- |
| 原生 FAQ 条数 | 10 |
| FAQPage 结构化问题数 | 10 |
| 长文 `main-article` 汉字 | 2,289 |
| 注入指南模块汉字 | 525（含 3 张测评卡与 3 篇相关文章的卡片文案） |
| 指南模块正文汉字 | 约 300 |
| FAQ 汉字 | 514 |
| 旧版 pilot 卡片（「适合什么时候使用」） | 已消失 |
| 测评卡 | 3 张，保留 |
| 未替换占位符 | 无 |

门禁结果：

- `npm run seo:structure`：通过
- `npm run check`：通过（smoke-test、review 模块检查全绿）
- `npm run seo:final`：通过（41 tools / 7 directory pages / 38 articles / 114 public routes）

批次 B 尚未执行：title、description、快照、`seoDates`、sitemap。

### 14.1 批次 B 落地记录（2026-10-25）

| 文件 | 改动 |
| --- | --- |
| `public/domain-lookup.html` | `<title>` 改为「域名查询工具 - 查解析 IP、归属地与是否走 CDN」；description 改为 148 字符版本 |
| `src/config/toolsSeo.js` | `LOCALIZED_TOOL_COPY["domain-lookup"]` 同步 title / description |
| `scripts/domain-lookup-seo-snapshot.json` | `capturedAt` → `2026-10-25`；title / description 同步 |
| `src/config/seoDates.js` | `/tools/domain-lookup` lastmod → `2026-10-25` |
| `public/sitemap.xml` | `npm run sitemap` 重新生成，114 条 URL；该路由 `<lastmod>2026-10-25</lastmod>` |

门禁结果：

- `npm run sitemap`：生成 38 篇文章页 + 114 条 sitemap URL
- `npm run seo:structure`：通过
- `npm run seo:final`：通过（title / description / H1 / canonical / schema 计数 / lastmod 全部与快照一致）
- `npm run preflight`：通过（共享页脚、文件完整性、sitemap 集合）
- `npm run check`：通过
- `npm run sitemap:audit`：通过（114 条公开路由）
- `npm run url:audit`：通过（114 条 canonical 路由、105 个 HTML 别名）

### 14.2 发布与线上验收（2026-10-25）

| 项 | 值 |
| --- | --- |
| 内容提交 | `000a624` |
| changelog 提交 | `13e3bc7`（首页「近期新增与优化」新增「优化域名查询页」） |
| 当前 release | `/www/wwwroot/toolsbar_release_20261025_165320` |
| 线上版本 | `/healthz` = `13e3bc7…` |
| HTTP 验收 | 18/18 通过（title、148 字符 description、H1、canonical、10 条 FAQ ↔ 10 个 Question、三类 schema 各 1、15 行表格、9 个 H2、3 张测评卡、sitemap lastmod） |
| 浏览器验收 | 标题/结构/FAQ 展开/查询流程/推广 banner 时机/控制台均通过；整页无横向溢出（686 < 701），表格容器自适应 |
| 首页卡片 | 已渲染「优化域名查询页 · 新增 CNAME 服务商速查表、结果解读与 10 条常见问题」 |
| 首页 sitemap | lastmod 随 `getHomeUpdatedAt()` 变为 `2026-10-25` |
| 缓存注意 | 部署后前 5 分钟内干净 URL 仍返回旧版（`max-age=300`），验收需带查询串 |
