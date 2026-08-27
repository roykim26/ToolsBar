const assert = require("node:assert/strict");
const { DiagnosticCache } = require("../src/services/diagnosticCache");
const { evaluateDiagnostic, summarizeFindings } = require("../src/services/diagnosticRules");
const { normalizeDiagnosticTarget, runSiteDiagnostics } = require("../src/services/siteDiagnostics");

async function main() {
function expectCode(task, code) { assert.throws(task, (error) => error.publicCode === code); }

expectCode(() => normalizeDiagnosticTarget("http://127.0.0.1"), "PRIVATE_TARGET");
expectCode(() => normalizeDiagnosticTarget("https://example.com:8443"), "PORT_BLOCKED");
assert.deepEqual(normalizeDiagnosticTarget("EXAMPLE.com."), { hostname: "example.com", protocol: "https", origin: "https://example.com" });

const cache = new DiagnosticCache({ maxEntries: 2, ttlMs: 10 });
cache.set("one", { value: 1 }, 0); assert.equal(cache.get("one", 5).value, 1); assert.equal(cache.get("one", 11), null);
cache.set("a", { value: 1 }); cache.set("b", { value: 2 }); cache.set("c", { value: 3 }); assert.equal(cache.get("a"), null);

const checkedAt = "2026-08-27T00:00:00.000Z";
const findings = evaluateDiagnostic({
  dns: { status: "ok", data: { records: { A: ["203.0.113.10"], AAAA: [], MX: [], TXT: [], CNAME: [], NS: [], SOA: [] }, mail: { dmarc: false } } },
  http: { status: "ok", data: { http: { protocol: "http", statusCode: 500, statusText: "Server Error", redirectCount: 4, securityChecks: [{ header: "strict-transport-security", label: "HSTS", present: false }] }, https: null } },
  ssl: { status: "ok", data: { validNow: true, domainMatches: true, authorized: true, remainingDays: 20 } }
}, checkedAt);
assert.equal(findings[0].severity, "warning"); assert.equal(findings.every((item) => item.checkedAt === checkedAt && item.evidence && item.confidence), true);
assert.equal(summarizeFindings(findings).reminder >= 1, true);

let calls = 0;
const report = await runSiteDiagnostics("example.com", {
  timeoutMs: 100,
  resolveHost: async () => [{ address: "93.184.216.34", family: 4 }],
  dns: {
    resolve4: async () => ["93.184.216.34"], resolve6: async () => [], resolveCname: async () => [], resolveNs: async () => ["ns.example.com"],
    resolveMx: async () => [], resolveTxt: async () => ["v=spf1 -all"], resolveSoa: async () => [{ nsname: "ns.example.com" }]
  },
  lookupIp: async (ip) => ({ ok: true, data: { ip, type: "IPv4", country: "测试", province: "未知", city: "未知", isp: "测试数据", source: "fixture" } }),
  inspectHttpHeaders: async (url) => { calls += 1; return { requestedUrl: url, finalUrl: url, protocol: url.startsWith("https") ? "https" : "http", statusCode: 200, statusText: "OK", redirectCount: 0, redirects: [], responseTimeMs: 1, securityChecks: [], headers: { all: {}, security: {}, server: {}, content: {}, cache: {}, other: {} } }; },
  inspectSslCertificate: async () => ({ hostname: "example.com", issuer: { O: "Fixture CA" }, validNow: true, domainMatches: true, authorized: true, remainingDays: 90 })
});
assert.equal(report.status, "complete"); assert.equal(report.modules.dns.data.records.A[0], "93.184.216.34"); assert.equal(calls, 2);
const cachedReport = await runSiteDiagnostics("example.com", { resolveHost: async () => [], lookupIp: async () => ({ ok: false }) });
assert.equal(cachedReport.cached, true);
console.log("Site diagnostics checks passed.");
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
