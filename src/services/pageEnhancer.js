const { getToolByRoute, getToolCatalogForClient, getToolDirectoryPageByRoute } = require("../config/toolsSeo");
const { enhanceHomeSeoHtml } = require("./homeSeoRenderer");
const { enhanceToolSeoHtml } = require("./toolSeoRenderer");
const { renderToolsDirectoryPage } = require("./toolsDirectoryRenderer");

function enhancePageHtml(html, route, options = {}) {
  const adsEnabled = options.adsEnabled === true;
  let enhanced = replaceAdMarkers(html, adsEnabled);
  enhanced = insertToolCatalogData(enhanced);
  enhanced = insertToolRuntime(enhanced, route);
  enhanced = renderToolPageConfig(enhanced, route);
  enhanced = enhanceSocialMetadata(enhanced);
  enhanced = enhanceHomeSeoHtml(enhanced, route);

  if (getToolDirectoryPageByRoute(route)) {
    return renderToolsDirectoryPage(enhanced, route);
  }

  if (!route.startsWith("/tools/")) {
    return enhanced;
  }

  enhanced = insertToolAdSlot(enhanced, adsEnabled);
  enhanced = enhanceToolSeoHtml(enhanced, route);
  return enhanced;
}

function enhanceSocialMetadata(html) {
  if (!html.includes("</head>") || html.includes('property="og:title"')) {
    return html;
  }

  const title = extractTagContent(html, "title");
  const description = extractMetaContent(html, "description");
  const canonical = extractCanonical(html);
  if (!title || !description || !canonical) {
    return html;
  }

  const tags = [
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="{{SITE_NAME}}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:locale" content="zh_CN" />`,
    `<meta name="twitter:card" content="summary" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="twitter:url" content="${escapeHtml(canonical)}" />`
  ].join("\n    ");

  return html.replace("</head>", `    ${tags}\n  </head>`);
}

function extractTagContent(html, tagName) {
  const match = html.match(new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)</${tagName}>`, "i"));
  return match ? match[1].trim() : "";
}

function extractMetaContent(html, name) {
  const match = html.match(new RegExp(`<meta\\s+name=["']${name}["']\\s+content=["']([^"']*)["'][^>]*>`, "i"));
  return match ? match[1].trim() : "";
}

function extractCanonical(html) {
  const match = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["'][^>]*>/i);
  return match ? match[1].trim() : "";
}

function renderToolPageConfig(html, route) {
  const tool = getToolByRoute(route);
  if (!tool?.formatter) return html;

  const config = {
    slug: tool.slug,
    name: tool.name,
    description: tool.seo.description,
    ...tool.formatter
  };
  const replacements = {
    "{{FORMATTER_NAME}}": tool.name,
    "{{FORMATTER_DESCRIPTION}}": tool.seo.description,
    "{{FORMATTER_LABEL}}": tool.formatter.label,
    "{{FORMATTER_LANGUAGE}}": tool.formatter.language
  };
  let enhanced = Object.entries(replacements).reduce(
    (content, [token, value]) => content.replaceAll(token, escapeHtml(value)),
    html
  );
  const configJson = JSON.stringify(config).replaceAll("<", "\\u003c");
  enhanced = enhanced.replace("</head>", `    <script>window.TOOL_PAGE_CONFIG=${configJson};</script>\n  </head>`);
  return enhanced;
}

function insertToolRuntime(html, route) {
  if (!getToolByRoute(route) || !html.includes("</head>") || html.includes("/assets/tool-runtime.js")) {
    return html;
  }

  return html.replace("</head>", '    <script src="/assets/tool-runtime.js" defer></script>\n  </head>');
}

function insertToolCatalogData(html) {
  if (!html.includes("</head>") || html.includes("window.TOOL_GROUPS=")) {
    return html;
  }

  const catalogScript = `<script>window.TOOL_GROUPS=${JSON.stringify(getToolCatalogForClient())};</script>`;
  return html.replace("</head>", `    ${catalogScript}\n  </head>`);
}

function replaceAdMarkers(html, adsEnabled) {
  return html.replace(/<!-- AD_SLOT:([a-z0-9-]+) -->/g, (_, slotName) => {
    return renderAdPlacement(slotName, adsEnabled);
  });
}

function insertToolAdSlot(html, adsEnabled) {
  const placement = renderAdPlacement("tool-after-workspace", adsEnabled);
  const markers = [
    '<section class="article-band"',
    '<section class="section content-grid"',
    '<section id="faq"'
  ];
  const positions = markers
    .map((marker) => html.indexOf(marker))
    .filter((position) => position >= 0);
  const insertionIndex = positions.length ? Math.min(...positions) : html.indexOf("</main>");

  if (insertionIndex < 0) {
    return html;
  }
  return `${html.slice(0, insertionIndex)}${placement}\n      ${html.slice(insertionIndex)}`;
}

function renderAdPlacement(slotName, adsEnabled) {
  if (!adsEnabled) {
    return `<!-- ad slot ${slotName} disabled -->`;
  }

  const slot = escapeHtml(slotName);
  const ad = `<aside class="ad-slot ad-slot-${slot}" data-ad-slot="${slot}" aria-label="广告"><span class="ad-slot-label">广告</span><div class="ad-slot-mount" data-ad-mount></div></aside>`;
  const isInlineArticle = slotName.startsWith("article-inline") || slotName.startsWith("article-end");
  return isInlineArticle ? ad : `<div class="section ad-slot-wrapper">${ad}</div>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

module.exports = { enhancePageHtml, renderAdPlacement };
