const { getArticlesForTool, getCategoryById } = require("../content/articles");
const { getCategoryBySlug, getToolByRoute, getToolBySlug } = require("../config/toolsSeo");

function enhanceToolSeoHtml(html, route) {
  const tool = getToolByRoute(route);
  if (!tool) return html;

  let enhanced = removeDuplicateNativeRelatedTools(html);
  enhanced = insertToolBreadcrumb(enhanced, tool);
  enhanced = insertToolSeoContent(enhanced, tool);
  enhanced = insertToolSchemas(enhanced, tool);
  return enhanced;
}

function renderRelatedArticlesBlock(route, options = {}) {
  const relatedArticles = getArticlesForTool(route, 3);
  if (relatedArticles.length === 0) {
    return "";
  }

  const cards = relatedArticles.map((article) => {
    const category = getCategoryById(article.category);
    return `<a href="/articles/${escapeHtml(article.slug)}"><span>${escapeHtml(category.label)}</span><strong>${escapeHtml(article.title)}</strong><small>${escapeHtml(article.description)}</small></a>`;
  }).join("");

  const className = options.compact ? "tool-related-guides compact" : "tool-related-guides";
  return `<section class="${className}" aria-labelledby="toolRelatedGuidesTitle"><div class="section"><div class="tool-related-guides-head"><div><p class="eyebrow">相关文章</p><h2 id="toolRelatedGuidesTitle">使用工具前可以先看这些指南</h2></div><a href="/articles">查看全部文章 →</a></div><div class="tool-related-guides-grid">${cards}</div></div></section>`;
}

function insertToolBreadcrumb(html, tool) {
  if (html.includes("server-tool-breadcrumbs")) return html;

  const category = getCategoryBySlug(tool.category);
  const breadcrumb = `<nav class="site-breadcrumbs server-tool-breadcrumbs" aria-label="面包屑"><ol class="section"><li><a href="/">首页</a></li><li class="has-separator"><a href="${escapeHtml(category.route)}">${escapeHtml(category.label)}</a></li><li class="has-separator"><span aria-current="page">${escapeHtml(tool.name)}</span></li></ol></nav>`;
  const headerEndIndex = html.indexOf("</header>");
  if (headerEndIndex < 0) return html;
  return `${html.slice(0, headerEndIndex + "</header>".length)}${breadcrumb}${html.slice(headerEndIndex + "</header>".length)}`;
}

function insertToolSeoContent(html, tool) {
  if (html.includes("tool-seo-module")) return html;

  const faqItems = tool.faq.map((faq, index) => `<details${index === 0 ? " open" : ""}><summary>${escapeHtml(faq.question)}</summary><p>${escapeHtml(faq.answer)}</p></details>`).join("");
  const relatedTools = tool.relatedTools.map((slug) => {
    const related = getToolBySlug(slug);
    return `<a href="${escapeHtml(related.route)}"><strong>${escapeHtml(related.seo.h1)}</strong><span>${escapeHtml(related.seo.description)}</span></a>`;
  }).join("");
  const relatedArticles = renderRelatedArticlesBlock(tool.route, { compact: true });
  const keywords = tool.keywords.slice(0, 6).map((keyword) => `<span>${escapeHtml(keyword)}</span>`).join("");
  const hasNativeFaq = findNativeFaqIndex(html) >= 0;
  const hasNativeRelatedTools = hasNativeRelatedToolsBlock(html);
  const layoutClass = hasNativeRelatedTools ? "section tool-seo-layout tool-seo-layout-single" : "section tool-seo-layout";
  const relatedToolsAside = hasNativeRelatedTools
    ? ""
    : `<aside class="tool-seo-side"><section aria-labelledby="toolRelatedToolsTitle"><h2 id="toolRelatedToolsTitle">相关工具</h2><div class="tool-related-tools-grid">${relatedTools}</div></section></aside>`;

  const pilotBlock = renderPilotContent(tool);
  const featureBlock = tool.features.length ? `<h3>功能特点</h3><ul class="tool-feature-list">${tool.features.map((feature) => `<li>${escapeHtml(feature)}</li>`).join("")}</ul>` : "";
  const block = `<section class="tool-seo-module" aria-labelledby="toolSeoTitle"><div class="${layoutClass}"><article class="tool-seo-main"><p class="eyebrow">工具指南</p><h2 id="toolSeoTitle">${escapeHtml(tool.name)}是什么？</h2><p>${escapeHtml(tool.intro)}</p><div class="tool-seo-keywords" aria-label="关键词">${keywords}</div><h3>如何使用${escapeHtml(tool.name)}</h3><ol class="tool-howto-list">${tool.howTo.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>${featureBlock}</article>${relatedToolsAside}</div>${pilotBlock}<div class="section tool-seo-faq" id="seo-faq"><div class="section-title"><p class="eyebrow">常见问题</p><h2>关于${escapeHtml(tool.name)}</h2></div><div class="faq-list">${faqItems}</div></div></section>${relatedArticles}`;
  const faqBlockIndex = block.indexOf('<div class="section tool-seo-faq" id="seo-faq">');
  const renderedBlock = hasNativeFaq && faqBlockIndex >= 0
    ? `${block.slice(0, faqBlockIndex)}</section>${relatedArticles}`
    : block;
  const faqIndex = findNativeFaqIndex(html);
  const mainEndIndex = html.indexOf("</main>");
  const insertionIndex = faqIndex >= 0 ? faqIndex : mainEndIndex;

  if (insertionIndex < 0) return html;
  return `${html.slice(0, insertionIndex)}${renderedBlock}${html.slice(insertionIndex)}`;
}

function renderPilotContent(tool) {
  const content = tool.pilotContent;
  if (!content) return "";

  const sections = [
    renderCardList("适合什么时候使用", content.scenarios),
    renderExample(content.example),
    renderCardList("结果怎么看", content.resultFields),
    renderCardList("常见错误与排查", content.troubleshooting),
    renderCardList("数据处理说明", content.dataHandling)
  ].filter(Boolean).join("");

  return sections ? `<div class="section tool-pilot-content">${sections}</div>` : "";
}

function renderCardList(title, items) {
  if (!Array.isArray(items) || items.length === 0) return "";
  const cards = items.map((item) => {
    const heading = typeof item === "string" ? item : item.title;
    const body = typeof item === "string" ? "" : item.body;
    return `<li><strong>${escapeHtml(heading)}</strong>${body ? `<span>${escapeHtml(body)}</span>` : ""}</li>`;
  }).join("");
  return `<section class="tool-pilot-section"><h3>${escapeHtml(title)}</h3><ul class="tool-pilot-card-list">${cards}</ul></section>`;
}

function renderExample(example) {
  if (!example) return "";
  const steps = Array.isArray(example.steps) && example.steps.length
    ? `<ol>${example.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>`
    : "";
  return `<section class="tool-pilot-section tool-pilot-example"><h3>可直接尝试的示例</h3><div><strong>${escapeHtml(example.title)}</strong><pre><code>${escapeHtml(example.input)}</code></pre>${steps}</div></section>`;
}

function findNativeFaqIndex(html) {
  const idIndex = html.indexOf('<section id="faq"');
  if (idIndex >= 0) return idIndex;
  return html.search(/<section\b[^>]*class=["'][^"']*\bfaq-section\b/);
}

function removeDuplicateNativeRelatedTools(html) {
  if (!hasArticleSidePanel(html) || !html.includes("utm-related")) {
    return html;
  }

  return html.replace(/<section\b[^>]*class=["'][^"']*\butm-related\b[^"']*["'][^>]*>[\s\S]*?<\/section>/gi, "");
}

function hasArticleSidePanel(html) {
  const articleIndex = html.indexOf('class="article-band"');
  if (articleIndex < 0) return false;
  return html.slice(articleIndex).includes("side-panel");
}

function hasNativeRelatedToolsBlock(html) {
  const candidatePattern = /<(aside|section)\b[^>]*(?:class=["'][^"']*\b(side-panel|utm-related)\b[^"']*["']|aria-label=["'][^"']*相关工具[^"']*["'])[^>]*>/gi;
  for (const match of html.matchAll(candidatePattern)) {
    const tagName = match[1].toLowerCase();
    const rest = html.slice(match.index);
    const closeIndex = rest.indexOf(`</${tagName}>`);
    const block = closeIndex >= 0 ? rest.slice(0, closeIndex) : rest.slice(0, 1600);
    if (/<h2[^>]*>[^<]*相关工具[^<]*<\/h2>/i.test(block)) return true;
  }
  return false;
}

function insertToolSchemas(html, tool) {
  if (!html.includes("</head>") || html.includes("tools-seo-schema")) return html;

  const category = getCategoryBySlug(tool.category);
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: tool.name,
      applicationCategory: category.label,
      operatingSystem: "Web",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "CNY"
      },
      description: tool.seo.description,
      url: `{{SITE_ORIGIN}}${tool.route}`
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: tool.faq.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer
        }
      }))
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "首页", item: "{{SITE_ORIGIN}}/" },
        { "@type": "ListItem", position: 2, name: category.label, item: `{{SITE_ORIGIN}}${category.route}` },
        { "@type": "ListItem", position: 3, name: tool.name, item: `{{SITE_ORIGIN}}${tool.route}` }
      ]
    }
  ];

  // Prevent a literal </script> in user/content fields from terminating JSON-LD early.
  const jsonLd = JSON.stringify(schemas).replaceAll("<", "\\u003c");
  return html.replace(
    "</head>",
    () => `    <script class="tools-seo-schema" type="application/ld+json">${jsonLd}</script>\n  </head>`
  );
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

module.exports = { enhanceToolSeoHtml, renderRelatedArticlesBlock };
