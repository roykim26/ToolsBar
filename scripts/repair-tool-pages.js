const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const ASSET_VERSION = "20260709fix";

function renderHeader(activePath = "") {
  const nav = [
    ["/tools/ip-lookup", "IP查询"],
    ["/tools/domain-lookup", "域名查询"],
    ["/tools/dns-lookup", "DNS查询"],
    ["/tools/json-format", "JSON格式化"],
    ["/tools/timestamp", "时间戳"]
  ]
    .map(([href, label]) => `<a${href === activePath ? ' class="active"' : ""} href="${href}">${label}</a>`)
    .join("\n          ");

  return `<header class="site-header">
      <div class="header-inner">
        <a class="brand" href="/" aria-label="{{SITE_NAME}} 首页"><span class="brand-mark">{{SITE_BRAND_MARK}}</span><span class="brand-name">{{SITE_NAME}}</span></a>
        <nav class="primary-nav" aria-label="主导航">
          ${nav}
        </nav>
        <div class="header-actions">
          <details class="nav-menu">
            <summary>工具菜单</summary>
            <div class="menu-panel" aria-label="工具分类菜单">
              <section><h2>网络查询</h2><a href="/tools/ip-lookup">IP归属地查询</a><a href="/tools/domain-lookup">域名解析查询</a><a href="/tools/dns-lookup">DNS查询</a><a href="/tools/postcode-lookup">邮政编码查询</a></section>
              <section><h2>文本工具</h2><a href="/tools/json-format">JSON格式化</a><a href="/tools/url-encode">URL编码</a><a href="/tools/base64">Base64转换</a><a href="/tools/timestamp">时间戳转换</a><a href="/tools/uuid-generator">UUID生成器</a><a href="/tools/hash-generator">哈希生成</a><a href="/tools/utm-builder">UTM链接生成</a></section>
              <section><h2>生活查询</h2><a href="/tools/currency-converter">货币换算</a><a href="/tools/postcode-lookup">邮政编码查询</a><span>手机号归属地</span><span>身份证归属地</span></section>
            </div>
          </details>
          <a class="about-link" href="/about">关于本站</a>
        </div>
      </div>
    </header>`;
}

function renderFooter() {
  return `<footer class="site-footer"><span>© {{COPYRIGHT_YEAR}} {{SITE_NAME}}</span><a href="/privacy">隐私政策</a><a href="/disclaimer">免责声明</a><a href="/editorial-policy">内容方针</a><a href="/about">关于本站</a><a href="/reviews">选型测评</a><a href="/reviews/best">分类精选</a><a href="/reviews/method">测评方法</a>{{ICP_BEIAN_HTML}}{{PUBLIC_SECURITY_BEIAN_HTML}}</footer>
    <script src="/assets/app.js?v=${ASSET_VERSION}" defer></script>
  {{ANALYTICS_SNIPPET}}`;
}

function featureCards(items) {
  return `<section class="section content-grid">
        ${items
          .map(
            ([icon, title, text], index) =>
              `<article class="content-card ${["card-data", "card-use", "card-safe", "card-network", "card-local", "card-server"][index % 6]}"><span class="card-icon">${icon}</span><h2>${title}</h2><p>${text}</p></article>`
          )
          .join("\n        ")}
      </section>`;
}

function articleBlock(headings) {
  return `<section class="article-band"><div class="section article-layout"><article class="main-article">
        ${headings.map(([title, text]) => `<h2>${title}</h2><p>${text}</p>`).join("\n        ")}
      </article><aside class="side-panel" aria-label="相关工具"><h2>相关工具</h2><a href="/tools/ip-lookup">IP查询</a><a href="/tools/domain-lookup">域名解析查询</a><a href="/tools/dns-lookup">DNS查询</a><a href="/tools/json-format">JSON格式化</a><a href="/tools/url-encode">URL编码</a><a href="/tools/base64">Base64转换</a><a href="/tools/timestamp">时间戳转换</a><a href="/tools/uuid-generator">UUID生成器</a><a href="/tools/hash-generator">哈希生成</a><a href="/tools/currency-converter">货币换算</a><a href="/tools/postcode-lookup">邮政编码查询</a></aside></div></section>`;
}

function faqBlock(title, items) {
  return `<section id="faq" class="section faq-section"><div class="section-title"><p class="eyebrow">常见问题</p><h2>${title}</h2></div><div class="faq-list">
        ${items.map(([q, a], index) => `<details${index === 0 ? " open" : ""}><summary>${q}</summary><p>${a}</p></details>`).join("\n        ")}
      </div></section>`;
}

function page({ file, title, description, keywords, canonical, activePath, bodyClass = "", eyebrow, h1, lead, panel, features, articles, faqs }) {
  const html = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="google-adsense-account" content="ca-pub-9280880914358196" />
    <title>${title} | {{SITE_NAME}}</title>
    <meta name="description" content="{{SITE_NAME}} ${description}" />
    <meta name="keywords" content="${keywords},{{SITE_NAME}}" />
    <meta name="robots" content="index,follow" />
    <link rel="canonical" href="{{SITE_ORIGIN}}${canonical}" />
    <link rel="stylesheet" href="/assets/styles.css?v=${ASSET_VERSION}" />
  </head>
  <body${bodyClass ? ` class="${bodyClass}"` : ""}>
    ${renderHeader(activePath)}
    <main>
      <section class="tool-hero">
        <div class="section hero-shell">
          <div class="hero-title">
            <p class="eyebrow">${eyebrow}</p>
            <h1>${h1}</h1>
            <p>${lead}</p>
          </div>
          ${panel}
        </div>
      </section>
      ${featureCards(features)}
      ${articleBlock(articles)}
      ${faqBlock(`关于${h1}`, faqs)}
    </main>
    ${renderFooter()}
  </body>
</html>
`;
  fs.writeFileSync(path.join(PUBLIC_DIR, file), html, "utf8");
}

const pages = [
  {
    file: "json-format.html",
    title: "JSON格式化工具 - 在线JSON压缩校验与格式化",
    description: "免费 JSON 格式化工具，支持格式化、压缩、语法校验、一键复制、清空和示例内容。",
    keywords: "JSON格式化,JSON压缩,JSON校验,在线JSON工具,JSON美化",
    canonical: "/tools/json-format",
    activePath: "/tools/json-format",
    eyebrow: "文本工具",
    h1: "JSON 格式化工具",
    lead: "粘贴 JSON 内容，一键完成格式化、压缩和语法校验。",
    panel: `<section class="tool-panel json-workbench" aria-label="JSON 格式化工具">
            <div class="json-toolbar" aria-label="JSON 操作"><button id="jsonFormatButton" type="button">格式化</button><button id="jsonMinifyButton" type="button">压缩</button><button id="jsonValidateButton" type="button">校验</button><button id="jsonCopyButton" class="secondary-button" type="button">复制</button><button id="jsonClearButton" class="secondary-button" type="button">清空</button><button id="jsonSampleButton" class="secondary-button" type="button">示例 JSON</button></div>
            <div class="editor-shell"><div class="editor-head"><span>JSON 编辑器</span><span id="jsonStats">0 行 / 0 字符</span></div><textarea id="jsonInput" class="json-editor" spellcheck="false" placeholder='粘贴 JSON，例如：{"name":"实用工具吧","tools":["IP查询","JSON格式化"]}'></textarea></div>
            <p id="jsonStatus" class="json-status" hidden></p>
          </section>`,
    features: [["JSON", "清晰排版", "把压缩后的 JSON 展开为多行结构。"], ["MIN", "一键压缩", "移除空格和换行，适合复制到配置字段。"], ["ERR", "语法校验", "快速发现引号、逗号、括号等常见错误。"]],
    articles: [["JSON 格式化怎么用？", "把 JSON 文本粘贴到编辑区，点击格式化、压缩或校验即可。"], ["会保存内容吗？", "不会。输入内容只在当前页面处理，不会保存历史记录。"]],
    faqs: [["JSON 校验失败怎么办？", "优先检查错误位置附近的引号、逗号、冒号和括号。"], ["JSON 和 JavaScript 对象一样吗？", "不完全一样。JSON 规则更严格，属性名和字符串必须使用双引号。"]]
  },
  {
    file: "url-encode.html",
    title: "URL编码解码工具 - 在线URL编码与参数解码",
    description: "免费 URL 编码解码工具，支持完整 URL、查询参数、中文、空格和特殊符号处理。",
    keywords: "URL编码,URL解码,在线URL编码,encodeURIComponent,decodeURIComponent",
    canonical: "/tools/url-encode",
    activePath: "",
    eyebrow: "文本工具",
    h1: "URL 编码解码工具",
    lead: "处理链接、查询参数和特殊字符，支持参数编码、完整 URL 编码和解码。",
    panel: `<section class="tool-panel json-workbench" aria-label="URL 编码解码工具">
            <div class="json-toolbar" aria-label="URL 操作"><button id="urlEncodeComponentButton" type="button">参数编码</button><button id="urlDecodeComponentButton" type="button">参数解码</button><button id="urlEncodeUriButton" type="button">完整URL编码</button><button id="urlDecodeUriButton" type="button">完整URL解码</button><button id="urlCopyButton" class="secondary-button" type="button">复制</button><button id="urlClearButton" class="secondary-button" type="button">清空</button><button id="urlSampleButton" class="secondary-button" type="button">示例 URL</button></div>
            <div class="editor-shell"><div class="editor-head"><span>输入内容</span><span id="urlStats">输入 0 字符 / 结果 0 字符</span></div><textarea id="urlInput" class="json-editor" spellcheck="false" placeholder="粘贴 URL 或参数，例如：https://example.com/search?q=实用工具"></textarea></div>
            <div class="editor-shell"><div class="editor-head"><span>处理结果</span><span>可直接复制</span></div><textarea id="urlOutput" class="json-editor" spellcheck="false" readonly placeholder="编码或解码结果会显示在这里"></textarea></div>
            <p id="urlStatus" class="json-status" hidden></p>
          </section>`,
    features: [["%", "参数编码", "适合处理查询参数值和表单字段。"], ["URI", "完整 URL", "保留 URL 结构字符，适合整条链接。"], ["READ", "解码查看", "把百分号编码还原为可读文本。"]],
    articles: [["URL 编码怎么用？", "粘贴 URL 或参数，选择对应编码或解码方式即可。"], ["参数编码和完整 URL 编码区别", "参数编码会处理更多特殊字符，完整 URL 编码会保留链接结构。"]],
    faqs: [["为什么解码失败？", "通常是百分号编码不完整，或复制时内容被截断。"], ["编码会改变原始含义吗？", "不会。解码后可以还原为原文本。"]]
  },
  {
    file: "base64.html",
    title: "Base64编码解码工具 - 在线Base64转换",
    description: "免费 Base64 编码解码工具，支持中文 UTF-8 文本、一键复制、清空和示例文本。",
    keywords: "Base64编码,Base64解码,在线Base64,Base64转换",
    canonical: "/tools/base64",
    activePath: "",
    eyebrow: "文本工具",
    h1: "Base64 编码解码工具",
    lead: "输入文本即可进行 Base64 编码或解码，支持中文 UTF-8 内容。",
    panel: `<section class="tool-panel json-workbench" aria-label="Base64 编码解码工具">
            <div class="json-toolbar" aria-label="Base64 操作"><button id="base64EncodeButton" type="button">Base64编码</button><button id="base64DecodeButton" type="button">Base64解码</button><button id="base64CopyButton" class="secondary-button" type="button">复制</button><button id="base64ClearButton" class="secondary-button" type="button">清空</button><button id="base64SampleButton" class="secondary-button" type="button">示例文本</button></div>
            <div class="editor-shell"><div class="editor-head"><span>输入内容</span><span id="base64Stats">输入 0 字符 / 结果 0 字符</span></div><textarea id="base64Input" class="json-editor" spellcheck="false" placeholder="输入普通文本或 Base64 内容，例如：实用工具吧 文本工具"></textarea></div>
            <div class="editor-shell"><div class="editor-head"><span>转换结果</span><span>可直接复制</span></div><textarea id="base64Output" class="json-editor" spellcheck="false" readonly placeholder="编码或解码结果会显示在这里"></textarea></div>
            <p id="base64Status" class="json-status" hidden></p>
          </section>`,
    features: [["64", "Base64 编码", "把普通文本转换为 Base64 字符串。"], ["TXT", "Base64 解码", "把 Base64 字符串还原为可读文本。"], ["SAFE", "不是加密", "Base64 是编码方式，不适合保护敏感信息。"]],
    articles: [["Base64 工具怎么用？", "输入普通文本后点击编码，输入 Base64 字符串后点击解码。"], ["适合哪些场景？", "适合配置字段、文本片段和临时内容转换。"]],
    faqs: [["Base64 是加密吗？", "不是。任何人都可以解码还原。"], ["为什么解码失败？", "可能包含非法字符、补位缺失，或原始内容不是 UTF-8 文本。"]]
  },
  {
    file: "dns-lookup.html",
    title: "DNS查询工具 - 在线查询A/MX/TXT/NS记录",
    description: "免费 DNS 查询工具，支持 A、AAAA、CNAME、MX、TXT、NS、SOA 等常见记录。",
    keywords: "DNS查询,DNS解析查询,A记录查询,MX记录查询,TXT记录查询",
    canonical: "/tools/dns-lookup",
    activePath: "/tools/dns-lookup",
    eyebrow: "网络查询工具",
    h1: "DNS 查询工具",
    lead: "输入域名并选择记录类型，快速查询常见 DNS 记录。",
    panel: `<section class="tool-panel json-workbench" aria-label="DNS 查询工具"><form id="dnsLookupForm" class="json-workbench">
            <div class="dns-form-grid"><div class="lookup-form"><label for="dnsDomainInput">域名</label><input id="dnsDomainInput" type="text" inputmode="url" placeholder="请输入域名，例如：example.com" autocomplete="off" /></div><div class="lookup-form"><label for="dnsTypeSelect">记录类型</label><select id="dnsTypeSelect" class="select-field"><option value="A">A</option><option value="AAAA">AAAA</option><option value="CNAME">CNAME</option><option value="MX">MX</option><option value="TXT">TXT</option><option value="NS">NS</option><option value="SOA">SOA</option></select></div></div>
            <div class="json-toolbar" aria-label="DNS 操作"><button type="submit">查询</button><button id="dnsCopyButton" class="secondary-button" type="button">复制结果</button><button id="dnsClearButton" class="secondary-button" type="button">清空</button><button id="dnsSampleButton" class="secondary-button" type="button">示例域名</button></div><p class="form-tip">查询结果受 DNS 生效时间、解析器和网络环境影响，仅供参考。</p></form>
            <section id="dnsResultBox" class="result-panel" hidden><div class="result-title"><span class="status-dot" aria-hidden="true"></span><strong id="dnsResultTitle">查询结果</strong></div><div class="dns-table-wrap"><table class="dns-record-table"><thead><tr><th>#</th><th>记录值</th><th>详情</th></tr></thead><tbody id="dnsResultBody"></tbody></table></div></section><p id="dnsErrorBox" class="error-box" hidden></p></section>`,
    features: [["DNS", "解析记录", "查看域名当前配置的 DNS 记录。"], ["MX", "邮箱排查", "检查企业邮箱和域名邮箱相关记录。"], ["TXT", "验证记录", "用于 SPF、DKIM、DMARC 和所有权验证。"]],
    articles: [["DNS 查询怎么用？", "输入域名，选择记录类型，点击查询即可。"], ["为什么结果会变化？", "DNS 缓存、CDN 调度和不同解析器都会影响结果。"]],
    faqs: [["DNS 查询会保存域名吗？", "不会。域名只用于本次查询。"], ["A 记录和 CNAME 有什么区别？", "A 记录指向 IP 地址，CNAME 指向另一个域名。"]]
  },
  {
    file: "domain-lookup.html",
    title: "域名查询工具 - 域名IP解析与归属地查询",
    description: "免费域名查询工具，支持查询 A、AAAA、CNAME 解析结果，并展示解析 IP 的归属地信息。",
    keywords: "域名查询,域名IP查询,域名解析查询,网站IP查询",
    canonical: "/tools/domain-lookup",
    activePath: "/tools/domain-lookup",
    eyebrow: "网络查询工具",
    h1: "域名查询工具",
    lead: "输入域名，查询解析结果，并查看解析 IP 的归属地和运营商信息。",
    panel: `<section class="tool-panel json-workbench" aria-label="域名查询工具"><form id="domainLookupForm" class="json-workbench"><div class="lookup-form"><label for="domainInput">域名</label><div class="search-row"><input id="domainInput" type="text" inputmode="url" placeholder="请输入域名，例如：example.com" autocomplete="off" /><button type="submit">查询</button></div></div><div class="json-toolbar" aria-label="域名操作"><button id="domainCopyButton" class="secondary-button" type="button">复制结果</button><button id="domainClearButton" class="secondary-button" type="button">清空</button><button id="domainSampleButton" class="secondary-button" type="button">示例域名</button></div><p class="form-tip">域名解析可能受 CDN、DNS 缓存和网络环境影响，结果仅供参考。</p></form><section id="domainResultBox" class="result-panel" hidden><div class="result-title"><span class="status-dot" aria-hidden="true"></span><strong id="domainResultTitle">查询结果</strong></div><div class="dns-table-wrap"><table class="dns-record-table"><thead><tr><th>类型</th><th>记录值</th><th>归属地 / 说明</th></tr></thead><tbody id="domainResultBody"></tbody></table></div></section><p id="domainErrorBox" class="error-box" hidden></p></section>`,
    features: [["WEB", "域名解析", "查询网站域名解析到哪些 IP。"], ["A", "IP 记录", "查看 A 和 AAAA 记录。"], ["CDN", "节点判断", "辅助判断 CDN 或服务器节点。"]],
    articles: [["域名查询怎么用？", "输入域名或完整 URL，工具会提取主机名并查询解析结果。"], ["和 DNS 查询有什么区别？", "域名查询更关注网站解析 IP，DNS 查询可按记录类型查看更多记录。"]],
    faqs: [["域名查询可以查什么？", "可以查看 A、AAAA、CNAME 记录和解析 IP 的参考归属地。"], ["为什么结果不同？", "CDN、负载均衡和 DNS 缓存都可能导致结果变化。"]]
  }
];

pages.push(
  {
    file: "timestamp.html",
    title: "时间戳转换工具 - Unix时间戳在线转换",
    description: "免费时间戳转换工具，支持秒级时间戳、毫秒级时间戳、日期时间互转和当前时间戳查看。",
    keywords: "时间戳转换,Unix时间戳,在线时间戳,毫秒时间戳,秒级时间戳",
    canonical: "/tools/timestamp",
    activePath: "/tools/timestamp",
    eyebrow: "开发工具",
    h1: "时间戳转换工具",
    lead: "支持秒级和毫秒级 Unix 时间戳转换，同时展示当前时区时间、UTC 时间和 ISO 时间。",
    panel: `<section class="tool-panel json-workbench" aria-label="时间戳转换工具">
            <div class="lookup-form"><label for="timestampInput">时间戳</label><input id="timestampInput" type="text" inputmode="numeric" placeholder="输入 10 位秒级或 13 位毫秒级时间戳" autocomplete="off" /></div>
            <div class="lookup-form"><label for="dateTimeInput">日期时间</label><input id="dateTimeInput" type="datetime-local" /></div>
            <div class="json-toolbar" aria-label="时间戳操作"><button id="timestampToTimeButton" type="button">时间戳转时间</button><button id="timeToTimestampButton" type="button">时间转时间戳</button><button id="timestampNowButton" type="button">当前时间</button><button id="timestampCopyButton" class="secondary-button" type="button">复制毫秒</button><button id="timestampClearButton" class="secondary-button" type="button">清空</button><button id="timestampSampleButton" class="secondary-button" type="button">示例</button></div>
            <div class="result-panel"><div class="result-title"><span class="status-dot" aria-hidden="true"></span><strong>转换结果</strong></div><dl class="result-list"><div class="result-full"><dt>当前时区时间</dt><dd id="timestampLocalTime">-</dd></div><div class="result-full"><dt>UTC 时间</dt><dd id="timestampUtcTime">-</dd></div><div><dt>秒级时间戳</dt><dd id="timestampSeconds">-</dd></div><div><dt>毫秒级时间戳</dt><dd id="timestampMilliseconds">-</dd></div><div class="result-full"><dt>ISO 8601</dt><dd id="timestampIso">-</dd></div></dl></div>
            <p id="timestampStatus" class="json-status" hidden></p>
          </section>`,
    features: [["TS", "时间戳转换", "把数字时间戳转换为可读日期。"], ["13", "毫秒级", "支持 13 位毫秒级时间戳。"], ["UTC", "时区对照", "同时展示本地时间和 UTC 时间。"]],
    articles: [["时间戳转换怎么用？", "输入 10 位或 13 位时间戳，点击时间戳转时间即可。"], ["秒级和毫秒级区别", "秒级通常是 10 位，毫秒级通常是 13 位。"]],
    faqs: [["时间戳受时区影响吗？", "时间戳本身不受时区影响，显示成日期时才体现时区。"], ["可以转换未来时间吗？", "可以，只要日期时间本身有效。"]]
  },
  {
    file: "uuid-generator.html",
    title: "UUID生成器 - 在线生成UUID v4",
    description: "免费 UUID 生成器，支持批量生成 UUID v4、大小写切换、去除连字符、一键复制和清空。",
    keywords: "UUID生成器,在线UUID,UUID v4,GUID生成器,随机UUID",
    canonical: "/tools/uuid-generator",
    activePath: "",
    eyebrow: "开发工具",
    h1: "UUID 生成器",
    lead: "一键生成 UUID v4，支持批量生成、大小写切换和保留或去除连字符。",
    panel: `<section class="tool-panel uuid-panel" aria-label="UUID 生成器"><div class="uuid-control-grid"><div class="uuid-control-main"><label for="uuidCountInput">生成数量</label><input id="uuidCountInput" type="number" min="1" max="100" value="5" /><div class="uuid-actions" aria-label="UUID 操作"><button id="uuidGenerateButton" type="button">生成UUID</button><button id="uuidCopyButton" class="secondary-button" type="button">复制</button><button id="uuidClearButton" class="secondary-button" type="button">清空</button><button id="uuidSampleButton" class="secondary-button" type="button">示例设置</button></div></div><div class="uuid-options" aria-label="输出选项"><strong>输出选项</strong><label class="switch-row" for="uuidUppercaseInput"><span>使用大写</span><input id="uuidUppercaseInput" type="checkbox" /><span class="switch-ui" aria-hidden="true"></span></label><label class="switch-row" for="uuidHyphenInput"><span>保留连字符</span><input id="uuidHyphenInput" type="checkbox" checked /><span class="switch-ui" aria-hidden="true"></span></label></div></div><div class="editor-shell uuid-result-shell"><div class="editor-head"><span>UUID 结果</span><span>每行一个</span></div><textarea id="uuidOutput" class="json-editor" spellcheck="false" readonly placeholder="生成结果会显示在这里"></textarea></div><p id="uuidStatus" class="json-status" hidden></p></section>`,
    features: [["ID", "批量生成", "一次生成 1 到 100 个 UUID。"], ["V4", "UUID v4", "适合测试数据和临时唯一标识。"], ["FMT", "格式切换", "支持大写和去除连字符。"]],
    articles: [["UUID 生成器怎么用？", "输入数量，选择格式选项，点击生成即可。"], ["UUID 会不会重复？", "UUID v4 重复概率极低，日常使用足够可靠。"]],
    faqs: [["UUID 会保存生成结果吗？", "不会。结果只显示在当前页面。"], ["去掉连字符后还是 UUID 吗？", "仍是同一个 UUID 的紧凑表示。"]]
  },
  {
    file: "hash-generator.html",
    title: "哈希生成工具 - 在线SHA哈希计算",
    description: "免费哈希生成工具，支持 SHA-1、SHA-256、SHA-384、SHA-512 文本哈希计算。",
    keywords: "哈希生成,SHA256,在线SHA,SHA1,SHA512,文本哈希",
    canonical: "/tools/hash-generator",
    activePath: "",
    eyebrow: "开发工具",
    h1: "哈希生成工具",
    lead: "输入文本即可计算 SHA-1、SHA-256、SHA-384、SHA-512 哈希。",
    panel: `<section class="tool-panel uuid-panel" aria-label="哈希生成工具"><div class="uuid-control-grid"><div class="uuid-control-main"><label for="hashAlgorithmSelect">哈希算法</label><select id="hashAlgorithmSelect" class="select-field"><option value="SHA-256">SHA-256</option><option value="SHA-1">SHA-1</option><option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option></select><div class="uuid-actions" aria-label="哈希操作"><button id="hashGenerateButton" type="button">生成哈希</button><button id="hashCopyButton" class="secondary-button" type="button">复制</button><button id="hashClearButton" class="secondary-button" type="button">清空</button><button id="hashSampleButton" class="secondary-button" type="button">示例文本</button></div></div><div class="uuid-options" aria-label="输出选项"><strong>输出选项</strong><label class="switch-row" for="hashUppercaseInput"><span>使用大写</span><input id="hashUppercaseInput" type="checkbox" /><span class="switch-ui" aria-hidden="true"></span></label></div></div><div class="editor-shell"><div class="editor-head"><span>输入文本</span><span>UTF-8</span></div><textarea id="hashInput" class="json-editor" spellcheck="false" placeholder="输入需要计算哈希的文本"></textarea></div><div class="editor-shell uuid-result-shell"><div class="editor-head"><span>哈希结果</span><span>十六进制</span></div><textarea id="hashOutput" class="json-editor" spellcheck="false" readonly placeholder="哈希结果会显示在这里"></textarea></div><p id="hashStatus" class="json-status" hidden></p></section>`,
    features: [["SHA", "多算法", "支持 SHA-1、SHA-256、SHA-384、SHA-512。"], ["TXT", "文本哈希", "适合内容校验和去重标识。"], ["CASE", "大小写", "可输出大写或小写结果。"]],
    articles: [["哈希生成怎么用？", "输入文本，选择算法，点击生成哈希即可。"], ["哈希和加密区别", "哈希是单向摘要，不是可还原的加密。"]],
    faqs: [["哈希可以解密吗？", "不能。哈希只能重新计算并比较。"], ["中文可以计算哈希吗？", "可以。本工具使用 UTF-8 编码处理文本。"]]
  },
  {
    file: "currency-converter.html",
    title: "货币换算工具 - 在线汇率换算与金额转换",
    description: "免费货币换算工具，支持人民币、美元、欧元、日元、港币等常用币种互转。",
    keywords: "货币换算,汇率换算,人民币美元换算,美元人民币换算,外币换算",
    canonical: "/tools/currency-converter",
    activePath: "",
    bodyClass: "currency-page-body",
    eyebrow: "生活查询",
    h1: "货币换算工具",
    lead: "输入金额并选择币种，快速查看参考汇率下的换算结果。",
    panel: `<section class="tool-panel currency-panel" aria-label="货币换算工具"><div class="currency-rate-meta" aria-live="polite"><div><span class="mini-label">汇率状态</span><strong id="currencyRateSource">正在更新汇率</strong><p id="currencyRateMeta">正在为你更新今日参考汇率，稍后即可开始换算。</p></div><button id="currencyRefreshButton" class="secondary-button" type="button">刷新汇率</button></div><div class="currency-grid"><div class="lookup-form"><label for="currencyAmount">金额</label><input id="currencyAmount" type="number" inputmode="decimal" min="0" step="0.01" placeholder="输入金额，例如：1000" /></div><div class="lookup-form"><label for="currencyFrom">原币种</label><select id="currencyFrom" class="select-field"></select></div><div class="lookup-form"><label for="currencyTo">目标币种</label><select id="currencyTo" class="select-field"></select></div><div class="lookup-form"><label for="currencyRate">当前汇率</label><input id="currencyRate" type="number" inputmode="decimal" min="0" step="0.000001" placeholder="自动计算，可手动调整" /></div></div><div class="json-toolbar" aria-label="货币换算操作"><button id="currencyConvertButton" type="button">换算</button><button id="currencySwapButton" class="secondary-button" type="button">互换币种</button><button id="currencyCopyButton" class="secondary-button" type="button">复制结果</button><button id="currencyResetButton" class="secondary-button" type="button">恢复汇率</button><button id="currencySampleButton" class="secondary-button" type="button">示例</button></div><div class="result-panel"><div class="result-title"><span class="status-dot" aria-hidden="true"></span><strong>换算结果</strong></div><dl class="result-list"><div class="result-full"><dt>原始金额</dt><dd id="currencySourceValue">-</dd></div><div class="result-full"><dt>目标金额</dt><dd id="currencyTargetValue">-</dd></div><div><dt>使用汇率</dt><dd id="currencyRateValue">-</dd></div><div><dt>反向汇率</dt><dd id="currencyReverseRateValue">-</dd></div></dl></div><p id="currencyStatus" class="json-status" hidden></p></section>`,
    features: [["FX", "快速换算", "支持常用币种之间金额换算。"], ["RATE", "汇率参考", "自动获取今日参考汇率，也可手动调整。"], ["COPY", "复制结果", "一键复制换算结果用于记录。"]],
    articles: [["货币换算怎么用？", "输入金额，选择原币种和目标币种，点击换算即可。"], ["结果可以直接付款吗？", "结果适合估算，付款前请以银行或支付平台最终汇率为准。"]],
    faqs: [["为什么不同平台汇率不同？", "报价来源、更新时间、手续费和结算规则可能不同。"], ["可以手动调整汇率吗？", "可以。填写当前汇率后重新换算即可。"]]
  },
  {
    file: "postcode-lookup.html",
    title: "邮政编码查询工具 - 在线邮编归属地查询",
    description: "免费邮政编码查询工具，支持按 6 位邮编查询地区，也支持按省市区县关键词查询常用邮编。",
    keywords: "邮政编码查询,邮编查询,邮编归属地,城市邮编,中国邮政编码",
    canonical: "/tools/postcode-lookup",
    activePath: "",
    eyebrow: "生活查询",
    h1: "邮政编码查询工具",
    lead: "输入 6 位邮编、省市区县或地址关键词，查询常用邮政编码和归属地。",
    panel: `<section class="tool-panel json-workbench" aria-label="邮政编码查询工具"><form id="postcodeLookupForm" class="lookup-form"><label for="postcodeInput">邮政编码或地区</label><div class="search-row"><input id="postcodeInput" name="q" type="search" placeholder="例如：100000、北京、浦东、深圳" autocomplete="off" /><button type="submit">查询</button></div><p class="form-tip">支持精确邮编、邮编前缀、省市区县名称查询，结果以常用邮编和邮编段为准。</p></form><div class="json-toolbar postcode-toolbar" aria-label="邮编操作"><button id="postcodeCopyButton" class="secondary-button" type="button">复制结果</button><button id="postcodeClearButton" class="secondary-button" type="button">清空</button><button id="postcodeSampleButton" class="secondary-button" type="button">示例</button></div><p id="postcodeErrorBox" class="error-box" hidden></p><section id="postcodeResultBox" class="result-panel postcode-result-panel" hidden><div class="result-title"><span class="status-dot"></span><strong id="postcodeResultTitle">查询结果</strong></div><div class="dns-table-wrap postcode-table-wrap"><table class="dns-record-table postcode-record-table"><thead><tr><th>邮编</th><th>地区</th><th>匹配类型</th><th>说明</th></tr></thead><tbody id="postcodeResultBody"></tbody></table></div></section></section>`,
    features: [["ZIP", "按邮编查地区", "输入 6 位邮编查询归属地。"], ["CITY", "按地区查邮编", "输入城市或区县查询常用邮编。"], ["FAST", "快速核对", "寄件前快速确认常用邮编。"]],
    articles: [["邮编查询怎么用？", "输入邮编或地区关键词，点击查询即可。"], ["为什么同城有多个邮编？", "邮编会细分到区县、街道或投递局，寄件时以详细地址为准。"]],
    faqs: [["没有查到怎么办？", "可以尝试输入上一级城市、省份或完整 6 位邮编。"], ["结果一定精确吗？", "结果适合常用查询，具体投递请以邮政系统为准。"]]
  }
);

for (const item of pages) {
  page(item);
  console.log(`repaired ${item.file}`);
}
