const fs = require("node:fs");
const path = require("node:path");
const { siteConfig } = require("../src/config/siteConfig");

const root = path.join(__dirname, "..");
const requiredFiles = [
  "server.js",
  "package.json",
  "public/index.html",
  "public/json-format.html",
  "public/url-encode.html",
  "public/base64.html",
  "public/timestamp.html",
  "public/dns-lookup.html",
  "public/domain-lookup.html",
  "public/uuid-generator.html",
  "public/hash-generator.html",
  "public/utm-builder.html",
  "public/postcode-lookup.html",
  "public/mbti-test.html",
  "public/assets/mbti-test.js",
  "public/robots.txt",
  "public/sitemap.xml",
  "data/ip2region/ip2region_v4.xdb",
  "data/ip2region/ip2region_v6.xdb"
];

const missing = requiredFiles.filter((file) => !fs.existsSync(path.join(root, file)));

if (missing.length > 0) {
  console.error("Preflight failed. Missing files:");
  for (const file of missing) {
    console.error(`- ${file}`);
  }
  process.exit(1);
}

const standardFooter = '<footer class="site-footer"><span>© {{COPYRIGHT_YEAR}} {{SITE_NAME}}</span><a href="/privacy">隐私政策</a><a href="/disclaimer">免责声明</a><a href="/about">关于本站</a>{{ICP_BEIAN_HTML}}{{PUBLIC_SECURITY_BEIAN_HTML}}</footer>';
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
