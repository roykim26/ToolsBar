const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { toolsSeo } = require("../src/config/toolsSeo");
const { getLastModified } = require("../src/config/seoDates");
const { getRecentUpdates } = require("../src/content/changelog");
const { enhancePageHtml } = require("../src/services/pageEnhancer");
const { HOME_SEO_GROUPS, UPDATES_START_MARKER, UPDATES_END_MARKER } = require("../src/services/homeSeoRenderer");

const root = path.join(__dirname, "..");
const homeSource = read("public/index.html");
const appSource = read("public/assets/app.js");
const stylesSource = read("public/assets/styles.css");
const sitemapSource = read("public/sitemap.xml");

checkCoreOrder();
checkAnalyticsAndMainCta();
checkOtherToolsRemainAccessible();
checkSeoAndLayoutSignals();
checkRecentUpdates();
console.log("Homepage priority checks passed: Site Check main CTA, IP/Domain adjacency, six-card order, CTR tracking, tool preservation, and the auto-rendered update panel.");

function checkCoreOrder() {
  const grid = between(homeSource, '<div class="featured-grid featured-grid-v3 featured-grid-network">', "</div>");
  const routes = [...grid.matchAll(/href="(\/tools\/[a-z0-9-]+)"/g)].map((match) => match[1]);
  assert.deepEqual(routes, [
    "/tools/site-check",
    "/tools/ip-lookup",
    "/tools/domain-lookup",
    "/tools/dns-lookup",
    "/tools/ssl-certificate",
    "/tools/http-headers"
  ]);
  const diagnosticGroup = HOME_SEO_GROUPS.find((group) => group.id === "diagnostic");
  assert.deepEqual(diagnosticGroup.tools, routes.map((route) => route.replace("/tools/", "")), "Rendered SEO hub order must match the visible core order.");
}

function checkAnalyticsAndMainCta() {
  const networkSection = between(homeSource, '<section class="section home-featured home-network-featured"', "</section>");
  assert(networkSection.includes('class="featured-card featured-card-primary" href="/tools/site-check"'), "Site Check must remain the primary card.");
  for (const slug of ["site-check", "ip-lookup", "domain-lookup"]) {
    assert(networkSection.includes(`href="/tools/${slug}" data-home-entry="${slug}"`), `Core CTR marker is missing for ${slug}.`);
  }
  assert(appSource.includes('a[data-home-entry]') && appSource.includes('["_trackEvent", "home_entry", "click", entry, 1]'), "Homepage core-entry CTR tracking is missing.");
}

function checkOtherToolsRemainAccessible() {
  assert(homeSource.includes('id="all-tools"') && homeSource.includes('class="all-tools-grid"'), "The complete tool directory was removed.");
  assert(homeSource.includes('href="/tools/json-format"') && homeSource.includes('href="/tools/ip-lookup"'), "Existing high-frequency entries were removed from the lower section.");
  assert(toolsSeo.length === 41 && toolsSeo.every((tool) => tool.enabled && tool.route.startsWith("/tools/")), "The enabled tool catalog changed during homepage reprioritization.");
}

function checkSeoAndLayoutSignals() {
  assert(homeSource.includes('<link rel="canonical" href="{{SITE_ORIGIN}}/"'), "Homepage canonical changed.");
  assert(homeSource.includes("先用综合诊断建立全貌，再用 IP 与 Domain 确认目标"), "Homepage priority copy does not describe the intended path.");
  assert(stylesSource.includes(".featured-grid-network .featured-card { grid-column: span 4; }"), "Desktop six-card layout is not balanced.");
  const networkRuleIndex = stylesSource.indexOf(".featured-grid-network .featured-card");
  assert(stylesSource.indexOf("@media (max-width: 1020px)", networkRuleIndex) > networkRuleIndex, "Responsive overrides must remain after the desktop network grid rule.");
  // 首页 lastmod 现在跟随内容源计算，不再写死，避免每次更新内容都要同步改断言。
  assert(sitemapSource.includes(`<loc>{{SITE_ORIGIN}}/</loc>\n    <lastmod>${getLastModified("/")}</lastmod>`), "Homepage Sitemap lastmod does not follow the homepage content date.");
}

// 「近期新增与优化」由内容源在请求期渲染。这里断言的是渲染后的首页，
// 而不是 public/index.html 里的静态兜底内容，否则门禁会在卡片停更时依然是绿的。
function checkRecentUpdates() {
  assert(homeSource.includes(UPDATES_START_MARKER) && homeSource.includes(UPDATES_END_MARKER), "The homepage update panel lost its injection markers.");
  assert(homeSource.includes('href="#recent-updates"'), "The maintenance value card no longer links to the update panel.");

  const renderedHome = enhancePageHtml(homeSource, "/");
  assert(renderedHome.includes('id="recent-updates"') && renderedHome.includes('id="recentUpdatesTitle"'), "The rendered homepage lost the update panel or its title anchor.");

  const items = [...renderedHome.matchAll(/<time datetime="(\d{4}-\d{2})">(\d{4})\.(\d{2})<\/time><span><strong>([^<]+)<\/strong><small>([^<]+)<\/small>/g)];
  assert(items.length >= 3 && items.length <= 5, `The update panel must render 3 to 5 entries, received ${items.length}.`);

  for (const [, datetime, year, month, title, summary] of items) {
    assert(`${year}-${month}` === datetime, `Update entry "${title}" shows a month that differs from its datetime attribute.`);
    assert(title.trim() && summary.trim(), "Update entries need both a title and a summary.");
  }

  const dates = items.map((match) => match[1]);
  assert(dates.every((date, index) => index === 0 || dates[index - 1] >= date), "Update entries must be sorted from newest to oldest.");
  assert(new Set(items.map((match) => match[4])).size === items.length, "Update entries must not repeat the same title.");

  // 卡片必须领衔全站最新的内容事件，否则说明停更了（这正是本次修复要防的回归）。
  const newest = getRecentUpdates(Number.MAX_SAFE_INTEGER)[0];
  assert(newest && dates[0] === newest.date.slice(0, 7), "The update panel must lead with the newest known site update.");
}

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

function between(source, start, end) {
  const startIndex = source.indexOf(start);
  const contentStart = startIndex + start.length;
  const endIndex = source.indexOf(end, contentStart);
  assert(startIndex >= 0 && endIndex > contentStart, `Unable to isolate source between ${start} and ${end}.`);
  return source.slice(contentStart, endIndex);
}
