const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { toolDirectoryPages, toolsSeo } = require("../src/config/toolsSeo");
const { getLastModified } = require("../src/config/seoDates");
const { getRecentUpdates } = require("../src/content/changelog");
const { enhancePageHtml } = require("../src/services/pageEnhancer");
const {
  TOOL_LINKS_START_MARKER,
  TOOL_LINKS_END_MARKER,
  UPDATES_START_MARKER,
  UPDATES_END_MARKER
} = require("../src/services/homeSeoRenderer");

const root = path.join(__dirname, "..");
const homeSource = read("public/index.html");
const appSource = read("public/assets/app.js");
const stylesSource = read("public/assets/styles.css");
const sitemapSource = read("public/sitemap.xml");

checkCoreOrder();
checkAnalyticsAndMainCta();
checkOtherToolsRemainAccessible();
checkToolEntryConsolidation();
checkSeoAndLayoutSignals();
checkRecentUpdates();
console.log("Homepage priority checks passed: Site Check main CTA, IP/Domain adjacency, six-card order, CTR tracking, tool preservation, tool-entry consolidation, and the auto-rendered update panel.");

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

// HOME-03：首页工具入口收敛为 2 处，「其他常用工具」「代码处理专题」「工具分类入口」
// 三个区块被删除，它们承载的分类页与开发类工具内链移进工具目录。这里断言的是渲染后的首页，
// 因此注入区块若被重新加回来会直接失败。
function checkToolEntryConsolidation() {
  assert(homeSource.includes(TOOL_LINKS_START_MARKER) && homeSource.includes(TOOL_LINKS_END_MARKER), "The tool directory link row lost its injection markers.");
  assert(!homeSource.includes('id="featuredTitle"'), "The duplicated frequent-tools section is still in the homepage source.");

  const renderedHome = enhancePageHtml(homeSource, "/");
  assert(!renderedHome.includes("home-code-spotlight"), "The code-processing spotlight block is still rendered on the homepage.");
  assert(!renderedHome.includes("home-seo-topical-hub"), "The tool-category hub block is still rendered on the homepage.");

  const links = [...between(renderedHome, TOOL_LINKS_START_MARKER, TOOL_LINKS_END_MARKER).matchAll(/href="([^"]+)"/g)].map((match) => match[1]);
  for (const page of toolDirectoryPages) {
    assert(links.includes(page.route), `The tool directory lost the category link ${page.route}.`);
  }
  for (const slug of ["javascript-formatter", "css-formatter", "html-formatter", "sql-formatter"]) {
    assert(links.includes(`/tools/${slug}`), `The tool directory lost the developer tool link /tools/${slug}.`);
  }
  assert(new Set(links).size === links.length, "The tool directory link row repeats the same link.");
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
