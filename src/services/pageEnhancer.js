const { getToolCatalogForClient, getToolDirectoryPageByRoute } = require("../config/toolsSeo");
const { enhanceHomeSeoHtml } = require("./homeSeoRenderer");
const { enhanceToolSeoHtml } = require("./toolSeoRenderer");
const { renderToolsDirectoryPage } = require("./toolsDirectoryRenderer");

function enhancePageHtml(html, route, options = {}) {
  const adsEnabled = options.adsEnabled === true;
  let enhanced = replaceAdMarkers(html, adsEnabled);
  enhanced = insertToolCatalogData(enhanced);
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
