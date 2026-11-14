const { reviews } = require("../content/reviews");
const { compares } = require("../content/compare");

/**
 * 骨架阶段发布开关。
 *
 * 关闭时：测评路由不会进入 publicRoutes，也就不会进入 sitemap，
 * server.js 也不会对外提供这些页面；generate-reviews 只做渲染与校验，不写 public/。
 * 开启前必须确保 A 阶段业务输入齐备、D 阶段有真实测试记录，并通过 scripts/check-reviews.js。
 * 开启后需重新执行 npm run sitemap 与全部门禁。
 */
const REVIEWS_PUBLISHED = true;

/**
 * 「今天」唯一真源：价格时效与大促有效期的共同基准。
 *
 * 全仓原本没有任何可变的今天来源，日期字段全是静态 YYYY-MM-DD，门禁只校验格式与先后关系。
 * 价格 90 天时效与大促有效期都需要「距今 N 天 / 是否在有效期内」的判断，因此在这里统一收口，
 * 不允许校验脚本各自取一次系统时间。
 *
 * 注意：取真实当前日期意味着 npm run check 是时间相关的——今天绿不代表三个月后绿，
 * 这是刻意的：价格与活动都有保鲜期，过期必须由人来复核并更新 priceCheckedAt。
 * TOOLSBAR_TODAY 只用于测试时注入固定基准日，生产与日常检查不要设置。
 */
function getToday() {
  const override = process.env.TOOLSBAR_TODAY;
  if (/^\d{4}-\d{2}-\d{2}$/.test(override || "")) {
    return override;
  }
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

/** 价格与条款核对结果的时效上限（天）。超过即门禁失败，强制人工复核后更新 priceCheckedAt。 */
const PRICE_FRESHNESS_DAYS = 90;

/** 距基准日已过多少天；日期非法时返回 null，由调用方按格式错误处理。 */
function getDateAgeInDays(dateString, today = getToday()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateString || ""))) {
    return null;
  }
  const from = Date.parse(`${dateString}T00:00:00Z`);
  const to = Date.parse(`${today}T00:00:00Z`);
  return Math.round((to - from) / 86400000);
}

/** 价格核对是否已超期。返回 true 即门禁失败。 */
function isPriceCheckStale(dateString, today = getToday()) {
  const age = getDateAgeInDays(dateString, today);
  return age !== null && age > PRICE_FRESHNESS_DAYS;
}

/** 大促是否在有效期内（含首尾当天）。过期或未开始都不渲染，避免上线后留下失效入口。 */
function isPromoActive(promo, today = getToday()) {
  const startsAt = String(promo?.startsAt || "");
  const endsAt = String(promo?.endsAt || "");
  return startsAt <= today && today <= endsAt;
}

const reviewSection = {
  navLabel: "选型测评",
  route: "/reviews",
  page: "reviews.html",
  eyebrow: "选型测评",
  // SEO-01：本栏目没有任何自购实测内容（isRealTest 均为 false），
  // 因此 h1 / summary / description 一律不得出现「实测」「真实测试记录」，
  // 也不得把 testedAt（对全站条目都是禁止字段）包装成「测试日期」对外承诺。
  // 换掉的替代措辞是公开口径里真实存在的三件事：资料来源、适用边界、价格核对时间。
  h1: "按公开资料比较建站与网络服务",
  summary: "围绕建站云服务，公开资料来源、适用边界、价格核对时间和合作披露，帮助读者自行判断是否适合。",
  // SEO-01：站名走 {{SITE_NAME}} 占位符，不硬编码；原「单品实测」与「测试日期」已删除。
  description: "实用工具吧选型测评栏目，围绕建站云服务的公开资料来源、适用边界、价格核对时间与商业合作披露，提供轻量应用服务器、云服务器、对象存储、AI 建站等产品的选型指南、横向对比与成本说明，帮助站长和开发者在选购前把口径核对清楚。栏目内容免费阅读，每篇测评都会标注资料核对时间与合作披露，结论边界逐篇说明，方便交叉核对。",
  methodRoute: "/reviews/method",
  methodPage: "reviews/method.html",
  methodTitle: "测评方法与商业合作说明",
  bestRoute: "/reviews/best",
  bestPage: "reviews/best.html"
};

/** 栏目页面路由占用的 slug，测评内容不得使用。 */
const reservedReviewSlugs = ["method", "category", "compare", "guide", "best"];

/**
 * SEO-02：测评 URL 命名规范。核心约定是「已上线的 URL 一律不变」——URL 是外链契约，
 * 改名或删除等于制造死链，因此新增内容只能沿用既有形态。
 *
 * 1. 详情页 /reviews/<vendor>-<product>
 *    前缀用厂商完整英文名，产品段用官方英文名（swas / lighthouse / ecs / cvm）。
 *    刻意不照抄 products.js 的 vendor 与 affiliateLinks 的 key 前缀：那里的 tencent-cn 是
 *    国内站渠道代号，照抄会写出 /reviews/tencent-cn-cvm，与既有的
 *    /reviews/tencent-cloud-lighthouse 不成体系。
 * 2. 对比页 /reviews/<pair>，pair 含且只含一个 -vs-，两侧用可读短标识。
 *    现为 aliyun-swas-vs-tencent-lighthouse，两侧不强制等于详情页 slug——既有 URL 不动。
 * 3. 分类精选与场景的锚点 slug 是单段小写连字符，两者不得撞车（由 checkScenarios 校验）。
 * 4. 第 1、2、5 条的取值同时是「URL 登记表」，由 checkReviewUrlNaming 与内容源双向比对：
 *    登记了却不存在＝URL 消失，存在却未登记＝新 URL 未登记，两种情况都要人工确认。
 * 5. 跨厂商选型指南 /reviews/guide/<slug>。这类内容同时讨论多家厂商（例如「AI 建站 vs
 *    自建服务器」），挂任何单一厂商前缀都是虚假归属，因此单独成族、不带厂商前缀。
 *    家族由 slug 形态判定：带厂商前缀的走详情页，其余一律走指南族且必须已登记。
 */
const reviewUrlVendors = ["aliyun", "tencent-cloud"];

/**
 * 已规划、尚未上线的单品 slug。上线时必须逐字使用，避免同一产品出现两种拼法。
 *
 * 2026-10-01：原登记的 aliyun-ecs 与 tencent-cloud-cvm 已随本批详情页上线，
 * 按 checkReviewUrlNaming 的要求从规划清单移除（留着会让后续误以为还能改拼法）。
 * 当前没有待上线的规划 slug。
 */
const plannedReviewSlugs = [];

/**
 * URL 登记表。新增或删除已发布 URL 时同步更新，让每一次 URL 变动都显式可审。
 *
 * 2026-11-14 精简：Google 侧 72 条「已发现-尚未编入索引」里大量是内容同质、
 * 无第一手证据的测评页；为降低低质页面占比，下线 5 篇单品页与 1 篇跨厂商指南，
 * 仅保留 6 篇云基础设施单品 + 3 个对比页 + 1 篇路线指南。下线 URL 的 301 去向
 * 见 reviewRetiredRedirects。
 */
const reviewUrlRegistry = {
  detail: [
    "aliyun-ecs",
    "aliyun-oss",
    "aliyun-swas",
    "tencent-cloud-cos",
    "tencent-cloud-cvm",
    "tencent-cloud-lighthouse"
  ],
  guide: ["lightweight-server-or-cloud-server"],
  compare: ["aliyun-ecs-vs-tencent-cvm", "aliyun-oss-vs-tencent-cos", "aliyun-swas-vs-tencent-lighthouse"]
};

/**
 * 已下线测评 URL 的永久跳转表。
 *
 * 本仓约定「已上线 URL 不再改拼法」，下线也不能留下 404，因此统一 301 到内容最接近
 * 的保留页：CDN 并入讨论回源与流量包的同厂对象存储指南，AI 建站单品并入分类精选
 * （该页的 site-building 排行仍覆盖这三款产品的价格与计费口径），跨厂商建站指南
 * 并入保留的路线指南。删条目时同步在本表登记，避免出现无去向的死链。
 */
const reviewRetiredRedirects = new Map([
  ["/reviews/aliyun-cdn", "/reviews/aliyun-oss"],
  ["/reviews/tencent-cloud-cdn", "/reviews/tencent-cloud-cos"],
  ["/reviews/aliyun-meoo-app-builder", "/reviews/best"],
  ["/reviews/aliyun-wanxiaozhi-site-builder", "/reviews/best"],
  ["/reviews/tencent-cloud-imageweb-site-builder", "/reviews/best"],
  ["/reviews/guide/ai-site-builder-vs-self-hosted-server", "/reviews/guide/lightweight-server-or-cloud-server"]
]);

/**
 * 详情内容的 URL 家族：带厂商前缀的是单品/单厂商详情页，其余是跨厂商选型指南。
 * 路由表、生成器与门禁共用这三个函数，避免同一套规则在多处各写一遍而漂移。
 */
function getReviewUrlFamily(slug) {
  const value = String(slug || "");
  return reviewUrlVendors.some((prefix) => value.startsWith(`${prefix}-`)) ? "detail" : "guide";
}

function getReviewPath(slug) {
  const value = String(slug || "");
  return getReviewUrlFamily(value) === "guide"
    ? `${reviewSection.route}/guide/${value}`
    : `${reviewSection.route}/${value}`;
}

/** 生成的静态文件路径，与 getReviewPath 必须一致，否则路由会指向不存在的文件。 */
function getReviewPageFile(slug) {
  const value = String(slug || "");
  return getReviewUrlFamily(value) === "guide"
    ? `reviews/guide/${value}.html`
    : `reviews/${value}.html`;
}

/**
 * 首期场景：建站云服务。按读者「遇到的问题」划分，而不是按站点身份划分。
 *
 * 原按身份划分的四个场景（个人博客、企业官网、小型应用、迁移网站）不再作为首页场景轴，
 * 其含义改由文章内的 suitableFor / notSuitableFor 人群措辞承载。
 * highlight 仅影响首页场景卡的强调样式，标在流量占比最高、最具代表性的场景上。
 */
const reviewScenarios = [
  { id: "troubleshooting", icon: "alert", label: "网站排障", description: "打不开、变慢、报错", tag: "先定位原因，再决定要不要换服务", highlight: true },
  { id: "migration", icon: "migrate", label: "迁移换机", description: "换服务商或升级配置", tag: "重点看续费价与迁移成本" },
  { id: "config-check", icon: "chart", label: "配置核对", description: "给现有配置做一次体检", tag: "对比同类方案是否够用、是否划算" },
  { id: "geo-decision", icon: "globe", label: "归属地判断", description: "服务器放国内还是海外", tag: "先看备案要求与访问速度" }
];

/**
 * 内容类型。
 * canClaimTested 为 false 的类型不得在标题、摘要中出现「实测」或以性能排名作结论。
 */
const reviewContentTypes = {
  "single-test": { label: "单品实测", canClaimTested: true },
  comparison: { label: "横向对比", canClaimTested: true },
  "selection-guide": { label: "选型指南", canClaimTested: false },
  "cost-note": { label: "成本说明", canClaimTested: false },
  "promo-special": { label: "大促专题", canClaimTested: false }
};

/** 合作披露状态。含购买方式的页面必须使用带「广告」字样的披露文案。 */
const reviewDisclosureStates = {
  none: { label: "无商业合作", isCommercial: false, notice: "" },
  affiliate: {
    label: "含推广链接",
    isCommercial: true,
    notice: "广告：本文包含推广链接，我们可能因此获得佣金。结论不受佣金影响。"
  },
  sponsored: {
    label: "赞助内容",
    isCommercial: true,
    notice: "广告：本文为赞助内容，赞助方不得修改结论或删除缺点。"
  }
};

/** 公开测评维度，用于横向对比与单品实测的证据组织。 */
const reviewDimensions = [
  "部署难度",
  "稳定性",
  "网络条件",
  "支持能力",
  "首年成本",
  "续费成本",
  "迁移与退出成本"
];

/**
 * 合作出站链接域名白名单，取自 src/content/products.js 中 513 条推广产品的官方链接去重结果。
 * 未命中白名单的商业链接会导致校验失败。
 * 其中 fuwu.taobao.com、meoo.com 非阿里云/腾讯云主域，来自汇总表原始数据，已人工确认来源。
 * www.tencentcloud.com 为腾讯云国际站域名：产品库的 tencent-intl_* 条目官方链接仍写主站
 * cloud.tencent.com，但国际站的推广链接落在国际站域名上，2026-09-30 人工确认后加入。
 */
const allowedOutboundHosts = [
  "agentone.console.aliyun.com",
  "ai.aliyun.com",
  "bailian.console.aliyun.com",
  "cloud.tencent.com",
  "common-buy.aliyun.com",
  "dianjin.biz.aliyun.com",
  "ecoa.console.aliyun.com",
  "ecs-buy.aliyun.com",
  "fuwu.taobao.com",
  "ga.console.aliyun.com",
  "gpdbnext.console.aliyun.com",
  "hbr.console.aliyun.com",
  "help.aliyun.com",
  "market.aliyun.com",
  "meoo.com",
  "ots.console.aliyun.com",
  "polardb-buy.aliyun.com",
  "rdsnext.console.aliyun.com",
  "starops.console.aliyun.com",
  "tongyi.aliyun.com",
  "wanwang.aliyun.com",
  "www.aliyun.com",
  "www.tencentcloud.com",
  "yundun.console.aliyun.com",
  "yundunnext.console.aliyun.com"
];

/** 栏目首页首屏，文案取自设计稿。 */
const reviewHero = {
  eyebrow: "选型测评 · 建站云服务",
  titleLead: "准备建站？",
  titleAccent: "先找合适的云服务",
  summary: "从你的建站场景出发，帮你快速找到合适的云服务方案，避免盲目选购，少走弯路。",
  notice: "部分内容含推广链接／广告，测试标准公开。",
  noticeLinkLabel: "了解详情",
  // REV-04：合规提示里的「了解详情」指向方法页，读起来更像是广告披露说明；
  // 这里给方法页一个独立、明确的入口，让「我们怎么测评」在首屏就能被看到。
  methodEntryLabel: "我们如何测评",
  note: "让建站更简单，从合适的云服务开始！"
};

/** 三步决策，用于栏目首页说明读者路径。chips 必须指向真实存在的工具路由。 */
// SEO-01：原文写「再看实测数据与总成本」——站点没有实测数据，改为公开的计费口径。
const reviewStepsIntro = "先从你遇到的问题入手，再看公开的计费口径与总成本，帮你做出更合适的选择。";

const reviewDecisionSteps = [
  {
    step: "01",
    icon: "checklist",
    title: "定位问题",
    description: "判断属于排障、迁移、配置核对还是归属地问题，确定该看哪一类服务。",
    chipsLabel: "先用免费工具把问题定位清楚",
    chips: [
      { label: "DNS 查询", route: "/tools/dns-lookup" },
      { label: "HTTP 状态查询", route: "/tools/http-headers" },
      { label: "SSL 证书查询", route: "/tools/ssl-certificate" }
    ]
  },
  {
    step: "02",
    icon: "chart",
    title: "逐项对比",
    description: "把同类服务的官方口径并排放，重点看规格、计费方式与第二年的续费价。",
    chipsLabel: "打好建站基础，先做好这些检测",
    chips: [
      { label: "网站综合诊断", route: "/tools/site-check" },
      { label: "DNS 查询", route: "/tools/dns-lookup" },
      { label: "HTTP 状态查询", route: "/tools/http-headers" }
    ]
  },
  {
    step: "03",
    icon: "calculator",
    title: "核算总成本",
    description: "把首购价、续费价与迁移成本放在一起算，不要只看首年。",
    chipsLabel: "上线前别忘了这些重要配置",
    chips: [
      { label: "SSL 证书查询", route: "/tools/ssl-certificate" },
      { label: "域名查询", route: "/tools/domain-lookup" }
    ]
  }
];

/**
 * 证据分级。isRealTest 是唯一真源，驱动详情页与列表页的分级标识。
 * 分级属于编辑可信度说明，与商业披露（reviewDisclosureStates）互相独立：
 * 无论文章是否含推广链接，分级标识都必须显示。
 */
const reviewGrades = {
  realTest: {
    id: "real-test",
    label: "L1 · 自购实例实测",
    description: "本文结论来自我们自购实例的实际测试记录。"
  },
  measured: {
    id: "measured",
    label: "L1 · 账号实操实测",
    description: "结论含本站真实账号内的控制台实操（试用资源包开通、状态与计量观察）与公开端点网络测量，并标注核对日期；未付费购买实例，计费扣减、配额与上传下载性能未经实测。"
  },
  curated: {
    id: "curated",
    label: "L2 · 官方文档核对",
    description: "结论逐项对应服务商官方产品页、计费文档或帮助文档，并在证据表标注来源与核对日期；未做实例性能压测，性能类表述只复述官方公开口径。"
  }
};

/** 按 isRealTest 取分级配置，取不到时按 curated 处理，避免渲染出空标识。 */
function getReviewGrade(isRealTest, measuredScope) {
  if (isRealTest === true) {
    return reviewGrades.realTest;
  }
  if (measuredScope) {
    return reviewGrades.measured;
  }
  return reviewGrades.curated;
}

/**
 * 详情页固定文案。这些是不随文章变化的方法说明与区块标题，
 * 与具体测评数据的商业结论无关，因此放在配置层。
 */
const reviewDetailCopy = {
  keyPointsTitle: "30 秒结论",
  keyPointsSub: "先看结论，再看详细分析。",
  audienceTitle: "适用与不适用",
  audienceSub: "先确认是否适合你的情况，再决定是否继续了解。",
  suitableTitle: "适合谁",
  notSuitableTitle: "可能不适合谁",
  scenarioListTitle: "按场景建议",
  conditionsTitle: "证据来源与限制",
  conditionsSub: "以下说明每条结论的证据来源、核对日期与适用边界。",
  alternativesTitle: "替代方案",
  alternativesSub: "如果上面的条件不符合，可以先了解这些方向。",
  faqTitle: "常见问题",
  faqSub: "关于这篇测评的来源、时效与结论边界。",
  tocTitle: "本文目录",
  scenarioTitle: "适合场景",
  scenarioSub: "快速了解哪种场景更适合你的需求。",
  relatedTitle: "相关内容",
  relatedReviewsTitle: "同类测评",
  relatedToolsTitle: "相关工具",
  ctaCaption: "打开官方页面，获取最新的配置与价格信息",
  ctaTip: "提示：以上为中立的选型分析，含推广链接。我们只推荐经过实际体验且认为适合的产品，不会影响你的购买决策。",
  gradeTitle: "内容来源说明",
  commissionNote: "通过本文链接购买，我们可能获得佣金。佣金不会影响结论，你的购买价格不变。返佣规则以各厂商官方后台最新规则为准。",
  noLinkNote: "本文不包含任何推广链接，也不从文中提及的产品获得佣金。"
};

/**
 * 横向对比页固定文案。与具体对比数据无关，因此放在配置层。
 * 佣金声明、按钮说明、分级标题直接复用 reviewDetailCopy，避免同一句话维护两处。
 */
const reviewCompareCopy = {
  eyebrow: "横向对比",
  listTitle: "横向对比",
  listSub: "两个厂商、同一套维度逐项比，重点看首年价与续费价的差异。",
  cardButton: "查看逐项对比 →",
  tableTitle: "逐项对比",
  tableCaption: "统一条件下的逐项对比，维度下方的角标标示最关心该行的人群",
  legendTitle: "人群图例",
  recommendationTitle: "分人群建议",
  recommendationSub: "同一组数据，不同人群的取舍不同。",
  faqTitle: "常见问题",
  faqSub: "关于这组对比的来源、时效与结论边界。",
  priceNote: "价格与条款以服务商页面为准。"
};

/**
 * 列表页与首页精选的编辑排序权重（方案决策 1，2026-10-01 落地）。
 *
 * 排序口径固定为「homePriority 升序 → updatedAt 倒序」：数值越小越靠前。
 * 品类档位：云服务器 = 1，对象存储/CDN = 2，AI 建站 = 3。
 * 未标注 homePriority 的条目按 defaultHomePriority（2）处理，旧条目不回填也能继续渲染。
 *
 * 刻意不以返佣比例或任何合作金额参与排序——佣金不影响结论（见 reviewDisclosureStates）。
 */
const homePriorityValues = [1, 2, 3];
const defaultHomePriority = 2;

/**
 * 测评品类（ART-02 显式化）。
 *
 * 在此之前「品类」只隐含在 homePriority 档位里（云服务器 = 1 / 对象存储·CDN = 2 /
 * AI 建站 = 3），但 homePriority 是编辑排序权重，不该兼职表达品类——两篇同品类文章
 * 完全可能因为编辑排期拿到不同权重。这里把它拆成独立字段，供 relatedReviews 判定
 * 「同品类」，排序继续只看 homePriority。
 *
 * 云服务器与对象存储/CDN 合为「云基础设施」：两者同属基础设施选型族，且当前站点
 * 对象存储只有 1 篇对比，不合并就无法满足 relatedReviews 的「≥2 篇同品类」要求。
 */
const reviewCategories = [
  {
    id: "cloud-infrastructure",
    label: "云基础设施",
    description: "云服务器、对象存储与 CDN 等基础设施的选型与成本核对。"
  },
  {
    id: "ai-site-builder",
    label: "AI 建站",
    description: "面向非技术用户的 AI 建站与小程序生成服务。"
  }
];
const reviewCategoryIds = reviewCategories.map((category) => category.id);

/**
 * 分类排行页固定文案。
 *
 * 排行页的「客观感」风险最高：Top 3 天然带比较暗示，而我们的证据可能只是资料整理级。
 * 因此口径固定为「本类精选 N 款 + 显式公开评选维度」，禁用词清单里的「第一 / 最佳 / 最强」不得出现。
 *
 * 2026-10-01 起本页同时承载两块内容（决策 2 方案 B）：先「按场景推荐」，再「分类精选」，
 * 因此 eyebrow / h1 / title 都要覆盖两类，不能再只写「分类精选」。
 */
const reviewBestCopy = {
  eyebrow: "云服务器推荐",
  titleLead: "按场景选，",
  titleAccent: "再看本类精选",
  summary: "先用场景定位方向，再看每个分类里精选的 2–3 款，并公开我们据以取舍的维度。入选是编辑判断，不是自动排序，也不代表同类里没有更合适的产品。",
  scenarioTitle: "按场景推荐",
  scenarioSub: "先说清你要做的事，再给方向；每个场景列 2–3 款，价格口径与核对时间公开。",
  listTitle: "本类精选",
  criteriaTitle: "本类评选维度",
  criteriaSub: "以下维度全部公开，取舍依据可以逐条核对。",
  itemLinkCaption: "打开官方页面，获取最新的配置与价格信息",
  priceNote: "价格与条款以服务商页面为准。",
  methodEntryLabel: "查看评选标准与商业合作说明 →",
  indexEntryLabel: "查看分类精选 →",
  emptyNote: "分类精选尚在准备中。在完成合作资源核对与价格复核之前，本页不会列出任何条目。"
};

/**
 * REV-06：栏目首页「精选测评」区的分组文案，按 URL 家族分两组。
 *
 * 全站测评的 contentType 都是 selection-guide，卡片 eyebrow 因此渲染成同一个「选型指南」，
 * 单厂商详情与跨厂商指南在列表页无法靠标签区分。分组标题补上这个区分：
 * 厂商测评＝一家厂商的产品口径，跨厂商选型指南＝同时涉及多家厂商的路线选择。
 * 组标题随内容自动显隐（无内容的组不渲染），因此这里只放文案，不放数量。
 */
const reviewFeaturedGroups = {
  detail: {
    title: "厂商测评",
    description: "单家厂商的产品口径：计费方式、规格档位与续费价逐项说明。"
  },
  guide: {
    title: "跨厂商选型指南",
    description: "同时涉及多家厂商的路线问题，例如该用 AI 建站还是自建服务器。"
  }
};

/**
 * 首页选型测评区固定文案。
 * REVIEWS_PUBLISHED 为 false 时该区渲染为空字符串，不产生任何 /reviews 链接。
 */
const reviewHomeCopy = {
  eyebrow: "选型测评",
  title: "建站云服务怎么选",
  summary: "从建站场景出发，公开测试条件、价格核对时间与合作披露，帮你判断哪一类方案更合适。",
  moreLabel: "查看全部选型测评 →",
  bestLinkLabel: "分类精选 →",
  promoLabel: "广告",
  promoMoreLabel: "查看活动说明 →"
};

/** 详情页「证据来源与限制」的四格方法说明。第 3 格按证据分级区分描述。 */
function getReviewConditionPanels(isRealTest, measuredScope) {
  let testingMethod = "逐项对照服务商官方产品页、计费文档与帮助文档，在证据表标注来源与核对日期；未做实例性能压测，性能类表述只复述官方公开口径。";
  if (isRealTest === true) {
    testingMethod = "基于自购实例的实际测试记录、产品文档与实际使用体验的对比分析。";
  } else if (measuredScope) {
    testingMethod = "逐项对照服务商官方产品页、计费文档与帮助文档，并在真实账号内完成控制台实操（试用资源包开通、状态与计量出数观察）与公开端点网络测量，逐条标注来源与核对日期；未做实例性能压测，未验证计费扣减、配额与上传下载性能。";
  }
  return [
    { icon: "package", title: "适用场景", description: "典型的个人博客、企业官网与小型应用场景。" },
    { icon: "chart", title: "对比维度", description: `${reviewDimensions.join("、")}。` },
    { icon: "doc", title: "证据来源", description: testingMethod },
    { icon: "shield", title: "结论边界", description: "只覆盖证据表记录的口径，未列出的指标不做推断；实际体验可能因配置与使用场景而异。" }
  ];
}

/** 首页底部主行动入口。目标为栏目内的精选测评区，不新增路由。 */
const reviewCta = {
  label: "查看建站云服务测评",
  caption: "从真实场景出发，帮你找到更合适的方案"
};

/** 首页底部信任说明，静态文案。 */
const reviewTrustPoints = [
  { icon: "shield", title: "按真实建站场景整理", description: "不夸大宣传，关注实际问题与解决思路" },
  { icon: "toolbox", title: "工具 + 测评 + 指南，一站式决策", description: "从需求到选购，路径清晰" },
  { icon: "audience", title: "面向站长、开发者与企业用户", description: "适用于各类网站与业务场景" }
];

function getReviewRoutes() {
  const routes = new Map();
  if (!REVIEWS_PUBLISHED) {
    return routes;
  }

  routes.set(reviewSection.route, reviewSection.page);
  routes.set(reviewSection.methodRoute, reviewSection.methodPage);
  routes.set(reviewSection.bestRoute, reviewSection.bestPage);
  for (const review of reviews) {
    routes.set(getReviewPath(review.slug), getReviewPageFile(review.slug));
  }
  for (const compare of compares) {
    routes.set(`${reviewSection.route}/compare/${compare.pair}`, `reviews/compare/${compare.pair}.html`);
  }

  return routes;
}

module.exports = {
  REVIEWS_PUBLISHED,
  PRICE_FRESHNESS_DAYS,
  getToday,
  getDateAgeInDays,
  isPriceCheckStale,
  isPromoActive,
  reviewSection,
  reviewHero,
  reviewDetailCopy,
  reviewCompareCopy,
  reviewBestCopy,
  reviewHomeCopy,
  homePriorityValues,
  defaultHomePriority,
  reviewCategories,
  reviewCategoryIds,
  reviewGrades,
  getReviewGrade,
  getReviewConditionPanels,
  reviewStepsIntro,
  reviewCta,
  reviewTrustPoints,
  reservedReviewSlugs,
  reviewUrlVendors,
  plannedReviewSlugs,
  reviewUrlRegistry,
  reviewRetiredRedirects,
  getReviewUrlFamily,
  getReviewPath,
  getReviewPageFile,
  reviewFeaturedGroups,
  reviewScenarios,
  reviewContentTypes,
  reviewDisclosureStates,
  reviewDimensions,
  allowedOutboundHosts,
  reviewDecisionSteps,
  getReviewRoutes
};
