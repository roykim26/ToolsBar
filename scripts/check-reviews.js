const fs = require("node:fs");
const path = require("node:path");

const {
  REVIEWS_PUBLISHED,
  PRICE_FRESHNESS_DAYS,
  reviewSection,
  reservedReviewSlugs,
  reviewUrlVendors,
  plannedReviewSlugs,
  reviewUrlRegistry,
  getReviewUrlFamily,
  getReviewPath,
  getReviewPageFile,
  reviewFeaturedGroups,
  reviewHero,
  reviewStepsIntro,
  reviewDecisionSteps,
  reviewTrustPoints,
  reviewCta,
  reviewScenarios,
  reviewContentTypes,
  reviewDisclosureStates,
  reviewCategoryIds,
  homePriorityValues,
  allowedOutboundHosts,
  getToday,
  getDateAgeInDays,
  isPriceCheckStale
} = require("../src/config/reviews");
const { reviews } = require("../src/content/reviews");
const { compares } = require("../src/content/compare");
const { rankings } = require("../src/content/rankings");
const { scenarios } = require("../src/content/scenarios");
const { promos } = require("../src/content/promos");
const { products } = require("../src/content/products");
const { toolsSeo } = require("../src/config/toolsSeo");
const { affiliateLinks } = require("../src/config/affiliateLinks");
const { publicRoutes } = require("../src/config/publicRoutes");
const { renderReviewIndex, renderReviewPage, renderComparePage, renderBestPage, renderMethodPage, renderHomeReviewSection } = require("../src/services/reviewRenderer");

const root = path.join(__dirname, "..");
const publicDir = path.join(root, "public");

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;
const scenarioIds = new Set(reviewScenarios.map((scenario) => scenario.id));
const toolRoutes = new Set(toolsSeo.map((tool) => tool.route));
const errors = [];

// 产品库条数来源：飞书《云厂商推广产品信息汇总表》455（阿里云·云大使）+ 48（腾讯云 CPS·国内站）+ 10（腾讯云 CPS·国际站）。
const PRODUCT_LIBRARY_COUNT = 513;

/** ART-01 链接密度下限：每篇已发布详情页至少 3 处商业链接。 */
const LINK_DENSITY_MIN = 3;

/**
 * 计划书 §4 checkHomeCardMix：首页精选卡片的张数与品类配比。
 * 下限 3 张是版面要求（渲染器当前取前 3 张）；上限 4 张留给在效大促卡
 * （renderHomeReviewSection 在 promos 命中 isPromoActive 时会额外渲染一张）。
 */
const HOME_CARD_MIN = 3;
const HOME_CARD_MAX = 4;

/**
 * 计划书原文是「云服务器类 ≥50%」。本数据模型没有独立的「云服务器」标识，
 * 最接近的现成字段是 category 的 cloud-infrastructure——其 label 为「云基础设施」，
 * 按 src/config/reviews.js 的 reviewCategories 注释，对象存储/CDN 与云服务器合为一族。
 * 这里沿用 category 判定，不为门禁再造一个与它平行的品类字段；代价是口径比计划书略宽，
 * 对象存储/CDN 卡片同样计入分子。若将来要按更窄的口径卡，应先拆分品类再收紧比例。
 */
const HOME_CARD_CLOUD_CATEGORY = "cloud-infrastructure";
const HOME_CARD_CLOUD_MIN_SHARE = 0.5;

/** 广告法极限词禁用清单：测评页面可见文本命中即失败。 */
const reviewBannedWords = ["最好", "最佳", "第一", "No.1", "最便宜", "最强", "顶级", "极致", "100%", "永久", "绝对", "唯一", "史上最"];

/** 敏感数字关联词：仅当同一行同时出现百分比数字时才报错，避免误报。 */
const sensitiveNumberKeywords = ["佣金", "返利", "封顶", "关联周期"];

/**
 * SEO-01：栏目文案里断言「本站做过第一手测试」的说法。
 *
 * checkReviews 里已有一条同口径的「实测」扫描，但它只覆盖测评条目的字段，
 * 管不到栏目自身的配置项——三步说明、信任点和 meta 描述曾经分别写着
 * 「再看实测数据」「实测对比」「基于真实场景的测试」，而全站条目 isRealTest 均为 false。
 * 因此这里可以按模式直查，包括裸的「实测」二字：字段清单只收「声称」类文案，
 * 免责说明（如条目字段里的「未做自购实测」）不在清单内，不会被误伤。
 */
const listPageTestClaims = [
  { pattern: /实测/, label: "实测" },
  // 「基于真实场景的测试」这类说法不是连续短语，逐字查「实测」也查不到，必须用模式。
  { pattern: /真实[^，。；]{0,8}测试/, label: "真实……测试" },
  { pattern: /测试日期/, label: "测试日期" },
  { pattern: /自购/, label: "自购" },
  { pattern: /第一手/, label: "第一手" }
];

// preflight.js 会逐页比对这段标准页脚，生成页面必须与之一致。
// TOOL-02：末尾三条是测评栏目导流入口，改这里必须同步 preflight.js 的同名字面量
// 以及 scripts/generate-articles.js、scripts/repair-tool-pages.js、
// src/services/reviewRenderer.js、scripts/templates/tool-page.html 与全部 public/*.html。
const standardFooter = '<footer class="site-footer"><span>© {{COPYRIGHT_YEAR}} {{SITE_NAME}}</span><a href="/privacy">隐私政策</a><a href="/disclaimer">免责声明</a><a href="/editorial-policy">内容方针</a><a href="/about">关于本站</a><a href="/reviews">选型测评</a><a href="/reviews/best">分类精选</a><a href="/reviews/method">测评方法</a>{{ICP_BEIAN_HTML}}{{PUBLIC_SECURITY_BEIAN_HTML}}</footer>';

run();

function run() {
  checkPublishGate();
  checkFooterReviewLinks();
  checkReviews();
  checkListPageCopy();
  checkReviewUrlNaming();
  checkCompares();
  checkRelatedReviews();
  checkRankings();
  checkScenarios();
  checkPromos();
  checkPriceFreshness();
  checkHomeReviewSection();
  checkHomeCardMix();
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
  console.log(`Review module check passed: ${reviews.length} review(s), ${compares.length} compare pair(s), ${rankings.length} ranking category(ies), ${scenarios.length} scenario(s), ${promos.length} promo(s), ${state}.`);
}

/**
 * TOOL-02：页脚导流入口与发布开关必须一致。
 *
 * 页脚是全站共有的内链位，这三条链接把每个页面都指向测评栏目。
 * 关掉 REVIEWS_PUBLISHED 却不撤链接，等于把全站页脚变成 404 入口——
 * checkPublishGate 只管路由与产物，管不到页脚字面量，所以单独在这里兜住。
 */
function checkFooterReviewLinks() {
  for (const route of [reviewSection.route, reviewSection.bestRoute, reviewSection.methodRoute]) {
    const present = standardFooter.includes(`href="${route}"`);
    if (present !== REVIEWS_PUBLISHED) {
      errors.push(
        REVIEWS_PUBLISHED
          ? `全站页脚缺少测评导流入口：${route}`
          : `REVIEWS_PUBLISHED 为 false，页脚不得保留测评入口，否则全站指向 404：${route}`
      );
    }
  }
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

    // 未发布时公开路由表也不得出现任何测评路由：否则 sitemap 会收录尚未上线的页面。
    const leakedRoutes = [...publicRoutes.keys()].filter((route) => route === reviewSection.route || route.startsWith(`${reviewSection.route}/`));
    if (leakedRoutes.length > 0) {
      errors.push(`REVIEWS_PUBLISHED 为 false，但公开路由表已注册测评路由：${leakedRoutes.join(", ")}`);
    }
  }
}

/**
 * SEO-01：栏目首页的配置文案不得宣称第一手测试。
 *
 * 逐字段扫描而不是扫渲染后的 HTML：这样可以精确报出是哪个配置项在说谎，
 * 也不会误伤免责说明（那些文案在条目字段里，不在本函数的字段清单中）。
 */
function checkListPageCopy() {
  const fields = [
    ["reviewSection.h1", reviewSection.h1],
    ["reviewSection.summary", reviewSection.summary],
    ["reviewSection.description", reviewSection.description],
    ["reviewHero.summary", reviewHero.summary],
    ["reviewHero.notice", reviewHero.notice],
    ["reviewStepsIntro", reviewStepsIntro],
    ["reviewCta.caption", reviewCta.caption]
  ];
  reviewDecisionSteps.forEach((step, index) => {
    fields.push([`reviewDecisionSteps[${index}].title`, step?.title]);
    fields.push([`reviewDecisionSteps[${index}].description`, step?.description]);
  });
  reviewTrustPoints.forEach((point, index) => {
    fields.push([`reviewTrustPoints[${index}].title`, point?.title]);
    fields.push([`reviewTrustPoints[${index}].description`, point?.description]);
  });
  for (const [family, copy] of Object.entries(reviewFeaturedGroups)) {
    fields.push([`reviewFeaturedGroups.${family}.title`, copy?.title]);
    fields.push([`reviewFeaturedGroups.${family}.description`, copy?.description]);
  }

  for (const [name, value] of fields) {
    const text = String(value || "");
    for (const claim of listPageTestClaims) {
      if (claim.pattern.test(text)) {
        errors.push(`${name} 用「${claim.label}」宣称第一手测试，但全站测评 isRealTest 均为 false：${text}`);
      }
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

    // 证据分级：isRealTest 仍是「自购实例实测」的唯一真源，testedAt 的必填条件据此判定；
    // measuredScope 只描述更窄的一手证据（如账号实操 + 公开端点实测），不改变 isRealTest 语义。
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

    checkHomePriority(id, review);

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

/**
 * SEO-02：URL 命名规范 + URL 登记表。
 *
 * 前两条断言的是「形态」（厂商前缀、-vs- 结构），错就会拦住新增内容；
 * 第三条比对的是「清单」，它才是防死链的关键——单看内容源，删掉一篇测评
 * 依然是合法数据，只有和登记表比对才能发现某个已发布 URL 消失了。
 */
function checkReviewUrlNaming() {
  // 家族由 slug 形态判定（见 getReviewUrlFamily）：带厂商前缀的是单品详情页，
  // 其余是跨厂商选型指南。两族的形态要求相反，必须分开校验，不能一把梭。
  const detailUrls = reviews
    .filter((review) => getReviewUrlFamily(review?.slug) === "detail")
    .map((review) => review.slug);
  const guideUrls = reviews
    .filter((review) => getReviewUrlFamily(review?.slug) === "guide")
    .map((review) => review.slug);

  for (const slug of [...detailUrls, ...plannedReviewSlugs]) {
    const id = String(slug || "(缺少 slug)");
    const vendor = reviewUrlVendors.find((prefix) => String(slug || "").startsWith(`${prefix}-`));
    if (!vendor) {
      errors.push(`URL 命名不符合规范，slug 必须以厂商前缀开头（${reviewUrlVendors.join(" / ")}）：${id}`);
    } else if (String(slug) === `${vendor}-`) {
      errors.push(`URL 命名不符合规范，slug 只有厂商前缀、缺少产品段：${id}`);
    }
  }

  for (const compare of compares) {
    const pair = String(compare?.pair || "");
    const sides = pair.split("-vs-");
    if (sides.length !== 2 || sides.some((side) => !side)) {
      errors.push(`URL 命名不符合规范，对比页 pair 必须形如 <左侧>-vs-<右侧>：${pair || "(缺少 pair)"}`);
    }
  }

  // 规划中的 slug 一旦上线就该从规划清单里删掉，留着会让后续实现误以为可以改拼法。
  for (const slug of plannedReviewSlugs) {
    if (detailUrls.includes(slug)) {
      errors.push(`已规划的 slug 已经上线，应从 plannedReviewSlugs 移除：${slug}`);
    }
    if (reservedReviewSlugs.includes(slug)) {
      errors.push(`已规划的 slug 与栏目保留路径冲突：${slug}`);
    }
  }

  // 指南族的形态要求就是「不带厂商前缀」——这正是它被判定为 guide 的依据，
  // 因此这里不需要再断言形态，只需保证它与登记表一致（双向比对见下方 inventory）。
  for (const slug of guideUrls) {
    if (reservedReviewSlugs.includes(slug)) {
      errors.push(`跨厂商选型指南 slug 与栏目保留路径冲突：${slug}`);
    }
  }

  const inventory = [
    ["测评详情页", detailUrls, reviewUrlRegistry.detail],
    ["跨厂商选型指南", guideUrls, reviewUrlRegistry.guide],
    ["横向对比页", compares.map((compare) => compare?.pair), reviewUrlRegistry.compare]
  ];

  for (const [label, current, registered] of inventory) {
    for (const url of registered) {
      if (!current.includes(url)) {
        errors.push(`${label} URL 已消失，会造成外链死链：${url}`);
      }
    }
    for (const url of current) {
      if (!registered.includes(url)) {
        errors.push(`${label} 新增了未登记的 URL，请同步 reviewUrlRegistry：${url}`);
      }
    }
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

    // 证据分级：与详情页共用 isRealTest 语义，testedAt 的必填条件据此判定；measuredScope 为更窄的一手证据标记。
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

    checkHomePriority(id, compare);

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

// 分类排行页契约：每类恰好 3 款、评选维度显式公开、条目一律含推广入口。
// 排行页最容易被写成绝对化导购，因此维度公开与条目数量都做成硬约束，而不是编辑自觉。
function checkRankings() {
  const slugs = new Set();
  const productKeys = new Set(products.map((product) => product.key));

  for (const ranking of rankings) {
    const id = ranking?.slug || "(缺少 slug)";

    if (!slugPattern.test(String(ranking?.slug || ""))) {
      errors.push(`排行分类 slug 非法：${id}`);
    }
    if (reservedReviewSlugs.includes(ranking?.slug)) {
      errors.push(`排行分类 slug 占用了栏目保留路径：${id}`);
    }
    if (slugs.has(ranking?.slug)) {
      errors.push(`排行分类 slug 重复：${id}`);
    }
    slugs.add(ranking?.slug);

    for (const field of ["label", "intro", "updatedAt", "priceCheckedAt"]) {
      if (!ranking?.[field]) {
        errors.push(`排行分类 ${id} 缺少必填字段：${field}`);
      }
    }
    for (const field of ["updatedAt", "priceCheckedAt"]) {
      const value = ranking?.[field];
      if (value && !datePattern.test(String(value))) {
        errors.push(`排行分类 ${id} 的 ${field} 必须是 YYYY-MM-DD：${value}`);
      }
    }

    if (!Array.isArray(ranking?.criteria) || ranking.criteria.length < 2) {
      errors.push(`排行分类 ${id} 至少需要两个公开的评选维度（criteria），否则退化为没有依据的推荐。`);
    }

    // 款数口径（2026-09-29 确认，见方案文档 §16.2 决策 1）：2–3 款。
    // 下限 2 是因为「精选」需要可比对象，1 款不成排行；上限 3 是为了不让分类退化成清单。
    const items = ranking?.items;
    if (!Array.isArray(items) || items.length < 2 || items.length > 3) {
      errors.push(`排行分类 ${id} 的 items 必须为 2–3 条，实际为 ${Array.isArray(items) ? items.length : "(非数组)"}。`);
      continue;
    }

    const usedKeys = new Set();
    for (const item of items) {
      const itemId = item?.productKey || "(缺少 productKey)";
      if (!item?.reason || !item?.priceNote) {
        errors.push(`排行分类 ${id} 的条目 ${itemId} 缺少 reason 或 priceNote。`);
      }
      if (!productKeys.has(item?.productKey)) {
        errors.push(`排行分类 ${id} 的 productKey 不在产品库中：${itemId}`);
      }
      if (usedKeys.has(item?.productKey)) {
        errors.push(`排行分类 ${id} 的 productKey 重复：${itemId}`);
      }
      usedKeys.add(item?.productKey);

      if (!item?.linkKey) {
        errors.push(`排行分类 ${id} 的条目 ${itemId} 缺少 linkKey（条目必须给出可核对的推广入口）。`);
        continue;
      }
      checkAffiliateLink(`排行分类 ${id} 的条目 ${itemId}`, item.linkKey);
    }
  }
}

// 场景推荐契约（决策 2 方案 B）：回答「这件事往哪个方向选」，因此不设 criteria——
// 场景的价值在匹配度而非打分，写评选维度会变成没有依据的排序。
// 其余校验与排行分类一致：条目数量、产品命中、推广入口。
function checkScenarios() {
  const slugs = new Set(rankings.map((ranking) => ranking?.slug));
  const productKeys = new Set(products.map((product) => product.key));

  if (scenarios.length < 4) {
    errors.push(`场景推荐至少需要 4 个场景，实际为 ${scenarios.length}——场景太少会退化成分类精选的复述。`);
  }

  for (const scenario of scenarios) {
    const id = scenario?.slug || "(缺少 slug)";

    if (!slugPattern.test(String(scenario?.slug || ""))) {
      errors.push(`场景 slug 非法：${id}`);
    }
    if (reservedReviewSlugs.includes(scenario?.slug)) {
      errors.push(`场景 slug 占用了栏目保留路径：${id}`);
    }
    // 场景与排行分类在同一页各自生成锚点，slug 撞车会让链接指向错误的区块。
    if (slugs.has(scenario?.slug)) {
      errors.push(`场景 slug 与排行分类或其他场景重复：${id}`);
    }
    slugs.add(scenario?.slug);

    for (const field of ["label", "description", "updatedAt", "priceCheckedAt"]) {
      if (!scenario?.[field]) {
        errors.push(`场景 ${id} 缺少必填字段：${field}`);
      }
    }
    for (const field of ["updatedAt", "priceCheckedAt"]) {
      const value = scenario?.[field];
      if (value && !datePattern.test(String(value))) {
        errors.push(`场景 ${id} 的 ${field} 必须是 YYYY-MM-DD：${value}`);
      }
    }

    const items = scenario?.items;
    if (!Array.isArray(items) || items.length < 2 || items.length > 3) {
      errors.push(`场景 ${id} 的 items 必须为 2–3 条，实际为 ${Array.isArray(items) ? items.length : "(非数组)"}。`);
      continue;
    }

    const usedKeys = new Set();
    for (const item of items) {
      const itemId = item?.productKey || "(缺少 productKey)";
      if (!item?.reason || !item?.priceNote) {
        errors.push(`场景 ${id} 的条目 ${itemId} 缺少 reason 或 priceNote。`);
      }
      if (!productKeys.has(item?.productKey)) {
        errors.push(`场景 ${id} 的 productKey 不在产品库中：${itemId}`);
      }
      if (usedKeys.has(item?.productKey)) {
        errors.push(`场景 ${id} 的 productKey 重复：${itemId}`);
      }
      usedKeys.add(item?.productKey);

      if (!item?.linkKey) {
        errors.push(`场景 ${id} 的条目 ${itemId} 缺少 linkKey（条目必须给出可核对的推广入口）。`);
        continue;
      }
      checkAffiliateLink(`场景 ${id} 的条目 ${itemId}`, item.linkKey);
    }
  }
}

/**
 * 编辑排序权重（决策 1）：选填，取值必须命中 homePriorityValues，缺省按 defaultHomePriority 处理。
 * 只校验取值合法性——排序只服务阅读顺序，不得由返佣比例等合作金额推导。
 */
function checkHomePriority(label, entry) {
  const value = entry?.homePriority;
  if (value === undefined) {
    return;
  }
  if (!homePriorityValues.includes(value)) {
    errors.push(`${label} 的 homePriority 非法（须为 ${homePriorityValues.join(" / ")}）：${value}`);
  }
}

// 大促专题位契约：有明确有效期、含购买方式、链接同样必须命中已登记的推广链接。
function checkPromos() {
  const ids = new Set();

  for (const promo of promos) {
    const id = promo?.id || "(缺少 id)";

    if (!slugPattern.test(String(promo?.id || ""))) {
      errors.push(`大促 id 非法：${id}`);
    }
    if (ids.has(promo?.id)) {
      errors.push(`大促 id 重复：${id}`);
    }
    ids.add(promo?.id);

    for (const field of ["title", "description", "startsAt", "endsAt", "priceCheckedAt"]) {
      if (!promo?.[field]) {
        errors.push(`大促 ${id} 缺少必填字段：${field}`);
      }
    }
    for (const field of ["startsAt", "endsAt", "priceCheckedAt"]) {
      const value = promo?.[field];
      if (value && !datePattern.test(String(value))) {
        errors.push(`大促 ${id} 的 ${field} 必须是 YYYY-MM-DD：${value}`);
      }
    }

    // 有效期必须是个正向区间，否则渲染层要么永不渲染，要么渲染出反直觉的时段。
    if (datePattern.test(String(promo?.startsAt || "")) && datePattern.test(String(promo?.endsAt || ""))
      && promo.endsAt < promo.startsAt) {
      errors.push(`大促 ${id} 的 endsAt 早于 startsAt。`);
    }

    const disclosure = reviewDisclosureStates[promo?.disclosure];
    if (!disclosure) {
      errors.push(`大促 ${id} 的 disclosure 非法：${promo?.disclosure}`);
    } else if (!disclosure.isCommercial) {
      errors.push(`大促 ${id} 含购买方式，disclosure 必须是 affiliate 或 sponsored。`);
    }

    const items = promo?.items;
    if (!Array.isArray(items) || items.length === 0) {
      errors.push(`大促 ${id} 至少需要一条 items。`);
      continue;
    }
    for (const item of items) {
      if (!item?.text || !item?.linkKey) {
        errors.push(`大促 ${id} 的 items 每项必须有 text 与 linkKey。`);
        continue;
      }
      checkAffiliateLink(`大促 ${id}`, item.linkKey);
    }
  }
}

/**
 * 价格时效：任何带 priceCheckedAt 的内容超过 PRICE_FRESHNESS_DAYS 即门禁失败。
 *
 * 静态产物不会自己过期，门禁是唯一能强制人工复核的机制；页面同时常显「价格与条款核对时间」，
 * 让读者能看到数字的保鲜期。getToday 是唯一真源，校验脚本不得各自取系统时间。
 */
function checkPriceFreshness() {
  const today = getToday();
  const sources = [
    ...reviews.map((item) => ({ id: `测评 ${item?.slug || "(缺少 slug)"}`, priceCheckedAt: item?.priceCheckedAt })),
    ...compares.map((item) => ({ id: `对比页 ${item?.pair || "(缺少 pair)"}`, priceCheckedAt: item?.priceCheckedAt })),
    ...rankings.map((item) => ({ id: `排行分类 ${item?.slug || "(缺少 slug)"}`, priceCheckedAt: item?.priceCheckedAt })),
    ...promos.map((item) => ({ id: `大促 ${item?.id || "(缺少 id)"}`, priceCheckedAt: item?.priceCheckedAt }))
  ];

  for (const source of sources) {
    if (!source.priceCheckedAt || !isPriceCheckStale(source.priceCheckedAt, today)) {
      continue;
    }
    const age = getDateAgeInDays(source.priceCheckedAt, today);
    errors.push(`${source.id} 的价格核对时间 ${source.priceCheckedAt} 距今 ${age} 天，已超过 ${PRICE_FRESHNESS_DAYS} 天上限：请复核价格与条款后更新 priceCheckedAt。`);
  }
}

// 首页标记区：标记必须存在；未发布时整页不得出现任何 /reviews 链接（骨架期它们全是死链）。
function checkHomeReviewSection() {
  const home = fs.readFileSync(path.join(publicDir, "index.html"), "utf8");

  for (const marker of ["<!-- HOME_REVIEWS_START -->", "<!-- HOME_REVIEWS_END -->"]) {
    if (!home.includes(marker)) {
      errors.push(`首页缺少测评标记：${marker}`);
    }
  }

  if (!REVIEWS_PUBLISHED) {
    const links = [...new Set([...home.matchAll(/href="(\/reviews[^"]*)"/g)].map((match) => match[1]))];
    if (links.length > 0) {
      errors.push(`REVIEWS_PUBLISHED 为 false，但首页出现了测评链接（骨架期是死链）：${links.join(", ")}`);
    }
  }
}

/**
 * 计划书 §4 checkHomeCardMix：首页精选卡片的张数与品类配比。
 *
 * 校验对象是渲染产物而不是数据源。「取前几张」是渲染器的决定（当前 slice(0, 3)），
 * 将来改排序或改条数都应该在这里暴露，所以从 HTML 里数卡片、再回内容源反查品类；
 * 数据源的排序函数 compareByEditorialPriority 由渲染器与门禁共用，不重复实现。
 */
function checkHomeCardMix() {
  const html = renderHomeReviewSection({ reviews, compares, rankings, promos });
  if (!html) {
    // 未发布或没有可渲染内容时首页区块本身不渲染，发布态由 checkHomeReviewSection 管。
    return;
  }

  const categoryByPath = new Map([
    ...reviews.map((review) => [getReviewPath(review.slug), review.category]),
    ...compares.map((compare) => [`${reviewSection.route}/compare/${compare.pair}`, compare.category])
  ]);

  // 卡片链接形如 /reviews/<slug>、/reviews/guide/<slug>、/reviews/compare/<pair>；
  // 同一区块里的栏目入口（/reviews、/reviews/best）与专题入口不在表内，自然被过滤掉。
  // 每张卡片的标题与按钮指向同一 URL，必须先按 URL 去重，否则一张卡会被数成两张。
  const cardPaths = [...new Set([...html.matchAll(/href="(\/reviews\/[^"#]+)"/g)].map((match) => match[1]))]
    .filter((path) => categoryByPath.has(path));

  if (cardPaths.length < HOME_CARD_MIN || cardPaths.length > HOME_CARD_MAX) {
    errors.push(`首页精选测评卡片应为 ${HOME_CARD_MIN}–${HOME_CARD_MAX} 张，实际 ${cardPaths.length} 张：${cardPaths.join(", ") || "(无)"}`);
    return;
  }

  const cloudCards = cardPaths.filter((path) => categoryByPath.get(path) === HOME_CARD_CLOUD_CATEGORY);
  if (cloudCards.length / cardPaths.length < HOME_CARD_CLOUD_MIN_SHARE) {
    errors.push(`首页精选测评卡片中云基础设施类只有 ${cloudCards.length}/${cardPaths.length}，低于计划要求的 ${HOME_CARD_CLOUD_MIN_SHARE * 100}%：${cardPaths.map((path) => `${path}(${categoryByPath.get(path)})`).join(", ")}`);
  }
}

// ART-01 链接密度：统计渲染后页面里 /go/ 商业链接的出现次数。
// 统计整页 HTML，因此测评页侧栏 CTA 与对比页文末 CTA 一并计入——这两处正是
// 计划书 §3.3 的第 4 个植入位「文末 CTA（已有）」。
function checkLinkDensity(name, html) {
  const count = [...String(html).matchAll(/href="\/go\//g)].length;
  if (count < LINK_DENSITY_MIN) {
    errors.push(`${name} 的商业链接只有 ${count} 处，低于每篇至少 ${LINK_DENSITY_MIN} 处的要求。`);
  }
}

// ART-02：详情页末尾必须真的渲染出「相关内容」区，且 relatedReviews 的每个标识都有对应链接。
// 数据层合格但渲染漏掉的话读者看不到互链，所以这里同时校验数据与产出。
function checkRelatedSectionRendered(page) {
  if (!page.html.includes("review-related") || !page.html.includes("reviewRelatedTitle")) {
    errors.push(`${page.name} 没有渲染「相关内容」区。`);
  }
  for (const key of page.relatedReviews || []) {
    if (!page.html.includes(`/${key}"`)) {
      errors.push(`${page.name} 的「相关内容」区缺少 ${key} 的链接。`);
    }
  }
}

// 相关测评互链（ART-02）：条目必须声明 category；relatedReviews 只能引用同品类、
// 真实存在、不含自身且不重复的详情页标识，且至少 2 篇（测评页用 slug，对比页用 pair）。
function checkRelatedReviews() {
  const entries = [
    ...reviews.map((review) => ({ id: `测评 ${review.slug}`, key: review.slug, category: review.category, relatedReviews: review.relatedReviews })),
    ...compares.map((compare) => ({ id: `对比 ${compare.pair}`, key: compare.pair, category: compare.category, relatedReviews: compare.relatedReviews }))
  ];
  const categoryByKey = new Map(entries.map((entry) => [entry.key, entry.category]));

  for (const entry of entries) {
    if (!reviewCategoryIds.includes(entry.category)) {
      errors.push(`${entry.id} 的 category 非法或缺失：${entry.category}`);
    }
    if (entry.relatedReviews === undefined) {
      continue;
    }
    if (!Array.isArray(entry.relatedReviews) || entry.relatedReviews.length < 2) {
      errors.push(`${entry.id} 的 relatedReviews 至少需要 2 篇同品类测评。`);
      continue;
    }
    if (new Set(entry.relatedReviews).size !== entry.relatedReviews.length) {
      errors.push(`${entry.id} 的 relatedReviews 存在重复项。`);
    }
    for (const key of entry.relatedReviews) {
      if (key === entry.key) {
        errors.push(`${entry.id} 的 relatedReviews 不能包含自身：${key}`);
      } else if (!categoryByKey.has(key)) {
        errors.push(`${entry.id} 的 relatedReviews 指向了不存在的测评或对比：${key}`);
      } else if (categoryByKey.get(key) !== entry.category) {
        errors.push(`${entry.id} 的 relatedReviews ${key} 的品类是 ${categoryByKey.get(key)}，与本文 ${entry.category} 不一致。`);
      }
    }
  }
}

// 商业链接数据契约：outboundLinks 每条写 { key, label }，对比页再带 vendorKey，
// key 必须命中 affiliateLinks；affiliateLinks[key].url 的域名须在白名单内，
// 且 status 为 active 才允许出现在已发布内容里。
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

    // 对比页的 vendorKey 必须登记：「分人群建议」靠它逐条挂对应厂商链接，
    // 缺了会静默不渲染入口（ART-01），因此这里按 vendors 是否存在区分测评页与对比页。
    if ((review?.vendors || []).length > 0) {
      if (!link.vendorKey) {
        errors.push(`${id} 的 outboundLinks ${link.key} 缺少 vendorKey，「分人群建议」需要它来挂对应厂商链接。`);
      } else if (!review.vendors.some((vendor) => vendor.key === link.vendorKey)) {
        errors.push(`${id} 的 outboundLinks ${link.key} 的 vendorKey 未在 vendors 中登记：${link.vendorKey}`);
      }
    }

    checkAffiliateLink(id, link.key);
  }
}

// 单个商业链接的校验：key 必须已登记、https、域名命中白名单、且状态为 active。
// 排行条目与大促条目没有 label 语义，直接复用这一段，避免同一套规则维护三份。
function checkAffiliateLink(id, key) {
  const affiliate = affiliateLinks[key];
  if (!affiliate) {
    errors.push(`${id} 的合作链接 key 未在 affiliateLinks 中登记：${key}`);
    return;
  }

  let host = "";
  try {
    const parsed = new URL(affiliate.url);
    if (parsed.protocol !== "https:") {
      errors.push(`${id} 的合作链接 ${key} 必须使用 https：${affiliate.url}`);
    }
    host = parsed.hostname;
  } catch {
    errors.push(`${id} 的合作链接 ${key} 不是合法 URL：${affiliate.url}`);
    return;
  }

  if (!allowedOutboundHosts.includes(host)) {
    errors.push(`${id} 的合作链接 ${key} 域名未在白名单内：${host}`);
  }

  if (affiliate.status !== "active") {
    errors.push(`${id} 的合作链接 ${key} 状态为 ${affiliate.status}，paused 表示推广位维护中，不得出现在已发布内容里。`);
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
  const indexHtml = renderReviewIndex(reviews, compares, rankings);
  const detailPages = [
    ...reviews.map((review) => ({ name: getReviewPageFile(review.slug), html: renderReviewPage(review), relatedReviews: review.relatedReviews })),
    ...compares.map((compare) => ({ name: `reviews/compare/${compare.pair}.html`, html: renderComparePage(compare), relatedReviews: compare.relatedReviews }))
  ];
  const bestPageHtml = renderBestPage(rankings, scenarios);
  const pages = [
    { name: reviewSection.page, html: indexHtml },
    { name: reviewSection.methodPage, html: renderMethodPage() },
    { name: reviewSection.bestPage, html: bestPageHtml },
    ...detailPages
  ];

  // ART-01 链接密度：详情页正文的商业链接不得少于 LINK_DENSITY_MIN 处。
  // 只统计详情页——列表页、方法页与排行页本来就不该堆购买入口。
  for (const page of detailPages) {
    checkLinkDensity(page.name, page.html);
    checkRelatedSectionRendered(page);
  }

  // 对比页不得成为孤岛：栏目首页必须给出每一组对比的内链入口，否则它们只能靠 sitemap 被发现。
  for (const compare of compares) {
    const href = `href="${reviewSection.route}/compare/${compare.pair}"`;
    if (!indexHtml.includes(href)) {
      errors.push(`对比页 ${compare.pair} 没有从栏目首页获得内链入口（缺少 ${href}）。`);
    }
  }

  // 跨厂商选型指南（/reviews/guide/<slug>）同样不得成为孤岛：
  // 它挂在精选测评区，与详情页共用卡片渲染，这里断言入口确实渲染出来了。
  for (const review of reviews) {
    if (getReviewUrlFamily(review.slug) !== "guide") continue;
    const href = `href="${getReviewPath(review.slug)}"`;
    if (!indexHtml.includes(href)) {
      errors.push(`选型指南 ${review.slug} 没有从栏目首页获得内链入口（缺少 ${href}）。`);
    }
  }

  // REV-06：精选测评区按内容类型分两组，组标题必须与内容同时存在——
  // 有内容却没标题，读者分不清单厂商测评与跨厂商指南；没内容却留着标题，等于指向空栏。
  for (const [family, copy] of [["detail", reviewFeaturedGroups.detail], ["guide", reviewFeaturedGroups.guide]]) {
    const items = reviews.filter((review) => getReviewUrlFamily(review.slug) === family);
    const titled = indexHtml.includes(`>${copy.title}<`);
    if (items.length > 0 && !titled) {
      errors.push(`精选测评区缺少「${copy.title}」组标题：该组有 ${items.length} 篇内容，读者无法与另一组区分。`);
    }
    if (items.length === 0 && titled) {
      errors.push(`精选测评区渲染了空的「${copy.title}」组标题，该组当前没有任何内容。`);
    }
  }

  // 分组顺序也固定：厂商测评在前、跨厂商指南收尾，详情卡片不得落到指南组标题之后。
  const guideGroupAt = indexHtml.indexOf(`>${reviewFeaturedGroups.guide.title}<`);
  if (guideGroupAt >= 0) {
    for (const review of reviews) {
      if (getReviewUrlFamily(review.slug) !== "detail") continue;
      if (indexHtml.indexOf(`href="${getReviewPath(review.slug)}"`) > guideGroupAt) {
        errors.push(`厂商测评 ${review.slug} 的卡片落在跨厂商选型指南分组之后，分组顺序被破坏。`);
      }
    }
  }

  // 排行页同理：有分类内容时，栏目首页必须给出入口。
  if (rankings.length > 0 && !indexHtml.includes(`href="${reviewSection.bestRoute}"`)) {
    errors.push(`排行页没有从栏目首页获得内链入口（缺少 href="${reviewSection.bestRoute}"）。`);
  }

  // 2026-10-02 场景条目价格去重：场景区不再整段重复价格，改为锚点引用分类精选。
  // 分类改名/删除或产品挪类会让引用变成死锚点，这里断言每个引用都命中真实分类区块。
  {
    const rankingSlugs = new Set(rankings.map((ranking) => ranking?.slug));
    const priceRefs = bestPageHtml.match(/<a class="review-best-price-ref" href="#([^"]+)"/g) || [];
    for (const ref of priceRefs) {
      const slug = ref.match(/href="#([^"]+)"/)[1];
      if (!rankingSlugs.has(slug)) {
        errors.push(`best 页场景条目的价格引用指向不存在的分类锚点：#${slug}（分类精选现有：${[...rankingSlugs].join("、") || "无"}）`);
      }
    }
  }

  // REV-04：方法页入口必须出现在栏目首页 Hero 区。合规提示里的「了解详情」也算一个入口，
  // 但那条链接读起来像广告披露说明，所以这里断言的是 Hero 区内独立的 .review-hero-method 入口。
  const heroHtml = indexHtml.slice(indexHtml.indexOf('class="review-hero"'), indexHtml.indexOf('class="review-scenarios"'));
  if (!heroHtml.includes(`class="review-hero-method"`) || !heroHtml.includes(`href="${reviewSection.methodRoute}"`)) {
    errors.push(`栏目首页 Hero 区没有方法页入口（缺少指向 ${reviewSection.methodRoute} 的 .review-hero-method 链接）。`);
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
