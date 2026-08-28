const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const dns = require("node:dns").promises;
const { URL, domainToASCII } = require("node:url");
const { lookupIp } = require("./src/services/ipLookup");
const { inspectHttpHeaders } = require("./src/services/httpHeadersInspector");
const { inspectSslCertificate } = require("./src/services/sslCertificateInspector");
const { runSiteDiagnostics } = require("./src/services/siteDiagnostics");
const { evaluateHttpFindings, evaluateSslFindings } = require("./src/services/diagnosticRules");
const { enhancePageHtml } = require("./src/services/pageEnhancer");
const { siteConfig, renderTemplate } = require("./src/config/siteConfig");
const { publicRoutes } = require("./src/config/publicRoutes");
const { vendorAssets } = require("./src/config/vendorAssets");

const PORT = siteConfig.port;
const SITE_ORIGIN = siteConfig.origin;
const COMMIT_SHA_PATTERN = /^[0-9a-f]{40}$/i;

function resolveAppVersion() {
  const explicitVersion = String(process.env.APP_VERSION || "").trim();
  if (explicitVersion) return explicitVersion;

  const releaseDirName = path.basename(fs.realpathSync.native(__dirname));
  if (COMMIT_SHA_PATTERN.test(releaseDirName)) return releaseDirName;

  try {
    const gitHeadPath = path.join(__dirname, ".git", "HEAD");
    const head = fs.readFileSync(gitHeadPath, "utf8").trim();
    if (head.startsWith("ref:")) {
      const refPath = head.slice(5).trim();
      const ref = fs.readFileSync(path.join(__dirname, ".git", refPath), "utf8").trim();
      if (COMMIT_SHA_PATTERN.test(ref)) return ref;
    }
    if (COMMIT_SHA_PATTERN.test(head)) return head;
  } catch (error) {
    // Production archives do not include .git, so falling back is expected there.
  }

  return "development";
}

const APP_VERSION = resolveAppVersion();
const PUBLIC_DIR = path.join(__dirname, "public");
const LOG_DIR = path.join(__dirname, "logs");
const ERROR_LOG_PATH = path.join(LOG_DIR, "error.log");
const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000);
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX || 120);
const rateLimitBuckets = new Map();
const DNS_RECORD_TYPES = new Set(["A", "AAAA", "CNAME", "MX", "TXT", "NS", "SOA", "ALL"]);
const DNS_LOOKUP_TIMEOUT_MS = 2_000;
const DNS_CACHE_TTL_MS = 120_000;
const dnsCache = new Map();
const EXCHANGE_RATE_API_URL = "https://open.er-api.com/v6/latest/USD";
const EXCHANGE_RATE_CACHE_MS = 60 * 60 * 1000;
const exchangeRateCache = {
  expiresAt: 0,
  data: null
};
const SUPPORTED_CURRENCY_CODES = new Set(["CNY", "USD", "EUR", "JPY", "HKD", "GBP", "AUD", "CAD", "SGD", "KRW", "THB"]);

const legacyHtmlRoutes = new Map();
for (const [route, page] of publicRoutes) {
  const legacyPath = `/${page}`;
  if (!legacyHtmlRoutes.has(legacyPath)) legacyHtmlRoutes.set(legacyPath, route);
}

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml"
};

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    ...securityHeaders(),
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(body));
}

function sendFile(res, filePath, cacheControl = "public, max-age=300") {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      sendStaticPage(res, "404.html", 404);
      return;
    }

    const ext = path.extname(filePath);
    res.writeHead(200, {
      ...securityHeaders(),
      "Content-Type": mimeTypes[ext] || "application/octet-stream",
      "Cache-Control": cacheControl,
      "X-Content-Type-Options": "nosniff"
    });
    res.end(content);
  });
}

function sendStaticPage(res, page, statusCode = 200, route = "") {
  const filePath = path.join(PUBLIC_DIR, page);
  fs.readFile(filePath, "utf8", (error, html) => {
    if (error) {
      res.writeHead(statusCode, { "Content-Type": "text/plain; charset=utf-8" });
      res.end(statusCode === 404 ? "页面不存在" : "服务异常");
      return;
    }

    res.writeHead(statusCode, {
      ...securityHeaders(),
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff"
    });
    res.end(renderTemplate(enhancePageHtml(html, route, { adsEnabled: siteConfig.adsEnabled })));
  });
}

function sendTemplateAsset(res, page, contentType) {
  const filePath = path.join(PUBLIC_DIR, page);
  fs.readFile(filePath, "utf8", (error, content) => {
    if (error) {
      sendStaticPage(res, "404.html", 404);
      return;
    }

    res.writeHead(200, {
      ...securityHeaders(),
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff"
    });
    res.end(renderTemplate(content));
  });
}

async function handleApi(req, res, url) {
  const limit = checkRateLimit(getClientIp(req));
  if (!limit.allowed) {
    sendJson(res, 429, {
      ok: false,
      message: "请求过于频繁，请稍后再试。",
      retryAfter: limit.retryAfter
    });
    return;
  }

  if (req.method !== "GET") {
    sendJson(res, 404, { ok: false, message: "接口不存在" });
    return;
  }

  if (url.pathname === "/api/ip-lookup") {
    const ip = (url.searchParams.get("ip") || "").trim();
    const result = await lookupIp(ip);
    sendJson(res, result.ok ? 200 : 400, result);
    return;
  }

  if (url.pathname === "/api/my-ip") {
    const ip = getClientIp(req);
    const result = await lookupIp(ip);
    sendJson(res, 200, {
      ok: true,
      data: {
        ip,
        lookup: result.ok ? result.data : null
      }
    });
    return;
  }

  if (url.pathname === "/api/exchange-rates") {
    const result = await getExchangeRates();
    sendJson(res, result.ok ? 200 : 502, result);
    return;
  }

  if (url.pathname === "/api/dns-lookup") {
    const domain = normalizeDomain(url.searchParams.get("domain") || "");
    const type = String(url.searchParams.get("type") || "A").trim().toUpperCase();

    if (!domain) {
      sendJson(res, 400, { ok: false, message: "请输入要查询的域名。" });
      return;
    }

    if (!DNS_RECORD_TYPES.has(type)) {
      sendJson(res, 400, { ok: false, message: "暂不支持该 DNS 记录类型。" });
      return;
    }

    const result = await lookupDns(domain, type);
    const statusCode = result.code === "DNS_LOOKUP_TIMEOUT" ? 504 : result.ok ? 200 : 400;
    sendJson(res, statusCode, result);
    return;
  }

  if (url.pathname === "/api/domain-lookup") {
    const domain = normalizeDomain(url.searchParams.get("domain") || "");
    if (!domain) {
      sendJson(res, 400, { ok: false, message: "请输入要查询的域名。" });
      return;
    }

    const result = await lookupDomain(domain);
    sendJson(res, result.ok ? 200 : 400, result);
    return;
  }

  if (url.pathname === "/api/http-headers") {
    try {
      const result = await inspectHttpHeaders(url.searchParams.get("url") || "");
      sendJson(res, 200, { ok: true, data: { ...result, diagnosticFindings: evaluateHttpFindings(result) } });
    } catch (error) {
      const clientErrors = new Set([
        "INVALID_URL",
        "UNSUPPORTED_PROTOCOL",
        "URL_CREDENTIALS_BLOCKED",
        "PORT_BLOCKED",
        "PRIVATE_TARGET",
        "REDIRECT_LOOP",
        "TOO_MANY_REDIRECTS"
      ]);
      const statusCode = error.publicCode === "REQUEST_TIMEOUT"
        ? 504
        : clientErrors.has(error.publicCode)
          ? 400
          : 502;
      sendJson(res, statusCode, {
        ok: false,
        message: error.message || "HTTP Headers 检测失败，请稍后重试。",
        code: error.publicCode || "REQUEST_FAILED"
      });
    }
    return;
  }

  if (url.pathname === "/api/ssl-certificate") {
    try {
      const result = await inspectSslCertificate(url.searchParams.get("target") || "");
      sendJson(res, 200, { ok: true, data: { ...result, diagnosticFindings: evaluateSslFindings(result) } });
    } catch (error) {
      const clientErrors = new Set([
        "INVALID_TARGET",
        "UNSUPPORTED_PROTOCOL",
        "URL_CREDENTIALS_BLOCKED",
        "PORT_BLOCKED",
        "PRIVATE_TARGET"
      ]);
      const timeoutErrors = new Set(["REQUEST_TIMEOUT", "DNS_LOOKUP_TIMEOUT"]);
      const statusCode = timeoutErrors.has(error.publicCode)
        ? 504
        : clientErrors.has(error.publicCode)
          ? 400
          : 502;
      sendJson(res, statusCode, {
        ok: false,
        message: error.message || "SSL 证书检测失败，请稍后重试。",
        code: error.publicCode || "CERTIFICATE_FAILED"
      });
    }
    return;
  }

  if (url.pathname === "/api/site-check") {
    try {
      const result = await runSiteDiagnostics(url.searchParams.get("target") || "");
      sendJson(res, 200, { ok: true, data: result });
    } catch (error) {
      const clientErrors = new Set(["INVALID_TARGET", "UNSUPPORTED_PROTOCOL", "URL_CREDENTIALS_BLOCKED", "PORT_BLOCKED", "PRIVATE_TARGET"]);
      const statusCode = error.publicCode === "REQUEST_TIMEOUT" || error.publicCode === "DNS_LOOKUP_TIMEOUT"
        ? 504
        : clientErrors.has(error.publicCode) || error.publicCode === "DNS_LOOKUP_FAILED"
          ? 400
          : 502;
      sendJson(res, statusCode, { ok: false, message: error.message || "网站综合诊断失败，请稍后重试。", code: error.publicCode || "DIAGNOSTIC_FAILED" });
    }
    return;
  }

  sendJson(res, 404, { ok: false, message: "接口不存在" });
}

function sendRedirect(res, location) {
  res.writeHead(301, {
    ...securityHeaders(),
    Location: location,
    "Cache-Control": "public, max-age=300",
    "Content-Type": "text/plain; charset=utf-8"
  });
  res.end("Moved Permanently");
}

function getCanonicalRedirect(pathname, search) {
  const withoutTrailingSlash = pathname.length > 1 && pathname.endsWith("/")
    ? pathname.slice(0, -1)
    : pathname;
  const canonicalRoute = publicRoutes.has(withoutTrailingSlash) ? withoutTrailingSlash : legacyHtmlRoutes.get(withoutTrailingSlash);
  if (!canonicalRoute || canonicalRoute === pathname) return null;
  return `${canonicalRoute}${search}`;
}

async function getExchangeRates() {
  const now = Date.now();
  if (exchangeRateCache.data && now < exchangeRateCache.expiresAt) {
    return {
      ok: true,
      data: {
        ...exchangeRateCache.data,
        cached: true
      }
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(EXCHANGE_RATE_API_URL, {
      signal: controller.signal,
      headers: {
        "Accept": "application/json",
        "User-Agent": "ToolsBar/0.1 currency-converter"
      }
    });

    if (!response.ok) {
      throw new Error(`exchange api http ${response.status}`);
    }

    const payload = await response.json();
    if (payload.result !== "success" || payload.base_code !== "USD" || !payload.rates) {
      throw new Error("exchange api invalid payload");
    }

    const rates = {};
    for (const code of SUPPORTED_CURRENCY_CODES) {
      const value = Number(payload.rates[code]);
      if (Number.isFinite(value) && value > 0) {
        rates[code] = value;
      }
    }

    if (!rates.USD || Object.keys(rates).length < SUPPORTED_CURRENCY_CODES.size) {
      throw new Error("exchange api missing required rates");
    }

    exchangeRateCache.data = {
      base: "USD",
      rates,
      provider: payload.provider || "https://www.exchangerate-api.com",
      documentation: payload.documentation || "https://www.exchangerate-api.com/docs/free",
      termsOfUse: payload.terms_of_use || "https://www.exchangerate-api.com/terms",
      updatedAt: payload.time_last_update_utc || "",
      nextUpdateAt: payload.time_next_update_utc || "",
      fetchedAt: new Date().toISOString()
    };
    exchangeRateCache.expiresAt = now + EXCHANGE_RATE_CACHE_MS;

    return {
      ok: true,
      data: {
        ...exchangeRateCache.data,
        cached: false
      }
    };
  } catch (error) {
    return {
      ok: false,
      message: "实时汇率获取失败，请稍后重试或使用页面内置参考汇率。",
      data: exchangeRateCache.data
        ? {
            ...exchangeRateCache.data,
            cached: true,
            stale: true
          }
        : null
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function lookupDomain(domain) {
  const recordTypes = ["A", "AAAA", "CNAME", "NS", "MX", "TXT", "SOA"];
  const recordEntries = await Promise.all(recordTypes.map(async (type) => [type, await lookupDomainRecord(domain, type)]));
  const records = Object.fromEntries(recordEntries);
  const ipv4 = records.A.values.map((record) => record.value);
  const ipv6 = records.AAAA.values.map((record) => record.value);
  const cname = records.CNAME.values.map((record) => record.value);
  const ips = [...ipv4, ...ipv6];

  if (ips.length === 0 && cname.length === 0) {
    return {
      ok: false,
      message: "暂未查询到该域名的 A、AAAA 或 CNAME 记录，请检查域名是否正确。"
    };
  }

  const ipLocations = await Promise.all(ips.map(async (ip) => {
    const result = await lookupIp(ip);
    return {
      ip,
      location: result.ok ? result.data.fullLocation : "暂未查询到",
      isp: result.ok ? result.data.isp : "未知",
      type: result.ok ? result.data.type : "未知",
      scopeLabel: result.ok ? result.data.scopeLabel : "未知"
    };
  }));

  const [httpResult, sslResult] = await Promise.allSettled([
    inspectHttpHeaders(`https://${domain}`),
    inspectSslCertificate(domain)
  ]);
  const http = httpResult.status === "fulfilled"
    ? { status: "ok", data: summarizeHttpResult(httpResult.value) }
    : { status: "error", error: publicModuleError(httpResult.reason, "HTTP 检测暂不可用。") };
  const ssl = sslResult.status === "fulfilled"
    ? { status: "ok", data: summarizeSslResult(sslResult.value) }
    : { status: "error", error: publicModuleError(sslResult.reason, "SSL 检测暂不可用。") };

  return {
    ok: true,
    data: {
      domain,
      ipv4,
      ipv6,
      cname,
      ipLocations,
      records,
      http,
      ssl,
      findings: buildDomainFindings(domain, records, http, ssl),
      recordCount: Object.values(records).reduce((count, item) => count + item.values.length, 0)
    }
  };
}

async function lookupDomainRecord(domain, type) {
  try {
    const values = await resolveDnsRecords(domain, type);
    return { status: "ok", values: values.slice(0, type === "TXT" ? 50 : 20) };
  } catch (error) {
    const noDataCodes = new Set(["ENODATA", "ENOTFOUND", "ENODOMAIN"]);
    return {
      status: noDataCodes.has(error.code) ? "no_data" : "error",
      values: [],
      error: error.code || "DNS_LOOKUP_FAILED"
    };
  }
}

function summarizeHttpResult(result) {
  return {
    statusCode: result.statusCode,
    finalUrl: result.finalUrl,
    responseTimeMs: result.responseTimeMs,
    contentType: result.headers?.content?.["content-type"] || "",
    server: result.headers?.server?.server || "",
    redirects: result.redirects || [],
    securityChecks: result.securityChecks || []
  };
}

function summarizeSslResult(result) {
  return {
    authorized: result.authorized,
    authorizationError: result.authorizationError || "",
    issuer: result.issuer?.CN || "未知",
    validFrom: result.validFrom,
    validTo: result.validTo,
    remainingDays: result.remainingDays,
    expiryStatus: result.expiryStatus,
    domainMatches: result.domainMatches,
    protocol: result.protocol || "",
    chainLength: Array.isArray(result.chain) ? result.chain.length : 0
  };
}

function publicModuleError(error, fallback) {
  return error?.message || fallback;
}

function buildDomainFindings(domain, records, http, ssl) {
  const findings = [];
  const at = new Date().toISOString();
  const add = (severity, title, evidence, impact, suggestion) => findings.push({ severity, title, evidence, impact, suggestion, checkedAt: at, confidence: "high" });

  if (records.A.status === "ok" || records.AAAA.status === "ok") {
    add("normal", "域名存在可用地址记录", `${domain} 返回 ${records.A.values.length} 条 A、${records.AAAA.values.length} 条 AAAA 记录。`, "DNS 层已有地址结果。", "继续结合 HTTP 和 SSL 结果判断网站是否可访问。");
  } else {
    add("critical", "未发现 A 或 AAAA 地址记录", "A、AAAA 查询均未返回地址。", "网站可能无法通过域名建立连接。", "确认域名、DNS 托管商和地址记录是否已配置或完成传播。");
  }

  if (records.CNAME.status === "ok") {
    add("normal", "域名包含 CNAME 记录", `CNAME 返回 ${records.CNAME.values.map((item) => item.value).join("、") || "记录"}。`, "访问可能还依赖 CNAME 目标的后续解析。", "继续检查 CNAME 目标是否有可用地址和正确的托管配置。");
  }
  if (http.status === "ok") {
    const code = Number(http.data.statusCode);
    if (code >= 500) add("warning", "HTTPS 返回服务器错误", `HTTPS 最终返回 HTTP ${code}。`, "服务器或上游网关可能无法正常提供页面。", "检查应用日志、反向代理和上游服务状态。");
    else if (code >= 400) add("warning", "HTTPS 返回客户端错误", `HTTPS 最终返回 HTTP ${code}。`, "当前地址未返回正常页面响应。", "确认路径、访问权限和站点默认虚拟主机配置。");
    else add("normal", "HTTPS 可以返回响应", `HTTPS 返回 HTTP ${code}，最终地址为 ${http.data.finalUrl || `https://${domain}`}。`, "基础 HTTP 可达性未发现明显异常。", "继续确认页面内容和业务接口是否正常。");
  }
  if (ssl.status === "ok") {
    if (!ssl.data.domainMatches) add("critical", "SSL 证书与域名不匹配", "证书的 CN/SAN 未覆盖当前域名。", "浏览器可能阻止 HTTPS 访问。", "为当前域名配置匹配的证书并检查 SNI/虚拟主机设置。");
    else if (ssl.data.expiryStatus === "expired" || ssl.data.expiryStatus === "critical") add("warning", "SSL 证书临近或已经过期", `证书剩余 ${ssl.data.remainingDays} 天。`, "证书过期会导致 HTTPS 访问被拦截。", "尽快续期证书，并在部署后重新检查证书链。");
    else add("normal", "SSL 证书已返回", `证书由 ${ssl.data.issuer} 签发，剩余 ${ssl.data.remainingDays} 天。`, "当前证书基本信息可被检测。", "持续关注有效期、域名匹配和证书链状态。");
  }
  if (http.status === "error" && ssl.status === "error") add("warning", "HTTP 与 SSL 摘要均未完成", `${http.error}；${ssl.error}`, "仅凭 DNS 结果无法确认网站是否可访问。", "先检查服务器端口、防火墙、HTTPS 配置和站点进程。");
  return findings;
}

function uniqueRecords(values) {
  return [...new Set(values.filter(Boolean))];
}

async function lookupDns(domain, type) {
  try {
    if (type === "ALL") {
      return { ok: true, data: await lookupDnsBundle(domain) };
    }
    const records = await resolveDnsRecords(domain, type);
    return {
      ok: true,
      data: {
        domain,
        type,
        records,
        recordCount: records.length,
        cached: false,
        checkedAt: new Date().toISOString(),
        ttlAvailable: records.some((record) => Number.isFinite(record.ttl))
      }
    };
  } catch (error) {
    const emptyCodes = new Set(["ENODATA", "ENOTFOUND", "ENODOMAIN"]);
    if (emptyCodes.has(error.code)) {
      return {
        ok: false,
        message: "暂未查询到该域名的 DNS 记录，请检查域名或记录类型。"
      };
    }

    return {
      ok: false,
      message: error.code === "DNS_LOOKUP_TIMEOUT" ? "DNS 查询超时，请稍后重试。" : "DNS 查询失败，请稍后再试。",
      code: error.code || "DNS_LOOKUP_FAILED"
    };
  }
}

async function resolveDnsRecords(domain, type) {
  const cacheKey = `${domain}:${type}`;
  const cached = dnsCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.records.map((record) => ({ ...record }));

  const records = await withDnsTimeout(resolveDnsRecordsUncached(domain, type), DNS_LOOKUP_TIMEOUT_MS);
  dnsCache.set(cacheKey, { records: records.map((record) => ({ ...record })), expiresAt: Date.now() + DNS_CACHE_TTL_MS });
  if (dnsCache.size > 500) {
    for (const [key, value] of dnsCache) if (value.expiresAt <= Date.now()) dnsCache.delete(key);
  }
  return records;
}

async function resolveDnsRecordsUncached(domain, type) {
  if (type === "A") {
    try {
      return (await dns.resolve4(domain, { ttl: true })).map((record) => ({ value: record.address, ttl: record.ttl }));
    } catch (error) {
      return (await dns.lookup(domain, { all: true, family: 4 })).map((record) => ({ value: record.address }));
    }
  }
  if (type === "AAAA") {
    try {
      return (await dns.resolve6(domain, { ttl: true })).map((record) => ({ value: record.address, ttl: record.ttl }));
    } catch (error) {
      return (await dns.lookup(domain, { all: true, family: 6 })).map((record) => ({ value: record.address }));
    }
  }
  if (type === "CNAME") {
    return (await dns.resolveCname(domain)).map((value) => ({ value }));
  }
  if (type === "MX") {
    return (await dns.resolveMx(domain)).map((record) => ({
      value: record.exchange,
      priority: record.priority
    }));
  }
  if (type === "TXT") {
    return (await dns.resolveTxt(domain)).map((record) => ({ value: record.join("") }));
  }
  if (type === "NS") {
    return (await dns.resolveNs(domain)).map((value) => ({ value }));
  }
  if (type === "SOA") {
    const record = await dns.resolveSoa(domain);
    return [{
      value: record.nsname,
      hostmaster: record.hostmaster,
      serial: record.serial,
      refresh: record.refresh,
      retry: record.retry,
      expire: record.expire,
      minttl: record.minttl
    }];
  }
  return [];
}

async function lookupDnsBundle(domain) {
  const recordTypes = ["A", "AAAA", "CNAME", "NS", "MX", "TXT", "SOA"];
  const entries = await Promise.all(recordTypes.map(async (type) => {
    try {
      const records = await resolveDnsRecords(domain, type);
      return [type, { status: "ok", records }];
    } catch (error) {
      const noData = new Set(["ENODATA", "ENOTFOUND", "ENODOMAIN"]);
      return [type, { status: noData.has(error.code) ? "no_data" : error.code === "DNS_LOOKUP_TIMEOUT" ? "timeout" : "error", records: [], error: error.code || "DNS_LOOKUP_FAILED" }];
    }
  }));
  const records = Object.fromEntries(entries);
  const txtValues = records.TXT.records.map((record) => record.value);
  const spf = explainTxtRecord(txtValues, /^v=spf1\b/i, "SPF");
  const dmarcRecords = await lookupDnsRecordSafe(`_dmarc.${domain}`, "TXT");
  const dmarc = explainTxtRecord(dmarcRecords.records.map((record) => record.value), /^v=dmarc1\b/i, "DMARC");
  return {
    domain,
    type: "ALL",
    records,
    recordCount: Object.values(records).reduce((count, item) => count + item.records.length, 0),
    cached: false,
    checkedAt: new Date().toISOString(),
    ttlAvailable: Object.values(records).some((item) => item.records.some((record) => Number.isFinite(record.ttl))),
    mailPolicy: { spf, dmarc }
  };
}

async function lookupDnsRecordSafe(domain, type) {
  try {
    return { status: "ok", records: await resolveDnsRecords(domain, type) };
  } catch (error) {
    const noData = new Set(["ENODATA", "ENOTFOUND", "ENODOMAIN"]);
    return { status: noData.has(error.code) ? "no_data" : "error", records: [], error: error.code || "DNS_LOOKUP_FAILED" };
  }
}

function explainTxtRecord(values, pattern, label) {
  const match = values.find((value) => pattern.test(value));
  return {
    configured: Boolean(match),
    value: match || "",
    explanation: match ? `发现 ${label} 记录，可继续核对其策略内容。` : `未发现 ${label} 记录；如该域名发送邮件，请按实际邮件服务商文档配置。`
  };
}

function withDnsTimeout(promise, timeoutMs) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(Object.assign(new Error("DNS lookup timeout"), { code: "DNS_LOOKUP_TIMEOUT" })), timeoutMs);
    promise.then((value) => { clearTimeout(timer); resolve(value); }, (error) => { clearTimeout(timer); reject(error); });
  });
}

function normalizeDomain(value) {
  const trimmed = String(value).trim();
  if (!trimmed) return "";

  let candidate = trimmed;
  try {
    candidate = trimmed.includes("://") ? new URL(trimmed).hostname : trimmed;
  } catch (error) {
    return "";
  }

  candidate = candidate.replace(/\.$/, "").toLowerCase();
  if (candidate.includes("/") || candidate.includes("?") || candidate.includes("#") || candidate.includes(":")) {
    return "";
  }

  const asciiDomain = domainToASCII(candidate);
  if (!asciiDomain || asciiDomain.length > 253) {
    return "";
  }

  const labels = asciiDomain.split(".");
  const valid = labels.length >= 2 && labels.every((label) => {
    return label.length > 0 && label.length <= 63 && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label);
  });

  return valid ? asciiDomain : "";
}

async function handleDynamicIpPage(res, ip) {
  const result = await lookupIp(ip);
  fs.readFile(path.join(PUBLIC_DIR, "ip.html"), "utf8", (error, html) => {
    if (error) {
      sendStaticPage(res, "404.html", 404);
      return;
    }

    const titleIp = result.ok ? result.data.ip : ip;
    const location = result.ok ? result.data.fullLocation : "暂未查询到";
    const page = renderTemplate(html, {
      IP_ADDRESS: escapeHtml(titleIp),
      IP_LOCATION: escapeHtml(location)
    });

    res.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300",
      "X-Content-Type-Options": "nosniff"
    });
    res.end(page);
  });
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  const realIp = req.headers["x-real-ip"];
  const cfIp = req.headers["cf-connecting-ip"];
  const candidate = Array.isArray(forwarded) ? forwarded[0] : forwarded || realIp || cfIp || req.socket.remoteAddress || "";
  return String(candidate)
    .split(",")[0]
    .trim()
    .replace(/^::ffff:/, "")
    .replace(/^::1$/, "127.0.0.1");
}

function checkRateLimit(clientIp) {
  const now = Date.now();
  const bucket = rateLimitBuckets.get(clientIp);

  if (!bucket || now >= bucket.resetAt) {
    rateLimitBuckets.set(clientIp, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    cleanupRateLimitBuckets(now);
    return { allowed: true, retryAfter: 0 };
  }

  bucket.count += 1;
  if (bucket.count > RATE_LIMIT_MAX) {
    return {
      allowed: false,
      retryAfter: Math.ceil((bucket.resetAt - now) / 1000)
    };
  }

  return { allowed: true, retryAfter: 0 };
}

function cleanupRateLimitBuckets(now) {
  if (rateLimitBuckets.size < 1000) {
    return;
  }

  for (const [ip, bucket] of rateLimitBuckets.entries()) {
    if (now >= bucket.resetAt) {
      rateLimitBuckets.delete(ip);
    }
  }
}

function securityHeaders() {
  const analyticsScriptSource = siteConfig.baiduTongjiId ? " https://hm.baidu.com" : "";
  const la51ScriptSource = siteConfig.la51Id ? " https://sdk.51.la" : "";
  const toutiaoScriptSource = " https://lf1-cdn-tos.bytegoofy.com";
  return {
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Frame-Options": "SAMEORIGIN",
    "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
    "Content-Security-Policy": `default-src 'self'; script-src 'self' 'unsafe-inline'${analyticsScriptSource}${la51ScriptSource}${toutiaoScriptSource}; worker-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://hm.baidu.com https://zhanzhang.toutiao.com; connect-src 'self' https://hm.baidu.com https://sdk.51.la https://collect-v6.51.la; base-uri 'self'; frame-ancestors 'self'`
  };
}

function sendHealth(res) {
  res.writeHead(200, {
    ...securityHeaders(),
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store, no-cache, must-revalidate",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify({
    ok: true,
    version: APP_VERSION,
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  }));
}

function logError(error, context = {}) {
  try {
    fs.mkdirSync(LOG_DIR, { recursive: true });
    const payload = {
      time: new Date().toISOString(),
      message: error.message,
      stack: error.stack,
      ...context
    };
    fs.appendFile(ERROR_LOG_PATH, `${JSON.stringify(payload)}\n`, () => {});
  } catch (logWriteError) {
    console.error("failed to write error log", logWriteError);
  }
}

function logApiError(error, pathName) {
  logError(
    { message: "Unhandled API error", stack: "" },
    { path: pathName, code: error?.publicCode || "UNHANDLED_API_ERROR" }
  );
}

function createServer() {
  return http.createServer((req, res) => {
  const url = new URL(req.url, SITE_ORIGIN);

  if (url.pathname === "/healthz") {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, {
        ...securityHeaders(),
        "Allow": "GET, HEAD",
        "Cache-Control": "no-store"
      });
      res.end();
      return;
    }
    sendHealth(res);
    return;
  }

  if (url.pathname.startsWith("/api/")) {
    handleApi(req, res, url).catch((error) => {
      // API logs intentionally exclude query strings, request headers, and request bodies.
      logApiError(error, url.pathname);
      sendJson(res, 500, { ok: false, message: "服务暂时不可用，请稍后再试。" });
    });
    return;
  }

  const canonicalRedirect = getCanonicalRedirect(url.pathname, url.search);
  if (canonicalRedirect) {
    sendRedirect(res, canonicalRedirect);
    return;
  }

  if (url.pathname.startsWith("/ip/")) {
    sendStaticPage(res, "ip.html", 200, "/tools/ip-lookup");
    return;
  }

  if (publicRoutes.has(url.pathname)) {
    sendStaticPage(res, publicRoutes.get(url.pathname), 200, url.pathname);
    return;
  }

  if (url.pathname === "/robots.txt") {
    sendTemplateAsset(res, "robots.txt", "text/plain; charset=utf-8");
    return;
  }

  if (url.pathname === "/sitemap.xml") {
    sendTemplateAsset(res, "sitemap.xml", "application/xml; charset=utf-8");
    return;
  }

  if (url.pathname === "/favicon.ico") {
    sendFile(res, path.join(PUBLIC_DIR, "assets", "logo.png"), "public, max-age=86400");
    return;
  }

  if (vendorAssets.has(url.pathname)) {
    sendFile(res, vendorAssets.get(url.pathname), "public, max-age=31536000, immutable");
    return;
  }

  const safePath = path.normalize(url.pathname).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(PUBLIC_DIR, safePath);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    sendStaticPage(res, "404.html", 404);
    return;
  }

  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const immutable = [".css", ".js", ".svg", ".png", ".jpg", ".jpeg", ".ico"].includes(ext);
    sendFile(res, filePath, immutable ? "public, max-age=86400" : "public, max-age=300");
    return;
  }

  sendStaticPage(res, "404.html", 404);
  });
}

const server = createServer();

if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`${siteConfig.name} is running at ${SITE_ORIGIN}`);
  });
}

module.exports = { createServer };
