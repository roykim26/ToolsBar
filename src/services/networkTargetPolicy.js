const dns = require("node:dns").promises;
const net = require("node:net");

function publicError(message, code) {
  const error = new Error(message);
  error.publicCode = code;
  return error;
}

function validatePublicHostname(hostname) {
  const normalized = stripIpv6Brackets(hostname).toLowerCase().replace(/\.$/, "");
  if (
    !normalized ||
    normalized === "localhost" ||
    normalized.endsWith(".localhost") ||
    normalized.endsWith(".local") ||
    normalized.endsWith(".internal") ||
    normalized.endsWith(".home")
  ) {
    throw publicError("该地址属于本地或内部网络，禁止访问。", "PRIVATE_TARGET");
  }
  if (net.isIP(normalized) && isBlockedAddress(normalized)) {
    throw publicError("该 IP 属于内网、环回、保留或云元数据地址，禁止访问。", "PRIVATE_TARGET");
  }
  return normalized;
}

async function resolvePublicHost(hostname, options = {}) {
  const legacyLookup = typeof options === "function" ? options : null;
  const lookup = legacyLookup || options.lookup || dns.lookup;
  const signal = legacyLookup ? undefined : options.signal;
  const normalized = validatePublicHostname(hostname);
  if (net.isIP(normalized)) {
    return [{ address: normalized, family: net.isIP(normalized) }];
  }

  let addresses;
  try {
    addresses = await lookup(normalized, {
      all: true,
      verbatim: true,
      ...(signal ? { signal } : {})
    });
  } catch (error) {
    throw publicError("域名解析失败，请检查地址后重试。", "DNS_LOOKUP_FAILED");
  }
  validateResolvedAddresses(addresses);
  return addresses;
}

function validateResolvedAddresses(addresses) {
  if (!Array.isArray(addresses) || addresses.length === 0) {
    throw publicError("域名没有可用的 IP 地址。", "DNS_LOOKUP_FAILED");
  }
  if (addresses.some((entry) => !entry?.address || isBlockedAddress(entry.address))) {
    throw publicError("目标解析到内网、环回、保留或云元数据地址，禁止访问。", "PRIVATE_TARGET");
  }
  return addresses;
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

function stripIpv6Brackets(value) {
  return String(value || "").replace(/^\[|\]$/g, "");
}

// 把 AbortSignal 的取消原因转成前端可读的错误；出站请求在关键节点自检，
// 避免上层已经超时返回后，socket 还按自己的超时继续占着连接。
function throwIfAborted(signal) {
  if (!signal?.aborted) return;
  throw signal.reason instanceof Error ? signal.reason : publicError("检测已达到整体时限。", "REQUEST_TIMEOUT");
}

module.exports = {
  isBlockedAddress,
  publicError,
  resolvePublicHost,
  stripIpv6Brackets,
  throwIfAborted,
  validatePublicHostname,
  validateResolvedAddresses
};
