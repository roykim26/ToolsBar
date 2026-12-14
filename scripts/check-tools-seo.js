const {
  toolsSeo,
  toolCategories,
  getToolsByCategory,
  getToolCatalogForClient,
  getToolDirectoryPageByRoute,
  getToolBySlug
} = require("../src/config/toolsSeo");
const { articles, getArticlesForTool } = require("../src/content/articles");
const { publicRoutes } = require("../src/config/publicRoutes");
const domainSnapshot = require("./domain-lookup-seo-snapshot.json");

const expectedCategories = {
  network: ["site-check", "ip-lookup", "domain-lookup", "whois-lookup", "dns-lookup", "postcode-lookup", "http-headers", "http-status-code", "ssl-certificate", "cidr-calculator"],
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

const ipTool = getToolBySlug("ip-lookup");
// 2026-11-09：该页在 Bing 有 77.6 万展现但点击率仅 1.10%，标题改为「打开即看」的行动式表达，
// 仍保留「IP地址查询 / 我的公网IP / 归属地」的双意图，因此这里同步更新锁定值。
assert(ipTool.seo.title === "IP地址查询 - 打开即看我的公网IP与归属地 | {{SITE_NAME}}", "IP tool title does not match the approved dual-intent map.");
assert(ipTool.seo.h1 === "IP地址查询", "IP tool H1 must preserve the primary IP lookup intent.");
assert(ipTool.seo.description.includes("当前公网 IP") && ipTool.seo.description.includes("任意 IPv4/IPv6 地址") && ipTool.seo.description.includes("仅供参考"), "IP tool description must cover both current and specified IP lookup without overstating location accuracy.");
assert(!Array.from(publicRoutes.keys()).some((route) => /^\/(?:ip-query|ip-address|ip-location|ip-lookup-cn)(?:\/|$)/.test(route)), "A competing IP keyword route was added.");
assert(
  JSON.stringify(getArticlesForTool("/tools/ip-lookup", 3).map((article) => article.slug)) === JSON.stringify(["ip-address-lookup-results-guide", "public-ip-vs-private-ip", "reverse-dns-ptr-guide"]),
  "IP tool must prioritize the selected result, scope, and Reverse DNS guides."
);

const domainTool = getToolBySlug("domain-lookup");
assert(domainTool.seo.title === domainSnapshot.title, "Domain title changed from the protected SEO baseline.");
assert(domainTool.seo.h1 === domainSnapshot.h1, "Domain H1 changed from the protected SEO baseline.");
const domainIntentText = [domainTool.seo.title, domainTool.seo.description, domainTool.seo.h1, ...domainTool.keywords].join(" ");
assert(domainSnapshot.intentKeywords.every((keyword) => domainIntentText.includes(keyword)), "Domain SEO configuration no longer covers the approved query, resolution, and IP intent.");
assert(domainTool.features.includes("HTTP 与 SSL 摘要") && domainTool.features.includes("进入 Site Check 继续诊断"), "Domain HTTP/SSL boundary or Site Check handoff is missing.");
assert(!Array.from(publicRoutes.keys()).some((route) => domainSnapshot.forbiddenRoutes.some((forbidden) => route === forbidden || route.startsWith(`${forbidden}/`))), "A competing Domain keyword route was added.");

const postcodeTool = getToolBySlug("postcode-lookup");
assert(postcodeTool.seo.title === "邮政编码查询 - 按邮编或省市区查常用邮编 | {{SITE_NAME}}", "Postcode title must preserve the approved primary intent.");
assert(postcodeTool.seo.h1 === "邮政编码查询：邮编与地区双向查询", "Postcode H1 must describe the two supported query directions.");
assert(postcodeTool.seo.description.includes("非官方实时库") && postcodeTool.seo.description.includes("不支持街道门牌解析"), "Postcode SEO description must disclose the data and address-resolution limits.");
assert(!Array.from(publicRoutes.keys()).some((route) => /^\/(?:postcode-query|postal-code-query|postcodes)(?:\/|$)/.test(route)), "A competing Postcode keyword route was added.");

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
