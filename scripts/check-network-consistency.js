const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const {
  SEVERITY_ORDER,
  evaluateDiagnostic,
  evaluateHttpFindings,
  evaluateSslFindings
} = require("../src/services/diagnosticRules");
const { runSiteDiagnostics } = require("../src/services/siteDiagnostics");

const checkedAt = "2026-08-31T00:00:00.000Z";
const root = path.join(__dirname, "..");

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

async function main() {
  checkSharedHttpAndSslRules();
  checkDnsUnknownIsNotAbsence();
  await checkSiteDnsPartialPropagation();
  checkPageResponsibilities();
  checkStatusPresentation();
  console.log("Network consistency checks passed: shared HTTP/SSL findings, DNS unknown states, and page responsibility boundaries.");
}

function checkSharedHttpAndSslRules() {
  const httpEvidence = {
    protocol: "https",
    statusCode: 503,
    statusText: "Service Unavailable",
    redirectCount: 4,
    securityChecks: [{ header: "strict-transport-security", label: "HSTS", present: false }]
  };
  const sslEvidence = {
    validNow: false,
    domainMatches: false,
    authorized: false,
    authorizationError: "unable to verify certificate chain",
    remainingDays: -1
  };
  const siteFindings = evaluateDiagnostic({
    dns: healthyDns(),
    http: { status: "partial", data: { http: null, https: httpEvidence } },
    ssl: { status: "ok", data: sslEvidence }
  }, checkedAt);

  assert.deepEqual(
    siteFindings.filter((item) => item.relatedRoute === "/tools/http-headers"),
    evaluateHttpFindings(httpEvidence, checkedAt),
    "HTTP evidence must produce identical findings on the single tool and Site Check."
  );
  assert.deepEqual(
    siteFindings.filter((item) => item.relatedRoute === "/tools/ssl-certificate"),
    evaluateSslFindings(sslEvidence, checkedAt),
    "SSL evidence must produce identical findings on the single tool and Site Check."
  );
  assert.deepEqual(
    siteFindings.map((item) => item.severity),
    [...siteFindings].sort((left, right) => SEVERITY_ORDER[left.severity] - SEVERITY_ORDER[right.severity]).map((item) => item.severity),
    "Site Check findings must preserve the shared severity order."
  );
}

function checkDnsUnknownIsNotAbsence() {
  const findings = evaluateDiagnostic({
    dns: {
      status: "partial",
      data: {
        records: { A: [], AAAA: [], CNAME: [], NS: [], MX: [], TXT: [], SOA: [] },
        statuses: { A: "timeout", AAAA: "error", DMARC: "timeout" },
        mail: { dmarc: false }
      }
    },
    http: { status: "ok", data: { http: healthyHttp("http"), https: healthyHttp("https") } },
    ssl: { status: "ok", data: healthySsl() }
  }, checkedAt);
  const titles = findings.map((item) => item.title);
  assert(titles.includes("DNS 地址记录未完成检测"), "DNS timeout/error must remain an unknown state.");
  assert(titles.includes("DMARC 记录未完成检测"), "DMARC timeout must remain an unknown state.");
  assert(!titles.includes("域名没有 A 或 AAAA 记录"), "DNS timeout/error must not be reported as confirmed missing address records.");
  assert(!titles.includes("未发现 IPv6 地址"), "AAAA timeout/error must not be reported as confirmed missing IPv6.");
  assert(!titles.includes("未发现 DMARC 记录"), "DMARC timeout must not be reported as confirmed missing configuration.");
}

async function checkSiteDnsPartialPropagation() {
  const noData = () => Promise.reject(Object.assign(new Error("no data"), { code: "ENODATA" }));
  const timedOut = () => Promise.reject(Object.assign(new Error("timeout"), { code: "DNS_LOOKUP_TIMEOUT" }));
  const report = await runSiteDiagnostics("example.com", {
    bypassCache: true,
    dns: {
      resolve4: timedOut,
      resolve6: timedOut,
      resolveCname: noData,
      resolveNs: noData,
      resolveMx: noData,
      resolveTxt: (hostname) => hostname.startsWith("_dmarc.") ? timedOut() : noData(),
      resolveSoa: noData
    },
    resolveHost: async () => [{ address: "203.0.113.10", family: 4 }],
    lookupIp: async () => ({ ok: true, data: { country: "测试", province: "测试", city: "测试", isp: "测试" } }),
    inspectHttpHeaders: async (url) => healthyHttp(url.startsWith("https:") ? "https" : "http"),
    inspectSslCertificate: async () => healthySsl(),
    overallTimeoutMs: 500,
    moduleTimeoutMs: 250
  });
  const titles = report.findings.map((item) => item.title);
  assert.equal(report.status, "partial", "A DNS subquery timeout must make the Site Check report partial.");
  assert.equal(report.modules.dns.status, "partial", "DNS subquery timeout must be visible at module level.");
  assert.equal(report.modules.dns.data.statuses.A, "timeout");
  assert.equal(report.modules.dns.data.statuses.AAAA, "timeout");
  assert.equal(report.modules.dns.data.statuses.DMARC, "timeout");
  assert(titles.includes("DNS 地址记录未完成检测") && !titles.includes("域名没有 A 或 AAAA 记录"));
}

function checkPageResponsibilities() {
  const serverSource = fs.readFileSync(path.join(root, "server.js"), "utf8");
  const appSource = fs.readFileSync(path.join(root, "public", "assets", "app.js"), "utf8");
  const siteSource = fs.readFileSync(path.join(root, "public", "assets", "site-check.js"), "utf8");
  const domainServer = between(serverSource, "async function lookupDomain(domain)", "async function lookupDomainRecord");
  const domainClient = between(appSource, "function renderDomainResult(data)", "function formatDomainRecord");

  assert(!domainServer.includes("evaluateDiagnostic") && !domainServer.includes("diagnosticFindings"), "Domain must not run Site Check diagnostic rules.");
  assert(!domainClient.includes("data.findings") && !domainClient.includes("item.severity"), "Domain must remain a DNS/IP result with HTTP/SSL summaries only.");
  assert(domainClient.includes('href: "/tools/site-check"'), "Domain must hand cross-module diagnosis off to Site Check.");
  assert(siteSource.includes("item.evidence") && siteSource.includes("item.impact") && siteSource.includes("item.suggestion"), "Site Check must own cross-module evidence, impact, and next steps.");
}

function checkStatusPresentation() {
  const serverSource = fs.readFileSync(path.join(root, "server.js"), "utf8");
  const appSource = fs.readFileSync(path.join(root, "public", "assets", "app.js"), "utf8");
  const siteSource = fs.readFileSync(path.join(root, "src", "services", "siteDiagnostics.js"), "utf8");
  assert(serverSource.includes('error.code === "DNS_LOOKUP_TIMEOUT" ? "timeout" : "error"'), "DNS and Domain APIs must preserve timeout separately from error.");
  assert(serverSource.includes('primaryStatuses.includes("timeout")') && serverSource.includes('code: "DNS_LOOKUP_TIMEOUT"'), "Domain must not report timed-out primary DNS records as confirmed absent.");
  assert(serverSource.includes('result.code === "DNS_LOOKUP_TIMEOUT" ? 504 : 400'), "Domain DNS timeout must retain the timeout HTTP response class.");
  assert(serverSource.includes("暂无法确认是否已配置"), "DNS mail-policy timeout/error must not claim that a record is absent.");
  assert(siteSource.includes('status: empty ? "no_data" : timedOut ? "timeout" : "error"'), "Site Check DNS record states must match the single-tool state vocabulary.");
  assert(siteSource.includes('status: "partial", data, error: "部分 DNS 记录检测未完成"'), "Site Check must expose partial DNS subqueries at module level.");
  assert(appSource.includes('"查询超时，状态未知"') && appSource.includes('? "检测超时" : "未完成"'), "DNS and Domain UIs must distinguish timeout from failure or absence.");
}

function healthyDns() {
  return {
    status: "ok",
    data: {
      records: { A: ["203.0.113.10"], AAAA: ["2001:db8::10"], CNAME: [], NS: [], MX: [], TXT: [], SOA: [] },
      statuses: { A: "ok", AAAA: "ok", DMARC: "ok" },
      mail: { dmarc: true }
    }
  };
}

function healthyHttp(protocol) {
  return { protocol, statusCode: 200, statusText: "OK", redirectCount: 0, securityChecks: [] };
}

function healthySsl() {
  return { validNow: true, domainMatches: true, authorized: true, authorizationError: "", remainingDays: 90 };
}

function between(source, start, end) {
  const startIndex = source.indexOf(start);
  const endIndex = source.indexOf(end, startIndex + start.length);
  assert(startIndex >= 0 && endIndex > startIndex, `Unable to isolate source between ${start} and ${end}.`);
  return source.slice(startIndex, endIndex);
}
