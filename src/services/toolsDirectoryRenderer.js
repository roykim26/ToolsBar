const {
  toolCategories,
  toolsSeo,
  getCategoryBySlug,
  getToolsByCategory,
  getToolDirectoryPageByRoute
} = require("../config/toolsSeo");

function renderToolsDirectoryPage(html, route) {
  const page = getToolDirectoryPageByRoute(route);
  if (!page) return html;

  const isIndex = route === "/tools";
  const category = isIndex ? null : getCategoryBySlug(page.slug);
  const tools = isIndex ? toolsSeo : getToolsByCategory(page.slug);
  const body = isIndex ? renderIndexPage(page) : renderCategoryPage(page, category, tools);
  const canonical = `{{SITE_ORIGIN}}${route}`;

  return html
    .replace(/<title>.*?<\/title>/s, `<title>${escapeHtml(page.title)}</title>`)
    .replace(/<meta name="description" content=".*?" \/>/s, `<meta name="description" content="${escapeHtml(page.description)}" />`)
    .replace(/<link rel="canonical" href=".*?" \/>/s, `<link rel="canonical" href="${escapeHtml(canonical)}" />`)
    .replace("<!-- TOOLS_DIRECTORY_CONTENT -->", body)
    .replace("<!-- TOOLS_DIRECTORY_SCHEMA -->", renderDirectorySchema(page, route, tools));
}

function renderIndexPage(page) {
  const categoryCards = toolCategories.map((category) => {
    const tools = getToolsByCategory(category.slug);
    return `<a class="tools-category-card" href="${escapeHtml(category.route)}"><span>${escapeHtml(category.icon)}</span><strong>${escapeHtml(category.label)}</strong><small>${escapeHtml(category.summary)}</small><b>${tools.length} 个工具</b></a>`;
  }).join("");

  const groupedTools = toolCategories.map((category) => {
    const tools = getToolsByCategory(category.slug);
    return `<section class="tools-directory-group" id="${escapeHtml(category.slug)}"><div class="tools-directory-group-head"><div><p class="eyebrow">${escapeHtml(category.icon)}</p><h2>${escapeHtml(category.label)}</h2></div><a href="${escapeHtml(category.route)}">查看分类</a></div><div class="tools-directory-grid">${tools.map(renderToolCard).join("")}</div></section>`;
  }).join("");

  return `${renderHero(page, toolsSeo.length)}<section class="tools-directory-section"><div class="section"><div class="tools-category-grid">${categoryCards}</div></div></section>${groupedTools}`;
}

function renderCategoryPage(page, category, tools) {
  const siblingLinks = toolCategories.map((item) => {
    const active = item.slug === category.slug ? ' aria-current="page"' : "";
    return `<a href="${escapeHtml(item.route)}"${active}>${escapeHtml(item.label)}</a>`;
  }).join("");

  return `${renderHero(page, tools.length, category)}<section class="tools-directory-section"><div class="section tools-directory-layout"><aside class="tools-directory-aside" aria-label="工具分类"><a href="/tools">全部工具</a>${siblingLinks}</aside><div class="tools-directory-grid">${tools.map(renderToolCard).join("")}</div></div></section>`;
}

function renderHero(page, count, category = null) {
  const crumbs = [
    '<a href="/">首页</a>',
    category ? '<a href="/tools">全部工具</a>' : '<span aria-current="page">全部工具</span>'
  ];
  if (category) crumbs.push(`<span aria-current="page">${escapeHtml(category.label)}</span>`);

  return `<section class="tools-directory-hero"><div class="section"><nav class="tools-directory-breadcrumb" aria-label="面包屑">${crumbs.join("<b>/</b>")}</nav><p class="eyebrow">工具目录</p><h1>${escapeHtml(page.h1)}</h1><p>${escapeHtml(page.summary)}</p><div class="tools-directory-stats"><span>${count} 个工具</span><span>无需注册</span><span>免费网页工具</span></div></div></section>`;
}

function renderToolCard(tool) {
  const badges = tool.keywords.slice(0, 2).map((keyword) => `<span>${escapeHtml(keyword)}</span>`).join("");
  return `<a class="tools-directory-card" href="${escapeHtml(tool.route)}"><div><strong>${escapeHtml(tool.seo.h1)}</strong><p>${escapeHtml(tool.seo.description)}</p></div><div class="tools-directory-card-tags">${badges}</div></a>`;
}

function renderDirectorySchema(page, route, tools) {
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: page.h1,
    description: page.description,
    url: `{{SITE_ORIGIN}}${route}`,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: tools.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `{{SITE_ORIGIN}}${tool.route}`,
        name: tool.seo.h1
      }))
    }
  };
  const jsonLd = JSON.stringify(schema).replaceAll("<", "\\u003c");
  return `<script type="application/ld+json">${jsonLd}</script>`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

module.exports = { renderToolsDirectoryPage };
