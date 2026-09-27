const fs = require("node:fs");
const path = require("node:path");

const {
  REVIEWS_PUBLISHED,
  reviewSection,
  reservedReviewSlugs,
  reviewScenarios,
  reviewContentTypes,
  reviewDisclosureStates,
  allowedOutboundHosts
} = require("../src/config/reviews");
const { reviews } = require("../src/content/reviews");
const { toolsSeo } = require("../src/config/toolsSeo");
const { renderReviewIndex, renderReviewPage, renderMethodPage } = require("../src/services/reviewRenderer");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const scenarioIds = new Set(reviewScenarios.map((scenario) => scenario.id));
const toolRoutes = new Set(toolsSeo.map((tool) => tool.route));
const errors = [];

// preflight.js 会逐页比对这段标准页脚，生成页面必须与之一致。
const standardFooter = '<footer class="site-footer"><span>© {{COPYRIGHT_YEAR}} {{SITE_NAME}}</span><a href="/privacy">隐私政策</a><a href="/disclaimer">免责声明</a><a href="/editorial-policy">内容方针</a><a href="/about">关于本站</a>{{ICP_BEIAN_HTML}}{{PUBLIC_SECURITY_BEIAN_HTML}}</footer>';

run();

function run() {
  checkPublishGate();
  checkReviews();
  checkRenderedOutput();

  if (errors.length > 0) {
    console.error("Review module check failed:");
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  const state = REVIEWS_PUBLISHED ? "已发布" : "未发布（骨架阶段）";
  console.log(`Review module check passed: ${reviews.length} review(s), ${state}.`);
}

function checkPublishGate() {
  if (REVIEWS_PUBLISHED && reviews.length === 0) {
    errors.push("REVIEWS_PUBLISHED 已开启，但没有任何测评内容。发布前必须有真实测试记录。");
  }

  if (!REVIEWS_PUBLISHED) {
    // 未发布时 public/ 是整体对外提供的目录，任何测评产物落盘都等于上线。
    const publishedArtifacts = [
      path.join(publicDir, reviewSection.page),
      path.join(publicDir, reviewSection.methodPage)
    ].filter((file) => fs.existsSync(file));

    if (fs.existsSync(path.join(publicDir, "reviews"))) {
      publishedArtifacts.push(path.join(publicDir, "reviews"));
    }

    if (publishedArtifacts.length > 0) {
      errors.push(`REVIEWS_PUBLISHED 为 false，但 public/ 中已存在测评产物：${publishedArtifacts.map((file) => path.relative(root, file)).join(", ")}`);
    }
  }
}

function checkReviews() {
  const slugs = new Set();

  for (const review of reviews) {
    const id = review?.slug || "(缺少 slug)";

    if (!slugPattern.test(String(review?.slug || ""))) {
      errors.push(`slug 非法：${id}`);
    }
    if (reservedReviewSlugs.includes(review?.slug)) {
      errors.push(`slug 占用了栏目保留路径：${id}`);
    }
    if (slugs.has(review?.slug)) {
      errors.push(`slug 重复：${id}`);
    }
    slugs.add(review?.slug);

    for (const field of ["title", "description", "summary", "author", "publishedAt", "updatedAt"]) {
      if (!review?.[field]) {
        errors.push(`${id} 缺少必填字段：${field}`);
      }
    }

    const contentType = reviewContentTypes[review?.contentType];
    if (!contentType) {
      errors.push(`${id} 的 contentType 非法：${review?.contentType}`);
      continue;
    }

    const disclosure = reviewDisclosureStates[review?.disclosure];
    if (!disclosure) {
      errors.push(`${id} 的 disclosure 非法：${review?.disclosure}`);
    }

    for (const field of ["publishedAt", "updatedAt", "testedAt", "priceCheckedAt"]) {
      const value = review?.[field];
      if (value !== undefined && value !== null && !datePattern.test(String(value))) {
        errors.push(`${id} 的 ${field} 必须是 YYYY-MM-DD：${value}`);
      }
    }

    if (review?.publishedAt && review?.updatedAt && datePattern.test(review.updatedAt) && datePattern.test(review.publishedAt)
      && review.updatedAt < review.publishedAt) {
      errors.push(`${id} 的 updatedAt 早于 publishedAt。`);
    }
    if (review?.testedAt && review?.publishedAt && datePattern.test(review.testedAt) && datePattern.test(review.publishedAt)
      && review.testedAt > review.publishedAt) {
      errors.push(`${id} 的 testedAt 晚于 publishedAt。`);
    }

    if (contentType.canClaimTested && !review?.testedAt) {
      errors.push(`${id} 为「${contentType.label}」，必须提供 testedAt 测试日期。`);
    }
    if (!contentType.canClaimTested) {
      const claimable = ["title", "description", "summary"]
        .filter((field) => String(review?.[field] || "").includes("实测"));
      if (claimable.length > 0) {
        errors.push(`${id} 为「${contentType.label}」，不得在 ${claimable.join("、")} 中使用「实测」表述。`);
      }
    }

    if (!Array.isArray(review?.scenarios) || review.scenarios.length === 0) {
      errors.push(`${id} 至少需要绑定一个场景。`);
    } else {
      for (const scenario of review.scenarios) {
        if (!scenarioIds.has(scenario)) {
          errors.push(`${id} 的场景非法：${scenario}`);
        }
      }
    }

    for (const field of ["suitableFor", "notSuitableFor", "testConditions", "alternatives"]) {
      if (!Array.isArray(review?.[field]) || review[field].length === 0) {
        errors.push(`${id} 缺少必填列表：${field}`);
      }
    }

    if (!Array.isArray(review?.sections) || review.sections.length < 3) {
      errors.push(`${id} 至少需要三个正文小节。`);
    }
    if (!Array.isArray(review?.faqs) || review.faqs.length < 2) {
      errors.push(`${id} 至少需要两条常见问题。`);
    }

    for (const toolRoute of review?.relatedTools || []) {
      if (!toolRoutes.has(toolRoute)) {
        errors.push(`${id} 绑定了不存在的工具路由：${toolRoute}`);
      }
    }

    for (const item of review?.evidence || []) {
      if (!item?.dimension || !item?.value) {
        errors.push(`${id} 的 evidence 缺少 dimension 或 value。`);
      }
      if (!["measured", "official"].includes(item?.source)) {
        errors.push(`${id} 的 evidence 来源必须是 measured 或 official：${item?.source}`);
      }
    }

    checkOutboundLinks(id, review, disclosure);
  }
}

function checkOutboundLinks(id, review, disclosure) {
  const links = review?.outboundLinks || [];
  if (links.length === 0) {
    return;
  }

  if (!disclosure?.isCommercial) {
    errors.push(`${id} 含合作链接，disclosure 必须是 affiliate 或 sponsored。`);
  }
  if (!review?.priceCheckedAt) {
    errors.push(`${id} 含合作链接，必须提供 priceCheckedAt 价格核对日期。`);
  }

  for (const link of links) {
    if (!link?.url || !link?.label) {
      errors.push(`${id} 的 outboundLinks 缺少 url 或 label。`);
      continue;
    }

    let host = "";
    try {
      const parsed = new URL(link.url);
      if (parsed.protocol !== "https:") {
        errors.push(`${id} 的合作链接必须使用 https：${link.url}`);
      }
      host = parsed.hostname;
    } catch {
      errors.push(`${id} 的合作链接不是合法 URL：${link.url}`);
      continue;
    }

    if (!allowedOutboundHosts.includes(host)) {
      errors.push(`${id} 的合作链接域名未在白名单内：${host}`);
    }
  }
}

function checkRenderedOutput() {
  const pages = [
    { name: reviewSection.page, html: renderReviewIndex(reviews) },
    { name: reviewSection.methodPage, html: renderMethodPage() },
    ...reviews.map((review) => ({ name: `reviews/${review.slug}.html`, html: renderReviewPage(review) }))
  ];

  for (const page of pages) {
    if (!page.html.includes(standardFooter)) {
      errors.push(`${page.name} 未包含 preflight 要求的统一页脚。`);
    }

    const expectsIndex = REVIEWS_PUBLISHED;
    const hasIndex = page.html.includes('name="robots" content="index,follow"');
    const hasNoIndex = page.html.includes('name="robots" content="noindex,follow"');
    if (expectsIndex && !hasIndex) {
      errors.push(`${page.name} 已发布但未声明 index,follow。`);
    }
    if (!expectsIndex && !hasNoIndex) {
      errors.push(`${page.name} 未发布时必须声明 noindex,follow。`);
    }

    if (page.html.includes('rel="sponsored noopener"') === false && page.html.includes("<a class=\"review-outbound-link\"")) {
      errors.push(`${page.name} 的商业链接缺少 rel="sponsored noopener"。`);
    }
  }
}
