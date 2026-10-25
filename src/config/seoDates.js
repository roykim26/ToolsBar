const { articles } = require("../content/articles");
const { reviews } = require("../content/reviews");
const { compares } = require("../content/compare");
const { rankings } = require("../content/rankings");
const { getHomeUpdatedAt } = require("../content/changelog");
const { toolsSeo } = require("./toolsSeo");
const { reviewSection, getReviewPath } = require("./reviews");

const CURRENT_CONTENT_DATE = "2026-08-28";
const BASE_CONTENT_DATE = "2026-08-14";

const CURRENT_TOOL_ROUTES = new Set([
  "/tools/site-check",
  "/tools/ip-lookup",
  "/tools/domain-lookup",
  "/tools/dns-lookup",
  "/tools/http-headers",
  "/tools/ssl-certificate"
]);

const TOOL_DATE_OVERRIDES = new Map([
  ["/tools/ip-lookup", "2026-08-30"],
  ["/tools/domain-lookup", "2026-10-25"],
  ["/tools/postcode-lookup", "2026-08-31"]
]);

const STATIC_ROUTE_DATES = {
  // 首页内含「近期新增与优化」自动区块，内容随全站最新内容变动，lastmod 不能写死。
  "/": getHomeUpdatedAt() || BASE_CONTENT_DATE,
  "/articles": CURRENT_CONTENT_DATE,
  "/privacy": "2026-08-31",
  "/topics/domain-dns": CURRENT_CONTENT_DATE,
  "/topics/developer-debug": CURRENT_CONTENT_DATE,
  "/topics/website-operations": CURRENT_CONTENT_DATE,
  "/tools/network": CURRENT_CONTENT_DATE
};

const ARTICLE_DATES = new Map(
  articles.map((article) => [`/articles/${article.slug}`, article.updatedAt])
);

const TOOL_DATES = new Map(
  toolsSeo.map((tool) => [tool.route, TOOL_DATE_OVERRIDES.get(tool.route) || (CURRENT_TOOL_ROUTES.has(tool.route) ? CURRENT_CONTENT_DATE : BASE_CONTENT_DATE)])
);

// 测评模块日期：详情页与对比页各取自己的 updatedAt，不能落到 BASE_CONTENT_DATE，
// 否则 sitemap 会把整批测评页的 lastmod 写成一个早于内容存在的日期。
const REVIEW_DETAIL_DATES = new Map([
  ...reviews.map((review) => [getReviewPath(review.slug), review.updatedAt]),
  ...compares.map((compare) => [`${reviewSection.route}/compare/${compare.pair}`, compare.updatedAt])
]);

// 栏目页（/reviews、/reviews/method、/reviews/best）随该模块最新内容变动。
const REVIEW_MODULE_LATEST = [
  ...REVIEW_DETAIL_DATES.values(),
  ...rankings.map((ranking) => ranking.updatedAt)
].sort().pop() || BASE_CONTENT_DATE;

const REVIEW_INDEX_DATES = {
  [reviewSection.route]: REVIEW_MODULE_LATEST,
  [reviewSection.methodRoute]: REVIEW_MODULE_LATEST,
  [reviewSection.bestRoute]: REVIEW_MODULE_LATEST
};

function getLastModified(route) {
  return ARTICLE_DATES.get(route)
    || REVIEW_DETAIL_DATES.get(route)
    || REVIEW_INDEX_DATES[route]
    || TOOL_DATES.get(route)
    || STATIC_ROUTE_DATES[route]
    || BASE_CONTENT_DATE;
}

module.exports = {
  BASE_CONTENT_DATE,
  CURRENT_CONTENT_DATE,
  getLastModified
};
