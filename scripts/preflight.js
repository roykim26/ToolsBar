const fs = require("node:fs");
const path = require("node:path");
const { siteConfig } = require("../src/config/siteConfig");
const { publicRoutes } = require("../src/config/publicRoutes");
const { articles } = require("../src/content/articles");
const { toolsSeo } = require("../src/config/toolsSeo");
const { vendorAssets } = require("../src/config/vendorAssets");

const root = path.join(__dirname, "..");
const requiredFiles = [
  "server.js",
  "package.json",
  "src/content/articles.js",
  "src/content/changelog.js",
  "src/services/homeSeoRenderer.js",
  "src/services/toolSeoRenderer.js",
  "src/services/networkTargetPolicy.js",
  "src/services/sslCertificateInspector.js",
  "scripts/generate-articles.js",
  "src/config/reviews.js",
  "src/content/reviews.js",
  "src/content/compare.js",
  "src/content/rankings.js",
  "src/content/promos.js",
  "src/services/reviewRenderer.js",
  "scripts/generate-reviews.js",
  "scripts/check-reviews.js",
  "scripts/check-sitemap-urls.js",
  "scripts/check-url-canonicalization.js",
  "scripts/check-tools-seo.js",
  "scripts/final-seo-audit.js",
  "scripts/check-network-tools.js",
  "scripts/check-teleprompter.js",
  "public/index.html",
  "public/articles.html",
  "public/tools-directory.html",
  "public/assets/mbti-test.js",
  "public/assets/code-formatter-utils.js",
  "public/assets/code-formatter-engine.js",
  "public/assets/code-formatter-worker.js",
  "public/assets/code-formatter.js",
  "public/assets/http-headers.js",
  "public/assets/http-status-data.js",
  "public/assets/http-status-code.js",
  "public/assets/ssl-certificate.js",
  "public/assets/cidr-calculator-engine.js",
  "public/assets/cidr-calculator.js",
  "public/assets/teleprompter-engine.js",
  "public/assets/teleprompter.js",
  "public/robots.txt",
  "public/sitemap.xml",
  "data/ip2region/ip2region_v4.xdb",
  "data/ip2region/ip2region_v6.xdb",
  ...articles.map((article) => `public/articles/${article.slug}.html`),
  ...toolsSeo.map((tool) => `public/${tool.page}`)
];

const missing = requiredFiles.filter((file) => !fs.existsSync(path.join(root, file)));
const missingVendorAssets = Array.from(vendorAssets, ([route, file]) => ({ route, file }))
  .filter((asset) => !fs.existsSync(asset.file));

if (missing.length > 0 || missingVendorAssets.length > 0) {
  console.error("Preflight failed. Missing files:");
  for (const file of missing) {
    console.error(`- ${file}`);
  }
  for (const asset of missingVendorAssets) {
    console.error(`- ${asset.route} -> ${asset.file}`);
  }
  process.exit(1);
}

const standardFooter = '<footer class="site-footer"><span>© {{COPYRIGHT_YEAR}} {{SITE_NAME}}</span><a href="/privacy">隐私政策</a><a href="/disclaimer">免责声明</a><a href="/editorial-policy">内容方针</a><a href="/about">关于本站</a><a href="/reviews">选型测评</a><a href="/reviews/best">分类精选</a><a href="/reviews/method">测评方法</a>{{ICP_BEIAN_HTML}}{{PUBLIC_SECURITY_BEIAN_HTML}}</footer>';
const publicDir = path.join(root, "public");
const htmlFiles = fs.readdirSync(publicDir).filter((file) => file.endsWith(".html"));
const inconsistentFooters = htmlFiles.filter((file) => {
  const html = fs.readFileSync(path.join(publicDir, file), "utf8");
  return !html.includes(standardFooter);
});

if (inconsistentFooters.length > 0) {
  console.error("Preflight failed. Pages with a missing or inconsistent shared footer:");
  for (const file of inconsistentFooters) {
    console.error(`- public/${file}`);
  }
  process.exit(1);
}

const sitemap = fs.readFileSync(path.join(publicDir, "sitemap.xml"), "utf8");
const sitemapUrls = new Set(
  Array.from(sitemap.matchAll(/<loc>(.*?)<\/loc>/g), (match) => match[1])
);
const expectedSitemapUrls = new Set(
  Array.from(publicRoutes.keys(), (route) =>
    route === "/" ? "{{SITE_ORIGIN}}/" : `{{SITE_ORIGIN}}${route}`
  )
);
const missingSitemapUrls = Array.from(expectedSitemapUrls).filter(
  (url) => !sitemapUrls.has(url)
);
const unexpectedSitemapUrls = Array.from(sitemapUrls).filter(
  (url) => !expectedSitemapUrls.has(url)
);

if (missingSitemapUrls.length > 0 || unexpectedSitemapUrls.length > 0) {
  console.error("Preflight failed. Sitemap does not match the public routes.");
  for (const url of missingSitemapUrls) {
    console.error(`- Missing: ${url}`);
  }
  for (const url of unexpectedSitemapUrls) {
    console.error(`- Unexpected: ${url}`);
  }
  console.error("Run npm run sitemap to regenerate public/sitemap.xml.");
  process.exit(1);
}

const siteOrigin = siteConfig.origin || "";
if (!siteOrigin) {
  console.warn("Warning: SITE_ORIGIN is not set. Production SEO URLs will default to localhost.");
}

if (siteOrigin && !/^https?:\/\//.test(siteOrigin)) {
  console.warn("Warning: SITE_ORIGIN should start with http:// or https://.");
}

if (!siteConfig.name) {
  console.warn("Warning: SITE_NAME is not set. The site will use the default name 实用工具吧.");
}

if (!siteConfig.icpBeian) {
  console.warn("Warning: SITE_ICP_BEIAN is not set. Add it before deploying to a mainland China server.");
}

const baiduTongjiId = siteConfig.baiduTongjiId || "";
if (baiduTongjiId && !/^[a-zA-Z0-9_-]+$/.test(baiduTongjiId)) {
  console.warn("Warning: BAIDU_TONGJI_ID contains unsupported characters.");
}

console.log("Preflight passed.");
