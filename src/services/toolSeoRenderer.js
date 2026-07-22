const { getArticlesForTool, getCategoryById } = require("../content/articles");
const { getCategoryBySlug, getToolByRoute, getToolBySlug } = require("../config/toolsSeo");

function enhanceToolSeoHtml(html, route) {
  const tool = getToolByRoute(route);
  if (!tool) return html;

  let enhanced = insertToolBreadcrumb(html, tool);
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
  return `<section class="${className}" aria-labelledby="toolRelatedGuidesTitle"><div class="section"><div class="tool-related-guides-head"><div><p class="eyebrow">Related Articles</p><h2 id="toolRelatedGuidesTitle">Read a guide before using the tool</h2></div><a href="/articles">View all articles →</a></div><div class="tool-related-guides-grid">${cards}</div></div></section>`;
}

function insertToolBreadcrumb(html, tool) {
  if (html.includes("server-tool-breadcrumbs")) return html;

  const category = getCategoryBySlug(tool.category);
  const breadcrumb = `<nav class="site-breadcrumbs server-tool-breadcrumbs" aria-label="Breadcrumb"><ol class="section"><li><a href="/">Home</a></li><li class="has-separator"><a href="${escapeHtml(category.route)}">${escapeHtml(category.label)}</a></li><li class="has-separator"><span aria-current="page">${escapeHtml(tool.name)}</span></li></ol></nav>`;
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

  const block = `<section class="tool-seo-module" aria-labelledby="toolSeoTitle"><div class="section tool-seo-layout"><article class="tool-seo-main"><p class="eyebrow">Tool Guide</p><h2 id="toolSeoTitle">What is ${escapeHtml(tool.name)}?</h2><p>${escapeHtml(tool.intro)}</p><div class="tool-seo-keywords" aria-label="Keywords">${keywords}</div><h3>How to use ${escapeHtml(tool.name)}</h3><ol class="tool-howto-list">${tool.howTo.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol><h3>Features</h3><ul class="tool-feature-list">${tool.features.map((feature) => `<li>${escapeHtml(feature)}</li>`).join("")}</ul></article><aside class="tool-seo-side"><section aria-labelledby="toolRelatedToolsTitle"><h2 id="toolRelatedToolsTitle">Related Tools</h2><div class="tool-related-tools-grid">${relatedTools}</div></section></aside></div><div class="section tool-seo-faq" id="seo-faq"><div class="section-title"><p class="eyebrow">FAQ</p><h2>Frequently asked questions</h2></div><div class="faq-list">${faqItems}</div></div></section>${relatedArticles}`;
  const faqIndex = html.indexOf('<section id="faq"');
  const mainEndIndex = html.indexOf("</main>");
  const insertionIndex = faqIndex >= 0 ? faqIndex : mainEndIndex;

  if (insertionIndex < 0) return html;
  return `${html.slice(0, insertionIndex)}${block}${html.slice(insertionIndex)}`;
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
        { "@type": "ListItem", position: 1, name: "Home", item: "{{SITE_ORIGIN}}/" },
        { "@type": "ListItem", position: 2, name: category.label, item: `{{SITE_ORIGIN}}${category.route}` },
        { "@type": "ListItem", position: 3, name: tool.name, item: `{{SITE_ORIGIN}}${tool.route}` }
      ]
    }
  ];

  return html.replace("</head>", `    <script class="tools-seo-schema" type="application/ld+json">${JSON.stringify(schemas)}</script>\n  </head>`);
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
