const http = require("node:http");
const fs = require("node:fs");
const net = require("node:net");
const path = require("node:path");
const dns = require("node:dns").promises;
const { URL, domainToASCII } = require("node:url");
const { lookupIp } = require("./src/services/ipLookup");
const { lookupWhois } = require("./src/services/whoisLookup");
const { inspectHttpHeaders } = require("./src/services/httpHeadersInspector");
const { inspectSslCertificate } = require("./src/services/sslCertificateInspector");
const { runSiteDiagnostics } = require("./src/services/siteDiagnostics");
const { evaluateHttpFindings, evaluateSslFindings } = require("./src/services/diagnosticRules");
const { lookupDomainComparison } = require("./src/services/domainComparison");
const { enhancePageHtml } = require("./src/services/pageEnhancer");
const { siteConfig, renderTemplate } = require("./src/config/siteConfig");
const { publicRoutes } = require("./src/config/publicRoutes");
const { allArticles, isArticleLive } = require("./src/content/articles");
const { vendorAssets, vendorVersion } = require("./src/config/vendorAssets");
const { REVIEWS_PUBLISHED, reviewSection, reviewRetiredRedirects } = require("./src/config/reviews");
const { affiliateLinks } = require("./src/config/affiliateLinks");

const PORT = siteConfig.port;
const HOST = process.env.HOST || "127.0.0.1";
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
// 默认写在 release 目录内，旧版本被清理时会连历史错误日志一起删掉；
// 生产用 ERROR_LOG_DIR 指到共享目录，部署与回滚都不影响已有日志。
const LOG_DIR = process.env.ERROR_LOG_DIR
  ? path.resolve(process.env.ERROR_LOG_DIR)
  : path.join(__dirname, "logs");
const ERROR_LOG_PATH = path.join(LOG_DIR, "error.log");
const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MS || 60_000);
const RATE_LIMIT_MAX = Number(process.env.RATE_LIMIT_MAX || 120);
// 诊断类接口每次调用都会产生多条出站连接（DNS/HTTP/HTTPS/TLS），单独给更严的配额。
const RATE_LIMIT_DIAGNOSTIC_MAX = Number(process.env.RATE_LIMIT_DIAGNOSTIC_MAX) || 30;
// 桶表必须有硬上限：客户端可伪造的标识若不受限，会无限扩建 Map 直到 OOM。
const RATE_LIMIT_MAX_BUCKETS = Number(process.env.RATE_LIMIT_MAX_BUCKETS) || 5_000;
// 同进程内同时执行的诊断请求上限，超出的请求直接 503，避免出站连接堆积。
const DIAGNOSTIC_CONCURRENCY = Number(process.env.DIAGNOSTIC_CONCURRENCY) || 6;
const TRUST_PROXY_HEADERS = !/^(0|false|no)$/i.test(String(process.env.TRUST_PROXY_HEADERS || "1"));
const DIAGNOSTIC_API_PATHS = new Set([
  "/api/dns-lookup",
  "/api/domain-lookup",
  "/api/http-headers",
  "/api/ssl-certificate",
  "/api/site-check"
]);
const rateLimitBuckets = new Map();
let activeDiagnosticRequests = 0;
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
      res.writeHead(statusCode, {
        ...securityHeaders(),
        "Content-Type": "text/plain; charset=utf-8"
      });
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
  const isDiagnostic = DIAGNOSTIC_API_PATHS.has(url.pathname);
  const limit = checkRateLimit(getClientIp(req), isDiagnostic ? "diagnostic" : "general");
  if (!limit.allowed) {
    sendJson(res, 429, {
      ok: false,
      message: "请求过于频繁，请稍后再试。",
      retryAfter: limit.retryAfter
    });
    return;
  }

  if (isDiagnostic) {
    if (!tryAcquireDiagnosticSlot()) {
      sendJson(res, 503, {
        ok: false,
        message: "当前检测请求较多，请稍后再试。",
        code: "SERVER_BUSY",
        retryAfter: 2
      });
      return;
    }
    // 响应完成或连接中断都会触发 close，保证并发计数只回收一次。
    res.once("close", releaseDiagnosticSlot);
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
    sendJson(res, result.ok ? 200 : result.code === "DNS_LOOKUP_TIMEOUT" ? 504 : 400, result);
    return;
  }

  if (url.pathname === "/api/whois-lookup") {
    const result = await lookupWhois(url.searchParams.get("domain") || "");
    const status = result.ok ? 200 : result.code === "INVALID_DOMAIN" ? 400 : result.code === "RDAP_TIMEOUT" ? 504 : result.code === "RDAP_NOT_FOUND" ? 404 : 502;
    sendJson(res, status, result);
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
      const bypassCache = /^(?:1|true)$/i.test(url.searchParams.get("refresh") || "");
      const result = await runSiteDiagnostics(url.searchParams.get("target") || "", { bypassCache });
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

/**
 * 合作链接跳转中间页。
 * 使用 302 而非 301：301 会被浏览器与 CDN 长期缓存，推广链接改链后无法纠正。
 */
function sendAffiliateRedirect(res, pathname) {
  const key = pathname.replace(/^\/go\/?/, "").replace(/\/+$/, "");
  const link = key ? affiliateLinks[key] : null;

  if (link && link.status === "active") {
    res.writeHead(302, {
      ...securityHeaders(),
      Location: link.url,
      "Cache-Control": "no-store",
      "Content-Type": "text/plain; charset=utf-8"
    });
    res.end("Found");
    return;
  }

  // key 未登记或推广位维护中：给友好维护页而不是裸 404，但必须 noindex。
  const body = `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex,nofollow" />
    <title>推广位维护中 - ${siteConfig.name}</title>
    <link rel="stylesheet" href="/assets/styles.css" />
  </head>
  <body>
    <main class="section">
      <h1>推广位维护中</h1>
      <p>这个合作入口暂时不可用。你可以返回<a href="/">首页</a>，或先看<a href="${reviewSection.route}">${reviewSection.navLabel}</a>栏目的相关测评。</p>
    </main>
  </body>
</html>`;
  res.writeHead(200, {
    ...securityHeaders(),
    "Cache-Control": "no-store",
    "Content-Type": "text/html; charset=utf-8"
  });
  res.end(body);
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
    const primaryStatuses = [records.A.status, records.AAAA.status, records.CNAME.status];
    if (primaryStatuses.includes("timeout")) {
      return { ok: false, code: "DNS_LOOKUP_TIMEOUT", message: "域名主要解析记录查询超时，暂无法确认是否存在 A、AAAA 或 CNAME 记录。" };
    }
    if (primaryStatuses.includes("error")) {
      return { ok: false, code: "DNS_LOOKUP_FAILED", message: "域名主要解析记录查询失败，暂无法确认是否存在 A、AAAA 或 CNAME 记录。" };
    }
    return {
      ok: false,
      message: "暂未查询到该域名的 A、AAAA 或 CNAME 记录，请检查域名是否正确。"
    };
  }

  const ipLocationsPromise = Promise.all(ips.map(async (ip) => {
    const result = await lookupIp(ip);
    return {
      ip,
      location: result.ok ? result.data.fullLocation : "暂未查询到",
      isp: result.ok ? result.data.isp : "未知",
      type: result.ok ? result.data.type : "未知",
      scopeLabel: result.ok ? result.data.scopeLabel : "未知"
    };
  }));
  const comparisonPromise = lookupDomainComparison(domain, records, lookupDomainRecord);

  const httpAndSslPromise = Promise.allSettled([
    inspectHttpHeaders(`https://${domain}`),
    inspectSslCertificate(domain)
  ]);
  const [ipLocations, comparison, [httpResult, sslResult]] = await Promise.all([
    ipLocationsPromise,
    comparisonPromise,
    httpAndSslPromise
  ]);
  const http = httpResult.status === "fulfilled"
    ? { status: "ok", data: summarizeHttpResult(httpResult.value) }
    : moduleFailure(httpResult.reason, "HTTP 检测暂不可用。");
  const ssl = sslResult.status === "fulfilled"
    ? { status: "ok", data: summarizeSslResult(sslResult.value) }
    : moduleFailure(sslResult.reason, "SSL 检测暂不可用。");

  return {
    ok: true,
    data: {
      domain,
      ipv4,
      ipv6,
      cname,
      ipLocations,
      records,
      comparison,
      http,
      ssl,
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
      status: noDataCodes.has(error.code) ? "no_data" : error.code === "DNS_LOOKUP_TIMEOUT" ? "timeout" : "error",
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

function moduleFailure(error, fallback) {
  const code = error?.publicCode || error?.code || "MODULE_FAILED";
  const timeoutCodes = new Set(["REQUEST_TIMEOUT", "DNS_LOOKUP_TIMEOUT", "MODULE_TIMEOUT", "DIAGNOSTIC_TIMEOUT"]);
  return { status: timeoutCodes.has(code) ? "timeout" : "error", error: publicModuleError(error, fallback), code };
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
  const spf = explainTxtRecord(txtValues, /^v=spf1\b/i, "SPF", records.TXT.status);
  const dmarcRecords = await lookupDnsRecordSafe(`_dmarc.${domain}`, "TXT");
  const dmarc = explainTxtRecord(dmarcRecords.records.map((record) => record.value), /^v=dmarc1\b/i, "DMARC", dmarcRecords.status);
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
    return { status: noData.has(error.code) ? "no_data" : error.code === "DNS_LOOKUP_TIMEOUT" ? "timeout" : "error", records: [], error: error.code || "DNS_LOOKUP_FAILED" };
  }
}

function explainTxtRecord(values, pattern, label, queryStatus = "ok") {
  const match = values.find((value) => pattern.test(value));
  if (!match && queryStatus === "timeout") {
    return { configured: null, status: "timeout", value: "", explanation: `${label} 查询超时，暂无法确认是否已配置。` };
  }
  if (!match && queryStatus === "error") {
    return { configured: null, status: "error", value: "", explanation: `${label} 查询失败，暂无法确认是否已配置。` };
  }
  return {
    configured: Boolean(match),
    status: match ? "configured" : "not_found",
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

function normalizeIpValue(value) {
  return String(value || "").trim().replace(/^::ffff:/, "").replace(/^::1$/, "127.0.0.1");
}

function firstValidIp(value) {
  const candidate = normalizeIpValue(String(value || "").split(",")[0]);
  return net.isIP(candidate) ? candidate : "";
}

function lastValidIp(value) {
  const parts = String(value || "").split(",");
  for (let index = parts.length - 1; index >= 0; index -= 1) {
    const candidate = normalizeIpValue(parts[index]);
    if (net.isIP(candidate)) return candidate;
  }
  return "";
}

// 只有直连对端是本机/内网（也就是我们自己的 Nginx）时才信任转发头；
// 否则公网直连 3000 端口的请求可以自填 X-Forwarded-For 绕过限流。
function isTrustedProxyAddress(address) {
  const value = normalizeIpValue(address);
  if (value === "127.0.0.1") return true;
  if (/^(10|127)\./.test(value) || /^192\.168\./.test(value)) return true;
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(value)) return true;
  if (/^169\.254\./.test(value)) return true;
  if (value.includes(":") && /^(fc|fd|fe80)/i.test(value)) return true;
  return false;
}

function getClientIp(req) {
  const socketIp = normalizeIpValue(req.socket.remoteAddress || "");
  if (!TRUST_PROXY_HEADERS || !isTrustedProxyAddress(socketIp)) return socketIp;

  // X-Real-IP 由 Nginx 以 $remote_addr 覆盖写入，客户端无法伪造。
  const realIp = firstValidIp(req.headers["x-real-ip"]);
  if (realIp) return realIp;

  // 兼容只带 X-Forwarded-For 的部署：取最右一跳（代理追加的那一段），
  // 而不是客户端可随意填写的最左一段。
  const forwardedIp = lastValidIp(req.headers["x-forwarded-for"]);
  if (forwardedIp) return forwardedIp;

  const cfIp = firstValidIp(req.headers["cf-connecting-ip"]);
  return cfIp || socketIp;
}

function checkRateLimit(clientIp, limitClass = "general") {
  const now = Date.now();
  const max = limitClass === "diagnostic" ? RATE_LIMIT_DIAGNOSTIC_MAX : RATE_LIMIT_MAX;
  const key = `${limitClass}:${clientIp}`;
  const bucket = rateLimitBuckets.get(key);

  if (!bucket || now >= bucket.resetAt) {
    enforceRateLimitBucketCap(now);
    rateLimitBuckets.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfter: 0 };
  }

  bucket.count += 1;
  if (bucket.count > max) {
    return {
      allowed: false,
      retryAfter: Math.ceil((bucket.resetAt - now) / 1000)
    };
  }

  return { allowed: true, retryAfter: 0 };
}

// 桶表硬上限：先清过期，仍然超限就淘汰最早插入的桶。
// 代价是极少数活跃桶会被提前重置，换来的是内存有确定上界。
function enforceRateLimitBucketCap(now) {
  if (rateLimitBuckets.size < RATE_LIMIT_MAX_BUCKETS) return;

  for (const [key, bucket] of rateLimitBuckets) {
    if (now >= bucket.resetAt) rateLimitBuckets.delete(key);
  }

  while (rateLimitBuckets.size >= RATE_LIMIT_MAX_BUCKETS) {
    const oldestKey = rateLimitBuckets.keys().next().value;
    if (oldestKey === undefined) break;
    rateLimitBuckets.delete(oldestKey);
  }
}

function tryAcquireDiagnosticSlot() {
  if (activeDiagnosticRequests >= DIAGNOSTIC_CONCURRENCY) return false;
  activeDiagnosticRequests += 1;
  return true;
}

function releaseDiagnosticSlot() {
  if (activeDiagnosticRequests > 0) activeDiagnosticRequests -= 1;
}

function securityHeaders() {
  const analyticsScriptSource = siteConfig.baiduTongjiId ? " https://hm.baidu.com" : "";
  const la51ScriptSource = siteConfig.la51Id ? " https://sdk.51.la" : "";
  const toutiaoScriptSource = " https://lf1-cdn-tos.bytegoofy.com";
  return {
    // HSTS 由 Nginx 在边缘统一添加（max-age=31536000）；应用层再加会返回两条重复头。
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
    const normalized = error instanceof Error ? error : new Error(String(error ?? "unknown error"));
    const payload = {
      time: new Date().toISOString(),
      message: normalized.message,
      // 只保留前 12 层调用栈：足够定位，也避免单条错误把日志文件撑大。
      stack: typeof normalized.stack === "string" ? normalized.stack.split("\n").slice(0, 12).join("\n") : "",
      ...(typeof normalized.code === "string" ? { code: normalized.code } : {}),
      ...context
    };
    // 同步写入：进程级错误处理会立刻 exit，异步写可能来不及落盘。
    fs.appendFileSync(ERROR_LOG_PATH, `${JSON.stringify(payload)}\n`);
  } catch (logWriteError) {
    console.error("failed to write error log", logWriteError);
  }
}

function logApiError(error, req, url) {
  logError(error, {
    source: "api",
    method: req.method,
    path: url.pathname,
    status: 500,
    // 查询串是用户输入（域名 / IP / URL），不进应用日志；需要时按时间戳与 Nginx access log 关联。
    code: error?.publicCode || error?.code || "UNHANDLED_API_ERROR"
  });
}

function installProcessErrorLogging() {
  process.on("uncaughtException", (error) => {
    logError(error, { source: "process", event: "uncaughtException" });
    // 记录后仍以非 0 退出：保持 fail-fast，由 PM2 负责重启，避免进程停在未知状态。
    process.exit(1);
  });
  process.on("unhandledRejection", (reason) => {
    logError(reason instanceof Error ? reason : new Error(String(reason ?? "unknown rejection")), {
      source: "process",
      event: "unhandledRejection"
    });
    process.exit(1);
  });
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
      logApiError(error, req, url);
      sendJson(res, 500, { ok: false, message: "服务暂时不可用，请稍后再试。" });
    });
    return;
  }

  // 定时发布：未到 publishedAt 的文章详情页一律 404；到期后即使列表尚未重建也能直接访问。
  const articleMatch = /^\/articles\/([a-z0-9]+(?:-[a-z0-9]+)*)(\.html)?$/.exec(url.pathname);
  if (articleMatch) {
    const article = allArticles.find((item) => item.slug === articleMatch[1]);
    if (article && !isArticleLive(article)) {
      sendStaticPage(res, "404.html", 404);
      return;
    }
    if (article && !articleMatch[2]) {
      sendStaticPage(res, `articles/${article.slug}.html`, 200, url.pathname);
      return;
    }
    if (article) {
      // 带 .html 的旧链接统一收敛到无扩展名地址，避免绕过模板替换直接读到占位符。
      sendRedirect(res, `/articles/${article.slug}${url.search}`);
      return;
    }
  }

  const canonicalRedirect = getCanonicalRedirect(url.pathname, url.search);
  if (canonicalRedirect) {
    sendRedirect(res, canonicalRedirect);
    return;
  }

  // 合作链接跳转中间页。骨架阶段（未发布）不注册该路径，保持严格 404，也不提供本机旁路。
  if (REVIEWS_PUBLISHED && (url.pathname === "/go" || url.pathname.startsWith("/go/"))) {
    sendAffiliateRedirect(res, url.pathname);
    return;
  }

  if (url.pathname.startsWith("/ip/")) {
    const legacyIp = url.pathname.slice("/ip/".length);
    let target = "/tools/ip-lookup";
    try {
      const decodedIp = decodeURIComponent(legacyIp).trim();
      if (decodedIp) target += `?ip=${encodeURIComponent(decodedIp)}`;
    } catch {
      // Invalid percent-encoding still converges on the canonical IP tool page.
    }
    sendRedirect(res, target);
    return;
  }

  // 已下线测评页：保留 301 去向，避免精简测评条目后留下死链或 404。
  const retiredPath = url.pathname.length > 1 && url.pathname.endsWith("/")
    ? url.pathname.slice(0, -1)
    : url.pathname;
  const retiredTarget = reviewRetiredRedirects.get(retiredPath);
  if (retiredTarget) {
    sendRedirect(res, retiredTarget);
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

  if (url.pathname === "/assets/banner/1200_90.png") {
    sendFile(res, path.join(__dirname, "docs", "banner", "1200_90.png"), "public, max-age=86400");
    return;
  }

  if (url.pathname === "/assets/code-formatter-worker.js") {
    fs.readFile(path.join(PUBLIC_DIR, "assets", "code-formatter-worker.js"), "utf8", (error, source) => {
      if (error) {
        sendStaticPage(res, "404.html", 404);
        return;
      }
      res.writeHead(200, {
        ...securityHeaders(),
        "Content-Type": "text/javascript; charset=utf-8",
        // vendor 文件的 URL 带依赖版本号，Worker 自身用短缓存保证升级后及时换新。
        "Cache-Control": "public, max-age=300",
        "X-Content-Type-Options": "nosniff"
      });
      res.end(source.replaceAll("__VENDOR_VERSION__", vendorVersion));
    });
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
  installProcessErrorLogging();
  // 默认只监听环回地址：外部流量必须经过 Nginx，避免明文 3000 端口被直连绕过 TLS 和限流。
  server.listen(PORT, HOST, () => {
    console.log(`${siteConfig.name} is running at ${SITE_ORIGIN} (listening on ${HOST}:${PORT})`);
  });
}

module.exports = { createServer };
