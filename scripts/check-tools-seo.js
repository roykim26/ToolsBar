const {
  toolsSeo,
  toolCategories,
  getToolsByCategory,
  getToolCatalogForClient,
  getToolDirectoryPageByRoute,
  getToolBySlug
} = require("../src/config/toolsSeo");
const { articles } = require("../src/content/articles");
const { publicRoutes } = require("../src/config/publicRoutes");

const expectedCategories = {
  network: ["site-check", "ip-lookup", "domain-lookup", "dns-lookup", "postcode-lookup", "http-headers", "http-status-code", "ssl-certificate", "cidr-calculator"],
  developer: ["json-format", "json-to-csv", "url-parser", "base64", "timestamp", "uuid-generator", "hash-generator", "regex-tester", "jwt-parser", "cron-parser", "javascript-formatter", "css-formatter", "html-formatter", "sql-formatter"],
  marketing: ["utm-builder", "utm-analyzer", "keyword-grouper", "xiaohongshu-cover"],
  text: ["text-stats", "text-dedupe-sort", "character-limit", "batch-replace", "case-converter"],
  converter: ["currency-converter", "timezone-converter", "color-converter", "url-encode"],
  productivity: ["qr-generator", "password-generator", "mbti-test", "running-pace-calculator", "teleprompter"]
};

const requiredRelatedTools = {
  "ip-lookup": ["domain-lookup", "dns-lookup", "cidr-calculator", "ssl-certificate"],
  "domain-lookup": ["ip-lookup", "dns-lookup", "http-headers", "ssl-certificate"],
  "dns-lookup": ["domain-lookup", "ip-lookup", "http-headers", "ssl-certificate"],
  "http-headers": ["ssl-certificate", "http-status-code", "dns-lookup", "domain-lookup", "ip-lookup"],
  "http-status-code": ["http-headers", "domain-lookup", "dns-lookup"],
  "ssl-certificate": ["http-headers", "dns-lookup", "domain-lookup", "ip-lookup"],
  "cidr-calculator": ["ip-lookup", "dns-lookup", "domain-lookup"],
  "json-format": ["javascript-formatter", "sql-formatter", "jwt-parser"],
  base64: ["json-format", "url-encode", "jwt-parser"],
  "jwt-parser": ["javascript-formatter", "json-format"],
  "regex-tester": ["javascript-formatter", "html-formatter"],
  "cron-parser": ["sql-formatter", "javascript-formatter"],
  "javascript-formatter": ["json-format", "regex-tester", "jwt-parser"],
  "css-formatter": ["regex-tester", "json-format"],
  "html-formatter": ["regex-tester", "json-format"],
  "sql-formatter": ["json-format", "cron-parser", "regex-tester"],
  "utm-builder": ["utm-analyzer", "url-parser", "keyword-grouper"],
  "text-stats": ["character-limit", "text-dedupe-sort", "case-converter"],
  teleprompter: ["text-stats", "character-limit", "running-pace-calculator", "qr-generator"]
};

const requiredArticleToolBindings = {
  "javascript-formatting-guide": ["/tools/javascript-formatter", "/tools/json-format", "/tools/regex-tester"],
  "css-formatting-guide": ["/tools/css-formatter", "/tools/html-formatter"],
  "html-formatting-guide": ["/tools/html-formatter", "/tools/css-formatter", "/tools/javascript-formatter"],
  "sql-formatting-guide": ["/tools/sql-formatter", "/tools/cron-parser"],
  "json-format-error-guide": ["/tools/json-format", "/tools/json-to-csv"],
  "dns-record-types-guide": ["/tools/dns-lookup", "/tools/domain-lookup"],
  "jwt-three-parts-explained": ["/tools/jwt-parser", "/tools/base64"],
  "utm-parameters-guide": ["/tools/utm-builder", "/tools/utm-analyzer"]
};

assert(toolsSeo.length > 0, "At least one enabled tool is required.");
assert(toolCategories.length === 6, `Expected 6 categories, found ${toolCategories.length}.`);
assert(getToolCatalogForClient().length === 6, "Client catalog should expose 6 categories.");
assert(getToolDirectoryPageByRoute("/tools"), "Missing /tools directory page config.");
assert(publicRoutes.get("/tools") === "tools-directory.html", "Missing /tools public route.");

for (const [category, expectedSlugs] of Object.entries(expectedCategories)) {
  const actualSlugs = getToolsByCategory(category).map((tool) => tool.slug);
  assert(sameList(actualSlugs, expectedSlugs), `Category ${category} mismatch. Expected ${expectedSlugs.join(", ")}, got ${actualSlugs.join(", ")}.`);
  assert(publicRoutes.get(`/tools/${category}`) === "tools-directory.html", `Missing /tools/${category} public route.`);
  assert(getToolDirectoryPageByRoute(`/tools/${category}`), `Missing /tools/${category} page config.`);
}

for (const tool of toolsSeo) {
  assert(tool.enabled === true, `Disabled tool leaked into the public catalog: ${tool.slug}.`);
  assert(publicRoutes.get(tool.route) === tool.page, `Public route mismatch for ${tool.slug}.`);
  assert(tool.seo.title && tool.seo.description && tool.seo.h1, `Missing SEO fields for ${tool.slug}.`);
  assert(tool.faq.length >= 5, `Expected at least 5 FAQs for ${tool.slug}.`);
  assert(tool.relatedTools.length >= 3 && tool.relatedTools.length <= 5, `Expected 3-5 related tools for ${tool.slug}.`);
  if (requiredRelatedTools[tool.slug]) {
    for (const relatedSlug of requiredRelatedTools[tool.slug]) {
      assert(tool.relatedTools.includes(relatedSlug), `Missing required related tool ${relatedSlug} for ${tool.slug}.`);
    }
  }
}

for (const slug of ["site-check", "ip-lookup", "domain-lookup", "dns-lookup", "http-headers", "ssl-certificate"]) {
  const tool = getToolBySlug(slug);
  assert(tool.faq.length >= 5, `Core network tool ${slug} needs at least 5 real FAQs.`);
  assert(!tool.faq.some((faq) => /是否免费|需要注册账号|手机上可以使用/.test(faq.question)), `Core network tool ${slug} still contains a generic FAQ.`);
  assert(tool.features.length >= 4 && !tool.features.some((feature) => /免费使用|无需注册|支持现代浏览器/.test(feature)), `Core network tool ${slug} still contains generic features.`);
}
assert(!toolsSeo.some((tool) => tool.features.some((feature) => /免费使用|无需注册|支持现代浏览器/.test(feature))), "Generic feature copy must not be injected into tool SEO data.");

for (const [articleSlug, requiredToolPaths] of Object.entries(requiredArticleToolBindings)) {
  const article = articles.find((item) => item.slug === articleSlug);
  assert(article, `Missing article ${articleSlug}.`);
  for (const toolPath of requiredToolPaths) {
    assert(article.relatedTools.includes(toolPath), `Missing required article-tool binding ${toolPath} for ${articleSlug}.`);
  }
}

console.log("Tools SEO structure check passed.");

function sameList(left, right) {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}
