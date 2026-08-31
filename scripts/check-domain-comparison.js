const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  COMPARISON_TYPES,
  buildDomainComparison,
  lookupDomainComparison
} = require("../src/services/domainComparison");

const root = path.join(__dirname, "..");

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

async function main() {
  checkRelations();
  await checkLookupScope();
  checkIntegrationBoundary();
  console.log("Domain comparison checks passed: www/non-www evidence, partial states, page boundary, and canonical preservation.");
}

function checkRelations() {
  const input = records({ A: ["203.0.113.10"] });
  const same = buildDomainComparison("example.com", input, "www.example.com", records({ A: ["203.0.113.10"] }));
  assert.equal(same.relation, "same");
  assert.equal(same.status, "complete");

  const alias = buildDomainComparison("example.com", input, "www.example.com", records({ CNAME: ["example.com."] }));
  assert.equal(alias.relation, "cname_alias");
  assert(alias.explanation.includes("CNAME") && alias.explanation.includes("HTTP 重定向"));

  const different = buildDomainComparison("example.com", input, "www.example.com", records({ A: ["203.0.113.20"] }));
  assert.equal(different.relation, "different");
  assert(different.explanation.includes("不等于故障"));

  const missing = buildDomainComparison("example.com", input, "www.example.com", records({}));
  assert.equal(missing.relation, "no_data");
  assert(missing.explanation.includes("本次公开 DNS 查询"));

  const timedOut = records({});
  timedOut.A.status = "timeout";
  const incomplete = buildDomainComparison("example.com", input, "www.example.com", timedOut);
  assert.equal(incomplete.relation, "incomplete");
  assert.equal(incomplete.status, "partial");
  assert(incomplete.explanation.includes("暂时不能判断"));
}

async function checkLookupScope() {
  const calls = [];
  const input = records({ A: ["203.0.113.10"] });
  const comparison = await lookupDomainComparison("www.example.com", input, async (domain, type) => {
    calls.push([domain, type]);
    return record(type === "A" ? ["203.0.113.10"] : []);
  });
  assert.equal(comparison.counterpart.domain, "example.com");
  assert.deepEqual(calls, COMPARISON_TYPES.map((type) => ["example.com", type]));
  assert.deepEqual(COMPARISON_TYPES, ["A", "AAAA", "CNAME"], "Comparison must not expand into HTTP, SSL, or advanced DNS diagnosis.");
}

function checkIntegrationBoundary() {
  const serverSource = read("server.js");
  const appSource = read("public/assets/app.js");
  const pageSource = read("public/domain-lookup.html");
  const sitemapSource = read("public/sitemap.xml");
  const domainClient = between(appSource, "function renderDomainResult(data)", "function formatDomainRecord");

  assert(serverSource.includes("lookupDomainComparison(domain, records, lookupDomainRecord)"), "Domain API must reuse its DNS lookup path.");
  assert(serverSource.includes("Promise.all([\n    ipLocationsPromise,\n    comparisonPromise,\n    httpAndSslPromise"), "Domain comparison must not add a serial network phase.");
  assert(domainClient.includes("renderDomainComparison(data.comparison)"), "Domain result must render the DNS comparison.");
  assert(domainClient.includes("item.byType[type]") && domainClient.includes("comparison.explanation"), "Domain comparison evidence or explanation is missing.");
  assert(!domainClient.includes("data.findings") && !domainClient.includes("item.severity"), "Domain must not copy Site Check findings.");
  assert(pageSource.includes('<link rel="canonical" href="{{SITE_ORIGIN}}/tools/domain-lookup"'), "Domain canonical changed.");
  assert(pageSource.includes('id="domainWwwComparison"') && pageSource.includes("www 与非 www 解析对照"), "Domain comparison container is missing.");
  assert(sitemapSource.includes("{{SITE_ORIGIN}}/tools/domain-lookup"), "Domain canonical route is missing from Sitemap.");
  assert(!serverSource.includes('url.pathname === "/domain-ip"') && !serverSource.includes('url.pathname === "/domain-analysis"'), "Competing Domain routes must not be created.");
}

function records(valuesByType) {
  return Object.fromEntries(COMPARISON_TYPES.map((type) => [type, record(valuesByType[type] || [])]));
}

function record(values) {
  return { status: values.length ? "ok" : "no_data", values: values.map((value) => ({ value })) };
}

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

function between(source, start, end) {
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex + start.length);
  assert(startIndex >= 0 && endIndex > startIndex, `Unable to isolate source between ${start} and ${end}.`);
  return source.slice(startIndex, endIndex);
}
