const dns = require("node:dns").promises;
const net = require("node:net");
const { URL, domainToASCII } = require("node:url");
const { lookupIp } = require("./ipLookup");
const { inspectHttpHeaders } = require("./httpHeadersInspector");
const { inspectSslCertificate } = require("./sslCertificateInspector");
const { DiagnosticCache } = require("./diagnosticCache");
const { evaluateDiagnostic, summarizeFindings } = require("./diagnosticRules");
const { publicError, resolvePublicHost, validatePublicHostname, validateResolvedAddresses } = require("./networkTargetPolicy");

const REPORT_VERSION = "site-check-v1";
const MAX_RECORDS = 32;
const cache = new DiagnosticCache({ maxEntries: 100, ttlMs: 180_000 });

function normalizeDiagnosticTarget(input) {
  const value = String(input || "").trim();
  if (!value || value.length > 2048) throw publicError("请输入域名或完整的 HTTP/HTTPS 地址。", "INVALID_TARGET");
  let target;
  try { target = new URL(value.includes("://") ? value : `https://${value}`); } catch { throw publicError("地址格式不正确。", "INVALID_TARGET"); }
  if (!["http:", "https:"].includes(target.protocol)) throw publicError("仅支持 HTTP 和 HTTPS 地址。", "UNSUPPORTED_PROTOCOL");
  if (target.username || target.password) throw publicError("目标不能包含用户名或密码。", "URL_CREDENTIALS_BLOCKED");
  if (target.port && !["80", "443"].includes(target.port)) throw publicError("仅允许标准 HTTP/HTTPS 端口。", "PORT_BLOCKED");
  const hostname = domainToASCII(target.hostname.replace(/\.$/, "").toLowerCase());
  if (!hostname) throw publicError("域名格式不正确。", "INVALID_TARGET");
  validatePublicHostname(hostname);
  return { hostname, protocol: target.protocol === "http:" ? "http" : "https", origin: `${target.protocol}//${hostname}${target.port ? `:${target.port}` : ""}` };
}

function capped(values) {
  return [...new Set((Array.isArray(values) ? values : []).map((value) => {
    if (typeof value === "string") return value;
    if (value && typeof value === "object") return value.exchange ? `${value.exchange} (${value.priority ?? 0})` : value.nsname || value.host || value.cname || JSON.stringify(value);
    return String(value);
  }).filter(Boolean))].slice(0, MAX_RECORDS);
}

async function resolveRecord(resolve, domain, type) {
  try { return { status: "ok", records: capped(await resolve[type](domain)) }; }
  catch (error) { return { status: error?.code === "ENODATA" || error?.code === "ENOTFOUND" ? "empty" : "failed", records: [], error: error?.code === "ETIME" ? "DNS 查询超时" : "DNS 查询未返回记录" }; }
}

async function collectDns(hostname, dependencies = {}) {
  const resolver = dependencies.dns || dns;
  const [a, aaaa, cname, ns, mx, txt, soa, dmarc] = await Promise.all([
    resolveRecord(resolver, hostname, "resolve4"), resolveRecord(resolver, hostname, "resolve6"), resolveRecord(resolver, hostname, "resolveCname"),
    resolveRecord(resolver, hostname, "resolveNs"), resolveRecord(resolver, hostname, "resolveMx"), resolveRecord(resolver, hostname, "resolveTxt"),
    resolveRecord(resolver, hostname, "resolveSoa"), resolveRecord(resolver, `_dmarc.${hostname}`, "resolveTxt")
  ]);
  const addresses = [...a.records, ...aaaa.records].map((address) => ({ address, family: net.isIP(address) }));
  if (addresses.length) validateResolvedAddresses(addresses);
  return {
    records: { A: a.records, AAAA: aaaa.records, CNAME: cname.records, NS: ns.records, MX: mx.records, TXT: txt.records, SOA: soa.records },
    statuses: { A: a.status, AAAA: aaaa.status, CNAME: cname.status, NS: ns.status, MX: mx.status, TXT: txt.status, SOA: soa.status },
    mail: { mx: mx.records, spf: txt.records.filter((item) => item.toLowerCase().includes("v=spf1")), dmarc: dmarc.records.flat().some((item) => item.toLowerCase().includes("v=dmarc1")) },
    checkedAt: new Date().toISOString()
  };
}

function moduleOk(data) { return { status: "ok", data }; }
function moduleFailed(error) { return { status: "failed", error: error?.message || "模块检测失败", code: error?.publicCode || "MODULE_FAILED" }; }

async function withTimeout(task, timeoutMs = 4_500) {
  return Promise.race([Promise.resolve().then(task), new Promise((_, reject) => setTimeout(() => reject(publicError("模块检测超时，请稍后重试。", "REQUEST_TIMEOUT")), timeoutMs))]);
}

async function runSiteDiagnostics(input, dependencies = {}) {
  const target = normalizeDiagnosticTarget(input);
  const key = `${REPORT_VERSION}:${target.hostname}:${target.protocol}:ip2region-v1`;
  const cached = cache.get(key);
  if (cached) return cached;
  const startedAt = Date.now();
  const now = new Date().toISOString();
  const resolveHost = dependencies.resolveHost || resolvePublicHost;
  const ipLookupFn = dependencies.lookupIp || lookupIp;
  const httpInspector = dependencies.inspectHttpHeaders || inspectHttpHeaders;
  const sslInspector = dependencies.inspectSslCertificate || inspectSslCertificate;
  const modules = {};
  const dnsResult = await withTimeout(() => collectDns(target.hostname, dependencies), dependencies.timeoutMs || 4_500).then(moduleOk, moduleFailed);
  modules.dns = dnsResult;
  const addresses = await withTimeout(() => resolveHost(target.hostname), dependencies.timeoutMs || 4_500).then(validateResolvedAddresses, () => []).catch(() => []);
  const uniqueAddresses = [...new Map(addresses.map((item) => [item.address, item])).values()].slice(0, 4);
  modules.ip = { status: "ok", data: await Promise.all(uniqueAddresses.map(async (item) => { const result = await ipLookupFn(item.address); return result?.ok ? { ...result.data, ip: item.address, type: item.family === 6 ? "IPv6" : "IPv4" } : { ip: item.address, type: item.family === 6 ? "IPv6" : "IPv4", country: "未知", province: "未知", city: "未知", isp: "未知", source: "查询未命中" }; })) };

  const base = `${target.protocol}://${target.hostname}/`;
  const httpTasks = ["http", "https"].map((protocol) => withTimeout(() => httpInspector(`${protocol}://${target.hostname}/`, { timeoutMs: dependencies.timeoutMs || 4_500, maxRedirects: 5 }), dependencies.timeoutMs || 4_500).then((data) => ({ protocol, ...data }), (error) => ({ protocol, error: error?.message || "连接失败", code: error?.publicCode || "CONNECTION_FAILED" })));
  const [httpResults, sslResult] = await Promise.all([
    Promise.all(httpTasks),
    withTimeout(() => sslInspector(`https://${target.hostname}/`, { timeoutMs: dependencies.timeoutMs || 4_500 }), dependencies.timeoutMs || 4_500).then(moduleOk, moduleFailed)
  ]);
  modules.http = { status: httpResults.some((item) => !item.error) ? "ok" : "failed", data: { http: httpResults.find((item) => item.protocol === "http" && !item.error), https: httpResults.find((item) => item.protocol === "https" && !item.error), attempts: httpResults } };
  modules.ssl = sslResult;
  const findings = evaluateDiagnostic(modules, now);
  const summary = summarizeFindings(findings);
  const report = {
    version: REPORT_VERSION, status: Object.values(modules).every((item) => item.status === "ok") ? "complete" : "partial", cached: false,
    target: { hostname: target.hostname, protocol: target.protocol, origin: base }, checkedAt: now, durationMs: Date.now() - startedAt,
    summary: { ...summary, normalCount: summary.normal, attentionCount: summary.critical + summary.warning + summary.reminder },
    modules, findings,
    nextSteps: findings.filter((item) => item.severity !== "normal").slice(0, 5).map((item) => ({ title: item.title, suggestion: item.suggestion, relatedRoute: item.relatedRoute }))
  };
  return cache.set(key, report);
}

module.exports = { REPORT_VERSION, cache, collectDns, normalizeDiagnosticTarget, runSiteDiagnostics };
