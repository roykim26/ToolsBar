const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { toolsSeo } = require("../src/config/toolsSeo");
const { HOME_SEO_GROUPS } = require("../src/services/homeSeoRenderer");

const root = path.join(__dirname, "..");
const homeSource = read("public/index.html");
const appSource = read("public/assets/app.js");
const stylesSource = read("public/assets/styles.css");
const sitemapSource = read("public/sitemap.xml");

checkCoreOrder();
checkAnalyticsAndMainCta();
checkOtherToolsRemainAccessible();
checkSeoAndLayoutSignals();
console.log("Homepage priority checks passed: Site Check main CTA, IP/Domain adjacency, six-card order, CTR tracking, and tool preservation.");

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
  assert(/<loc>\{\{SITE_ORIGIN\}\}\/<\/loc>\s*<lastmod>2026-08-31<\/lastmod>/.test(sitemapSource), "Homepage Sitemap lastmod was not updated for the real content change.");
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
