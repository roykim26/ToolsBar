const net = require("node:net");
const tls = require("node:tls");
const { domainToASCII } = require("node:url");
const {
  publicError,
  resolvePublicHost,
  stripIpv6Brackets,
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
  const now = dependencies.now ? new Date(dependencies.now) : new Date();
  const target = normalizeSslTarget(input);

  const addresses = await withDeadline(
    Promise.resolve().then(() => resolveHost(target.hostname)),
    deadline,
    "DNS_LOOKUP_TIMEOUT"
  );
  validateResolvedAddresses(addresses);

  const connection = await connectTlsWithAddressFallback(connectTls, target, addresses, deadline);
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

async function connectTlsWithAddressFallback(connectTls, target, addresses, deadline) {
  let lastError;
  const orderedAddresses = orderResolvedAddresses(addresses);
  for (const [index, address] of orderedAddresses.entries()) {
    if (deadline - Date.now() <= 0) {
      throw publicError("SSL 检测超时，请稍后重试。", "REQUEST_TIMEOUT");
    }
    try {
      const remainingMs = deadline - Date.now();
      const attemptTimeoutMs = Math.max(250, Math.ceil(remainingMs / (orderedAddresses.length - index)));
      return await withDeadline(
        Promise.resolve().then(() => connectTls(target, address, { timeoutMs: attemptTimeoutMs })),
        deadline,
        "REQUEST_TIMEOUT"
      );
    } catch (error) {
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

function connectTlsTarget(target, resolvedAddress, options) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const socket = tls.connect({
      host: target.hostname,
      port: target.port,
      servername: net.isIP(target.hostname) ? undefined : target.hostname,
      rejectUnauthorized: false,
      lookup(hostname, lookupOptions, callback) {
        if (lookupOptions.all) {
          callback(null, [{ address: resolvedAddress.address, family: resolvedAddress.family }]);
          return;
        }
        callback(null, resolvedAddress.address, resolvedAddress.family);
      }
    });

    const finish = (task) => {
      if (settled) return;
      settled = true;
      socket.removeAllListeners();
      socket.destroy();
      task();
    };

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
