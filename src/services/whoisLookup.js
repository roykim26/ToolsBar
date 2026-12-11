"use strict";

// 域名注册信息（RDAP）查询。
// 数据源：IANA bootstrap（https://data.iana.org/rdap/dns.json）→ 各注册局 RDAP；
// 未覆盖的 TLD 退化为 https://rdap.org/domain/<域名> 网关。
// 所有请求都走 networkTargetPolicy 的公网校验 + 地址钉住，避免 SSRF 与 DNS 重绑定。

const https = require("node:https");
const { URL } = require("node:url");
const {
  publicError,
  resolvePublicHost,
  stripIpv6Brackets,
  throwIfAborted,
  validatePublicHostname,
  validateResolvedAddresses,
} = require("./networkTargetPolicy");
const {
  isCnTld,
  lookupCnWhois,
  probeNsDelegation,
} = require("./registryFallback");

const BOOTSTRAP_URL = "https://data.iana.org/rdap/dns.json";
const GATEWAY_BASE = "https://rdap.org/domain/";
const REQUEST_TIMEOUT_MS = 8000;
const BOOTSTRAP_TIMEOUT_MS = 6000;
const MAX_RESPONSE_BYTES = 512 * 1024;
const MAX_REDIRECTS = 3;
const CACHE_TTL_MS = 10 * 60 * 1000;
const CACHE_MAX_ENTRIES = 200;
const BOOTSTRAP_TTL_MS = 12 * 60 * 60 * 1000;
const USER_AGENT =
  "ToolsBar-WhoisLookup/1.0 (+https://toolsbar.cn/tools/whois-lookup)";

const domainCache = new Map();
let bootstrapCache = { at: 0, map: null };

function normalizeDomain(input) {
  const raw = String(input || "").trim();
  if (!raw) return "";
  let candidate = raw;
  try {
    candidate = raw.includes("://") ? new URL(raw).hostname : raw;
  } catch {
    candidate = raw;
  }
  const normalized = stripIpv6Brackets(candidate)
    .toLowerCase()
    .replace(/^www\./, (match) => match)
    .replace(/\.$/, "");
  if (!normalized || normalized.length > 253) return "";
  if (!/^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(normalized)) return "";
  if (normalized.split(".").some((label) => !label || label.length > 63))
    return "";
  return normalized;
}

function requestOnce(target, deadline, signal) {
  return new Promise((resolve, reject) => {
    const remaining = deadline - Date.now();
    if (remaining <= 0) {
      reject(publicError("查询超时，请稍后重试。", "RDAP_TIMEOUT"));
      return;
    }

    const hostname = validatePublicHostname(target.hostname);
    resolvePublicHost(hostname, { signal })
      .then((addresses) => {
        throwIfAborted(signal);
        validateResolvedAddresses(addresses);
        const pinned = addresses[0];
        const request = https.request(
          {
            protocol: "https:",
            hostname,
            port: target.port || 443,
            path: `${target.pathname}${target.search}`,
            method: "GET",
            headers: {
              accept: "application/rdap+json, application/json;q=0.9",
              "user-agent": USER_AGENT,
            },
            // 钉住已校验的地址，阻止连接期重新解析导致的 DNS 重绑定。
            // Node 20+ 的 autoSelectFamily 会以 all:true 调用 lookup，需要返回地址数组。
            lookup: (name, options, callback) => {
              const list = addresses.map((item) => ({
                address: item.address,
                family: item.family,
              }));
              if (options && options.all) {
                callback(null, list);
                return;
              }
              callback(null, pinned.address, pinned.family);
            },
            signal,
          },
          (response) => {
            const chunks = [];
            let size = 0;
            response.on("data", (chunk) => {
              size += chunk.length;
              if (size > MAX_RESPONSE_BYTES) {
                request.destroy(
                  publicError(
                    "响应内容过大，已停止读取。",
                    "RESPONSE_TOO_LARGE",
                  ),
                );
                return;
              }
              chunks.push(chunk);
            });
            response.on("end", () => {
              resolve({
                statusCode: response.statusCode || 0,
                location: response.headers.location,
                body: Buffer.concat(chunks).toString("utf8"),
              });
            });
            response.on("error", (error) => reject(toPublicError(error)));
          },
        );

        const timer = setTimeout(
          () => {
            request.destroy(
              publicError("查询超时，请稍后重试。", "RDAP_TIMEOUT"),
            );
          },
          Math.min(remaining, REQUEST_TIMEOUT_MS),
        );
        timer.unref?.();

        request.on("error", (error) => {
          clearTimeout(timer);
          reject(toPublicError(error));
        });
        request.on("close", () => clearTimeout(timer));
        request.end();
      })
      .catch((error) => reject(toPublicError(error)));
  });
}

function toPublicError(error) {
  if (error && error.publicCode) return error;
  if (error && error.name === "AbortError")
    return publicError("查询超时，请稍后重试。", "RDAP_TIMEOUT");
  if (
    error &&
    /ECONNRESET|ETIMEDOUT|ENOTFOUND|EAI_AGAIN|socket hang up/i.test(
      String(error.code || error.message),
    )
  ) {
    return publicError(
      "连接注册局服务失败，请稍后重试。",
      "RDAP_UPSTREAM_FAILED",
    );
  }
  return publicError("查询注册信息失败，请稍后重试。", "RDAP_UPSTREAM_FAILED");
}

async function loadBootstrap() {
  const now = Date.now();
  if (bootstrapCache.map && now - bootstrapCache.at < BOOTSTRAP_TTL_MS)
    return bootstrapCache.map;

  const map = new Map();
  try {
    const response = await requestOnce(
      new URL(BOOTSTRAP_URL),
      now + BOOTSTRAP_TIMEOUT_MS,
      undefined,
    );
    const parsed =
      response.statusCode === 200 ? JSON.parse(response.body) : null;
    for (const service of parsed?.services || []) {
      const urls = Array.isArray(service) ? service[1] : [];
      const endpoints = (urls || []).filter(
        (item) => typeof item === "string" && item.startsWith("https://"),
      );
      if (!endpoints.length) continue;
      for (const tld of Array.isArray(service) ? service[0] : []) {
        map.set(String(tld).toLowerCase(), endpoints[0]);
      }
    }
  } catch {
    // bootstrap 不可用时退化为 rdap.org 网关，仍然可用。
  }

  if (map.size) bootstrapCache = { at: now, map };
  return map;
}

function buildQueryUrl(base, domain) {
  const trimmed = base.replace(/\/$/, "");
  return trimmed.includes("/domain")
    ? `${trimmed}/${domain}`
    : `${trimmed}/domain/${domain}`;
}

function entityLabel(entity) {
  const vcard = entity?.vcardArray?.[1];
  if (!Array.isArray(vcard)) return "";
  const fnEntry = vcard.find(
    (entry) => Array.isArray(entry) && entry[0] === "fn",
  );
  return typeof fnEntry?.[3] === "string" ? fnEntry[3].trim() : "";
}

function eventDate(events, action) {
  const item = (events || []).find((event) => event?.eventAction === action);
  return item?.eventDate ? String(item.eventDate) : "";
}

function containsEvent(events, action) {
  return (events || []).some((event) => event?.eventAction === action);
}

function normalizeRdap(domain, payload, meta) {
  const events = Array.isArray(payload.events) ? payload.events : [];
  const entities = Array.isArray(payload.entities) ? payload.entities : [];
  const registrarEntity = entities.find((entity) =>
    (entity?.roles || []).includes("registrar"),
  );
  const abuseEntity = entities.find((entity) =>
    (entity?.roles || []).includes("abuse"),
  );
  const status = (Array.isArray(payload.status) ? payload.status : [])
    .map((item) => ({
      code: String(item),
      label: STATUS_LABELS[item] || String(item),
    }))
    .filter((item) => item.code);

  return {
    ok: true,
    domain,
    ldhName: payload.ldhName || payload.unicodeName || domain,
    registrar: entityLabel(registrarEntity) || "未在 RDAP 数据中提供",
    registrarAbuse: entityLabel(abuseEntity),
    status,
    events: {
      registered: eventDate(events, "registration"),
      expires: eventDate(events, "expiration"),
      updated:
        eventDate(events, "last changed") ||
        eventDate(events, "last update of RDAP database"),
      transfer: eventDate(events, "transfer"),
    },
    hasTransferLock: containsEvent(events, "transfer"),
    nameservers: (Array.isArray(payload.nameservers) ? payload.nameservers : [])
      .map((server) => String(server?.ldhName || "").toUpperCase())
      .filter(Boolean),
    dnssec: payload.secureDNS?.delegationSigned === true,
    registrarId: String(payload.handle || ""),
    source: meta.source,
    sourceUrl: meta.sourceUrl,
    elapsedMs: meta.elapsedMs,
  };
}

const STATUS_LABELS = {
  active: "正常",
  "client delete prohibited": "注册商禁止删除",
  "client transfer prohibited": "注册商禁止转移",
  "client update prohibited": "注册商禁止更新",
  "client renew prohibited": "注册商禁止续费",
  "client hold": "注册商暂停解析",
  "server delete prohibited": "注册局禁止删除",
  "server transfer prohibited": "注册局禁止转移",
  "server update prohibited": "注册局禁止更新",
  "server hold": "注册局暂停解析",
  "pending delete": "待删除",
  "pending transfer": "转移处理中",
  "pending renew": "续费处理中",
  "pending create": "创建处理中",
  "pending update": "更新处理中",
  "redemption period": "赎回期",
  "auto renew period": "自动续费期",
  "add period": "新增期",
  "renew period": "续费期",
  "transfer period": "转移期",
  inactive: "未激活",
  associated: "已关联",
};

async function friendlyFailure(error, domain, context = {}) {
  const code = error?.publicCode || "RDAP_UPSTREAM_FAILED";
  if (code === "RDAP_TIMEOUT") {
    return {
      ok: false,
      code,
      message: "注册局查询超时。部分注册局响应较慢，请稍后重试。",
    };
  }
  if (code === "RDAP_NOT_FOUND") {
    return judgeMissingRecord(domain, context);
  }
  if (
    (code === "RDAP_UPSTREAM_FAILED" || code === "RDAP_RATE_LIMITED") &&
    context.covered === false
  ) {
    // 后缀本来就不在 IANA bootstrap 里，网关再挂掉也不能把结论丢给用户猜。
    return judgeMissingRecord(domain, { ...context, gatewayUnavailable: true });
  }
  return {
    ok: false,
    code,
    message: error?.message || "查询注册信息失败，请稍后重试。",
  };
}

// RDAP 拿不到记录时给结论，而不是含糊地说「可能未注册」。
// - 有 bootstrap 的 gTLD：404 就是未注册；
// - 没有 RDAP 的 ccTLD：有 NS 委派就确定已注册，没有就明说无法确认。
async function judgeMissingRecord(domain, context = {}) {
  const tld = domain.split(".").pop() || "";
  const suffix = tld ? `.${tld}` : "该后缀";

  if (context.covered) {
    return {
      ok: false,
      code: "RDAP_NOT_FOUND",
      message: `${suffix} 注册局的 RDAP 数据库里没有 ${domain} 的记录，说明该域名当前未注册。`,
    };
  }

  const probe = await probeNsDelegation(domain);

  if (probe.status === "delegated") {
    const detail = `DNS 里存在该域名的 NS 委派记录（${probe.nameservers[0]} 等）`;
    return {
      ok: false,
      code: "RDAP_NOT_FOUND",
      message: context.gatewayUnavailable
        ? `RDAP 公共网关暂时不可用，不过 ${detail}，可以确认该域名已注册。注册商与注册时间请用注册局 WHOIS 查看。`
        : `该域名已注册：${detail}，只是这次没有查到它的 RDAP 记录（.cn/.de/.jp 等 ccTLD 常见）。注册商与注册时间请用注册局 WHOIS 查看。`,
    };
  }
  if (probe.status === "no-ns") {
    return {
      ok: false,
      code: "RDAP_NOT_FOUND",
      message: `${context.gatewayUnavailable ? "RDAP 公共网关暂时不可用，" : ""}这次没有拿到 ${domain} 的 RDAP 记录，DNS 里也没有 NS 委派记录，无法确认是否已注册（.cn/.de/.jp 等 ccTLD 常见）。请到注册局 WHOIS 页面确认。`,
    };
  }
  return {
    ok: false,
    code: "RDAP_NOT_FOUND",
    message: `${context.gatewayUnavailable ? "RDAP 公共网关暂时不可用，" : ""}这次没有拿到 ${domain} 的 RDAP 记录，DNS 查询也失败了，无法判断注册状态。请到注册局或注册商的 WHOIS 页面查询。`,
  };
}

async function queryOnce(domain, url, deadline, signal) {
  let current = url;
  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    throwIfAborted(signal);
    const target = new URL(current);
    if (target.protocol !== "https:") {
      throw publicError(
        "注册局返回了非 HTTPS 地址，已停止查询。",
        "UNSAFE_TARGET",
      );
    }
    const response = await requestOnce(target, deadline, signal);

    if (
      response.statusCode >= 300 &&
      response.statusCode < 400 &&
      response.location
    ) {
      if (hop === MAX_REDIRECTS)
        throw publicError("重定向次数过多。", "TOO_MANY_REDIRECTS");
      current = new URL(response.location, target).toString();
      continue;
    }
    if (response.statusCode === 404)
      throw publicError("RDAP 无记录。", "RDAP_NOT_FOUND");
    if (response.statusCode === 429)
      throw publicError(
        "注册局限制了查询频率，请稍后重试。",
        "RDAP_RATE_LIMITED",
      );
    if (response.statusCode !== 200) {
      throw publicError(
        `注册局返回 HTTP ${response.statusCode}。`,
        "RDAP_UPSTREAM_FAILED",
      );
    }

    let payload;
    try {
      payload = JSON.parse(response.body);
    } catch {
      throw publicError("注册局返回内容无法解析。", "RDAP_UPSTREAM_FAILED");
    }
    return { payload, finalUrl: target.toString() };
  }
  throw publicError("重定向次数过多。", "TOO_MANY_REDIRECTS");
}

async function lookupWhois(rawDomain, dependencies = {}) {
  const startedAt = Date.now();
  const domain = normalizeDomain(rawDomain);
  if (!domain) {
    return {
      ok: false,
      code: "INVALID_DOMAIN",
      message: "请输入正确的域名，例如 example.com。",
    };
  }

  const cached = domainCache.get(domain);
  if (cached && startedAt - cached.at < CACHE_TTL_MS) {
    return { ...cached.value, cached: true, elapsedMs: Date.now() - startedAt };
  }

  const signal = dependencies.signal;
  const deadline = startedAt + (dependencies.timeoutMs || REQUEST_TIMEOUT_MS);
  const bootstrap = await loadBootstrap();
  const tld = domain.split(".").pop();
  const registryBase = bootstrap.get(tld);
  const sourceUrl = registryBase
    ? buildQueryUrl(registryBase, domain)
    : `${GATEWAY_BASE}${domain}`;
  const source = registryBase ? "registry" : "gateway";

  // .cn / .中国 不提供 RDAP，直接问 CNNIC WHOIS，省掉一次必然 404 的网关请求。
  if (!registryBase && isCnTld(domain)) {
    const cnnic = await lookupCnWhois(domain, startedAt);
    if (cnnic.ok) remember(domain, cnnic);
    return cnnic;
  }

  try {
    const { payload, finalUrl } = await queryOnce(
      domain,
      sourceUrl,
      deadline,
      signal,
    );
    const result = normalizeRdap(domain, payload, {
      source,
      sourceUrl: finalUrl,
      elapsedMs: Date.now() - startedAt,
    });
    remember(domain, result);
    return result;
  } catch (error) {
    const failure = await friendlyFailure(toPublicError(error), domain, {
      covered: Boolean(registryBase),
    });
    if (failure.code === "RDAP_NOT_FOUND") remember(domain, failure);
    return failure;
  }
}

function remember(domain, value) {
  if (domainCache.size >= CACHE_MAX_ENTRIES) {
    const oldest = domainCache.keys().next().value;
    if (oldest) domainCache.delete(oldest);
  }
  domainCache.set(domain, { at: Date.now(), value });
}

module.exports = {
  lookupWhois,
  normalizeDomain,
};
