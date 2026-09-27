const { articles } = require("../content/articles");
const { toolDirectoryPages, toolsSeo } = require("./toolsSeo");
const { getReviewRoutes } = require("./reviews");

const publicRoutes = new Map([
  ["/", "index.html"],
  ["/articles", "articles.html"],
  ["/privacy", "privacy.html"],
  ["/disclaimer", "disclaimer.html"],
  ["/editorial-policy", "editorial-policy.html"],
  ["/topics/domain-dns", "topics/domain-dns.html"],
  ["/topics/developer-debug", "topics/developer-debug.html"],
  ["/topics/website-operations", "topics/website-operations.html"],
  ["/about", "about.html"]
]);

for (const tool of toolsSeo) {
  publicRoutes.set(tool.route, tool.page);
}

for (const page of toolDirectoryPages) {
  publicRoutes.set(page.route, "tools-directory.html");
}

for (const article of articles) {
  publicRoutes.set(`/articles/${article.slug}`, `articles/${article.slug}.html`);
}

// 仅当 REVIEWS_PUBLISHED 为 true 时才派生测评路由；骨架阶段保持公开路由与 sitemap 不变。
for (const [route, page] of getReviewRoutes()) {
  publicRoutes.set(route, page);
}

module.exports = { publicRoutes };
