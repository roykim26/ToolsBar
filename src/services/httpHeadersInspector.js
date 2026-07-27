const http = require("node:http");
const https = require("node:https");
const dns = require("node:dns").promises;
const net = require("node:net");

const MAX_REDIRECTS = 5;
const REQUEST_TIMEOUT_MS = 8_000;
const MAX_RESPONSE_BYTES = 256 * 1024;
const MAX_HEADER_BYTES = 32 * 1024;
const ALLOWED_PORTS = new Set(["", "80", "443"]);
const REDIRECT_STATUS_CODES = new Set([301, 302, 303, 307, 308]);

const HEADER_GROUPS = {
  security: new Set([
    "strict-transport-security",
    "content-security-policy",
    "x-content-type-options",
    "x-frame-options",
    "referrer-policy",
    "permissions-policy",
    "cross-origin-opener-policy",
    "cross-origin-resource-policy"
  ]),
  cache: new Set(["cache-control", "expires", "etag", "last-modified", "age", "vary", "pragma"]),
  content: new Set([
    "content-type",
    "content-length",
    "content-encoding",
    "content-language",
    "content-disposition",
    "transfer-encoding",
    "accept-ranges"
  ]),
  server: new Set(["server", "date", "via", "x-powered-by", "connection", "keep-alive", "alt-svc"])
};

const SECURITY_CHECKS = [
  {
    header: "strict-transport-security",
    label: "HSTS",
    description: "要求浏览器后续仅通过 HTTPS 访问。"
  },
  {
    header: "content-security-policy",
    label: "Content-Security-Policy",
    description: "限制页面可以加载和执行的资源来源。"
  },
  {
    header: "x-content-type-options",
    label: "X-Content-Type-Options",
    description: "减少浏览器 MIME 类型嗅探风险。"
  },
  {
    header: "x-frame-options",
    label: "X-Frame-Options",
    description: "限制页面被嵌入其他站点的框架。"
  },
  {
    header: "referrer-policy",
    label: "Referrer-Policy",
    description: "控制跨页面请求携带的来源信息。"
  },
  {
    header: "permissions-policy",
    label: "Permissions-Policy",
    description: "限制摄像头、定位等浏览器能力。"
  }
];

async function inspectHttpHeaders(input, dependencies = {}) {
  const startedAt = Date.now();
  const deadline = startedAt + (dependencies.timeoutMs || REQUEST_TIMEOUT_MS);
  const resolveHost = dependencies.resolveHost || resolvePublicHost;
  const requestOnce = dependencies.requestOnce || requestHeaders;
  const maxRedirects = dependencies.maxRedirects ?? MAX_REDIRECTS;
  const requestedUrl = validateTargetUrl(input).toString();
  let currentUrl = requestedUrl;
  const redirects = [];
  const visited = new Set();

  for (let redirectCount = 0; redirectCount <= maxRedirects; redirectCount += 1) {
    if (visited.has(currentUrl)) throw publicError("检测到循环重定向。", "REDIRECT_LOOP");
    visited.add(currentUrl);

    const target = validateTargetUrl(currentUrl);
    const addresses = await resolveHost(target.hostname);
    validateResolvedAddresses(addresses);
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) throw publicError("请求超时，请稍后重试。", "REQUEST_TIMEOUT");

    const response = await requestOnce(target, addresses[0], {
      timeoutMs: remainingMs,
      maxHeaderBytes: MAX_HEADER_BYTES,
      maxResponseBytes: MAX_RESPONSE_BYTES
    });
    const location = getHeaderValue(response.headers, "location");

    if (REDIRECT_STATUS_CODES.has(response.statusCode) && location) {
      if (redirectCount >= maxRedirects) {
        throw publicError(`重定向次数超过 ${maxRedirects} 次。`, "TOO_MANY_REDIRECTS");
      }
      const nextUrl = new URL(location, target).toString();
      validateTargetUrl(nextUrl);
      redirects.push({
        statusCode: response.statusCode,
        from: target.toString(),
        to: nextUrl
      });
      currentUrl = nextUrl;
      continue;
    }

    const allHeaders = normalizeHeaders(response.headers);
    return {
      requestedUrl,
      finalUrl: target.toString(),
      statusCode: response.statusCode,
      statusText: http.STATUS_CODES[response.statusCode] || "Unknown Status",
      redirectCount: redirects.length,
      redirects,
      responseTimeMs: Date.now() - startedAt,
      headers: classifyHeaders(allHeaders),
      securityChecks: SECURITY_CHECKS.map((check) => ({
        ...check,
        present: Object.prototype.hasOwnProperty.call(allHeaders, check.header),
        value: allHeaders[check.header] || ""
      })),
      limits: {
        maxRedirects,
        timeoutMs: dependencies.timeoutMs || REQUEST_TIMEOUT_MS,
        maxResponseBytes: MAX_RESPONSE_BYTES,
        maxHeaderBytes: MAX_HEADER_BYTES
      }
    };
  }

  throw publicError("请求未能完成。", "REQUEST_FAILED");
}

function validateTargetUrl(input) {
  const value = String(input || "").trim();
  if (!value) throw publicError("请输入需要检测的 URL。", "INVALID_URL");
  if (value.length > 2048) throw publicError("URL 过长。", "INVALID_URL");

  let target;
  try {
    target = new URL(value);
  } catch (error) {
    throw publicError("URL 格式不正确，请输入完整的 HTTP 或 HTTPS 地址。", "INVALID_URL");
  }

  if (!["http:", "https:"].includes(target.protocol)) {
    throw publicError("仅支持 HTTP 和 HTTPS 地址。", "UNSUPPORTED_PROTOCOL");
  }
  if (target.username || target.password) {
    throw publicError("URL 不能包含用户名或密码。", "URL_CREDENTIALS_BLOCKED");
  }
  if (!ALLOWED_PORTS.has(target.port)) {
    throw publicError("仅允许访问标准 HTTP/HTTPS 端口。", "PORT_BLOCKED");
  }

  const hostname = stripIpv6Brackets(target.hostname).toLowerCase().replace(/\.$/, "");
  if (
    !hostname ||
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".home")
  ) {
    throw publicError("该地址属于本地或内部网络，禁止访问。", "PRIVATE_TARGET");
  }
  if (net.isIP(hostname) && isBlockedAddress(hostname)) {
    throw publicError("该 IP 属于内网、环回、保留或云元数据地址，禁止访问。", "PRIVATE_TARGET");
  }

  target.hash = "";
  return target;
}

async function resolvePublicHost(hostname) {
  const normalized = stripIpv6Brackets(hostname);
  if (net.isIP(normalized)) {
    return [{ address: normalized, family: net.isIP(normalized) }];
  }

  let addresses;
  try {
    addresses = await dns.lookup(normalized, { all: true, verbatim: true });
  } catch (error) {
    throw publicError("域名解析失败，请检查地址后重试。", "DNS_LOOKUP_FAILED");
  }
  if (!addresses.length) throw publicError("域名没有可用的 IP 地址。", "DNS_LOOKUP_FAILED");
  return addresses;
}

function validateResolvedAddresses(addresses) {
  if (!Array.isArray(addresses) || addresses.length === 0) {
    throw publicError("域名没有可用的 IP 地址。", "DNS_LOOKUP_FAILED");
  }
  if (addresses.some((entry) => !entry?.address || isBlockedAddress(entry.address))) {
    throw publicError("目标解析到内网、环回、保留或云元数据地址，禁止访问。", "PRIVATE_TARGET");
  }
}

function isBlockedAddress(address) {
  const value = stripIpv6Brackets(String(address || "")).toLowerCase();
  const family = net.isIP(value);
  if (family === 4) return isBlockedIpv4(value);
  if (family === 6) return isBlockedIpv6(value);
  return true;
}

function isBlockedIpv4(address) {
  const parts = address.split(".").map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return true;
  const [a, b, c] = parts;
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 0 && c === 0) ||
    (a === 192 && b === 0 && c === 2) ||
    (a === 192 && b === 88 && c === 99) ||
    (a === 192 && b === 168) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113) ||
    a >= 224
  );
}

function isBlockedIpv6(address) {
  const normalized = address.toLowerCase();
  if (normalized === "::" || normalized === "::1") return true;

  const mapped = normalized.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (mapped) return isBlockedIpv4(mapped[1]);

  const first = parseInt(normalized.split(":")[0] || "0", 16);
  if (!Number.isFinite(first)) return true;
  const isGlobalUnicast = first >= 0x2000 && first <= 0x3fff;
  if (!isGlobalUnicast) return true;
  return (
    normalized.startsWith("2001:db8:") ||
    normalized === "2001:db8::" ||
    normalized.startsWith("2001:2:") ||
    normalized.startsWith("2001:10:") ||
    normalized.startsWith("2002:")
  );
}

function requestHeaders(target, resolvedAddress, options) {
  return new Promise((resolve, reject) => {
    const transport = target.protocol === "https:" ? https : http;
    let settled = false;
    const request = transport.request({
      protocol: target.protocol,
      hostname: target.hostname,
      port: target.port || undefined,
      path: `${target.pathname}${target.search}`,
      method: "GET",
      headers: {
        Accept: "*/*",
        "Accept-Encoding": "identity",
        "User-Agent": "ToolsBar-HTTP-Headers/0.3"
      },
      servername: stripIpv6Brackets(target.hostname),
      maxHeaderSize: options.maxHeaderBytes,
      lookup(hostname, lookupOptions, callback) {
        callback(null, resolvedAddress.address, resolvedAddress.family);
      }
    });

    request.setTimeout(options.timeoutMs, () => {
      request.destroy(publicError("请求超时，请稍后重试。", "REQUEST_TIMEOUT"));
    });
    request.on("response", (response) => {
      if (settled) return;
      settled = true;
      resolve({
        statusCode: response.statusCode || 0,
        headers: response.headers
      });
      // The tool only inspects response headers. Destroying here prevents body downloads.
      response.destroy();
      request.destroy();
    });
    request.on("error", (error) => {
      if (settled) return;
      settled = true;
      reject(error.publicCode ? error : publicError("目标站点连接失败或拒绝了请求。", "CONNECTION_FAILED"));
    });
    request.end();
  });
}

function normalizeHeaders(headers) {
  return Object.fromEntries(
    Object.entries(headers || {})
      .filter(([, value]) => value !== undefined)
      .map(([name, value]) => [
        name.toLowerCase(),
        Array.isArray(value) ? value.join("\n") : String(value)
      ])
      .sort(([left], [right]) => left.localeCompare(right))
  );
}

function classifyHeaders(allHeaders) {
  const groups = { security: {}, cache: {}, content: {}, server: {}, other: {} };
  for (const [name, value] of Object.entries(allHeaders)) {
    const group = Object.entries(HEADER_GROUPS).find(([, names]) => names.has(name))?.[0] || "other";
    groups[group][name] = value;
  }
  return { all: allHeaders, ...groups };
}

function getHeaderValue(headers, name) {
  const value = headers?.[name.toLowerCase()];
  return Array.isArray(value) ? value[0] : value ? String(value) : "";
}

function stripIpv6Brackets(value) {
  return String(value || "").replace(/^\[|\]$/g, "");
}

function publicError(message, code) {
  const error = new Error(message);
  error.publicCode = code;
  return error;
}

module.exports = {
  HEADER_GROUPS,
  MAX_HEADER_BYTES,
  MAX_REDIRECTS,
  MAX_RESPONSE_BYTES,
  REQUEST_TIMEOUT_MS,
  SECURITY_CHECKS,
  classifyHeaders,
  inspectHttpHeaders,
  isBlockedAddress,
  normalizeHeaders,
  validateResolvedAddresses,
  validateTargetUrl
};
