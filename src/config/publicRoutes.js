const { articles } = require("../content/articles");
const { toolDirectoryPages } = require("./toolsSeo");

const publicRoutes = new Map([
  ["/", "index.html"],
  ["/articles", "articles.html"],
  ["/tools/ip-lookup", "ip.html"],
  ["/tools/domain-lookup", "domain-lookup.html"],
  ["/tools/json-format", "json-format.html"],
  ["/tools/url-encode", "url-encode.html"],
  ["/tools/base64", "base64.html"],
  ["/tools/timestamp", "timestamp.html"],
  ["/tools/uuid-generator", "uuid-generator.html"],
  ["/tools/hash-generator", "hash-generator.html"],
  ["/tools/qr-generator", "qr-generator.html"],
  ["/tools/regex-tester", "regex-tester.html"],
  ["/tools/text-dedupe-sort", "text-dedupe-sort.html"],
  ["/tools/password-generator", "password-generator.html"],
  ["/tools/color-converter", "color-converter.html"],
  ["/tools/case-converter", "case-converter.html"],
  ["/tools/jwt-parser", "jwt-parser.html"],
  ["/tools/cron-parser", "cron-parser.html"],
  ["/tools/url-parser", "url-parser.html"],
  ["/tools/json-to-csv", "json-to-csv.html"],
  ["/tools/text-stats", "text-stats.html"],
  ["/tools/timezone-converter", "timezone-converter.html"],
  ["/tools/utm-analyzer", "utm-analyzer.html"],
  ["/tools/keyword-grouper", "keyword-grouper.html"],
  ["/tools/batch-replace", "batch-replace.html"],
  ["/tools/character-limit", "character-limit.html"],
  ["/tools/running-pace-calculator", "running-pace-calculator.html"],
  ["/tools/mbti-test", "mbti-test.html"],
  ["/tools/utm-builder", "utm-builder.html"],
  ["/tools/currency-converter", "currency-converter.html"],
  ["/tools/postcode-lookup", "postcode-lookup.html"],
  ["/tools/dns-lookup", "dns-lookup.html"],
  ["/privacy", "privacy.html"],
  ["/disclaimer", "disclaimer.html"],
  ["/about", "about.html"]
]);

for (const page of toolDirectoryPages) {
  publicRoutes.set(page.route, "tools-directory.html");
}

for (const article of articles) {
  publicRoutes.set(`/articles/${article.slug}`, `articles/${article.slug}.html`);
}

module.exports = { publicRoutes };
