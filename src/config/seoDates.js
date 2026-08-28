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

const STATIC_ROUTE_DATES = {
  "/": CURRENT_CONTENT_DATE,
  "/articles": CURRENT_CONTENT_DATE,
  "/privacy": CURRENT_CONTENT_DATE,
  "/topics/domain-dns": CURRENT_CONTENT_DATE,
  "/topics/developer-debug": CURRENT_CONTENT_DATE,
  "/topics/website-operations": CURRENT_CONTENT_DATE,
  "/tools/network": CURRENT_CONTENT_DATE
};

const ARTICLE_DATES = new Map(
  articles.map((article) => [`/articles/${article.slug}`, article.updatedAt])
);

const TOOL_DATES = new Map(
  toolsSeo.map((tool) => [tool.route, CURRENT_TOOL_ROUTES.has(tool.route) ? CURRENT_CONTENT_DATE : BASE_CONTENT_DATE])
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
