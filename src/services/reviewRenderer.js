const {
  REVIEWS_PUBLISHED,
  reviewSection,
  reviewHero,
  reviewDetailCopy,
  reviewCompareCopy,
  reviewBestCopy,
  reviewHomeCopy,
  getReviewGrade,
  getReviewConditionPanels,
  isPromoActive,
  reviewStepsIntro,
  reviewCta,
  reviewTrustPoints,
  reviewScenarios,
  reviewContentTypes,
  reviewDisclosureStates,
  reviewDecisionSteps,
  defaultHomePriority,
  getReviewPath,
  getReviewUrlFamily,
  reviewFeaturedGroups
} = require("../config/reviews");

const { toolsSeo } = require("../config/toolsSeo");
const { products } = require("../content/products");
const { reviews: reviewEntries } = require("../content/reviews");
const { compares: compareEntries } = require("../content/compare");

const productNameByKey = new Map(products.map((product) => [product.key, product.name]));

// 分类精选页条目标题旁的厂商标注（2026-10-02）：产品库 name 不含厂商
// （阿里云与腾讯云各有一款「轻量应用服务器」），渲染时用 vendor 字段补一个徽标，
// 不改产品库 name（源表原值）。全库 vendor 只有这三种取值，未命中映射则不渲染徽标。
const vendorLabels = { aliyun: "阿里云", "tencent-cn": "腾讯云", "tencent-intl": "腾讯云国际站" };
const productVendorByKey = new Map(products.map((product) => [product.key, product.vendor]));

function renderBestVendorBadge(productKey) {
  const label = vendorLabels[productVendorByKey.get(productKey)];
  return label ? `<span class="review-best-vendor">${escapeHtml(label)}</span>` : "";
}

const seoToolCatalog = Object.fromEntries(toolsSeo.map((tool) => [
  tool.route,
  { label: tool.seo.h1, shortLabel: tool.name, description: tool.seo.description }
]));

/**
 * relatedReviews 的解析表（ART-02）：测评页按 slug、对比页按 pair 建索引，
 * 两者都是详情页 URL 的最后一段，因此同一个数组可以混放两类条目。
 */
const relatedEntryByKey = new Map([
  ...reviewEntries.map((review) => [review.slug, { route: getReviewPath(review.slug), title: review.title }]),
  ...compareEntries.map((compare) => [compare.pair, { route: `/reviews/compare/${compare.pair}`, title: compare.title }])
]);

/**
 * HOME-04：原首页「专题路径」大区块（三张专题卡）被删除，专题路由与页面不变，
 * 只在首页保留一行文字入口，落进选型测评区里，不再单独占用一个首页区块。
 */
const homeTopicLinks = [
  { label: "域名与 DNS", route: "/topics/domain-dns" },
  { label: "开发调试", route: "/topics/developer-debug" },
  { label: "网站运营", route: "/topics/website-operations" }
];

const SITE_NAV = [
  { href: "/", label: "首页" },
  { href: "/articles", label: "文章指南" },
  { href: reviewSection.route, label: reviewSection.navLabel }
];

/**
 * 列表页与首页精选的编辑排序（决策 1）：homePriority 升序 → updatedAt 倒序。
 * homePriority 缺省按 defaultHomePriority 处理，因此未回填的旧条目也能继续渲染。
 * 排序只服务阅读顺序，不参与结论；返佣比例等合作金额一律不进入排序键。
 */
function compareByEditorialPriority(left, right) {
  const leftPriority = Number.isInteger(left?.homePriority) ? left.homePriority : defaultHomePriority;
  const rightPriority = Number.isInteger(right?.homePriority) ? right.homePriority : defaultHomePriority;
  if (leftPriority !== rightPriority) {
    return leftPriority - rightPriority;
  }
  return right.updatedAt.localeCompare(left.updatedAt);
}

function renderReviewIndex(reviews, compares = [], rankings = []) {
  const sorted = reviews.slice().sort(compareByEditorialPriority);
  const sortedCompares = compares.slice().sort(compareByEditorialPriority);
  // 「最后更新」与底部 CTA 仍按真实更新日期取最新一篇，不受编辑优先级影响。
  const newestReview = reviews.slice().sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))[0];
  const newestCompare = compares.slice().sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))[0];
  const latest = newestCompare && (!newestReview || newestCompare.updatedAt > newestReview.updatedAt) ? newestCompare : newestReview;
  const lastUpdated = latest ? formatDate(latest.updatedAt) : "";
  // 底部主行动入口：指向精选区最新一篇详情页；没有内容时回退分类精选页。
  // 不能再用 #review-featured 同页锚点——目标区块就在按钮正上方，点击后画面不会变化。
  const ctaHref = newestReview ? getReviewPath(newestReview.slug) : reviewSection.bestRoute;
  const scenarioCards = reviewScenarios.map((scenario) => `<article class="review-scenario-card${scenario.highlight ? " is-highlight" : ""}">
      <span class="review-scenario-icon" aria-hidden="true">${renderIcon(scenario.icon)}</span>
      <div class="review-scenario-body">
        <h3>${escapeHtml(scenario.label)}</h3>
        <p>${escapeHtml(scenario.description)}</p>
        <small>${escapeHtml(scenario.tag)}</small>
      </div>
    </article>`).join("\n");
  const progress = reviewDecisionSteps
    .map((item, index) => `<li${index === 0 ? ' class="is-active"' : ""}>${index + 1}</li>`)
    .join("");
  const steps = reviewDecisionSteps.map((item) => `<li class="review-step">
      <div class="review-step-head">
        <span class="review-step-icon" aria-hidden="true">${renderIcon(item.icon)}</span>
        <span class="review-step-num">${escapeHtml(item.step)}</span>
        <strong>${escapeHtml(item.title)}</strong>
      </div>
      <p>${escapeHtml(item.description)}</p>
      <div class="review-step-chips">
        <span class="review-step-chips-label">${escapeHtml(item.chipsLabel)}</span>
        <div class="review-step-chip-row">${item.chips.map((chip) => `<a href="${escapeHtml(chip.route)}">${escapeHtml(chip.label)}</a>`).join("")}<span class="review-step-chip-arrow" aria-hidden="true">→</span></div>
      </div>
    </li>`).join("\n");
  const trust = reviewTrustPoints.map((point) => `<li>
      <span class="review-trust-icon" aria-hidden="true">${renderIcon(point.icon)}</span>
      <div class="review-trust-copy"><strong>${escapeHtml(point.title)}</strong><small>${escapeHtml(point.description)}</small></div>
    </li>`).join("\n");
  // REV-06：精选测评区按 URL 家族分两组渲染。组内顺序沿用编辑优先级（compareByEditorialPriority），
  // 不重新排序；空组不渲染，避免留下指向空栏的组标题。厂商测评在前、跨厂商指南收尾，
  // 让读者先看具体产品口径，再看路线层面的选择，紧接在后的 CTA 正好指向最新一篇详情页。
  const reviewGroups = [
    { copy: reviewFeaturedGroups.detail, items: sorted.filter((review) => getReviewUrlFamily(review.slug) === "detail") },
    { copy: reviewFeaturedGroups.guide, items: sorted.filter((review) => getReviewUrlFamily(review.slug) === "guide") }
  ].filter((group) => group.items.length > 0);
  const cards = reviewGroups.length
    ? reviewGroups.map((group) => `<div class="review-list-group">
            <div class="review-list-group-head">
              <h3 class="review-list-group-title">${escapeHtml(group.copy.title)}</h3>
              <p class="review-list-group-desc">${escapeHtml(group.copy.description)}</p>
            </div>
            <div class="review-card-grid">${group.items.map(renderReviewCard).join("\n")}</div>
          </div>`).join("\n")
    : `<p class="review-empty">首期建站云服务测评尚在准备中。在完成合作资源核对、统一测试环境和证据归档之前，本栏目不会发布任何没有实测依据的结论。</p>`;
  const compareCards = sortedCompares.map(renderCompareCard).join("\n");
  const itemList = [
    ...sorted.map((review) => ({ url: getReviewPath(review.slug), name: review.title })),
    ...sortedCompares.map((compare) => ({ url: `${reviewSection.route}/compare/${compare.pair}`, name: compare.title }))
  ].map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: `{{SITE_ORIGIN}}${item.url}`,
    name: item.name
  }));

  return renderShell({
    // SEO-01：年份复用页脚的 {{COPYRIGHT_YEAR}}（同一个 SITE_COPYRIGHT_YEAR 环境变量），
    // 由请求期替换，标题里不写死字面量，每年只改一处环境变量即可。
    // 旧标题的「实测记录」已删除：全站测评 isRealTest 均为 false，标题不得暗示自购实测。
    title: `{{COPYRIGHT_YEAR}} 云服务器推荐与对比 - 建站云服务选型测评 | {{SITE_NAME}}`,
    description: reviewSection.description,
    canonical: `{{SITE_ORIGIN}}${reviewSection.route}`,
    bodyClass: "reviews-page",
    structuredData: itemList.length
      ? { "@context": "https://schema.org", "@type": "ItemList", name: reviewSection.navLabel, itemListElement: itemList }
      : { "@context": "https://schema.org", "@type": "WebPage", name: reviewSection.navLabel, description: reviewSection.description },
    main: `
      ${renderBreadcrumbs([{ label: "首页", href: "/" }, { label: reviewSection.navLabel }])}
      <main>
        <section class="review-hero">
          <div class="section review-hero-inner">
            <div class="review-hero-top">
              <p class="review-hero-eyebrow">${escapeHtml(reviewHero.eyebrow)}</p>
              <div class="review-hero-notice">
                <span class="review-hero-notice-mark" aria-hidden="true">i</span>
                <strong>${escapeHtml(reviewHero.notice)}</strong>
                <a href="${escapeHtml(reviewSection.methodRoute)}">${escapeHtml(reviewHero.noticeLinkLabel)} →</a>
              </div>
            </div>
            <h1><span class="review-hero-lead">${escapeHtml(reviewHero.titleLead)}</span><span class="review-hero-accent">${escapeHtml(reviewHero.titleAccent)}</span></h1>
            <p class="review-hero-summary">${escapeHtml(reviewHero.summary)}</p>
            <p class="review-hero-method"><a href="${escapeHtml(reviewSection.methodRoute)}">${escapeHtml(reviewHero.methodEntryLabel)} →</a></p>
            <p class="review-hero-note">${escapeHtml(reviewHero.note)}</p>
          </div>
        </section>
        <section class="section review-scenarios" aria-labelledby="reviewScenarioTitle">
          <h2 class="review-visually-hidden" id="reviewScenarioTitle">按你遇到的问题选择</h2>
          <div class="review-scenario-grid">${scenarioCards}</div>
        </section>
        <section class="section review-steps" aria-labelledby="reviewStepTitle">
          <div class="review-steps-head">
            <div><h2 id="reviewStepTitle">三步找到合适的云服务</h2><p>${escapeHtml(reviewStepsIntro)}</p></div>
            <ol class="review-steps-progress" aria-hidden="true">${progress}</ol>
          </div>
          <ol class="review-step-list">${steps}</ol>
        </section>
        ${compareCards ? `<section class="section review-featured" id="review-compares" aria-labelledby="reviewCompareListTitle">
          <div class="review-steps-head">
            <div><h2 id="reviewCompareListTitle">${escapeHtml(reviewCompareCopy.listTitle)}</h2><p>${escapeHtml(reviewCompareCopy.listSub)}</p></div>
          </div>
          <div class="review-card-grid">${compareCards}</div>
        </section>
        ` : ""}<section class="section review-featured" id="review-featured" aria-labelledby="reviewFeaturedTitle">
          <div class="review-steps-head">
            <h2 class="review-visually-hidden" id="reviewFeaturedTitle">精选测评</h2>
            ${rankings.length ? `<a class="review-entry-link" href="${escapeHtml(reviewSection.bestRoute)}">${escapeHtml(reviewBestCopy.indexEntryLabel)}</a>` : ""}
          </div>
          ${cards}
          <!-- AD_SLOT:review-list-01 -->
        </section>
        <section class="section review-cta-band">
          <a class="review-cta-button" href="${escapeHtml(ctaHref)}">${escapeHtml(reviewCta.label)} →</a>
          <p>${escapeHtml(reviewCta.caption)}</p>
        </section>
        <section class="review-trust-band">
          <div class="section review-trust-inner">
            <ul>${trust}</ul>
            <div class="review-trust-meta">
              ${lastUpdated ? `<p class="review-trust-updated">最后更新：${escapeHtml(lastUpdated)}</p>` : ""}
              <a class="review-trust-more" href="${escapeHtml(reviewSection.route)}">${renderIcon("doc")}更多选型测评文章 <span aria-hidden="true">→</span></a>
            </div>
          </div>
        </section>
      </main>
    `
  });
}

function renderIcon(name) {
  const paths = {
    person: '<circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c0-3.6 3.2-5.6 7.2-5.6s7.2 2 7.2 5.6"/>',
    building: '<path d="M5 20V5.6c0-.9.7-1.6 1.6-1.6h6.2c.9 0 1.6.7 1.6 1.6V20"/><path d="M14.4 10h3.9c.9 0 1.6.7 1.6 1.6V20"/><path d="M8.2 8.4h3M8.2 11.8h3M8.2 15.2h3M3.4 20h17.2"/>',
    layers: '<path d="M12 3.6 3.8 7.8 12 12l8.2-4.2z"/><path d="m5.4 12.2-1.6.8L12 17.2l8.2-4.2-1.6-.8"/>',
    migrate: '<path d="M7 15.6a4.2 4.2 0 0 1 .5-8.3 5.4 5.4 0 0 1 10.3 1 3.7 3.7 0 0 1-.6 7.3"/><path d="M12 20.4v-8.2"/><path d="m9.2 15 2.8-2.8 2.8 2.8"/>',
    checklist: '<rect x="5" y="4.4" width="14" height="16" rx="2.4"/><path d="M9 4.4V3.2h6v1.2"/><path d="m9 11.4 1.6 1.6 3-3.2"/><path d="M9.4 16.6h5.2"/>',
    chart: '<path d="M4.6 19.4h14.8"/><rect x="6.6" y="11" width="2.8" height="6.4" rx="1"/><rect x="11" y="7.4" width="2.8" height="10" rx="1"/><rect x="15.4" y="13" width="2.8" height="4.4" rx="1"/>',
    calculator: '<rect x="5.4" y="3.6" width="13.2" height="16.8" rx="2.6"/><path d="M8.6 8.2h6.8"/><path d="M9.4 12.4h.01M12 12.4h.01M14.6 12.4h.01M9.4 16h.01M12 16h.01M14.6 16h.01"/>',
    shield: '<path d="M12 3.6 5.4 6.2v5.1c0 4 2.7 7.6 6.6 9.1 3.9-1.5 6.6-5.1 6.6-9.1V6.2z"/><path d="m9.2 11.8 1.9 1.9 3.7-3.9"/>',
    toolbox: '<rect x="3.8" y="8.6" width="16.4" height="10.2" rx="2.4"/><path d="M9 8.6V7a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 7v1.6"/><path d="M3.8 13h16.4"/>',
    audience: '<circle cx="9.4" cy="9" r="3.1"/><path d="M3.6 19.4c0-3.1 2.6-4.8 5.8-4.8s5.8 1.7 5.8 4.8"/><path d="M16.2 6.4a2.9 2.9 0 0 1 0 5.6"/><path d="M17.6 14.9c1.8.5 3 1.8 3 4.5"/>',
    bolt: '<path d="M13.2 3.4 5.6 13.6h5.2l-.8 7 7.6-10.2h-5.2z"/>',
    package: '<path d="M12 3.6 4.2 7.6v8.8L12 20.4l7.8-4V7.6z"/><path d="m4.2 7.6 7.8 4 7.8-4"/><path d="M12 11.6v8.8"/>',
    target: '<circle cx="12" cy="12" r="7.6"/><circle cx="12" cy="12" r="3.2"/><path d="M12 2.4v2.6M12 19v2.6M2.4 12h2.6M19 12h2.6"/>',
    list: '<path d="M9.2 6.6h10.4M9.2 12h10.4M9.2 17.4h10.4"/><circle cx="4.9" cy="6.6" r="1.1"/><circle cx="4.9" cy="12" r="1.1"/><circle cx="4.9" cy="17.4" r="1.1"/>',
    doc: '<path d="M14.2 3.6H7.6a1.8 1.8 0 0 0-1.8 1.8v13.2a1.8 1.8 0 0 0 1.8 1.8h8.8a1.8 1.8 0 0 0 1.8-1.8V7.6z"/><path d="M14.2 3.6v4h4"/><path d="M9.2 12.6h5.6M9.2 16.2h5.6"/>',
    info: '<circle cx="12" cy="12" r="8.4"/><path d="M12 11.2v5.4"/><path d="M12 7.9h.01"/>',
    alert: '<path d="M12 4.2 3.6 18.6h16.8z"/><path d="M12 10v3.6"/><path d="M12 16.5h.01"/>',
    globe: '<circle cx="12" cy="12" r="8.4"/><path d="M3.6 12h16.8"/><path d="M12 3.6c2.2 2.4 3.3 5.3 3.3 8.4s-1.1 6-3.3 8.4c-2.2-2.4-3.3-5.3-3.3-8.4s1.1-6 3.3-8.4z"/>'
  };
  return `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ""}</svg>`;
}

/**
 * 正文内嵌商业链接（ART-01）。
 *
 * 详情页正文原本没有购买入口，商业链接只出现在侧栏或文末，密度低于 §4 的
 * checkLinkDensity（每篇 ≥3 处）。这里把文章的 outboundLinks 复用到「30 秒结论」
 * 「适用与不适用」「替代方案」这类结论性位置，每处只渲染一行按钮，
 * 不逐条插进清单，避免看起来像链接堆砌。
 */
function renderInlineOutboundLinks(links) {
  if (!links.length) {
    return "";
  }
  return `<div class="review-inline-cta">${links
    .map((link) => `<a class="review-outbound-link" href="/go/${escapeHtml(link.key)}" rel="sponsored noopener" target="_blank">${escapeHtml(link.label)}</a>`)
    .join("")}</div>`;
}

/**
 * 详情页末尾的全宽「相关内容」区（ART-02）：左栏同类测评、右栏相关工具。
 *
 * 此前相关工具挂在约 300px 宽的侧栏卡片里，塞不下整条测评标题，因此整块移到正文末尾；
 * 侧栏那张卡片同步移除，避免同一批工具链接在页面上出现两次。
 * 对比页没有 relatedTools，此时只渲染「同类测评」一栏。
 *
 * 工具名取 seo.h1 而不是 toolsSeo 的 name：name 混用中英（site-check 是
 * "Website Site Check"、ssl-certificate 是 "SSL Certificate Checker"），
 * 直接渲染会在中文页面里露出英文名；h1 是各工具页一致的标题，口径统一。
 */
function renderRelatedSection(entry) {
  const reviewItems = (entry.relatedReviews || [])
    .map((key) => relatedEntryByKey.get(key))
    .filter(Boolean)
    .map((item) => `<li><a href="${escapeHtml(item.route)}">${escapeHtml(item.title)} <span aria-hidden="true">→</span></a></li>`)
    .join("");
  const toolItems = (entry.relatedTools || [])
    .map((toolPath) => ({ route: toolPath, tool: seoToolCatalog[toolPath] }))
    .filter((item) => item.tool)
    .map((item) => `<li><a href="${escapeHtml(item.route)}">${escapeHtml(item.tool.label)} <span aria-hidden="true">→</span></a></li>`)
    .join("");
  if (!reviewItems && !toolItems) {
    return "";
  }
  return `<section class="review-related" aria-labelledby="reviewRelatedTitle">
          <div class="section">
            <h2 class="review-related-title" id="reviewRelatedTitle">${escapeHtml(reviewDetailCopy.relatedTitle)}</h2>
            <div class="review-related-grid">
              ${reviewItems ? `<section class="review-related-col"><h3 class="review-related-col-title">${escapeHtml(reviewDetailCopy.relatedReviewsTitle)}</h3><ul class="review-related-list review-related-list-reviews">${reviewItems}</ul></section>` : ""}
              ${toolItems ? `<section class="review-related-col"><h3 class="review-related-col-title">${escapeHtml(reviewDetailCopy.relatedToolsTitle)}</h3><ul class="review-related-list review-related-list-tools">${toolItems}</ul></section>` : ""}
            </div>
          </div>
        </section>`;
}

function renderInlineOutboundLinks(links) {
  if (!links.length) {
    return "";
  }
  return `<div class="review-inline-cta">${links
    .map((link) => `<a class="review-outbound-link" href="/go/${escapeHtml(link.key)}" rel="sponsored noopener" target="_blank">${escapeHtml(link.label)}</a>`)
    .join("")}</div>`;
}

function renderReviewPage(review) {
  const contentType = reviewContentTypes[review.contentType];
  const disclosure = reviewDisclosureStates[review.disclosure];
  const isCommercial = Boolean(disclosure?.isCommercial);
  const outboundLinks = review.outboundLinks || [];
  const inlineLinksHtml = isCommercial ? renderInlineOutboundLinks(outboundLinks) : "";
  const scenarioItems = (review.scenarios || [])
    .map((id) => reviewScenarios.find((scenario) => scenario.id === id))
    .filter(Boolean);
  const eyebrow = [scenarioItems[0]?.label, contentType.label].filter(Boolean).join(" · ");
  const grade = getReviewGrade(review.isRealTest, review.measuredScope);
  const gradeBadge = (extraClass = "") => `<span class="review-grade is-${grade.id}${extraClass ? ` ${extraClass}` : ""}">${escapeHtml(grade.label)}</span>`;
  const accent = review.titleAccent && review.title.endsWith(review.titleAccent) ? review.titleAccent : "";
  const titleLead = accent ? review.title.slice(0, review.title.length - accent.length) : review.title;
  const evidenceCheckedAt = review.priceCheckedAt || review.updatedAt;
  const evidence = (review.evidence || []).map((item) => `<tr>
      <th scope="row">${escapeHtml(item.dimension)}</th>
      <td>${escapeHtml(item.value)}</td>
      <td>${escapeHtml(item.source === "measured" ? "本站测得" : "官方文档")}</td>
      <td><time datetime="${escapeHtml(item.checkedAt || evidenceCheckedAt)}">${escapeHtml(item.checkedAt || evidenceCheckedAt)}</time></td>
      <td>${escapeHtml(item.note || "")}</td>
    </tr>`).join("");
  const outline = [
    { id: "reviewKeyPoints", title: reviewDetailCopy.keyPointsTitle },
    { id: "reviewAudience", title: reviewDetailCopy.audienceTitle },
    ...(review.sections || []).map((section) => ({ id: section.id, title: section.title })),
    { id: "reviewConditions", title: reviewDetailCopy.conditionsTitle },
    { id: "reviewAlternatives", title: reviewDetailCopy.alternativesTitle },
    { id: "reviewFaq", title: reviewDetailCopy.faqTitle }
  ];
  const toc = outline.map((item, index) => `<li${index === 0 ? ' class="is-active"' : ""}><span class="review-toc-num" aria-hidden="true">${index + 1}</span><a href="#${escapeHtml(item.id)}">${escapeHtml(item.title)}</a></li>`).join("");
  const dates = [
    `<div><dt>发布于</dt><dd><time datetime="${review.publishedAt}">${formatDate(review.publishedAt)}</time></dd></div>`,
    `<div><dt>最后更新</dt><dd><time datetime="${review.updatedAt}">${formatDate(review.updatedAt)}</time></dd></div>`,
    review.testedAt ? `<div><dt>测试日期</dt><dd><time datetime="${review.testedAt}">${formatDate(review.testedAt)}</time></dd></div>` : "",
    review.priceCheckedAt ? `<div><dt>价格核对</dt><dd><time datetime="${review.priceCheckedAt}">${formatDate(review.priceCheckedAt)}</time></dd></div>` : ""
  ].filter(Boolean).join("");
  const sectionIcons = ["chart", "layers", "toolbox", "calculator", "shield", "checklist"];
  const sections = (review.sections || []).map((section, index) => `<section id="${escapeHtml(section.id)}" class="review-block">
        <div class="review-block-head">
          <span class="review-block-icon" aria-hidden="true">${renderIcon(sectionIcons[index % sectionIcons.length])}</span>
          <div><h2>${escapeHtml(section.title)}</h2></div>
        </div>
        <div class="review-block-body">
          ${(section.paragraphs || []).map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("\n")}
          ${section.bullets?.length ? `<ul class="review-check-list">${section.bullets.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}
        </div>
      </section>`).join("\n");
  const faqs = (review.faqs || []).map((item, index) => `<details${index === 0 ? " open" : ""}><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`).join("");
  const reviewUrl = `{{SITE_ORIGIN}}${getReviewPath(review.slug)}`;

  return renderShell({
    title: `${review.title} - ${reviewSection.navLabel} | {{SITE_NAME}}`,
    description: review.description,
    canonical: reviewUrl,
    bodyClass: "review-detail-page",
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: review.title,
        description: review.description,
        datePublished: review.publishedAt,
        dateModified: review.updatedAt,
        inLanguage: "zh-CN",
        mainEntityOfPage: reviewUrl,
        author: { "@type": "Organization", name: review.author },
        publisher: { "@type": "Organization", name: "{{SITE_NAME}}" },
        reviewGrade: {
          "@type": "DefinedTerm",
          name: grade.label,
          description: grade.description
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首页", item: "{{SITE_ORIGIN}}/" },
          { "@type": "ListItem", position: 2, name: reviewSection.navLabel, item: `{{SITE_ORIGIN}}${reviewSection.route}` },
          { "@type": "ListItem", position: 3, name: review.title, item: reviewUrl }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: (review.faqs || []).map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer }
        }))
      }
    ],
    main: `
      ${renderBreadcrumbs([{ label: "首页", href: "/" }, { label: reviewSection.navLabel, href: reviewSection.route }, { label: review.title }])}
      <main>
        <article class="review-detail">
          <header class="review-detail-header">
            <div class="section review-detail-header-inner${isCommercial ? "" : " is-single"}">
              <div class="review-detail-headline">
                <p class="review-detail-eyebrow">${escapeHtml(eyebrow)}</p>
                <h1>${escapeHtml(titleLead)}${accent ? `<span class="review-detail-title-accent">${escapeHtml(accent)}</span>` : ""}</h1>
                <p class="review-detail-lead">${escapeHtml(review.summary)}</p>
              </div>
              ${isCommercial ? `<aside class="review-detail-notice">
                <span class="review-detail-notice-icon" aria-hidden="true">${renderIcon("info")}</span>
                <div class="review-detail-notice-body">
                  <strong>${escapeHtml(disclosure.label)}</strong>
                  <p>${escapeHtml(disclosure.notice)}</p>
                  <a href="${escapeHtml(reviewSection.methodRoute)}">查看测试方法与商业合作说明 →</a>
                </div>
              </aside>` : ""}
              <div class="review-detail-byline">
                <span class="review-detail-avatar" aria-hidden="true">${escapeHtml(review.author.slice(0, 1))}</span>
                <div class="review-detail-author"><strong>${escapeHtml(review.author)}</strong><small>编辑与测试团队</small></div>
                ${gradeBadge("review-detail-grade")}
                <dl class="review-detail-dates">${dates}</dl>
              </div>
            </div>
          </header>
          <div class="section review-layout">
            <div class="review-body">
              <section id="reviewKeyPoints" class="review-block review-key-points">
                <div class="review-block-head">
                  <span class="review-block-icon" aria-hidden="true">${renderIcon("bolt")}</span>
                  <div><h2>${escapeHtml(reviewDetailCopy.keyPointsTitle)}</h2><p class="review-block-sub">${escapeHtml(reviewDetailCopy.keyPointsSub)}</p></div>
                </div>
                <div class="review-block-body"><p>${escapeHtml(review.summary)}</p>${inlineLinksHtml}</div>
              </section>
              <section id="reviewAudience" class="review-block">
                <div class="review-block-head">
                  <span class="review-block-icon" aria-hidden="true">${renderIcon("audience")}</span>
                  <div><h2>${escapeHtml(reviewDetailCopy.audienceTitle)}</h2><p class="review-block-sub">${escapeHtml(reviewDetailCopy.audienceSub)}</p></div>
                </div>
                <div class="review-block-body">
                  <div class="review-audience-columns">
                    <div class="review-audience-card is-suitable"><h3>${escapeHtml(reviewDetailCopy.suitableTitle)}</h3><ul class="review-check-list">${(review.suitableFor || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></div>
                    <div class="review-audience-card"><h3>${escapeHtml(reviewDetailCopy.notSuitableTitle)}</h3><ul class="review-check-list">${(review.notSuitableFor || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></div>
                  </div>
                  ${scenarioItems.length ? `<div class="review-scenario-list"><h3>${escapeHtml(reviewDetailCopy.scenarioListTitle)}</h3><ul>${scenarioItems.map((scenario) => `<li><strong>${escapeHtml(scenario.label)}</strong><span>${escapeHtml(scenario.description)}</span></li>`).join("")}</ul></div>` : ""}
                  ${inlineLinksHtml}
                </div>
              </section>
              ${sections}
              <section id="reviewConditions" class="review-block">
                <div class="review-block-head">
                  <span class="review-block-icon" aria-hidden="true">${renderIcon("package")}</span>
                  <div><h2>${escapeHtml(reviewDetailCopy.conditionsTitle)}</h2><p class="review-block-sub">${escapeHtml(reviewDetailCopy.conditionsSub)}</p></div>
                </div>
                <div class="review-block-body">
                  <div class="review-condition-panels">${getReviewConditionPanels(review.isRealTest, review.measuredScope).map((panel) => `<details class="review-condition-panel" open><summary><span class="review-condition-icon" aria-hidden="true">${renderIcon(panel.icon)}</span><strong>${escapeHtml(panel.title)}</strong></summary><p>${escapeHtml(panel.description)}</p></details>`).join("")}</div>
                  <ul class="review-check-list">${(review.testConditions || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
                  ${evidence ? `<div class="review-table-scroll"><table class="review-evidence-table"><caption>证据表（逐项标注来源与核对日期）</caption><thead><tr><th scope="col">维度</th><th scope="col">结果</th><th scope="col">来源</th><th scope="col">核对日期</th><th scope="col">说明</th></tr></thead><tbody>${evidence}</tbody></table></div>` : ""}
                  ${review.priceCheckedAt ? `<p class="review-price-note">价格与条款核对时间：${escapeHtml(review.priceCheckedAt)}。价格可能随时变动，请以服务商页面为准。</p>` : ""}
                </div>
              </section>
              <section id="reviewAlternatives" class="review-block">
                <div class="review-block-head">
                  <span class="review-block-icon" aria-hidden="true">${renderIcon("layers")}</span>
                  <div><h2>${escapeHtml(reviewDetailCopy.alternativesTitle)}</h2><p class="review-block-sub">${escapeHtml(reviewDetailCopy.alternativesSub)}</p></div>
                </div>
                <div class="review-block-body"><ul class="review-check-list">${(review.alternatives || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>${inlineLinksHtml}</div>
              </section>
              <section id="reviewFaq" class="review-block review-faq">
                <div class="review-block-head">
                  <span class="review-block-icon" aria-hidden="true">${renderIcon("info")}</span>
                  <div><h2>${escapeHtml(reviewDetailCopy.faqTitle)}</h2><p class="review-block-sub">${escapeHtml(reviewDetailCopy.faqSub)}</p></div>
                </div>
                <div class="review-block-body"><div class="review-faq-list">${faqs}</div></div>
              </section>
              <section class="review-tail-note" aria-label="${escapeHtml(reviewDetailCopy.gradeTitle)}">
                <p><strong>${escapeHtml(grade.label)}</strong>${escapeHtml(grade.description)}</p>
                <p>${escapeHtml(isCommercial ? reviewDetailCopy.commissionNote : reviewDetailCopy.noLinkNote)}</p>
              </section>
              <!-- AD_SLOT:review-end-01 -->
            </div>
            <aside class="review-sidebar">
              <nav class="review-side-card review-toc" aria-label="文章目录">
                <p class="review-side-title"><span class="review-side-icon" aria-hidden="true">${renderIcon("list")}</span>${escapeHtml(reviewDetailCopy.tocTitle)}</p>
                <ol>${toc}</ol>
              </nav>
              ${scenarioItems.length ? `<section class="review-side-card">
                <p class="review-side-title"><span class="review-side-icon" aria-hidden="true">${renderIcon("target")}</span>${escapeHtml(reviewDetailCopy.scenarioTitle)}</p>
                <p class="review-side-sub">${escapeHtml(reviewDetailCopy.scenarioSub)}</p>
                <ul class="review-side-scenarios">${scenarioItems.map((scenario) => `<li><span class="review-side-scenario-icon" aria-hidden="true">${renderIcon(scenario.icon)}</span><div><strong>${escapeHtml(scenario.label)}</strong><small>${escapeHtml(scenario.description)}</small></div></li>`).join("")}</ul>
              </section>` : ""}
              ${isCommercial && outboundLinks.length ? `<section class="review-side-card review-side-cta-block">
                <a class="review-outbound-link" href="/go/${escapeHtml(outboundLinks[0].key)}" rel="sponsored noopener" target="_blank">${escapeHtml(outboundLinks[0].label)}</a>
                <p class="review-side-cta-caption">${escapeHtml(reviewDetailCopy.ctaCaption)}</p>
                ${outboundLinks.length > 1 ? `<ul class="review-side-extra-links">${outboundLinks.slice(1).map((link) => `<li><a href="/go/${escapeHtml(link.key)}" rel="sponsored noopener" target="_blank">${escapeHtml(link.label)} →</a></li>`).join("")}</ul>` : ""}
                <p class="review-side-tip">${renderIcon("info")}<span>${escapeHtml(reviewDetailCopy.ctaTip)}</span></p>
              </section>` : ""}
            </aside>
          </div>
        </article>
        ${renderRelatedSection(review)}
        <section class="review-method-band"><div class="section"><p class="eyebrow">怎么读这篇测评</p><h2>${escapeHtml(reviewSection.methodTitle)}</h2><p>了解测试方法、证据归档规则和商业合作边界。</p><a class="review-entry-link" href="${escapeHtml(reviewSection.methodRoute)}">查看方法与商业合作说明 →</a></div></section>
      </main>
    `
  });
}

function renderComparePage(compare) {
  const disclosure = reviewDisclosureStates[compare.disclosure];
  const isCommercial = Boolean(disclosure?.isCommercial);
  const outboundLinks = compare.outboundLinks || [];
  const inlineLinksHtml = isCommercial ? renderInlineOutboundLinks(outboundLinks) : "";
  // 「分人群建议」逐条挂对应厂商链接：outboundLinks 的 vendorKey 与 vendors[].key 对应，
  // 不做 key 前缀猜测，避免厂商短名与链接 key 命名不一致时静默挂错。
  const linkByVendor = new Map(outboundLinks.filter((link) => link.vendorKey).map((link) => [link.vendorKey, link]));
  const vendors = compare.vendors || [];
  const groups = compare.audienceGroups || [];
  const groupById = new Map(groups.map((group) => [group.id, group]));
  const vendorNameByKey = new Map(vendors.map((vendor) => [vendor.key, vendor.name]));
  const grade = getReviewGrade(compare.isRealTest, compare.measuredScope);
  const gradeBadge = (extraClass = "") => `<span class="review-grade is-${grade.id}${extraClass ? ` ${extraClass}` : ""}">${escapeHtml(grade.label)}</span>`;
  const audienceBadge = (id) => {
    const group = groupById.get(id);
    return group ? `<span class="review-audience-badge">${escapeHtml(group.label)}</span>` : "";
  };
  const accent = compare.titleAccent && compare.title.endsWith(compare.titleAccent) ? compare.titleAccent : "";
  const titleLead = accent ? compare.title.slice(0, compare.title.length - accent.length) : compare.title;
  const eyebrow = [reviewCompareCopy.eyebrow, vendors.map((vendor) => vendor.name).join(" vs ")].filter(Boolean).join(" · ");
  const tableHead = vendors.map((vendor) => `<th scope="col">${escapeHtml(vendor.name)}</th>`).join("");
  const rows = (compare.rows || []).map((row) => `<tr>
      <th scope="row">
        <span class="review-compare-dim">${escapeHtml(row.dimension)}</span>
        ${(row.audiences || []).length ? `<span class="review-compare-audiences">${row.audiences.map(audienceBadge).join("")}</span>` : ""}
        ${row.note ? `<span class="review-compare-note">${escapeHtml(row.note)}</span>` : ""}
      </th>
      ${(row.values || []).map((value) => `<td>${escapeHtml(value)}</td>`).join("")}
    </tr>`).join("");
  const legend = groups.map((group) => `<li>${audienceBadge(group.id)}<span>${escapeHtml(group.description)}</span></li>`).join("");
  const recommendations = (compare.recommendations || []).map((item) => {
    const link = isCommercial ? linkByVendor.get(item.vendorKey) : undefined;
    return `<li>
      ${audienceBadge(item.audience)}
      <div><strong>推荐 ${escapeHtml(vendorNameByKey.get(item.vendorKey) || item.vendorKey)}</strong><p>${escapeHtml(item.reason)}</p>${link ? `<a class="review-compare-recommendation-cta" href="/go/${escapeHtml(link.key)}" rel="sponsored noopener" target="_blank">${escapeHtml(link.label)} →</a>` : ""}</div>
    </li>`;
  }).join("");
  const faqs = (compare.faqs || []).map((item, index) => `<details${index === 0 ? " open" : ""}><summary>${escapeHtml(item.question)}</summary><p>${escapeHtml(item.answer)}</p></details>`).join("");
  const dates = [
    `<div><dt>发布于</dt><dd><time datetime="${compare.publishedAt}">${formatDate(compare.publishedAt)}</time></dd></div>`,
    `<div><dt>最后更新</dt><dd><time datetime="${compare.updatedAt}">${formatDate(compare.updatedAt)}</time></dd></div>`,
    compare.testedAt ? `<div><dt>测试日期</dt><dd><time datetime="${compare.testedAt}">${formatDate(compare.testedAt)}</time></dd></div>` : "",
    compare.priceCheckedAt ? `<div><dt>价格核对</dt><dd><time datetime="${compare.priceCheckedAt}">${formatDate(compare.priceCheckedAt)}</time></dd></div>` : ""
  ].filter(Boolean).join("");
  const compareUrl = `{{SITE_ORIGIN}}${reviewSection.route}/compare/${compare.pair}`;

  return renderShell({
    title: `${compare.title} - ${reviewSection.navLabel} | {{SITE_NAME}}`,
    description: compare.description,
    canonical: compareUrl,
    bodyClass: "review-compare-page",
    structuredData: [
      {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: compare.title,
        description: compare.description,
        datePublished: compare.publishedAt,
        dateModified: compare.updatedAt,
        inLanguage: "zh-CN",
        mainEntityOfPage: compareUrl,
        author: { "@type": "Organization", name: compare.author },
        publisher: { "@type": "Organization", name: "{{SITE_NAME}}" },
        reviewGrade: {
          "@type": "DefinedTerm",
          name: grade.label,
          description: grade.description
        }
      },
      {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "首页", item: "{{SITE_ORIGIN}}/" },
          { "@type": "ListItem", position: 2, name: reviewSection.navLabel, item: `{{SITE_ORIGIN}}${reviewSection.route}` },
          { "@type": "ListItem", position: 3, name: compare.title, item: compareUrl }
        ]
      },
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: (compare.faqs || []).map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: { "@type": "Answer", text: item.answer }
        }))
      }
    ],
    main: `
      ${renderBreadcrumbs([{ label: "首页", href: "/" }, { label: reviewSection.navLabel, href: reviewSection.route }, { label: compare.title }])}
      <main>
        <article class="review-compare">
          <header class="review-detail-header">
            <div class="section review-detail-header-inner${isCommercial ? "" : " is-single"}">
              <div class="review-detail-headline">
                <p class="review-detail-eyebrow">${escapeHtml(eyebrow)}</p>
                <h1>${escapeHtml(titleLead)}${accent ? `<span class="review-detail-title-accent">${escapeHtml(accent)}</span>` : ""}</h1>
                <p class="review-detail-lead">${escapeHtml(compare.summary)}</p>
              </div>
              ${isCommercial ? `<aside class="review-detail-notice">
                <span class="review-detail-notice-icon" aria-hidden="true">${renderIcon("info")}</span>
                <div class="review-detail-notice-body">
                  <strong>${escapeHtml(disclosure.label)}</strong>
                  <p>${escapeHtml(disclosure.notice)}</p>
                  <a href="${escapeHtml(reviewSection.methodRoute)}">查看测试方法与商业合作说明 →</a>
                </div>
              </aside>` : ""}
              <div class="review-detail-byline">
                <span class="review-detail-avatar" aria-hidden="true">${escapeHtml(compare.author.slice(0, 1))}</span>
                <div class="review-detail-author"><strong>${escapeHtml(compare.author)}</strong><small>编辑与测试团队</small></div>
                ${gradeBadge("review-detail-grade")}
                <dl class="review-detail-dates">${dates}</dl>
              </div>
            </div>
          </header>
          <div class="section review-compare-body">
            <section id="compareKeyPoints" class="review-block review-key-points">
              <div class="review-block-head">
                <span class="review-block-icon" aria-hidden="true">${renderIcon("bolt")}</span>
                <div><h2>${escapeHtml(reviewDetailCopy.keyPointsTitle)}</h2><p class="review-block-sub">${escapeHtml(reviewDetailCopy.keyPointsSub)}</p></div>
              </div>
              <div class="review-block-body"><p>${escapeHtml(compare.summary)}</p>${inlineLinksHtml}</div>
            </section>
            <section id="compareTable" class="review-block">
              <div class="review-block-head">
                <span class="review-block-icon" aria-hidden="true">${renderIcon("chart")}</span>
                <div><h2>${escapeHtml(reviewCompareCopy.tableTitle)}</h2><p class="review-block-sub">${escapeHtml(reviewCompareCopy.tableCaption)}</p></div>
              </div>
              <div class="review-block-body">
                <div class="review-compare-legend-block">
                  <p class="review-compare-legend-title">${escapeHtml(reviewCompareCopy.legendTitle)}</p>
                  <ul class="review-compare-legend">${legend}</ul>
                </div>
                <div class="review-table-scroll">
                  <table class="review-compare-table">
                    <caption>${escapeHtml(compare.title)}</caption>
                    <thead><tr><th scope="col">对比维度</th>${tableHead}</tr></thead>
                    <tbody>${rows}</tbody>
                  </table>
                </div>
                ${compare.priceCheckedAt ? `<p class="review-price-note">价格与条款核对时间：${escapeHtml(compare.priceCheckedAt)}。${escapeHtml(reviewCompareCopy.priceNote)}</p>` : ""}
              </div>
            </section>
            <section id="compareRecommendations" class="review-block">
              <div class="review-block-head">
                <span class="review-block-icon" aria-hidden="true">${renderIcon("target")}</span>
                <div><h2>${escapeHtml(reviewCompareCopy.recommendationTitle)}</h2><p class="review-block-sub">${escapeHtml(reviewCompareCopy.recommendationSub)}</p></div>
              </div>
              <div class="review-block-body"><ul class="review-compare-recommendations">${recommendations}</ul></div>
            </section>
            ${isCommercial && outboundLinks.length ? `<section class="review-compare-cta">
              <div class="review-compare-cta-grid">${outboundLinks.map((link) => `<a class="review-outbound-link" href="/go/${escapeHtml(link.key)}" rel="sponsored noopener" target="_blank">${escapeHtml(link.label)}</a>`).join("")}</div>
              <p class="review-compare-cta-caption">${escapeHtml(reviewDetailCopy.ctaCaption)}</p>
              <p class="review-side-tip">${renderIcon("info")}<span>${escapeHtml(reviewDetailCopy.ctaTip)}</span></p>
            </section>` : ""}
            <section id="compareFaq" class="review-block review-faq">
              <div class="review-block-head">
                <span class="review-block-icon" aria-hidden="true">${renderIcon("info")}</span>
                <div><h2>${escapeHtml(reviewCompareCopy.faqTitle)}</h2><p class="review-block-sub">${escapeHtml(reviewCompareCopy.faqSub)}</p></div>
              </div>
              <div class="review-block-body"><div class="review-faq-list">${faqs}</div></div>
            </section>
            <section class="review-tail-note" aria-label="${escapeHtml(reviewDetailCopy.gradeTitle)}">
              <p><strong>${escapeHtml(grade.label)}</strong>${escapeHtml(grade.description)}</p>
              <p>${escapeHtml(isCommercial ? reviewDetailCopy.commissionNote : reviewDetailCopy.noLinkNote)}</p>
            </section>
            <!-- AD_SLOT:review-compare-end-01 -->
          </div>
        </article>
        ${renderRelatedSection(compare)}
        <section class="review-method-band"><div class="section"><p class="eyebrow">怎么读这组对比</p><h2>${escapeHtml(reviewSection.methodTitle)}</h2><p>了解测试方法、证据归档规则和商业合作边界。</p><a class="review-entry-link" href="${escapeHtml(reviewSection.methodRoute)}">查看方法与商业合作说明 →</a></div></section>
      </main>
    `
  });
}

/**
 * 「按场景推荐」区块（决策 2 方案 B）。
 *
 * 与 ranking 区块的区别：场景回答「这件事该往哪个方向选」，只给方向与价格口径，
 * 因此条目不渲染 01/02 序号——带序号会被读成排行，而场景内的顺序不构成排名。
 * 条目仍按编辑给定顺序渲染，不做任何自动排序。
 *
 * 价格去重（2026-10-02）：场景条目的产品同时出现在下方分类精选时，不再整段重复
 * priceNote，改为锚点引用对应分类——价格的单一事实源是分类精选条目；
 * 只在场景区出现的产品仍渲染完整价格，此时组末保留价格核对时间行。
 */
function renderScenarioSection(scenarios = [], rankingByProductKey = new Map()) {
  if (!scenarios.length) {
    return "";
  }
  const groups = scenarios.map((scenario) => {
    let showsFullPrice = false;
    const items = (scenario.items || []).map((item) => {
      const ranking = rankingByProductKey.get(item.productKey);
      let priceHtml = "";
      if (ranking) {
        priceHtml = `<a class="review-best-price-ref" href="#${escapeHtml(ranking.slug)}">价格口径见「${escapeHtml(ranking.label)}」精选</a>`;
      } else {
        showsFullPrice = true;
        priceHtml = `<p class="review-best-price">${escapeHtml(item.priceNote)}</p>`;
      }
      return `<li class="review-best-item">
        <div class="review-best-item-body">
          <h3>${renderBestVendorBadge(item.productKey)}${escapeHtml(productNameByKey.get(item.productKey) || item.productKey)}</h3>
          <p class="review-best-reason">${escapeHtml(item.reason)}</p>
          ${priceHtml}
        </div>
        <a class="review-outbound-link" href="/go/${escapeHtml(item.linkKey)}" rel="sponsored noopener" target="_blank" data-event="review_ranking_click">${escapeHtml(reviewBestCopy.itemLinkCaption)}</a>
      </li>`;
    }).join("");
    return `<section id="${escapeHtml(scenario.slug)}" class="review-scenario-group">
        <h3 class="review-scenario-group-title">${escapeHtml(scenario.label)}</h3>
        <p class="review-scenario-group-desc">${escapeHtml(scenario.description)}</p>
        <ul class="review-best-items">${items}</ul>
        ${showsFullPrice ? `<p class="review-price-note">价格与条款核对时间：${escapeHtml(scenario.priceCheckedAt || "")}。${escapeHtml(reviewBestCopy.priceNote)}</p>` : ""}
      </section>`;
  }).join("\n");

  return `<section class="review-block review-best-block" aria-labelledby="reviewBestScenarioTitle">
      <div class="review-block-head">
        <span class="review-block-icon" aria-hidden="true">${renderIcon("target")}</span>
        <div><h2 id="reviewBestScenarioTitle">${escapeHtml(reviewBestCopy.scenarioTitle)}</h2><p class="review-block-sub">${escapeHtml(reviewBestCopy.scenarioSub)}</p></div>
      </div>
      <div class="review-block-body">
        <div class="review-scenario-groups">${groups}</div>
      </div>
    </section>
    `;
}

// 分类精选页：先「按场景推荐」再「分类精选」（2026-10-01 决策 2 方案 B，两套信息架构并存）。
// 每类只列 2–3 款、评选维度显式公开；条目一律按编辑给定顺序渲染，不做任何自动排序。
function renderBestPage(rankings = [], scenarios = []) {
  const disclosure = reviewDisclosureStates.affiliate;
  // 场景条目价格引用的映射表（2026-10-02 去重）：产品落在多个分类时取第一个，
  // 价格口径的单一事实源是分类精选条目的 priceNote。
  const rankingByProductKey = new Map();
  for (const ranking of rankings) {
    for (const item of ranking.items || []) {
      if (!rankingByProductKey.has(item.productKey)) {
        rankingByProductKey.set(item.productKey, ranking);
      }
    }
  }
  const scenarioSection = renderScenarioSection(scenarios, rankingByProductKey);
  const blocks = rankings.map((ranking) => {
    const items = ranking.items || [];
    const criteria = (ranking.criteria || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("");
    const entries = items.map((item, index) => `<li class="review-best-item">
        <span class="review-best-rank" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>
        <div class="review-best-item-body">
          <h3>${renderBestVendorBadge(item.productKey)}${escapeHtml(productNameByKey.get(item.productKey) || item.productKey)}</h3>
          <p class="review-best-reason">${escapeHtml(item.reason)}</p>
          <p class="review-best-price">${escapeHtml(item.priceNote)}</p>
        </div>
        <a class="review-outbound-link" href="/go/${escapeHtml(item.linkKey)}" rel="sponsored noopener" target="_blank" data-event="review_ranking_click">${escapeHtml(reviewBestCopy.itemLinkCaption)}</a>
      </li>`).join("");
    return `<section id="${escapeHtml(ranking.slug)}" class="review-block review-best-block">
        <div class="review-block-head">
          <span class="review-block-icon" aria-hidden="true">${renderIcon("target")}</span>
          <div><h2>${escapeHtml(ranking.label)}</h2><p class="review-block-sub">${escapeHtml(ranking.intro)}</p></div>
        </div>
        <div class="review-block-body">
          <div class="review-best-criteria">
            <p class="review-best-criteria-title">${escapeHtml(reviewBestCopy.criteriaTitle)}</p>
            <ul class="review-best-criteria-list">${criteria}</ul>
            <p class="review-best-criteria-sub">${escapeHtml(reviewBestCopy.criteriaSub)}</p>
          </div>
          <p class="review-best-count">${escapeHtml(reviewBestCopy.listTitle)} ${items.length} 款</p>
          <ol class="review-best-items">${entries}</ol>
          <p class="review-price-note">价格与条款核对时间：${escapeHtml(ranking.priceCheckedAt || "")}。${escapeHtml(reviewBestCopy.priceNote)}</p>
        </div>
      </section>`;
  }).join("\n");
  // 只有分类精选为空且场景推荐也为空时才提示「准备中」，否则会误伤只补了场景的中间状态。
  const body = scenarioSection + (blocks || (scenarioSection ? "" : `<p class="review-empty">${escapeHtml(reviewBestCopy.emptyNote)}</p>`));

  return renderShell({
    title: `${reviewBestCopy.eyebrow}：${reviewBestCopy.titleLead}${reviewBestCopy.titleAccent} - ${reviewSection.navLabel} | {{SITE_NAME}}`,
    description: "先按建站、迁移、配置核对等场景给出选购方向，再按入门轻量服务器、云服务器、对象存储等分类各精选 2–3 款云服务，逐条公开评选维度、价格核对时间与商业合作披露方式；入选是编辑判断而非自动排序，价格与条款以服务商页面为准。分类精选会随资料核对进度持续补充，未完成核对与价格复核的分类保持空缺，不凑数上榜。",
    canonical: `{{SITE_ORIGIN}}${reviewSection.bestRoute}`,
    bodyClass: "review-best-page",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: `${reviewSection.navLabel} · ${reviewBestCopy.eyebrow}`,
      inLanguage: "zh-CN",
      mainEntityOfPage: `{{SITE_ORIGIN}}${reviewSection.bestRoute}`
    },
    main: `
      ${renderBreadcrumbs([{ label: "首页", href: "/" }, { label: reviewSection.navLabel, href: reviewSection.route }, { label: reviewBestCopy.eyebrow }])}
      <main>
        <article class="review-best">
          <header class="review-detail-header">
            <div class="section review-detail-header-inner">
              <div class="review-detail-headline">
                <p class="review-detail-eyebrow">${escapeHtml(reviewBestCopy.eyebrow)}</p>
                <h1>${escapeHtml(reviewBestCopy.titleLead)}<span class="review-detail-title-accent">${escapeHtml(reviewBestCopy.titleAccent)}</span></h1>
                <p class="review-detail-lead">${escapeHtml(reviewBestCopy.summary)}</p>
              </div>
              <aside class="review-detail-notice">
                <span class="review-detail-notice-icon" aria-hidden="true">${renderIcon("info")}</span>
                <div class="review-detail-notice-body">
                  <strong>${escapeHtml(disclosure.label)}</strong>
                  <p>${escapeHtml(disclosure.notice)}</p>
                  <a href="${escapeHtml(reviewSection.methodRoute)}">${escapeHtml(reviewBestCopy.methodEntryLabel)}</a>
                </div>
              </aside>
            </div>
          </header>
          <div class="section review-best-body">${body}</div>
        </article>
        <section class="review-method-band"><div class="section"><p class="eyebrow">怎么读这份精选</p><h2>${escapeHtml(reviewSection.methodTitle)}</h2><p>了解评选维度、价格核对规则和商业合作边界。</p><a class="review-entry-link" href="${escapeHtml(reviewSection.methodRoute)}">${escapeHtml(reviewBestCopy.methodEntryLabel)}</a></div></section>
      </main>
    `
  });
}

/**
 * 首页选型测评区。
 *
 * 返回标记区内的 HTML；未发布（REVIEWS_PUBLISHED=false）时返回空字符串——
 * 骨架期首页出现任何 /reviews 链接都是死链，门禁也会对此断言。
 * 已发布但没有可渲染内容时同样返回空字符串，避免留下空壳区块。
 */
function renderHomeReviewSection({ reviews = [], compares = [], rankings = [], promos = [] } = {}) {
  if (!REVIEWS_PUBLISHED) {
    return "";
  }

  const cards = [
    ...reviews.map((review) => ({ homePriority: review.homePriority, updatedAt: review.updatedAt, html: renderReviewCard(review) })),
    ...compares.map((compare) => ({ homePriority: compare.homePriority, updatedAt: compare.updatedAt, html: renderCompareCard(compare) }))
  ].sort(compareByEditorialPriority).slice(0, 3).map((item) => item.html).join("\n");

  const promo = promos.find((item) => isPromoActive(item));
  const promoHtml = promo ? `<article class="review-card home-review-promo">
          <span class="review-card-icon" aria-hidden="true">${renderIcon("bolt")}</span>
          <div class="review-card-body">
            <p class="review-card-eyebrow"><span class="review-disclosure-label">${escapeHtml(reviewHomeCopy.promoLabel)}</span><time datetime="${escapeHtml(promo.endsAt)}">至 ${escapeHtml(formatDate(promo.endsAt))}</time></p>
            <h3>${escapeHtml(promo.title)}</h3>
            <p class="review-card-summary">${escapeHtml(promo.description)}</p>
            <p class="review-best-price">价格与规则核对时间：${escapeHtml(promo.priceCheckedAt)}</p>
          </div>
          <div class="home-review-promo-actions">${(promo.items || []).map((item) => `<a class="review-card-button" href="/go/${escapeHtml(item.linkKey)}" rel="sponsored noopener" target="_blank" data-event="review_promo_click">${escapeHtml(item.text)}</a>`).join("")}</div>
        </article>` : "";

  if (!cards && !promoHtml) {
    return "";
  }

  const links = [
    `<a class="text-link" href="${escapeHtml(reviewSection.route)}">${escapeHtml(reviewHomeCopy.moreLabel)}</a>`,
    rankings.length ? `<a class="text-link" href="${escapeHtml(reviewSection.bestRoute)}">${escapeHtml(reviewHomeCopy.bestLinkLabel)}</a>` : ""
  ].filter(Boolean).join(" ");

  return `<section class="home-seo-section home-reviews" aria-labelledby="homeReviewsTitle" data-event="review_home_impression">
        <div class="section">
          <div class="home-content-head compact">
            <div><p class="eyebrow">${escapeHtml(reviewHomeCopy.eyebrow)}</p><h2 id="homeReviewsTitle">${escapeHtml(reviewHomeCopy.title)}</h2></div>
            <p>${escapeHtml(reviewHomeCopy.summary)} ${links}</p>
          </div>
          ${promoHtml}
          ${cards ? `<div class="review-card-grid">${cards}</div>` : ""}
          <p class="home-topic-inline"><span>按问题类型连续排查：</span>${homeTopicLinks.map((topic) => `<a href="${escapeHtml(topic.route)}">${escapeHtml(topic.label)}</a>`).join("")}</p>
        </div>
      </section>`;
}

function renderMethodPage() {
  return renderShell({
    title: `${reviewSection.methodTitle} - ${reviewSection.navLabel} | {{SITE_NAME}}`,
    description: "说明实用工具吧选型测评栏目的方法与结论边界：证据来源分级、资料归档规则、价格核对时间要求、商业合作披露方式与内容证据等级的标注方式，帮助读者理解每篇测评的依据是什么、不能证明什么，在选购云服务前合理使用栏目内容做交叉核对。方法页同时说明本栏目如何归档证据、何时复核价格，以及读者可以据此怎样判断一篇测评的适用性。",
    canonical: `{{SITE_ORIGIN}}${reviewSection.methodRoute}`,
    bodyClass: "review-method-page",
    structuredData: {
      "@context": "https://schema.org",
      "@type": "WebPage",
      name: reviewSection.methodTitle,
      inLanguage: "zh-CN",
      mainEntityOfPage: `{{SITE_ORIGIN}}${reviewSection.methodRoute}`
    },
    main: `
      ${renderBreadcrumbs([{ label: "首页", href: "/" }, { label: reviewSection.navLabel, href: reviewSection.route }, { label: reviewSection.methodTitle }])}
      <main>
        <article class="review-method">
          <header class="review-method-header"><div class="section"><p class="eyebrow">阅读之前</p><h1>${escapeHtml(reviewSection.methodTitle)}</h1></div></header>
          <div class="section review-method-body">
            <section class="review-section"><h2>我们如何归档证据</h2><p>栏目把证据分成三级：L1 自购实例实测，需要测试账号与套餐、购买方式、测试地区与网络环境、测试日期、客户端、重复次数、原始截图或日志；L1 账号实操实测，是本站用真实账号完成可核对的控制台操作（如开通试用资源包、记录实例状态与计量出数延迟），并对产品公开端点发起网络层测量（DNS、TLS、首字节、响应头），同样标注核对日期与样本数，但不涉及付费购买与计费验证；L2 官方文档核对，每项结论都要能追到服务商官方产品页、计费文档或帮助文档，并在证据表标注来源与核对日期。</p><p>当前发布的 7 篇测评中，1 篇含 L1 账号实操实测，其余为 L2；没有任何页面宣称自购实例实测。结论只覆盖证据表记录的口径，任何没有来源的推断都不会写进正文。</p></section>
            <section class="review-section"><h2>内容类型的区别</h2><ul>${Object.values(reviewContentTypes).map((type) => `<li><strong>${escapeHtml(type.label)}</strong>${type.canClaimTested ? "：基于可复现的测试记录。" : "：基于官方文档逐项核对，标注来源与核对日期，不以实测名义发布。"}</li>`).join("")}</ul></section>
            <section class="review-section"><h2>价格与时效</h2><p>价格会明确币种、税费、续费价与核对时间。服务条款或价格变化时，我们会更新文章并记录影响结论的改动。</p></section>
            <section class="review-section"><h2>商业合作与广告标识</h2><p>栏目收入来自推荐计划、赞助内容和展示广告。含购买方式的页面会按《互联网广告管理办法》要求显著标示「广告」，出站链接使用 rel="sponsored noopener"。</p><p>赞助方可以核对事实，但不能以付费换取名次、删除缺点或指定结论。编辑保留最终结论权，合作文章与普通实测共用同一套测试标准。</p><p>我们不公开具体的返佣比例。佣金不会影响结论，你的购买价格也不因是否经由本站链接而变化；返佣与结算规则以各厂商官方后台最新规则为准。</p></section>
            <section class="review-section"><h2>我们的结论边界</h2><p>我们不使用单一总分决定排名。每个品类只展示有明确定义的维度，并公开原始数据与测量环境。</p><p>如果你发现问题，欢迎通过「关于本站」页面反馈，我们会核对并更新。</p></section>
          </div>
        </article>
      </main>
    `
  });
}

function renderReviewCard(review) {
  const contentType = reviewContentTypes[review.contentType];
  const disclosure = reviewDisclosureStates[review.disclosure];
  const grade = getReviewGrade(review.isRealTest, review.measuredScope);
  const href = escapeHtml(getReviewPath(review.slug));
  const title = escapeHtml(review.title);
  return `<article class="review-card">
    <span class="review-card-icon" aria-hidden="true">${renderIcon("checklist")}</span>
    <div class="review-card-body">
      <p class="review-card-eyebrow">${escapeHtml(contentType.label)}<span class="review-grade is-${grade.id}">${escapeHtml(grade.label)}</span>${disclosure.isCommercial ? `<span class="review-disclosure-label">${escapeHtml(disclosure.label)}</span>` : ""}<time datetime="${review.updatedAt}">更新于 ${formatDate(review.updatedAt)}</time></p>
      <h3><a href="${href}">${title}</a></h3>
      <p class="review-card-summary">${escapeHtml(review.description)}</p>
    </div>
    <a class="review-card-button" href="${href}" aria-label="阅读：${title}">阅读测评 →</a>
  </article>`;
}

// 对比页在栏目首页的入口卡片：字段取自 compare 自身，样式复用测评卡片，避免为同一视觉再写一套 CSS。
function renderCompareCard(compare) {
  const disclosure = reviewDisclosureStates[compare.disclosure];
  const grade = getReviewGrade(compare.isRealTest, compare.measuredScope);
  const href = `${escapeHtml(reviewSection.route)}/compare/${escapeHtml(compare.pair)}`;
  const title = escapeHtml(compare.title);
  const vendors = (compare.vendors || []).map((vendor) => vendor.name).join(" vs ");
  return `<article class="review-card">
    <span class="review-card-icon" aria-hidden="true">${renderIcon("chart")}</span>
    <div class="review-card-body">
      <p class="review-card-eyebrow">${escapeHtml(vendors)}<span class="review-grade is-${grade.id}">${escapeHtml(grade.label)}</span>${disclosure.isCommercial ? `<span class="review-disclosure-label">${escapeHtml(disclosure.label)}</span>` : ""}<time datetime="${compare.updatedAt}">更新于 ${formatDate(compare.updatedAt)}</time></p>
      <h3><a href="${href}">${title}</a></h3>
      <p class="review-card-summary">${escapeHtml(compare.description)}</p>
    </div>
    <a class="review-card-button" href="${href}" aria-label="查看逐项对比：${title}">${escapeHtml(reviewCompareCopy.cardButton)}</a>
  </article>`;
}

function renderShell({ title, description, canonical, bodyClass, structuredData, main }) {
  const jsonLd = JSON.stringify(structuredData).replaceAll("<", "\\u003c");
  const robots = REVIEWS_PUBLISHED ? "index,follow" : "noindex,follow";
  return `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="google-adsense-account" content="ca-pub-9280880914358196" />
    <title>${escapeHtml(title)}</title>
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="robots" content="${robots}" />
    <link rel="canonical" href="${escapeHtml(canonical)}" />
    <link rel="stylesheet" href="/assets/styles.css?v=20260720articles1" />
    <script type="application/ld+json">${jsonLd}</script>
  </head>
  <body class="${escapeHtml(bodyClass)}">
    ${renderHeader()}
    ${main}
    ${renderFooter()}
    <script src="/assets/app.js?v=20260716nav3"></script>
  </body>
</html>
`;
}

function renderHeader() {
  const links = SITE_NAV.map((item) => item.href === reviewSection.route
    ? `<a class="active" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
    : `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`).join("");
  return `<header class="site-header"><div class="header-inner"><a class="brand" href="/" aria-label="{{SITE_NAME}} 首页"><span class="brand-mark">{{SITE_BRAND_MARK}}</span><span class="brand-name">{{SITE_NAME}}</span></a><nav class="primary-nav" aria-label="主导航">${links}</nav><div class="header-actions"><details class="nav-menu"><summary>全部工具</summary><div class="menu-panel" aria-label="工具分类菜单"></div></details><a class="about-link" href="/about">关于本站</a></div></div></header>`;
}

function renderFooter() {
  return `<footer class="site-footer"><span>© {{COPYRIGHT_YEAR}} {{SITE_NAME}}</span><a href="/privacy">隐私政策</a><a href="/disclaimer">免责声明</a><a href="/editorial-policy">内容方针</a><a href="/about">关于本站</a><a href="/reviews">选型测评</a><a href="/reviews/best">分类精选</a><a href="/reviews/method">测评方法</a>{{ICP_BEIAN_HTML}}{{PUBLIC_SECURITY_BEIAN_HTML}}</footer>`;
}

function renderBreadcrumbs(items) {
  const list = items.map((item, index) => `<li${index > 0 ? " class=\"has-separator\"" : ""}>${item.href ? `<a href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>` : `<span aria-current="page">${escapeHtml(item.label)}</span>`}</li>`).join("");
  return `<nav class="site-breadcrumbs" aria-label="面包屑"><ol class="section">${list}</ol></nav>`;
}

function formatDate(value) {
  const [year, month, day] = String(value).split("-");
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

module.exports = { renderReviewIndex, renderReviewPage, renderComparePage, renderBestPage, renderHomeReviewSection, renderMethodPage, compareByEditorialPriority };
