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
const { compares } = require("../src/content/compare");
const { products } = require("../src/content/products");
const { toolsSeo } = require("../src/config/toolsSeo");
const { affiliateLinks } = require("../src/config/affiliateLinks");
const { publicRoutes } = require("../src/config/publicRoutes");
const { renderReviewIndex, renderReviewPage, renderComparePage, renderMethodPage } = require("../src/services/reviewRenderer");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const scenarioIds = new Set(reviewScenarios.map((scenario) => scenario.id));
const toolRoutes = new Set(toolsSeo.map((tool) => tool.route));
const errors = [];

// 产品库条数来源：飞书《云厂商推广产品信息汇总表》453（阿里云·云大使）+ 47（腾讯云 CPS·国内站）+ 10（腾讯云 CPS·国际站）。
const PRODUCT_LIBRARY_COUNT = 510;

/** 广告法极限词禁用清单：测评页面可见文本命中即失败。 */
const reviewBannedWords = ["最好", "最佳", "第一", "No.1", "最便宜", "最强", "顶级", "极致", "100%", "永久", "绝对", "唯一", "史上最"];

/** 敏感数字关联词：仅当同一行同时出现百分比数字时才报错，避免误报。 */
const sensitiveNumberKeywords = ["佣金", "返利", "封顶", "关联周期"];

// preflight.js 会逐页比对这段标准页脚，生成页面必须与之一致。
const standardFooter = '<footer class="site-footer"><span>© {{COPYRIGHT_YEAR}} {{SITE_NAME}}</span><a href="/privacy">隐私政策</a><a href="/disclaimer">免责声明</a><a href="/editorial-policy">内容方针</a><a href="/about">关于本站</a>{{ICP_BEIAN_HTML}}{{PUBLIC_SECURITY_BEIAN_HTML}}</footer>';

run();

function run() {
  checkPublishGate();
  checkReviews();
  checkCompares();
  checkRouteHygiene();
  checkProductLibrary();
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

    // 证据分级：isRealTest 是唯一真源，testedAt 的必填条件据此判定。
    if (typeof review?.isRealTest !== "boolean") {
      errors.push(`${id} 的 isRealTest 必须是布尔值（证据分级的唯一真源）。`);
    } else if (review.isRealTest) {
      if (!review.testedAt) {
        errors.push(`${id} 标记为自购实测（isRealTest=true），必须提供 testedAt 测试日期。`);
      }
      if (!contentType.canClaimTested) {
        errors.push(`${id} 标记为自购实测，但内容类型「${contentType.label}」不允许宣称实测。`);
      }
    } else if (review.testedAt) {
      errors.push(`${id} 未标记为自购实测（isRealTest=false），不得提供 testedAt 测试日期。`);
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

// 横向对比页契约：两个厂商、三组人群、必须含续费价维度、商业链接复用同一套校验。
function checkCompares() {
  const pairs = new Set();

  for (const compare of compares) {
    const id = compare?.pair || "(缺少 pair)";

    if (!slugPattern.test(String(compare?.pair || ""))) {
      errors.push(`对比页 pair 非法：${id}`);
    }
    if (pairs.has(compare?.pair)) {
      errors.push(`对比页 pair 重复：${id}`);
    }
    pairs.add(compare?.pair);

    for (const field of ["title", "description", "summary", "author", "publishedAt", "updatedAt"]) {
      if (!compare?.[field]) {
        errors.push(`对比页 ${id} 缺少必填字段：${field}`);
      }
    }

    // 证据分级：与详情页共用 isRealTest 语义，testedAt 的必填条件据此判定。
    if (typeof compare?.isRealTest !== "boolean") {
      errors.push(`对比页 ${id} 的 isRealTest 必须是布尔值（证据分级的唯一真源）。`);
    } else if (compare.isRealTest) {
      if (!compare.testedAt) {
        errors.push(`对比页 ${id} 标记为自购实测（isRealTest=true），必须提供 testedAt 测试日期。`);
      }
    } else if (compare.testedAt) {
      errors.push(`对比页 ${id} 未标记为自购实测（isRealTest=false），不得提供 testedAt 测试日期。`);
    }

    for (const field of ["publishedAt", "updatedAt", "testedAt", "priceCheckedAt"]) {
      const value = compare?.[field];
      if (value !== undefined && value !== null && !datePattern.test(String(value))) {
        errors.push(`对比页 ${id} 的 ${field} 必须是 YYYY-MM-DD：${value}`);
      }
    }

    if (datePattern.test(String(compare?.updatedAt || "")) && datePattern.test(String(compare?.publishedAt || ""))
      && compare.updatedAt < compare.publishedAt) {
      errors.push(`对比页 ${id} 的 updatedAt 早于 publishedAt。`);
    }
    if (datePattern.test(String(compare?.testedAt || "")) && datePattern.test(String(compare?.publishedAt || ""))
      && compare.testedAt > compare.publishedAt) {
      errors.push(`对比页 ${id} 的 testedAt 晚于 publishedAt。`);
    }

    const disclosure = reviewDisclosureStates[compare?.disclosure];
    if (!disclosure) {
      errors.push(`对比页 ${id} 的 disclosure 非法：${compare?.disclosure}`);
    }

    const vendors = compare?.vendors;
    if (!Array.isArray(vendors) || vendors.length !== 2) {
      errors.push(`对比页 ${id} 的 vendors 必须恰好 2 个。`);
    } else {
      for (const vendor of vendors) {
        if (!vendor?.key || !vendor?.name) {
          errors.push(`对比页 ${id} 的 vendors 每项必须有 key 与 name。`);
        }
      }
    }
    const vendorKeys = new Set((vendors || []).map((vendor) => vendor?.key));

    const groups = compare?.audienceGroups;
    if (!Array.isArray(groups) || groups.length !== 3) {
      errors.push(`对比页 ${id} 的 audienceGroups 必须恰好 3 组。`);
    }
    const groupIds = new Set();
    for (const group of groups || []) {
      if (!group?.id || !group?.label || !group?.description) {
        errors.push(`对比页 ${id} 的 audienceGroups 每项必须有 id、label 与 description。`);
      }
      if (groupIds.has(group?.id)) {
        errors.push(`对比页 ${id} 的人群 id 重复：${group?.id}`);
      }
      groupIds.add(group?.id);
    }

    const rows = compare?.rows;
    if (!Array.isArray(rows) || rows.length === 0) {
      errors.push(`对比页 ${id} 缺少 rows 对比行。`);
    } else {
      for (const row of rows) {
        if (!row?.dimension) {
          errors.push(`对比页 ${id} 的 rows 存在缺少 dimension 的行。`);
        }
        if (!Array.isArray(row?.values) || row.values.length !== 2) {
          errors.push(`对比页 ${id} 的行「${row?.dimension}」values 必须恰好 2 个。`);
        }
        for (const audience of row?.audiences || []) {
          if (!groupIds.has(audience)) {
            errors.push(`对比页 ${id} 的行「${row?.dimension}」引用了不存在的人群：${audience}`);
          }
        }
      }
      // 续费价是本栏目认定的核心决策字段，缺失即退化为只比首购价。
      if (!rows.some((row) => String(row?.dimension || "").includes("续费价"))) {
        errors.push(`对比页 ${id} 的对比行必须包含「第二年续费价」维度。`);
      }
    }

    const recommendations = compare?.recommendations;
    if (!Array.isArray(recommendations) || recommendations.length === 0) {
      errors.push(`对比页 ${id} 缺少 recommendations 分人群建议。`);
    } else {
      for (const item of recommendations) {
        if (!groupIds.has(item?.audience)) {
          errors.push(`对比页 ${id} 的建议引用了不存在的人群：${item?.audience}`);
        }
        if (!vendorKeys.has(item?.vendorKey)) {
          errors.push(`对比页 ${id} 的建议引用了不存在的厂商：${item?.vendorKey}`);
        }
        if (!item?.reason) {
          errors.push(`对比页 ${id} 的建议缺少 reason 说明。`);
        }
      }
    }

    if (!Array.isArray(compare?.faqs) || compare.faqs.length < 2) {
      errors.push(`对比页 ${id} 至少需要两条常见问题。`);
    }

    checkOutboundLinks(`对比页 ${id}`, compare, disclosure);
  }
}

// 商业链接数据契约：outboundLinks 每条只写 { key, label }，key 必须命中 affiliateLinks；
// affiliateLinks[key].url 的域名须在白名单内，且 status 为 active 才允许出现在已发布内容里。
// 旧的 outboundLinks[].url 写法已废弃，出现 url 字段即报错。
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
    if (link?.url !== undefined) {
      errors.push(`${id} 的 outboundLinks 已废弃 url 字段，请改用 affiliateLinks 的 key：${link.url}`);
    }
    if (!link?.key) {
      errors.push(`${id} 的 outboundLinks 缺少 key。`);
      continue;
    }
    if (!link?.label) {
      errors.push(`${id} 的 outboundLinks 缺少 label：${link.key}`);
      continue;
    }

    const affiliate = affiliateLinks[link.key];
    if (!affiliate) {
      errors.push(`${id} 的合作链接 key 未在 affiliateLinks 中登记：${link.key}`);
      continue;
    }

    let host = "";
    try {
      const parsed = new URL(affiliate.url);
      if (parsed.protocol !== "https:") {
        errors.push(`${id} 的合作链接 ${link.key} 必须使用 https：${affiliate.url}`);
      }
      host = parsed.hostname;
    } catch {
      errors.push(`${id} 的合作链接 ${link.key} 不是合法 URL：${affiliate.url}`);
      continue;
    }

    if (!allowedOutboundHosts.includes(host)) {
      errors.push(`${id} 的合作链接 ${link.key} 域名未在白名单内：${host}`);
    }

    if (affiliate.status !== "active") {
      errors.push(`${id} 的合作链接 ${link.key} 状态为 ${affiliate.status}，paused 表示推广位维护中，不得出现在已发布内容里。`);
    }
  }
}

// /go/ 是动态跳转路由（由跳转中间页处理），绝不能进公开路由表与 sitemap。
function checkRouteHygiene() {
  for (const route of publicRoutes.keys()) {
    if (route === "/go" || String(route).startsWith("/go/")) {
      errors.push(`公开路由表不得包含 /go/ 动态跳转路由：${route}`);
    }
  }
}

// 产品库完整性：条数固定、key 全局唯一、officialUrl 为 https 且域名命中白名单。
function checkProductLibrary() {
  if (products.length !== PRODUCT_LIBRARY_COUNT) {
    errors.push(`产品库条数应为 ${PRODUCT_LIBRARY_COUNT}，实际为 ${products.length}。`);
  }

  const keys = new Set();
  for (const product of products) {
    const id = product?.key || "(缺少 key)";

    if (!product?.key) {
      errors.push("产品库存在缺少 key 的条目。");
    } else if (keys.has(product.key)) {
      errors.push(`产品库 key 重复：${product.key}`);
    }
    keys.add(product?.key);

    let host = "";
    try {
      const parsed = new URL(product?.officialUrl);
      if (parsed.protocol !== "https:") {
        errors.push(`产品库 ${id} 的 officialUrl 必须使用 https：${product?.officialUrl}`);
      }
      host = parsed.hostname;
    } catch {
      errors.push(`产品库 ${id} 的 officialUrl 不是合法 URL：${product?.officialUrl}`);
      continue;
    }

    if (!allowedOutboundHosts.includes(host)) {
      errors.push(`产品库 ${id} 的 officialUrl 域名未在白名单内：${host}`);
    }
  }
}

function checkRenderedOutput() {
  const indexHtml = renderReviewIndex(reviews, compares);
  const pages = [
    { name: reviewSection.page, html: indexHtml },
    { name: reviewSection.methodPage, html: renderMethodPage() },
    ...reviews.map((review) => ({ name: `reviews/${review.slug}.html`, html: renderReviewPage(review) })),
    ...compares.map((compare) => ({ name: `reviews/compare/${compare.pair}.html`, html: renderComparePage(compare) }))
  ];

  // 对比页不得成为孤岛：栏目首页必须给出每一组对比的内链入口，否则它们只能靠 sitemap 被发现。
  for (const compare of compares) {
    const href = `href="${reviewSection.route}/compare/${compare.pair}"`;
    if (!indexHtml.includes(href)) {
      errors.push(`对比页 ${compare.pair} 没有从栏目首页获得内链入口（缺少 ${href}）。`);
    }
  }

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

    checkBannedWords(page);
    checkSensitiveNumbers(page);
  }
}

// 移除 script/style 内容与非可见部分，只保留页面可见文本，避免误报。
function visibleText(html) {
  return String(html)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, "");
}

// 广告法极限词扫描：命中即失败，并打印命中词与上下文。
function checkBannedWords(page) {
  const text = visibleText(page.html);
  for (const word of reviewBannedWords) {
    let index = text.indexOf(word);
    while (index !== -1) {
      const context = text.slice(Math.max(0, index - 20), index + word.length + 20).replace(/\s+/g, " ").trim();
      errors.push(`${page.name} 命中禁用词「${word}」：…${context}…`);
      index = text.indexOf(word, index + word.length);
    }
  }
}

// 敏感数字检测：仅当同一行同时出现百分比数字与佣金/返利/封顶/关联周期时才报错。
function checkSensitiveNumbers(page) {
  const lines = visibleText(page.html).split("\n");
  for (const line of lines) {
    if (!/\d+(?:\.\d+)?\s*[%％]/.test(line)) {
      continue;
    }
    const keyword = sensitiveNumberKeywords.find((word) => line.includes(word));
    if (keyword) {
      errors.push(`${page.name} 渲染出疑似敏感数字（同一行出现百分比与「${keyword}」）：${line.replace(/\s+/g, " ").trim()}`);
    }
  }
}
