const fs = require("node:fs");
const path = require("node:path");

const {
  articleCategories,
  toolCatalog,
  articles,
  articleReviewLinks,
  allArticles,
  getCategoryById
} = require("../src/content/articles");
const { reviews } = require("../src/content/reviews");
const { compares } = require("../src/content/compare");
const { reviewSection, getReviewPath, getReviewGrade } = require("../src/config/reviews");
const { toolsSeo } = require("../src/config/toolsSeo");

/**
 * 测评路由 → 标题与分级标签。文章页的「相关选型测评」只从这张表取文案，
 * 映射里写错路由会在 validateContent 阶段直接构建失败，不会产出死链。
 */
const articleReviewCatalog = new Map();
for (const review of reviews) {
  articleReviewCatalog.set(getReviewPath(review.slug), {
    title: review.title,
    note: getReviewGrade(review.isRealTest, review.measuredScope).label
  });
}
for (const compare of compares) {
  articleReviewCatalog.set(`${reviewSection.route}/compare/${compare.pair}`, {
    title: compare.title,
    note: "横向对比"
  });
}

const seoToolCatalog = Object.fromEntries(toolsSeo.map((tool) => [
  tool.route,
  {
    label: tool.seo.h1,
    shortLabel: tool.name,
    description: tool.seo.description
  }
]));

const requiredArticleToolBindings = {
  "javascript-formatting-guide": ["/tools/javascript-formatter", "/tools/json-format", "/tools/regex-tester"],
  "css-formatting-guide": ["/tools/css-formatter", "/tools/html-formatter"],
  "html-formatting-guide": ["/tools/html-formatter", "/tools/css-formatter", "/tools/javascript-formatter"],
  "sql-formatting-guide": ["/tools/sql-formatter", "/tools/cron-parser"],
  "json-format-error-guide": ["/tools/json-format", "/tools/json-to-csv"],
  "dns-record-types-guide": ["/tools/dns-lookup", "/tools/domain-lookup"],
  "jwt-three-parts-explained": ["/tools/jwt-parser", "/tools/base64"],
  "utm-parameters-guide": ["/tools/utm-builder", "/tools/utm-analyzer"],
  "public-ip-vs-private-ip": ["/tools/ip-lookup"],
  "reverse-dns-ptr-guide": ["/tools/ip-lookup", "/tools/dns-lookup", "/tools/domain-lookup"],
  "domain-resolves-but-site-unreachable": ["/tools/domain-lookup", "/tools/dns-lookup"],
  "www-root-domain-dns-guide": ["/tools/domain-lookup", "/tools/dns-lookup", "/tools/http-headers", "/tools/ssl-certificate"],
  "common-regex-examples-guide": ["/tools/regex-tester"],
  "uuid-vs-hash-identifiers": ["/tools/uuid-generator", "/tools/hash-generator"],
  "password-length-and-strength": ["/tools/password-generator"],
  "qr-code-not-scanning": ["/tools/qr-generator"],
  "jwt-expired-or-invalid-token": ["/tools/jwt-parser", "/tools/timestamp"],
  "utm-builder-vs-analyzer": ["/tools/utm-builder", "/tools/utm-analyzer"],
  "sitemap-placeholder-case-study": ["/tools/url-parser", "/tools/http-headers"],
  "base64url-decode-troubleshooting": ["/tools/base64", "/tools/jwt-parser"],
  "base64-vs-url-encoding": ["/tools/base64", "/tools/url-encode"],
  "utm-naming-inconsistent-case-study": ["/tools/utm-analyzer", "/tools/utm-builder"],
  "aaaa-record-ipv6-troubleshooting": ["/tools/dns-lookup", "/tools/domain-lookup"],
  "http-headers-vs-ssl-certificate": ["/tools/http-headers", "/tools/ssl-certificate"],
  "dns-to-https-failure-case-study": ["/tools/dns-lookup", "/tools/ssl-certificate"],
  "text-dedupe-missing-lines-troubleshooting": ["/tools/text-dedupe-sort", "/tools/text-stats"],
  "text-stats-vs-character-limit": ["/tools/text-stats", "/tools/character-limit"],
  "keyword-list-cleanup-case-study": ["/tools/text-dedupe-sort", "/tools/case-converter"]
};

const articleTypeLabels = {
  guide: "使用指南",
  troubleshooting: "故障排查",
  "case-study": "实战案例",
  comparison: "对比测试",
  reference: "知识参考"
};

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");
const articleDir = path.join(publicDir, "articles");

validateContent();
fs.mkdirSync(articleDir, { recursive: true });
fs.writeFileSync(path.join(publicDir, "articles.html"), cleanGeneratedHtml(renderArticleIndex()), "utf8");

for (const article of allArticles) {
  fs.writeFileSync(
    path.join(articleDir, `${article.slug}.html`),
    cleanGeneratedHtml(renderArticlePage(article)),
    "utf8"
  );
}

updateHomeArticleSection();
console.log(`Generated article index and ${allArticles.length} article pages (${articles.length} published).`);

function validateContent() {
  const slugs = new Set();
  const articleSlugs = new Set(allArticles.map((article) => article.slug));

  for (const [articleSlug, routes] of Object.entries(articleReviewLinks)) {
    if (!articleSlugs.has(articleSlug)) {
      throw new Error(`Unknown article in articleReviewLinks: ${articleSlug}`);
    }
    if (!Array.isArray(routes) || routes.length < 2) {
      throw new Error(`articleReviewLinks.${articleSlug} needs at least two review routes`);
    }
    for (const route of routes) {
      if (!articleReviewCatalog.has(route)) {
        throw new Error(`Unknown review route ${route} in articleReviewLinks.${articleSlug}`);
      }
    }
  }

  for (const article of allArticles) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)) {
      throw new Error(`Invalid article slug: ${article.slug}`);
    }
    if (slugs.has(article.slug)) {
      throw new Error(`Duplicate article slug: ${article.slug}`);
    }
    slugs.add(article.slug);

    if (!getCategoryById(article.category)) {
      throw new Error(`Unknown category for article: ${article.slug}`);
    }
    if (!articleTypeLabels[article.article_type]) {
      throw new Error(`Unknown article_type for article: ${article.slug}`);
    }
    if (!article.title || !article.description || !article.summary) {
      throw new Error(`Missing SEO content for article: ${article.slug}`);
    }
    if (!Array.isArray(article.sections) || article.sections.length < 3) {
      throw new Error(`Article needs at least three sections: ${article.slug}`);
    }
    if (!Array.isArray(article.faqs) || article.faqs.length < 2) {
      throw new Error(`Article needs at least two FAQs: ${article.slug}`);
    }
    for (const toolPath of article.relatedTools) {
      if (!seoToolCatalog[toolPath] && !toolCatalog[toolPath]) {
        throw new Error(`Unknown related tool ${toolPath} in ${article.slug}`);
      }
    }
    for (const requiredToolPath of requiredArticleToolBindings[article.slug] || []) {
      if (!article.relatedTools.includes(requiredToolPath)) {
        throw new Error(`Missing required article-tool binding ${requiredToolPath} in ${article.slug}`);
      }
    }
  }
}

function cleanGeneratedHtml(html) {
  return String(html).replace(/[ \t]+$/gm, "");
}

function renderArticleIndex() {
  const cards = articles
    .slice()
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .map(renderArticleCard)
    .join("\n");
  const categoryButtons = articleCategories
    .map((category) => `<button type="button" data-article-filter="${escapeHtml(category.id)}">${escapeHtml(category.label)}</button>`)
    .join("");
  const itemList = articles.map((article, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: `{{SITE_ORIGIN}}/articles/${article.slug}`,
    name: article.title
  }));

  return renderShell({
    title: `在线工具文章指南 - 开发调试、网络排查与运营教程 | {{SITE_NAME}}`,
    description: "实用工具吧文章指南，围绕开发调试、网络排查、运营推广和文本处理整理可直接应用的教程与示例复盘。内容涵盖 JSON、时间戳、Base64、JWT、DNS、UTM、Cron、正则、密码与二维码等常见问题，配有排查步骤、注意事项和免费在线工具入口，帮助把问题定位到具体环节并快速解决。文章持续更新，可按分类订阅浏览。",
    canonical: "{{SITE_ORIGIN}}/articles",
    bodyClass: "articles-page",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "实用工具文章指南",
      itemListElement: itemList
    },
    main: `
      ${renderBreadcrumbs([{ label: "首页", href: "/" }, { label: "文章指南" }])}
      <main>
        <section class="article-index-hero">
          <div class="section article-index-hero-inner">
            <p class="eyebrow">实用指南</p>
            <h1>把常见问题讲清楚，再用工具快速解决</h1>
            <p>围绕开发调试、网络排查、运营推广和文本处理，整理可以直接应用的步骤、示例和注意事项。</p>
          </div>
        </section>
        <section class="section article-index-content" aria-labelledby="latestArticlesTitle">
          <div class="article-index-head">
            <div><p class="eyebrow">全部文章</p><h2 id="latestArticlesTitle">最新指南</h2></div>
            <p>当前共 ${articles.length} 篇，内容会根据工具更新和实际问题持续补充。</p>
          </div>
          <div class="article-filter-bar" aria-label="按分类筛选文章">
            <button class="active" type="button" data-article-filter="all">全部</button>${categoryButtons}
          </div>
          <div class="article-card-grid" id="articleCardGrid">${cards}</div>
          <p class="article-filter-empty" id="articleFilterEmpty" hidden>当前分类暂无文章。</p>
        </section>
        <!-- AD_SLOT:article-list-01 -->
      </main>
    `,
    afterScript: renderFilterScript()
  });
}

function renderArticlePage(article) {
  const category = getCategoryById(article.category);
  const articleTypeLabel = getArticleTypeLabel(article.article_type);
  const relatedArticles = articles
    .filter((candidate) => candidate.slug !== article.slug && candidate.category === article.category)
    .slice(0, 3);
  const sections = article.sections.map((section, index) => {
    const adMarker = index === 1 ? "\n<!-- AD_SLOT:article-inline-01 -->" : index === 2 ? "\n<!-- AD_SLOT:article-inline-02 -->" : "";
    return `${adMarker}\n<section id="${escapeHtml(section.id)}" class="article-section">
      <h2>${escapeHtml(section.title)}</h2>
      ${(section.paragraphs || []).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("\n")}
      ${section.bullets?.length ? `<ul>${section.bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}
    </section>`;
  }).join("\n");
  const toc = article.sections.map((section) => `<li><a href="#${escapeHtml(section.id)}">${escapeHtml(section.title)}</a></li>`).join("");
  const faq = article.faqs.map((item, index) => `<details${index === 0 ? " open" : ""}><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`).join("");
  const tools = article.relatedTools.map((toolPath) => {
    const tool = seoToolCatalog[toolPath] || toolCatalog[toolPath];
    return `<a href="${escapeHtml(toolPath)}"><strong>${escapeHtml(tool.shortLabel)}</strong><span>${escapeHtml(tool.description || tool.label)}</span></a>`;
  }).join("");
  const reviewLinks = (articleReviewLinks[article.slug] || [])
    .map((route) => ({ route, ...articleReviewCatalog.get(route) }));
  const relatedToolEntities = article.relatedTools.map((toolPath) => {
    const tool = seoToolCatalog[toolPath] || toolCatalog[toolPath];
    return {
      "@type": "SoftwareApplication",
      name: tool.shortLabel,
      url: `{{SITE_ORIGIN}}${toolPath}`
    };
  });
  const related = relatedArticles.length
    ? relatedArticles.map(renderCompactArticleCard).join("")
    : articles.filter((candidate) => candidate.slug !== article.slug).slice(0, 3).map(renderCompactArticleCard).join("");
  const articleUrl = `{{SITE_ORIGIN}}/articles/${article.slug}`;

  return renderShell({
    title: `${article.title} - {{SITE_NAME}}`,
    description: article.description,
    canonical: articleUrl,
    bodyClass: "article-detail-page",
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: article.title,
        description: article.description,
        datePublished: article.publishedAt,
        dateModified: article.updatedAt,
        inLanguage: "zh-CN",
        mainEntityOfPage: articleUrl,
        author: { "@type": "Organization", name: "{{SITE_NAME}}" },
        publisher: { "@type": "Organization", name: "{{SITE_NAME}}" },
        about: relatedToolEntities
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首页", item: "{{SITE_ORIGIN}}/" },
          { "@type": "ListItem", position: 2, name: "文章指南", item: "{{SITE_ORIGIN}}/articles" },
          { "@type": "ListItem", position: 3, name: article.title, item: articleUrl }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: article.faqs.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer }
        }))
      }
    ],
    main: `
      ${renderBreadcrumbs([{ label: "首页", href: "/" }, { label: "文章指南", href: "/articles" }, { label: article.title }])}
      <main>
        <article class="article-detail">
          <header class="article-detail-header">
            <div class="section article-detail-header-inner">
              <div class="article-label-row"><a class="article-category-label" href="/articles?category=${escapeHtml(article.category)}">${escapeHtml(category.label)}</a><span class="article-type-label">${escapeHtml(articleTypeLabel)}</span></div>
              <h1>${escapeHtml(article.title)}</h1>
              <p class="article-lead">${escapeHtml(article.summary)}</p>
              <div class="article-meta"><span>发布于 <time datetime="${article.publishedAt}">${formatDate(article.publishedAt)}</time></span><span>更新于 <time datetime="${article.updatedAt}">${formatDate(article.updatedAt)}</time></span><span>约 ${article.readingMinutes} 分钟阅读</span></div>
            </div>
          </header>
          <div class="section article-layout-v2">
            <aside class="article-toc" aria-label="文章目录"><strong>本文目录</strong><ol>${toc}</ol></aside>
            <div class="article-body">
              <p class="article-answer">${escapeHtml(article.summary)}</p>
              ${sections}
              <section class="article-tool-cta" aria-labelledby="articleToolsTitle"><p class="eyebrow">立即处理</p><h2 id="articleToolsTitle">使用相关工具</h2><div>${tools}</div></section>
              ${reviewLinks.length ? `<section class="article-tool-cta article-review-cta" aria-labelledby="articleReviewsTitle"><p class="eyebrow">选购参考</p><h2 id="articleReviewsTitle">相关选型测评</h2><div>${reviewLinks.map(renderReviewLink).join("")}</div></section>` : ""}
              <section class="article-faq" aria-labelledby="articleFaqTitle"><p class="eyebrow">常见问题</p><h2 id="articleFaqTitle">关于这个问题</h2><div>${faq}</div></section>
              <!-- AD_SLOT:article-end-01 -->
            </div>
          </div>
        </article>
        <section class="article-related-band" aria-labelledby="relatedArticlesTitle"><div class="section"><div class="article-related-head"><p class="eyebrow">继续阅读</p><h2 id="relatedArticlesTitle">相关文章</h2></div><div class="article-related-grid">${related}</div></div></section>
      </main>
    `
  });
}

function renderReviewLink(link) {
  return `<a href="${escapeHtml(link.route)}"><strong>${escapeHtml(link.title)}</strong><span>${escapeHtml(link.note)}</span></a>`;
}

function renderArticleCard(article) {
  const category = getCategoryById(article.category);
  const articleTypeLabel = getArticleTypeLabel(article.article_type);
  return `<article class="article-card" data-article-category="${escapeHtml(article.category)}">
    <div class="article-card-meta"><span>${escapeHtml(category.label)}</span><span class="article-type-label">${escapeHtml(articleTypeLabel)}</span><time datetime="${article.updatedAt}">${formatDate(article.updatedAt)}</time></div>
    <h3><a href="/articles/${escapeHtml(article.slug)}">${escapeHtml(article.title)}</a></h3>
    <p>${escapeHtml(article.description)}</p>
    <div class="article-card-footer"><span>约 ${article.readingMinutes} 分钟</span><a href="/articles/${escapeHtml(article.slug)}" aria-label="阅读：${escapeHtml(article.title)}">阅读全文 →</a></div>
  </article>`;
}

function renderCompactArticleCard(article) {
  const category = getCategoryById(article.category);
  const articleTypeLabel = getArticleTypeLabel(article.article_type);
  return `<a class="article-related-card" href="/articles/${escapeHtml(article.slug)}"><span>${escapeHtml(category.label)} · ${escapeHtml(articleTypeLabel)}</span><strong>${escapeHtml(article.title)}</strong><small>${escapeHtml(article.description)}</small></a>`;
}

function getArticleTypeLabel(type) {
  return articleTypeLabels[type] || type;
}

function updateHomeArticleSection() {
  const homePath = path.join(publicDir, "index.html");
  const startMarker = "<!-- HOME_ARTICLES_START -->";
  const endMarker = "<!-- HOME_ARTICLES_END -->";
  const home = fs.readFileSync(homePath, "utf8");
  const startIndex = home.indexOf(startMarker);
  const endIndex = home.indexOf(endMarker);

  if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
    throw new Error("Homepage article markers are missing or invalid.");
  }

  const latest = articles
    .slice()
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
    .slice(0, 4);
  const cards = latest.map(renderHomeArticleCard).join("\n");
  const section = `<section class="home-seo-section home-articles" aria-labelledby="homeArticlesTitle">
        <div class="section">
          <div class="home-content-head compact">
            <div><p class="eyebrow">文章指南</p><h2 id="homeArticlesTitle">从问题出发，找到清晰答案</h2></div>
            <p>查看常见错误、配置方法和操作步骤，再进入对应工具快速处理。<a class="text-link home-articles-more" href="/articles">查看全部文章 →</a></p>
          </div>
          <div class="home-article-grid">${cards}</div>
        </div>
      </section>`;
  const replacement = `${startMarker}\n      ${section}\n      ${endMarker}`;
  const updated = home.slice(0, startIndex) + replacement + home.slice(endIndex + endMarker.length);
  fs.writeFileSync(homePath, updated, "utf8");
}

function renderHomeArticleCard(article) {
  const category = getCategoryById(article.category);
  return `<article><div class="home-article-meta"><span>${escapeHtml(category.label)}</span><time datetime="${article.updatedAt}">${formatDate(article.updatedAt)}</time></div><h3><a href="/articles/${escapeHtml(article.slug)}">${escapeHtml(article.title)}</a></h3><p>${escapeHtml(article.description)}</p><a class="home-article-link" href="/articles/${escapeHtml(article.slug)}" aria-label="阅读：${escapeHtml(article.title)}">阅读指南 →</a></article>`;
}

function renderShell({ title, description, canonical, bodyClass, structuredData, main, afterScript = "" }) {
  const jsonLd = JSON.stringify(structuredData).replaceAll("<", "\\u003c");
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="google-adsense-account" content="ca-pub-9280880914358196" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="index,follow" />
    <link rel="canonical" href="${escapeHtml(canonical)}" />
    <link rel="stylesheet" href="/assets/styles.css?v=20260720articles1" />
    <script type="application/ld+json">${jsonLd}</script>
  </head>
  <body class="${escapeHtml(bodyClass)}">
    ${renderHeader()}
    ${main}
    ${renderFooter()}
    <script src="/assets/app.js?v=20260716nav3"></script>
    ${afterScript}
  </body>
</html>
`;
}

function renderHeader() {
  return `<header class="site-header"><div class="header-inner"><a class="brand" href="/" aria-label="{{SITE_NAME}} 首页"><span class="brand-mark">{{SITE_BRAND_MARK}}</span><span class="brand-name">{{SITE_NAME}}</span></a><nav class="primary-nav" aria-label="主导航"><a href="/">首页</a><a class="active" href="/articles">文章指南</a></nav><div class="header-actions"><details class="nav-menu"><summary>全部工具</summary><div class="menu-panel" aria-label="工具分类菜单"></div></details><a class="about-link" href="/about">关于本站</a></div></div></header>`;
}

function renderFooter() {
  return `<footer class="site-footer"><span>© {{COPYRIGHT_YEAR}} {{SITE_NAME}}</span><a href="/privacy">隐私政策</a><a href="/disclaimer">免责声明</a><a href="/editorial-policy">内容方针</a><a href="/about">关于本站</a><a href="/reviews">选型测评</a><a href="/reviews/best">分类精选</a><a href="/reviews/method">测评方法</a>{{ICP_BEIAN_HTML}}{{PUBLIC_SECURITY_BEIAN_HTML}}</footer>`;
}

function renderBreadcrumbs(items) {
  const list = items.map((item, index) => `<li${index > 0 ? " class=\"has-separator\"" : ""}>${item.href ? `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>` : `<span aria-current="page">${escapeHtml(item.label)}</span>`}</li>`).join("");
  return `<nav class="site-breadcrumbs" aria-label="面包屑"><ol class="section">${list}</ol></nav>`;
}

function renderFilterScript() {
  return `<script>
    (() => {
      const buttons = [...document.querySelectorAll("[data-article-filter]")];
      const cards = [...document.querySelectorAll("[data-article-category]")];
      const empty = document.querySelector("#articleFilterEmpty");
      const apply = (category) => {
        let visible = 0;
        cards.forEach((card) => { const show = category === "all" || card.dataset.articleCategory === category; card.hidden = !show; if (show) visible += 1; });
        buttons.forEach((button) => button.classList.toggle("active", button.dataset.articleFilter === category));
        if (empty) empty.hidden = visible > 0;
        const url = new URL(window.location.href); category === "all" ? url.searchParams.delete("category") : url.searchParams.set("category", category); history.replaceState({}, "", url);
      };
      buttons.forEach((button) => button.addEventListener("click", () => apply(button.dataset.articleFilter)));
      const initial = new URLSearchParams(location.search).get("category");
      apply(buttons.some((button) => button.dataset.articleFilter === initial) ? initial : "all");
    })();
  </script>`;
}

function formatDate(value) {
  const [year, month, day] = value.split("-");
  return `${year} 年 ${Number(month)} 月 ${Number(day)} 日`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
