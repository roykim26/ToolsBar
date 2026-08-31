const dns = require("node:dns").promises;
const net = require("node:net");
const { URL, domainToASCII } = require("node:url");
const { lookupIp } = require("./ipLookup");
const { inspectHttpHeaders } = require("./httpHeadersInspector");
const { inspectSslCertificate } = require("./sslCertificateInspector");
const { DiagnosticCache } = require("./diagnosticCache");
const { evaluateDiagnostic, summarizeFindings } = require("./diagnosticRules");
const { publicError, resolvePublicHost, validatePublicHostname, validateResolvedAddresses } = require("./networkTargetPolicy");

const REPORT_VERSION = "site-check-v2";
const MAX_RECORDS = 32;
const OVERALL_TIMEOUT_MS = 9_000;
const MODULE_TIMEOUT_MS = 4_500;
const MAX_MODULE_CONCURRENCY = 5;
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
  catch (error) {
    const empty = error?.code === "ENODATA" || error?.code === "ENOTFOUND";
    const timedOut = ["ETIME", "ETIMEDOUT", "DNS_LOOKUP_TIMEOUT"].includes(error?.code) || ["REQUEST_TIMEOUT", "DNS_LOOKUP_TIMEOUT"].includes(error?.publicCode);
    return {
      status: empty ? "no_data" : timedOut ? "timeout" : "error",
      records: [],
      error: empty ? "DNS 未返回该类型记录" : timedOut ? "DNS 查询超时" : "DNS 查询失败",
      code: empty ? "DNS_NO_DATA" : timedOut ? "DNS_LOOKUP_TIMEOUT" : error?.code || "DNS_LOOKUP_FAILED"
    };
  }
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
    statuses: { A: a.status, AAAA: aaaa.status, CNAME: cname.status, NS: ns.status, MX: mx.status, TXT: txt.status, SOA: soa.status, DMARC: dmarc.status },
    mail: { mx: mx.records, spf: txt.records.filter((item) => item.toLowerCase().includes("v=spf1")), dmarc: dmarc.records.flat().some((item) => item.toLowerCase().includes("v=dmarc1")) },
    checkedAt: new Date().toISOString()
  };
}

function moduleOk(data) { return { status: "ok", data }; }

function dnsModule(data) {
  const statuses = Object.values(data.statuses || {});
  const incomplete = statuses.filter((status) => status === "timeout" || status === "error");
  return incomplete.length
    ? { status: "partial", data, error: "部分 DNS 记录检测未完成" }
    : moduleOk(data);
}

function moduleFailed(error) {
  const code = error?.publicCode || error?.code || "MODULE_FAILED";
  const timedOut = ["MODULE_TIMEOUT", "DIAGNOSTIC_TIMEOUT", "REQUEST_TIMEOUT", "DNS_LOOKUP_TIMEOUT"].includes(code);
  return {
    status: timedOut ? "timeout" : "failed",
    error: error?.message || (timedOut ? "模块检测超时，请稍后重试。" : "模块检测失败"),
    code
  };
}

function withTimeout(task, timeoutMs = MODULE_TIMEOUT_MS, options = {}) {
  const parentSignal = options.signal;
  const controller = new AbortController();
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      parentSignal?.removeEventListener("abort", onParentAbort);
      callback(value);
    };
    const onParentAbort = () => {
      controller.abort(parentSignal.reason);
      finish(reject, parentSignal.reason || publicError("诊断达到整体时限。", "DIAGNOSTIC_TIMEOUT"));
    };
    const timer = setTimeout(() => {
      const error = publicError("模块检测超时，请稍后重试。", "MODULE_TIMEOUT");
      controller.abort(error);
      finish(reject, error);
    }, timeoutMs);

    if (parentSignal?.aborted) {
      onParentAbort();
      return;
    }
    parentSignal?.addEventListener("abort", onParentAbort, { once: true });
    Promise.resolve()
      .then(() => task(controller.signal))
      .then((value) => finish(resolve, value), (error) => finish(reject, error));
  });
}

function createConcurrencyLimiter(maxConcurrent = MAX_MODULE_CONCURRENCY) {
  const limit = Math.max(1, Math.floor(maxConcurrent));
  const queue = [];
  let active = 0;
  const drain = () => {
    while (active < limit && queue.length) {
      const item = queue.shift();
      active += 1;
      Promise.resolve()
        .then(item.task)
        .then(item.resolve, item.reject)
        .finally(() => {
          active -= 1;
          drain();
        });
    }
  };
  return (task) => new Promise((resolve, reject) => {
    queue.push({ task, resolve, reject });
    drain();
  });
}

async function runSettledTasks(definitions, maxConcurrent = MAX_MODULE_CONCURRENCY) {
  const schedule = createConcurrencyLimiter(maxConcurrent);
  return Promise.allSettled(definitions.map((definition) => schedule(definition.run)));
}

function optionMs(value, fallback, minimum, maximum) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(maximum, Math.max(minimum, Math.floor(number))) : fallback;
}

async function collectIpAddresses(hostname, resolveHost, ipLookupFn, signal) {
  const addresses = validateResolvedAddresses(await resolveHost(hostname, { signal }));
  const uniqueAddresses = [...new Map(addresses.map((item) => [item.address, item])).values()].slice(0, 4);
  const lookups = await Promise.allSettled(uniqueAddresses.map((item) => ipLookupFn(item.address, { signal })));
  return uniqueAddresses.map((item, index) => {
    const result = lookups[index].status === "fulfilled" ? lookups[index].value : null;
    return result?.ok
      ? { ...result.data, ip: item.address, type: item.family === 6 ? "IPv6" : "IPv4" }
      : { ip: item.address, type: item.family === 6 ? "IPv6" : "IPv4", country: "未知", province: "未知", city: "未知", isp: "未知", source: "查询未命中" };
  });
}

function httpAttempt(protocol, settled) {
  if (settled.status === "fulfilled") return { protocol, ...settled.value };
  const failed = moduleFailed(settled.reason);
  return { protocol, error: failed.error, code: failed.code, status: failed.status };
}

async function runSiteDiagnostics(input, dependencies = {}) {
  const target = normalizeDiagnosticTarget(input);
  const reportCache = dependencies.cache || cache;
  const bypassCache = dependencies.bypassCache === true;
  const key = `${REPORT_VERSION}:${target.hostname}:${target.protocol}:ip2region-v1`;
  let cacheAvailable = true;
  if (!bypassCache) {
    try {
      const cached = reportCache.get(key);
      if (cached) return cached;
    } catch {
      cacheAvailable = false;
    }
  }

  const startedAt = Date.now();
  const checkedAt = new Date().toISOString();
  const overallTimeoutMs = optionMs(dependencies.overallTimeoutMs, OVERALL_TIMEOUT_MS, 50, OVERALL_TIMEOUT_MS);
  const moduleTimeoutMs = optionMs(dependencies.moduleTimeoutMs ?? dependencies.timeoutMs, MODULE_TIMEOUT_MS, 10, overallTimeoutMs);
  const maxConcurrent = optionMs(dependencies.maxConcurrent, MAX_MODULE_CONCURRENCY, 1, MAX_MODULE_CONCURRENCY);
  const overallController = new AbortController();
  const overallTimer = setTimeout(() => {
    overallController.abort(publicError("诊断达到整体时限，已保留完成模块。", "DIAGNOSTIC_TIMEOUT"));
  }, overallTimeoutMs);
  const resolveHost = dependencies.resolveHost || resolvePublicHost;
  const ipLookupFn = dependencies.lookupIp || lookupIp;
  const httpInspector = dependencies.inspectHttpHeaders || inspectHttpHeaders;
  const sslInspector = dependencies.inspectSslCertificate || inspectSslCertificate;
  const runModule = (task) => withTimeout(task, moduleTimeoutMs, { signal: overallController.signal });
  const definitions = [
    { name: "dns", run: () => runModule((signal) => collectDns(target.hostname, { ...dependencies, signal })) },
    { name: "ip", run: () => runModule((signal) => collectIpAddresses(target.hostname, resolveHost, ipLookupFn, signal)) },
    { name: "http", run: () => runModule((signal) => httpInspector(`http://${target.hostname}/`, { timeoutMs: moduleTimeoutMs, maxRedirects: 5, signal })) },
    { name: "https", run: () => runModule((signal) => httpInspector(`https://${target.hostname}/`, { timeoutMs: moduleTimeoutMs, maxRedirects: 5, signal })) },
    { name: "ssl", run: () => runModule((signal) => sslInspector(`https://${target.hostname}/`, { timeoutMs: moduleTimeoutMs, signal })) }
  ];

  let settled;
  try {
    settled = await runSettledTasks(definitions, maxConcurrent);
  } finally {
    clearTimeout(overallTimer);
  }
  const byName = Object.fromEntries(definitions.map((definition, index) => [definition.name, settled[index]]));
  const httpAttempts = [httpAttempt("http", byName.http), httpAttempt("https", byName.https)];
  const successfulHttp = httpAttempts.filter((item) => !item.error);
  const httpStatus = successfulHttp.length === 2 ? "ok" : successfulHttp.length ? "partial" : httpAttempts.every((item) => item.status === "timeout") ? "timeout" : "failed";
  const modules = {
    dns: byName.dns.status === "fulfilled" ? dnsModule(byName.dns.value) : moduleFailed(byName.dns.reason),
    ip: byName.ip.status === "fulfilled" ? moduleOk(byName.ip.value) : moduleFailed(byName.ip.reason),
    http: {
      status: httpStatus,
      data: {
        http: successfulHttp.find((item) => item.protocol === "http") || null,
        https: successfulHttp.find((item) => item.protocol === "https") || null,
        attempts: httpAttempts
      },
      ...(httpStatus === "ok" ? {} : { error: httpStatus === "partial" ? "部分协议检测未完成" : "HTTP 与 HTTPS 检测均未完成" })
    },
    ssl: byName.ssl.status === "fulfilled" ? moduleOk(byName.ssl.value) : moduleFailed(byName.ssl.reason)
  };
  const findings = evaluateDiagnostic(modules, checkedAt);
  const summary = summarizeFindings(findings);
  const report = {
    version: REPORT_VERSION,
    status: Object.values(modules).every((item) => item.status === "ok") ? "complete" : "partial",
    cached: false,
    cacheStatus: bypassCache ? "refreshed" : cacheAvailable ? "miss" : "unavailable",
    limits: { overallTimeoutMs, moduleTimeoutMs, maxConcurrent },
    target: { hostname: target.hostname, protocol: target.protocol, origin: `${target.protocol}://${target.hostname}/` },
    checkedAt,
    durationMs: Date.now() - startedAt,
    modules,
    findings,
    summary: { ...summary, normalCount: summary.normal, attentionCount: summary.critical + summary.warning + summary.reminder },
    nextSteps: findings.filter((item) => item.severity !== "normal").slice(0, 5).map((item) => ({ title: item.title, suggestion: item.suggestion, relatedRoute: item.relatedRoute }))
  };
  if (report.status !== "complete") {
    report.cacheStatus = cacheAvailable ? "not_stored_partial" : "unavailable";
    return report;
  }
  if (!cacheAvailable) return report;
  try {
    return reportCache.set(key, report);
  } catch {
    return { ...report, cacheStatus: "unavailable" };
  }
}

module.exports = {
  REPORT_VERSION,
  OVERALL_TIMEOUT_MS,
  MODULE_TIMEOUT_MS,
  MAX_MODULE_CONCURRENCY,
  cache,
  collectDns,
  createConcurrencyLimiter,
  normalizeDiagnosticTarget,
  runSettledTasks,
  runSiteDiagnostics,
  withTimeout
};
