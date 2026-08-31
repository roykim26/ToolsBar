const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { DiagnosticCache } = require("../src/services/diagnosticCache");
const { evaluateDiagnostic, summarizeFindings } = require("../src/services/diagnosticRules");
const { resolvePublicHost } = require("../src/services/networkTargetPolicy");
const {
  OVERALL_TIMEOUT_MS,
  MODULE_TIMEOUT_MS,
  MAX_MODULE_CONCURRENCY,
  normalizeDiagnosticTarget,
  runSettledTasks,
  runSiteDiagnostics
} = require("../src/services/siteDiagnostics");

async function main() {
  checkIntegrationSources();
  checkTargetPolicy();
  await checkResolvePublicHostOptionsContract();
  checkCache();
  checkRules();
  await checkConcurrencyLimiter();
  await checkConcurrentCompleteReportAndCache();
  await checkPartialIsolationAndTimeoutClasses();
  await checkOverallDeadlineAndCancellation();
  await checkCacheDegradation();
  console.log("Site diagnostics checks passed: concurrency, hard deadlines, partial isolation, cache bypass, and degradation.");
}

async function checkResolvePublicHostOptionsContract() {
  const controller = new AbortController();
  let receivedOptions;
  const addresses = await resolvePublicHost("example.com", {
    signal: controller.signal,
    lookup: async (_hostname, options) => {
      receivedOptions = options;
      return [{ address: "93.184.216.34", family: 4 }];
    }
  });
  assert.deepEqual(addresses, [{ address: "93.184.216.34", family: 4 }]);
  assert.equal(receivedOptions.all, true, "The default resolver contract must request every address.");
  assert.equal(receivedOptions.verbatim, true, "The default resolver contract must preserve resolver order.");
  assert.equal(receivedOptions.signal, controller.signal, "The Site Check abort signal was not forwarded to DNS lookup.");

  const legacyAddresses = await resolvePublicHost("example.com", async () => [{ address: "93.184.216.34", family: 4 }]);
  assert.deepEqual(legacyAddresses, addresses, "Legacy lookup-function injection is no longer compatible.");
}

function checkIntegrationSources() {
  const root = path.join(__dirname, "..");
  const serverSource = fs.readFileSync(path.join(root, "server.js"), "utf8");
  const clientSource = fs.readFileSync(path.join(root, "public", "assets", "site-check.js"), "utf8");
  const packageSource = fs.readFileSync(path.join(root, "package.json"), "utf8");
  assert(serverSource.includes('url.searchParams.get("refresh")') && serverSource.includes("{ bypassCache }"), "Site Check cache-bypass API path is missing.");
  assert(clientSource.includes('item.status === "partial"') && clientSource.includes('item.status === "timeout"'), "Site Check UI does not distinguish partial and timeout module states.");
  assert(packageSource.includes("node scripts/check-site-diagnostics.js"), "Site diagnostics regression is missing from the global check gate.");
}

function checkTargetPolicy() {
  expectCode(() => normalizeDiagnosticTarget("http://127.0.0.1"), "PRIVATE_TARGET");
  expectCode(() => normalizeDiagnosticTarget("https://example.com:8443"), "PORT_BLOCKED");
  assert.deepEqual(normalizeDiagnosticTarget("EXAMPLE.com."), { hostname: "example.com", protocol: "https", origin: "https://example.com" });
  assert(OVERALL_TIMEOUT_MS >= 8_000 && OVERALL_TIMEOUT_MS <= 10_000, "Overall production deadline must stay within 8-10 seconds.");
  assert(MODULE_TIMEOUT_MS < OVERALL_TIMEOUT_MS, "Module timeout must be shorter than the overall deadline.");
  assert(MAX_MODULE_CONCURRENCY === 5, "The five core probes require a bounded five-slot module limit.");
}

function checkCache() {
  const cache = new DiagnosticCache({ maxEntries: 2, ttlMs: 10 });
  cache.set("one", { value: 1 }, 0);
  assert.equal(cache.get("one", 5).value, 1);
  assert.equal(cache.get("one", 5).cacheStatus, "hit");
  assert.equal(cache.get("one", 11), null);
  cache.set("a", { value: 1 });
  cache.set("b", { value: 2 });
  cache.set("c", { value: 3 });
  assert.equal(cache.get("a"), null);
}

function checkRules() {
  const checkedAt = "2026-08-27T00:00:00.000Z";
  const findings = evaluateDiagnostic({
    dns: { status: "ok", data: { records: { A: ["203.0.113.10"], AAAA: [], MX: [], TXT: [], CNAME: [], NS: [], SOA: [] }, mail: { dmarc: false } } },
    http: { status: "partial", data: { http: { protocol: "http", statusCode: 500, statusText: "Server Error", redirectCount: 4, securityChecks: [{ header: "strict-transport-security", label: "HSTS", present: false }] }, https: null } },
    ssl: { status: "ok", data: { validNow: true, domainMatches: true, authorized: true, remainingDays: 20 } }
  }, checkedAt);
  assert.equal(findings[0].severity, "warning");
  assert.equal(findings.every((item) => item.checkedAt === checkedAt && item.evidence && item.confidence), true);
  assert.equal(summarizeFindings(findings).reminder >= 1, true);
}

async function checkConcurrencyLimiter() {
  let active = 0;
  let peak = 0;
  const definitions = Array.from({ length: 7 }, (_, index) => ({
    name: `task-${index}`,
    run: async () => {
      active += 1;
      peak = Math.max(peak, active);
      await delay(8);
      active -= 1;
      if (index === 4) throw new Error("isolated failure");
      return index;
    }
  }));
  const settled = await runSettledTasks(definitions, 2);
  assert.equal(peak, 2, "Module concurrency limit was exceeded or tasks did not overlap.");
  assert.equal(settled.filter((item) => item.status === "fulfilled").length, 6, "Promise.allSettled did not preserve successful tasks.");
  assert.equal(settled[4].status, "rejected", "The isolated failure was not retained.");
}

async function checkConcurrentCompleteReportAndCache() {
  const reportCache = new DiagnosticCache({ maxEntries: 4, ttlMs: 1_000 });
  const started = new Set();
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const markStarted = async (name) => {
    started.add(name);
    if (started.size === 5) release();
    await gate;
  };
  let httpCalls = 0;
  const dependencies = completeDependencies({
    cache: reportCache,
    dns: dnsFixture({ resolve4: async () => { await markStarted("dns"); return ["93.184.216.34"]; } }),
    resolveHost: async () => { await markStarted("ip"); return [{ address: "93.184.216.34", family: 4 }]; },
    inspectHttpHeaders: async (url) => {
      httpCalls += 1;
      await markStarted(url.startsWith("https") ? "https" : "http");
      return httpFixture(url);
    },
    inspectSslCertificate: async () => { await markStarted("ssl"); return sslFixture(); }
  });
  const report = await runSiteDiagnostics("parallel.example", dependencies);
  assert.equal(started.size, 5, "DNS, IP, HTTP, HTTPS, and SSL did not start concurrently.");
  assert.equal(report.status, "complete");
  assert.equal(report.modules.dns.data.records.A[0], "93.184.216.34");
  assert.equal(report.modules.http.data.http.statusCode, 200);
  assert.equal(report.modules.http.data.https.statusCode, 200);
  assert.equal(httpCalls, 2);
  assert.deepEqual(report.limits, { overallTimeoutMs: 300, moduleTimeoutMs: 100, maxConcurrent: 5 });

  const cachedReport = await runSiteDiagnostics("parallel.example", { cache: reportCache });
  assert.equal(cachedReport.cached, true);
  assert.equal(cachedReport.cacheStatus, "hit");

  const refreshed = await runSiteDiagnostics("parallel.example", completeDependencies({ cache: reportCache, bypassCache: true }));
  assert.equal(refreshed.cached, false);
  assert.equal(refreshed.cacheStatus, "refreshed");
}

async function checkPartialIsolationAndTimeoutClasses() {
  const reportCache = new DiagnosticCache({ maxEntries: 4, ttlMs: 1_000 });
  let runs = 0;
  const dependencies = completeDependencies({
    cache: reportCache,
    moduleTimeoutMs: 35,
    overallTimeoutMs: 250,
    dns: dnsFixture({ resolve4: () => new Promise(() => {}) }),
    resolveHost: async () => { runs += 1; return [{ address: "93.184.216.34", family: 4 }]; },
    inspectHttpHeaders: async (url) => {
      if (url.startsWith("https")) throw publicFailure("HTTPS 模块超时", "REQUEST_TIMEOUT");
      return httpFixture(url);
    }
  });
  const report = await runSiteDiagnostics("partial.example", dependencies);
  assert.equal(report.status, "partial");
  assert.equal(report.modules.dns.status, "timeout");
  assert.equal(report.modules.dns.code, "MODULE_TIMEOUT");
  assert.notEqual(report.modules.dns.code, "DNS_LOOKUP_FAILED", "A timeout was mislabeled as a DNS absence/failure.");
  assert.equal(report.modules.ip.status, "ok");
  assert.equal(report.modules.http.status, "partial");
  assert.equal(report.modules.http.data.http.statusCode, 200);
  assert.equal(report.modules.http.data.https, null);
  assert.equal(report.modules.ssl.status, "ok");
  assert.equal(report.cacheStatus, "not_stored_partial");
  assert(report.durationMs < 200, `Partial report exceeded its test deadline: ${report.durationMs} ms.`);

  await runSiteDiagnostics("partial.example", dependencies);
  assert.equal(runs, 2, "A partial report was cached and masked the failing module.");
}

async function checkOverallDeadlineAndCancellation() {
  let aborted = 0;
  const waitForAbort = (_value, options = {}) => new Promise((resolve, reject) => {
    const signal = options.signal;
    if (signal?.aborted) { aborted += 1; reject(signal.reason); return; }
    signal?.addEventListener("abort", () => { aborted += 1; reject(signal.reason); }, { once: true });
  });
  const report = await runSiteDiagnostics("deadline.example", {
    cache: new DiagnosticCache(),
    bypassCache: true,
    overallTimeoutMs: 70,
    moduleTimeoutMs: 500,
    maxConcurrent: 5,
    dns: dnsFixture({ resolve4: () => new Promise(() => {}) }),
    resolveHost: waitForAbort,
    lookupIp: async () => ({ ok: false }),
    inspectHttpHeaders: waitForAbort,
    inspectSslCertificate: waitForAbort
  });
  assert.equal(report.status, "partial");
  assert(report.durationMs <= 100, `Overall hard deadline was exceeded: ${report.durationMs} ms.`);
  assert(Object.values(report.modules).every((item) => item.status === "timeout"), "Overall timeout did not classify unfinished modules explicitly.");
  assert(aborted >= 4, "Abort signals were not propagated to active IP/HTTP/HTTPS/SSL modules.");
}

async function checkCacheDegradation() {
  const unavailableCache = {
    get() { throw new Error("cache unavailable"); },
    set() { throw new Error("cache unavailable"); }
  };
  const report = await runSiteDiagnostics("cache-down.example", completeDependencies({ cache: unavailableCache }));
  assert.equal(report.status, "complete");
  assert.equal(report.cacheStatus, "unavailable");
  assert.equal(report.cached, false);
}

function completeDependencies(overrides = {}) {
  return {
    cache: new DiagnosticCache({ maxEntries: 4, ttlMs: 1_000 }),
    bypassCache: false,
    overallTimeoutMs: 300,
    moduleTimeoutMs: 100,
    maxConcurrent: 5,
    resolveHost: async () => [{ address: "93.184.216.34", family: 4 }],
    dns: dnsFixture(),
    lookupIp: async (ip) => ({ ok: true, data: { ip, type: "IPv4", country: "测试", province: "未知", city: "未知", isp: "测试数据", source: "fixture" } }),
    inspectHttpHeaders: async (url) => httpFixture(url),
    inspectSslCertificate: async () => sslFixture(),
    ...overrides
  };
}

function dnsFixture(overrides = {}) {
  return {
    resolve4: async () => ["93.184.216.34"],
    resolve6: async () => [],
    resolveCname: async () => [],
    resolveNs: async () => ["ns.example.com"],
    resolveMx: async () => [],
    resolveTxt: async () => ["v=spf1 -all"],
    resolveSoa: async () => [{ nsname: "ns.example.com" }],
    ...overrides
  };
}

function httpFixture(url) {
  return {
    requestedUrl: url,
    finalUrl: url,
    statusCode: 200,
    statusText: "OK",
    redirectCount: 0,
    redirects: [],
    responseTimeMs: 1,
    securityChecks: [],
    headers: { all: {}, security: {}, server: {}, content: {}, cache: {}, other: {} }
  };
}

function sslFixture() {
  return { hostname: "example.com", issuer: { O: "Fixture CA" }, validNow: true, domainMatches: true, authorized: true, remainingDays: 90 };
}

function publicFailure(message, code) {
  return Object.assign(new Error(message), { publicCode: code });
}

function expectCode(task, code) {
  assert.throws(task, (error) => error.publicCode === code);
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
