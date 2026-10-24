const net = require("node:net");
const tls = require("node:tls");
const { domainToASCII } = require("node:url");
const {
  publicError,
  resolvePublicHost,
  stripIpv6Brackets,
  throwIfAborted,
  validatePublicHostname,
  validateResolvedAddresses
} = require("./networkTargetPolicy");

const SSL_TIMEOUT_MS = 8_000;
const SSL_PORT = 443;
const EXPIRY_WARNING_DAYS = 30;
const MAX_CHAIN_DEPTH = 8;

async function inspectSslCertificate(input, dependencies = {}) {
  const startedAt = Date.now();
  const timeoutMs = dependencies.timeoutMs || SSL_TIMEOUT_MS;
  const deadline = startedAt + timeoutMs;
  const resolveHost = dependencies.resolveHost || resolvePublicHost;
  const connectTls = dependencies.connectTls || connectTlsTarget;
  const signal = dependencies.signal;
  const now = dependencies.now ? new Date(dependencies.now) : new Date();
  const target = normalizeSslTarget(input);

  throwIfAborted(signal);
  const addresses = await withDeadline(
    Promise.resolve().then(() => resolveHost(target.hostname, { signal })),
    deadline,
    "DNS_LOOKUP_TIMEOUT"
  );
  throwIfAborted(signal);
  validateResolvedAddresses(addresses);

  const connection = await connectTlsWithAddressFallback(connectTls, target, addresses, deadline, signal);
  const certificate = connection.peerCertificate;
  if (!certificate || !certificate.raw && !certificate.valid_to) {
    throw publicError("目标未返回可解析的 TLS 证书。", "CERTIFICATE_FAILED");
  }

  const validFrom = parseCertificateDate(certificate.valid_from, "生效日期");
  const validTo = parseCertificateDate(certificate.valid_to, "过期日期");
  const remainingDays = Math.ceil((validTo.getTime() - now.getTime()) / 86_400_000);
  const domainError = net.isIP(target.hostname)
    ? tls.checkServerIdentity(target.hostname, certificate)
    : tls.checkServerIdentity(target.hostname, certificate);
  const domainMatches = !domainError;
  const chain = serializeCertificateChain(certificate);

  return {
    hostname: target.hostname,
    port: SSL_PORT,
    checkedAt: now.toISOString(),
    responseTimeMs: Date.now() - startedAt,
    protocol: connection.protocol || "",
    cipher: connection.cipher || null,
    authorized: Boolean(connection.authorized),
    authorizationError: connection.authorizationError || "",
    validNow: now >= validFrom && now <= validTo,
    validFrom: validFrom.toISOString(),
    validTo: validTo.toISOString(),
    remainingDays,
    expiryStatus: getExpiryStatus(remainingDays),
    expiryWarningDays: EXPIRY_WARNING_DAYS,
    domainMatches,
    domainMatchError: domainError?.message || "",
    subject: normalizeDistinguishedName(certificate.subject),
    issuer: normalizeDistinguishedName(certificate.issuer),
    subjectAltName: parseSubjectAltName(certificate.subjectaltname),
    serialNumber: certificate.serialNumber || "",
    fingerprint256: certificate.fingerprint256 || "",
    chain
  };
}

async function connectTlsWithAddressFallback(connectTls, target, addresses, deadline, signal) {
  let lastError;
  const orderedAddresses = orderResolvedAddresses(addresses);
  for (const [index, address] of orderedAddresses.entries()) {
    throwIfAborted(signal);
    if (deadline - Date.now() <= 0) {
      throw publicError("SSL 检测超时，请稍后重试。", "REQUEST_TIMEOUT");
    }
    try {
      const remainingMs = deadline - Date.now();
      const attemptTimeoutMs = Math.max(250, Math.ceil(remainingMs / (orderedAddresses.length - index)));
      return await withDeadline(
        Promise.resolve().then(() => connectTls(target, address, { timeoutMs: attemptTimeoutMs, signal })),
        deadline,
        "REQUEST_TIMEOUT"
      );
    } catch (error) {
      // 整体已取消时不再尝试下一个地址，直接把取消原因抛给上层。
      throwIfAborted(signal);
      lastError = error;
    }
  }
  throw lastError || publicError("无法连接目标的 443 端口。", "CONNECTION_FAILED");
}

function orderResolvedAddresses(addresses) {
  return [...addresses].sort((left, right) => (right.family === 4 ? 1 : 0) - (left.family === 4 ? 1 : 0));
}

function normalizeSslTarget(input) {
  const value = String(input || "").trim();
  if (!value) throw publicError("请输入需要检测的域名。", "INVALID_TARGET");
  if (value.length > 2048) throw publicError("输入内容过长。", "INVALID_TARGET");

  let parsed;
  try {
    parsed = new URL(value.includes("://") ? value : `https://${value}`);
  } catch (error) {
    throw publicError("域名格式不正确。", "INVALID_TARGET");
  }

  if (parsed.protocol !== "https:") {
    throw publicError("SSL 检测仅允许 HTTPS 目标。", "UNSUPPORTED_PROTOCOL");
  }
  if (parsed.username || parsed.password) {
    throw publicError("目标不能包含用户名或密码。", "URL_CREDENTIALS_BLOCKED");
  }
  if (parsed.port && parsed.port !== String(SSL_PORT)) {
    throw publicError("SSL 检测仅允许标准 443 端口。", "PORT_BLOCKED");
  }

  const rawHostname = stripIpv6Brackets(parsed.hostname);
  const hostname = net.isIP(rawHostname) ? rawHostname : domainToASCII(rawHostname);
  if (!hostname) throw publicError("域名格式不正确。", "INVALID_TARGET");
  validatePublicHostname(hostname);
  return { hostname, port: SSL_PORT };
}

function abortError(signal) {
  return signal?.reason instanceof Error ? signal.reason : publicError("SSL 检测超时，请稍后重试。", "REQUEST_TIMEOUT");
}

function connectTlsTarget(target, resolvedAddress, options) {
  return new Promise((resolve, reject) => {
    const signal = options.signal;
    if (signal?.aborted) {
      reject(abortError(signal));
      return;
    }

    let settled = false;
    let socket;
    try {
      socket = tls.connect({
        host: target.hostname,
        port: target.port,
        servername: net.isIP(target.hostname) ? undefined : target.hostname,
        rejectUnauthorized: false,
        // 地址已经固定，关掉自动多地址尝试：IPv6 不可达时它会在连接内部同步抛错，
        // 绕过 socket 的 error 监听直接变成 uncaughtException（线上已复现）。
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
      reject(classifyTlsError(error));
      return;
    }

    const finish = (task) => {
      if (settled) return;
      settled = true;
      signal?.removeEventListener("abort", onAbort);
      socket.removeAllListeners();
      socket.destroy();
      task();
    };
    // 上层整体超时后立刻销毁 socket，不等它自己耗尽本次连接预算。
    const onAbort = () => finish(() => reject(abortError(signal)));
    signal?.addEventListener("abort", onAbort, { once: true });

    socket.setTimeout(options.timeoutMs, () => {
      finish(() => reject(publicError("SSL 连接超时，请稍后重试。", "REQUEST_TIMEOUT")));
    });
    socket.once("secureConnect", () => {
      const peerCertificate = socket.getPeerCertificate(true);
      const cipher = socket.getCipher();
      const authorized = socket.authorized;
      const authorizationError = socket.authorizationError || "";
      const protocol = socket.getProtocol() || "";
      finish(() => resolve({
        authorized,
        authorizationError,
        protocol,
        cipher: cipher ? { name: cipher.name, version: cipher.version, bits: cipher.bits } : null,
        peerCertificate
      }));
    });
    socket.once("error", (error) => {
      finish(() => reject(classifyTlsError(error)));
    });
  });
}

function classifyTlsError(error) {
  if (error?.publicCode) return error;
  const code = String(error?.code || "");
  if (code === "ENOTFOUND" || code === "EAI_AGAIN") {
    return publicError("域名解析失败，请检查域名。", "DNS_LOOKUP_FAILED");
  }
  if (code === "ETIMEDOUT") {
    return publicError("SSL 连接超时，请稍后重试。", "REQUEST_TIMEOUT");
  }
  if (
    code.startsWith("ERR_TLS_") ||
    code.startsWith("CERT_") ||
    ["DEPTH_ZERO_SELF_SIGNED_CERT", "SELF_SIGNED_CERT_IN_CHAIN", "UNABLE_TO_VERIFY_LEAF_SIGNATURE"].includes(code)
  ) {
    return publicError("TLS 握手或证书解析失败。", "CERTIFICATE_FAILED");
  }
  return publicError("无法连接目标的 443 端口。", "CONNECTION_FAILED");
}

function serializeCertificateChain(leaf) {
  const chain = [];
  const visited = new Set();
  let current = leaf;

  while (current && chain.length < MAX_CHAIN_DEPTH) {
    const identity = current.fingerprint256 || `${current.serialNumber || ""}:${current.valid_to || ""}`;
    if (visited.has(identity)) break;
    visited.add(identity);
    chain.push({
      depth: chain.length,
      subject: normalizeDistinguishedName(current.subject),
      issuer: normalizeDistinguishedName(current.issuer),
      validFrom: safeIsoDate(current.valid_from),
      validTo: safeIsoDate(current.valid_to),
      serialNumber: current.serialNumber || "",
      fingerprint256: current.fingerprint256 || "",
      selfSigned: current.issuerCertificate === current || sameName(current.subject, current.issuer)
    });
    if (!current.issuerCertificate || current.issuerCertificate === current) break;
    current = current.issuerCertificate;
  }
  return chain;
}

function normalizeDistinguishedName(value) {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, item]) => item !== undefined && item !== null)
      .map(([key, item]) => [key, Array.isArray(item) ? item.join(", ") : String(item)])
  );
}

function parseSubjectAltName(value) {
  return String(value || "")
    .split(/,\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseCertificateDate(value, label) {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) {
    throw publicError(`证书${label}无法解析。`, "CERTIFICATE_FAILED");
  }
  return date;
}

function safeIsoDate(value) {
  const date = new Date(value);
  return value && !Number.isNaN(date.getTime()) ? date.toISOString() : "";
}

function getExpiryStatus(remainingDays) {
  if (remainingDays < 0) return "expired";
  if (remainingDays <= 7) return "critical";
  if (remainingDays <= EXPIRY_WARNING_DAYS) return "warning";
  return "healthy";
}

function sameName(left, right) {
  return JSON.stringify(normalizeDistinguishedName(left)) === JSON.stringify(normalizeDistinguishedName(right));
}

function withDeadline(promise, deadline, timeoutCode) {
  const remainingMs = deadline - Date.now();
  if (remainingMs <= 0) {
    return Promise.reject(publicError("SSL 检测超时，请稍后重试。", timeoutCode));
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(publicError("SSL 检测超时，请稍后重试。", timeoutCode)), remainingMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error) => {
        clearTimeout(timer);
        reject(classifyTlsError(error));
      }
    );
  });
}

module.exports = {
  EXPIRY_WARNING_DAYS,
  MAX_CHAIN_DEPTH,
  SSL_PORT,
  SSL_TIMEOUT_MS,
  classifyTlsError,
  getExpiryStatus,
  inspectSslCertificate,
  normalizeSslTarget,
  serializeCertificateChain
};
