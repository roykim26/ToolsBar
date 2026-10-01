const { toolDirectoryPages, toolsSeo } = require("../config/toolsSeo");
const { getRecentUpdates } = require("../content/changelog");

const UPDATES_START_MARKER = "<!-- HOME_UPDATES_START -->";
const UPDATES_END_MARKER = "<!-- HOME_UPDATES_END -->";
const TOOL_LINKS_START_MARKER = "<!-- HOME_TOOL_LINKS_START -->";
const TOOL_LINKS_END_MARKER = "<!-- HOME_TOOL_LINKS_END -->";

// 「开发常用」承接原「代码处理专题」区块的 formatter 内链；其余被删区块的工具链接
// 在「使用场景」「数据与隐私」区块里本就存在，不在这里重复。
const DEVELOPER_TOOL_SLUGS = [
  "javascript-formatter",
  "css-formatter",
  "html-formatter",
  "sql-formatter"
];

function enhanceHomeSeoHtml(html, route) {
  const withUpdates = replaceRecentUpdates(html);

  if (route !== "/") {
    return withUpdates;
  }

  return replaceToolDirectoryLinks(withUpdates);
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

/**
 * 工具目录内的分类页入口（HOME-03）。
 *
 * 原「代码处理专题」与「工具分类入口」两个独立区块被删除后，它们承载的内链统一收敛到这里：
 * 分类页链接与开发类工具链接都随 toolsSeo 渲染，不再单独占一个首页区块——
 * 首页工具入口保持 2 处（核心网络入口 + 工具目录）。
 */
function replaceToolDirectoryLinks(html) {
  const startIndex = html.indexOf(TOOL_LINKS_START_MARKER);
  const endIndex = html.indexOf(TOOL_LINKS_END_MARKER);
  if (startIndex < 0 || endIndex < startIndex) {
    return html;
  }

  return `${html.slice(0, startIndex)}${TOOL_LINKS_START_MARKER}${renderToolDirectoryLinks()}${TOOL_LINKS_END_MARKER}${html.slice(endIndex + TOOL_LINKS_END_MARKER.length)}`;
}

function renderRecentUpdates() {
  const items = getRecentUpdates().map((item) => {
    const month = item.date.slice(0, 7);
    return `<li><time datetime="${month}">${month.replace("-", ".")}</time><span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.summary)}</small></span></li>`;
  }).join("");

  return `<section id="recent-updates" class="update-panel" aria-labelledby="recentUpdatesTitle"><p class="eyebrow">持续维护</p><h2 id="recentUpdatesTitle">近期新增与优化</h2><ul>${items}</ul></section>`;
}

function renderToolDirectoryLinks() {
  const categoryLinks = toolDirectoryPages
    .map((page) => `<a href="${escapeHtml(page.route)}">${escapeHtml(page.label)}</a>`)
    .join("");
  const developerLinks = DEVELOPER_TOOL_SLUGS
    .map((slug) => toolsSeo.find((tool) => tool.slug === slug))
    .map((tool) => `<a href="${escapeHtml(tool.route)}">${escapeHtml(tool.seo.h1)}</a>`)
    .join("");

  return `<div class="directory-category-links">
            <p class="directory-category-links-title">进入分类页</p>
            <div class="directory-category-links-row">${categoryLinks}</div>
            <p class="directory-category-links-title">开发常用</p>
            <div class="directory-category-links-row">${developerLinks}</div>
          </div>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

module.exports = {
  enhanceHomeSeoHtml,
  renderRecentUpdates,
  UPDATES_START_MARKER,
  UPDATES_END_MARKER,
  TOOL_LINKS_START_MARKER,
  TOOL_LINKS_END_MARKER
};
