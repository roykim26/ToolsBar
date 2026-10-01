const { getToolsByCategory, toolsSeo } = require("../config/toolsSeo");
const { getRecentUpdates } = require("../content/changelog");

const UPDATES_START_MARKER = "<!-- HOME_UPDATES_START -->";
const UPDATES_END_MARKER = "<!-- HOME_UPDATES_END -->";

const HOME_SEO_GROUPS = [
  {
    id: "diagnostic",
    title: "网站诊断",
    eyebrow: "核心网络入口",
    description: "从综合诊断开始，再按 IP、域名、DNS、SSL 和 HTTP 模块逐项核对。",
    tools: ["site-check", "ip-lookup", "domain-lookup", "dns-lookup", "ssl-certificate", "http-headers"]
  },
  {
    id: "network",
    title: "网络查询",
    eyebrow: "网络查询",
    description: "集中查询 IP、域名、DNS 和邮编信息。",
    tools: getToolsByCategory("network").map((tool) => tool.slug),
    categoryHref: "/tools/network"
  },
  {
    id: "developer",
    title: "开发调试",
    eyebrow: "开发调试",
    description: "处理格式化、编码转换、令牌解析和常见开发数据。",
    tools: [
      "javascript-formatter",
      "css-formatter",
      "html-formatter",
      "sql-formatter",
      "json-format",
      "regex-tester"
    ],
    categoryHref: "/tools/developer"
  },
  {
    id: "marketing",
    title: "营销工具",
    eyebrow: "营销工具",
    description: "生成 UTM 链接、检查推广参数并整理关键词。",
    tools: getToolsByCategory("marketing").map((tool) => tool.slug),
    categoryHref: "/tools/marketing"
  },
  {
    id: "text",
    title: "文本处理",
    eyebrow: "文本处理",
    description: "统计、清理、去重、替换和转换文本内容。",
    tools: getToolsByCategory("text").map((tool) => tool.slug),
    categoryHref: "/tools/text"
  },
  {
    id: "all",
    title: "全部工具",
    eyebrow: "全部工具",
    description: `按分类浏览完整的 ${toolsSeo.length} 个免费在线工具。`,
    tools: [],
    categoryHref: "/tools"
  }
];

const HOME_TOOL_COPY = {
  "site-check": ["网站综合诊断", "串联 DNS、IP、HTTP/HTTPS 和 SSL，集中查看异常与下一步。"],
  "ip-lookup": ["IP 归属地查询", "查询公网 IP 的地区、城市、运营商和参考位置。"],
  "domain-lookup": ["域名查询", "解析域名的 IPv4、IPv6、CNAME 和相关 IP 信息。"],
  "postcode-lookup": ["邮政编码查询", "按邮编或地区关键词查询常见邮政编码资料。"],
  "json-format": ["JSON 格式化", "格式化、压缩并校验 JSON 文本，适合接口调试。"],
  "base64": ["Base64 编码解码", "编码和解码 Base64 文本，支持 UTF-8 内容。"],
  "utm-builder": ["UTM 链接生成", "生成包含来源、媒介、活动等参数的推广链接。"],
  "json-to-csv": ["JSON 转 CSV", "把 JSON 对象数组转换为可复制的 CSV 表格文本。"],
  "url-parser": ["URL 解析器", "拆解协议、域名、路径、查询参数和锚点片段。"],
  "timestamp": ["时间戳转换", "在 Unix 时间戳、本地时间和 UTC 之间互转。"],
  "jwt-parser": ["JWT 解析器", "解码 JWT Header 和 Payload，辅助认证调试。"],
  "utm-analyzer": ["UTM 参数提取", "从一个或多个推广链接中提取并对比 UTM 参数。"],
  "keyword-grouper": ["关键词分组", "按规则整理 SEO、广告和内容规划关键词。"],
  "text-stats": ["文本字符统计", "统计字符数、字数、行数等文本长度指标。"],
  "text-dedupe-sort": ["文本去重排序", "按行去重、清理空行并重新排序文本列表。"],
  "character-limit": ["字符限制检查", "检查标题、描述和正文是否符合常见篇幅限制。"],
  "batch-replace": ["文本批量替换", "用多条查找替换规则清理文案、链接和结构化文本。"],
  "case-converter": ["大小写转换", "在 camelCase、snake_case、kebab-case 等格式间转换。"]
};

function enhanceHomeSeoHtml(html, route) {
  const withUpdates = replaceRecentUpdates(html);

  if (route !== "/" || withUpdates.includes("home-seo-topical-hub")) {
    return withUpdates;
  }

  const normalizedHtml = withUpdates.replaceAll("30 个", `${toolsSeo.length} 个`);
  const insertionIndex = normalizedHtml.indexOf('<section id="all-tools"');
  if (insertionIndex < 0) {
    return normalizedHtml;
  }

  return `${normalizedHtml.slice(0, insertionIndex)}${renderCodeProcessingSpotlight()}${renderHomeSeoHub()}${normalizedHtml.slice(insertionIndex)}`;
}

/**
 * 「近期新增与优化」原先写死在首页 HTML 里，导致长期停更。改为在请求期用内容源渲染，
 * 替换标记之间的静态兜底内容：这样随代码发布即生效，不依赖发布前手动跑生成脚本。
 */
function replaceRecentUpdates(html) {
  const startIndex = html.indexOf(UPDATES_START_MARKER);
  const endIndex = html.indexOf(UPDATES_END_MARKER);
  if (startIndex < 0 || endIndex < startIndex) {
    return html;
  }

  return `${html.slice(0, startIndex)}${UPDATES_START_MARKER}${renderRecentUpdates()}${UPDATES_END_MARKER}${html.slice(endIndex + UPDATES_END_MARKER.length)}`;
}

function renderRecentUpdates() {
  const items = getRecentUpdates().map((item) => {
    const month = item.date.slice(0, 7);
    return `<li><time datetime="${month}">${month.replace("-", ".")}</time><span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.summary)}</small></span></li>`;
  }).join("");

  return `<section id="recent-updates" class="update-panel" aria-labelledby="recentUpdatesTitle"><p class="eyebrow">持续维护</p><h2 id="recentUpdatesTitle">近期新增与优化</h2><ul>${items}</ul></section>`;
}

function renderCodeProcessingSpotlight() {
  const slugs = [
    "javascript-formatter",
    "css-formatter",
    "html-formatter",
    "sql-formatter",
    "json-format",
    "regex-tester",
    "jwt-parser",
    "cron-parser"
  ];
  const cards = slugs.map((slug) => {
    const tool = toolsSeo.find((item) => item.slug === slug);
    return `<a href="${escapeHtml(tool.route)}"><strong>${escapeHtml(tool.seo.h1)}</strong><span>${escapeHtml(tool.seo.description)}</span></a>`;
  }).join("");
  return `<section class="home-seo-section home-code-spotlight" aria-labelledby="homeCodeSpotlightTitle"><div class="section"><div class="home-content-head"><div><p class="eyebrow">代码处理专题</p><h2 id="homeCodeSpotlightTitle">格式化、解析与检查常用开发内容</h2></div><p>集中处理 JavaScript、CSS、HTML、SQL、JSON、正则、JWT 和 Cron；格式化工具支持浏览器本地处理、拖放导入与大文件异步执行。</p></div><div class="home-code-spotlight-grid">${cards}</div></div></section>`;
}

function renderHomeSeoHub() {
  const groups = HOME_SEO_GROUPS.map(renderGroup).join("");
  return `<section class="home-seo-section home-seo-topical-hub" aria-labelledby="homeSeoHubTitle"><div class="section"><div class="home-content-head compact"><div><p class="eyebrow">工具分类入口</p><h2 id="homeSeoHubTitle">按搜索意图找到工具</h2></div><p>从首页进入合适的工具分类，再打开具体工具或相关指南。</p></div><div class="home-seo-hub-grid">${groups}</div></div></section>`;
}

function renderGroup(group) {
  const cards = group.tools.length
    ? group.tools.map((slug) => {
      const tool = toolsSeo.find((item) => item.slug === slug);
      const [name, description] = HOME_TOOL_COPY[slug] || [tool.seo.h1, tool.seo.description];
      return `<a href="${escapeHtml(tool.route)}"><strong>${escapeHtml(name)}</strong><span>${escapeHtml(description)}</span></a>`;
    }).join("")
    : `<a href="/tools"><strong>浏览全部 ${toolsSeo.length} 个工具</strong><span>打开完整工具目录，按网络、开发、营销、文本、转换和效率分类查看。</span></a>`;
  const categoryLink = group.categoryHref ? `<a class="home-seo-hub-more" href="${escapeHtml(group.categoryHref)}">查看${escapeHtml(group.title)} →</a>` : "";

  return `<article class="home-seo-hub-card" data-home-seo-group="${escapeHtml(group.id)}"><div class="home-seo-hub-card-head"><p class="eyebrow">${escapeHtml(group.eyebrow)}</p><h3>${escapeHtml(group.title)}</h3><p>${escapeHtml(group.description)}</p>${categoryLink}</div><div class="home-seo-hub-tools">${cards}</div></article>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

module.exports = { enhanceHomeSeoHtml, renderRecentUpdates, HOME_SEO_GROUPS, UPDATES_START_MARKER, UPDATES_END_MARKER };
