(function exposeCidrCalculator(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ToolsBarCidr = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createCidrCalculator() {
  "use strict";

  const MAX_IPV4 = 0xffffffffn;

  function calculate(input) {
    const parsed = parseInput(input);
    const hostBits = 32 - parsed.prefix;
    const mask = parsed.prefix === 0
      ? 0n
      : (MAX_IPV4 << BigInt(hostBits)) & MAX_IPV4;
    const wildcard = MAX_IPV4 ^ mask;
    const network = parsed.ipValue & mask;
    const broadcast = network | wildcard;
    const totalAddresses = 1n << BigInt(hostBits);
    const usableAddresses = parsed.prefix <= 30 ? totalAddresses - 2n : totalAddresses;
    const firstUsable = parsed.prefix <= 30 ? network + 1n : network;
    const lastUsable = parsed.prefix <= 30 ? broadcast - 1n : broadcast;

    return {
      input: `${parsed.ip}/${parsed.prefix}`,
      ip: parsed.ip,
      prefix: parsed.prefix,
      networkAddress: toIpv4(network),
      broadcastAddress: toIpv4(broadcast),
      firstUsableAddress: toIpv4(firstUsable),
      lastUsableAddress: toIpv4(lastUsable),
      usableRange: `${toIpv4(firstUsable)} – ${toIpv4(lastUsable)}`,
      totalAddresses: totalAddresses.toString(),
      usableAddresses: usableAddresses.toString(),
      subnetMask: toIpv4(mask),
      wildcardMask: toIpv4(wildcard),
      binary: {
        ip: toBinary(parsed.ipValue),
        network: toBinary(network),
        broadcast: toBinary(broadcast),
        subnetMask: toBinary(mask),
        wildcardMask: toBinary(wildcard)
      }
    };
  }

  function parseInput(input) {
    const value = String(input || "").trim();
    const match = value.match(/^(\d{1,3}(?:\.\d{1,3}){3})\s*\/\s*(\d{1,2})$/);
    if (!match) throw new Error("请输入 IPv4/CIDR，例如 192.168.1.10/24。");
    const prefix = Number(match[2]);
    if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
      throw new Error("CIDR 前缀必须是 0 到 32 的整数。");
    }
    const octets = match[1].split(".").map(Number);
    if (octets.some((octet) => !Number.isInteger(octet) || octet < 0 || octet > 255)) {
      throw new Error("IPv4 地址每一段必须是 0 到 255 的整数。");
    }
    const ip = octets.join(".");
    return { ip, prefix, ipValue: fromOctets(octets) };
  }

  function fromOctets(octets) {
    return octets.reduce((value, octet) => (value << 8n) | BigInt(octet), 0n);
  }

  function toIpv4(value) {
    return [24n, 16n, 8n, 0n]
      .map((shift) => Number((value >> shift) & 255n))
      .join(".");
  }

  function toBinary(value) {
    return [24n, 16n, 8n, 0n]
      .map((shift) => Number((value >> shift) & 255n).toString(2).padStart(8, "0"))
      .join(".");
  }

  function toPlainText(result) {
    return [
      `输入：${result.input}`,
      `网络地址：${result.networkAddress}`,
      `广播地址：${result.broadcastAddress}`,
      `可用范围：${result.usableRange}`,
      `地址总数：${result.totalAddresses}`,
      `可用地址数：${result.usableAddresses}`,
      `子网掩码：${result.subnetMask}`,
      `通配符掩码：${result.wildcardMask}`,
      "",
      `IP 二进制：${result.binary.ip}`,
      `网络二进制：${result.binary.network}`,
      `广播二进制：${result.binary.broadcast}`,
      `掩码二进制：${result.binary.subnetMask}`,
      `通配符二进制：${result.binary.wildcardMask}`
    ].join("\n");
  }

  return { calculate, parseInput, toPlainText };
});
