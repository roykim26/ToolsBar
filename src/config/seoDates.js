const { articles } = require("../content/articles");
const { toolsSeo } = require("./toolsSeo");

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
  ["/tools/domain-lookup", "2026-08-31"],
  ["/tools/postcode-lookup", "2026-08-31"]
]);

const STATIC_ROUTE_DATES = {
  "/": "2026-08-31",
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

function getLastModified(route) {
  return ARTICLE_DATES.get(route)
    || TOOL_DATES.get(route)
    || STATIC_ROUTE_DATES[route]
    || BASE_CONTENT_DATE;
}

module.exports = {
  BASE_CONTENT_DATE,
  CURRENT_CONTENT_DATE,
  getLastModified
};
