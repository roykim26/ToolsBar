const http = require("node:http");
const https = require("node:https");
const {
  isBlockedAddress,
  publicError,
  resolvePublicHost,
  stripIpv6Brackets,
  throwIfAborted,
  validatePublicHostname,
  validateResolvedAddresses
} = require("./networkTargetPolicy");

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
  const signal = dependencies.signal;
  const maxRedirects = dependencies.maxRedirects ?? MAX_REDIRECTS;
  const requestedUrl = validateTargetUrl(input).toString();
  let currentUrl = requestedUrl;
  const redirects = [];
  const visited = new Set();

  for (let redirectCount = 0; redirectCount <= maxRedirects; redirectCount += 1) {
    throwIfAborted(signal);
    if (visited.has(currentUrl)) throw publicError("检测到循环重定向。", "REDIRECT_LOOP");
    visited.add(currentUrl);

    const target = validateTargetUrl(currentUrl);
    const addresses = orderResolvedAddresses(
      await raceWithDeadline(resolveHost(target.hostname, { signal }), deadline, signal)
    );
    throwIfAborted(signal);
    validateResolvedAddresses(addresses);
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) throw publicError("请求超时，请稍后重试。", "REQUEST_TIMEOUT");

    const response = await requestWithAddressFallback(requestOnce, target, addresses, {
      timeoutMs: remainingMs,
      maxHeaderBytes: MAX_HEADER_BYTES,
      maxResponseBytes: MAX_RESPONSE_BYTES,
      signal
    }, deadline);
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

async function requestWithAddressFallback(requestOnce, target, addresses, options, deadline) {
  let lastError;
  for (const [index, address] of addresses.entries()) {
    throwIfAborted(options.signal);
    const remainingMs = deadline - Date.now();
    if (remainingMs <= 0) throw publicError("请求超时，请稍后重试。", "REQUEST_TIMEOUT");
    const attemptTimeoutMs = Math.max(250, Math.ceil(remainingMs / (addresses.length - index)));
    try {
      return await requestOnce(target, address, { ...options, timeoutMs: attemptTimeoutMs });
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || publicError("目标站点连接失败或拒绝了请求。", "CONNECTION_FAILED");
}

function orderResolvedAddresses(addresses) {
  return [...addresses].sort((left, right) => (right.family === 4 ? 1 : 0) - (left.family === 4 ? 1 : 0));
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

  validatePublicHostname(target.hostname);

  target.hash = "";
  return target;
}

function abortError(signal) {
  return signal?.reason instanceof Error ? signal.reason : publicError("请求超时，请稍后重试。", "REQUEST_TIMEOUT");
}

// dns.lookup 不支持 signal，解析卡住时只能不再等它：整体超时或取消都会立刻失败。
function raceWithDeadline(promise, deadline, signal) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const settle = (callback, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      callback(value);
    };
    const onAbort = () => settle(reject, abortError(signal));
    const timer = setTimeout(
      () => settle(reject, publicError("请求超时，请稍后重试。", "REQUEST_TIMEOUT")),
      Math.max(0, deadline - Date.now())
    );

    if (signal?.aborted) {
      onAbort();
      return;
    }
    signal?.addEventListener("abort", onAbort, { once: true });
    promise.then((value) => settle(resolve, value), (error) => settle(reject, error));
  });
}

function requestHeaders(target, resolvedAddress, options) {
  return new Promise((resolve, reject) => {
    const signal = options.signal;
    if (signal?.aborted) {
      reject(abortError(signal));
      return;
    }

    const transport = target.protocol === "https:" ? https : http;
    let settled = false;
    let request;
    try {
      request = transport.request({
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
        // 地址已经固定，关掉自动多地址尝试：IPv6 不可达时它会在连接内部同步抛错，
        // 绕过 socket 的 error 监听直接变成 uncaughtException。
        autoSelectFamily: false,
        lookup(hostname, lookupOptions, callback) {
          // 回调必须异步：同步回调会让 Node 在构造期就发起连接，异常无法被下面的监听接住。
          process.nextTick(() => {
            if (lookupOptions.all) {
              callback(null, [{ address: resolvedAddress.address, family: resolvedAddress.family }]);
              return;
            }
            callback(null, resolvedAddress.address, resolvedAddress.family);
          });
        }
      });
    } catch (error) {
      reject(error.publicCode ? error : publicError("目标站点连接失败或拒绝了请求。", "CONNECTION_FAILED"));
      return;
    }

    const settle = (callback, value) => {
      if (settled) return;
      settled = true;
      signal?.removeEventListener("abort", onAbort);
      callback(value);
    };
    // 上层整体超时后立刻断开连接，不等 socket 自己耗尽 8 秒预算。
    const onAbort = () => {
      settle(reject, abortError(signal));
      request.destroy();
    };
    signal?.addEventListener("abort", onAbort, { once: true });

    request.setTimeout(options.timeoutMs, () => {
      request.destroy(publicError("请求超时，请稍后重试。", "REQUEST_TIMEOUT"));
    });
    request.on("response", (response) => {
      settle(resolve, {
        statusCode: response.statusCode || 0,
        headers: response.headers
      });
      // The tool only inspects response headers. Destroying here prevents body downloads.
      response.destroy();
      request.destroy();
    });
    request.on("error", (error) => {
      settle(reject, error.publicCode ? error : publicError("目标站点连接失败或拒绝了请求。", "CONNECTION_FAILED"));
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
