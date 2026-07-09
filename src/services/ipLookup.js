const net = require("node:net");
const path = require("node:path");

const DATA_DIR = path.join(__dirname, "..", "..", "data", "ip2region");
const IPV4_DB_PATH = path.join(DATA_DIR, "ip2region_v4.xdb");
const IPV6_DB_PATH = path.join(DATA_DIR, "ip2region_v6.xdb");

let ip2regionModulePromise = null;
let searchersPromise = null;

async function lookupIp(input) {
  const ip = normalizeIp(input);
  if (!ip) {
    return { ok: false, message: "请输入要查询的 IP 地址。" };
  }

  const family = net.isIP(ip);
  if (!family) {
    return { ok: false, message: "IP 地址格式不正确，请输入 IPv4 或 IPv6 地址。" };
  }

  if (family === 4) {
    const privateInfo = lookupPrivateIpv4(ip);
    if (privateInfo) {
      return buildResult(ip, privateInfo);
    }
  }

  try {
    const searchers = await getSearchers();
    const searcher = family === 6 ? searchers.ipv6 : searchers.ipv4;
    const region = await searcher.search(ip);
    if (!region) {
      return buildResult(ip, {
        type: family === 6 ? "IPv6" : "IPv4",
        country: "未知",
        province: "未知",
        city: "未知",
        district: "未知",
        isp: "未知",
        source: "ip2region xdb 未命中"
      });
    }

    return buildResult(ip, {
      type: family === 6 ? "IPv6" : "IPv4",
      ...parseRegion(region),
      source: "ip2region xdb 离线数据库"
    });
  } catch (error) {
    return buildResult(ip, {
      type: family === 6 ? "IPv6" : "IPv4",
      country: "未知",
      province: "未知",
      city: "未知",
      district: "未知",
      isp: "未知",
      source: `ip2region 查询异常：${error.message}`
    });
  }
}

function normalizeIp(input) {
  const value = String(input || "").trim();
  if (!value) {
    return "";
  }

  if (/^https?:\/\//i.test(value)) {
    try {
      return new URL(value).hostname;
    } catch (error) {
      return value;
    }
  }

  return value.replace(/^\[/, "").replace(/\]$/, "").split("/")[0];
}

function lookupPrivateIpv4(ip) {
  const number = ipv4ToNumber(ip);
  const ranges = [
    ["10.0.0.0", "10.255.255.255"],
    ["172.16.0.0", "172.31.255.255"],
    ["192.168.0.0", "192.168.255.255"],
    ["127.0.0.0", "127.255.255.255"],
    ["169.254.0.0", "169.254.255.255"]
  ].map(([start, end]) => [ipv4ToNumber(start), ipv4ToNumber(end)]);

  if (ranges.some(([start, end]) => number >= start && number <= end)) {
    return {
      country: "本地网络",
      province: "内网地址",
      city: "不可定位",
      district: "不可定位",
      isp: "内网/保留地址",
      type: "IPv4",
      source: "RFC 私有或保留地址段"
    };
  }

  return null;
}

function parseRegion(region) {
  const [country, province, city, isp] = String(region).split("|");
  return {
    country: normalizeRegionPart(country),
    province: normalizeProvince(province),
    city: normalizeCity(city),
    district: "未知",
    isp: normalizeRegionPart(isp)
  };
}

function normalizeRegionPart(value) {
  const text = String(value || "").trim();
  if (!text || text === "0") {
    return "未知";
  }
  return text;
}

function normalizeProvince(value) {
  const text = normalizeRegionPart(value);
  const provinceAliases = {
    北京: "北京市",
    上海: "上海市",
    天津: "天津市",
    重庆: "重庆市",
    香港: "香港特别行政区",
    澳门: "澳门特别行政区",
    台湾: "台湾省"
  };
  return provinceAliases[text] || text;
}

function normalizeCity(value) {
  const text = normalizeRegionPart(value);
  const cityAliases = {
    北京: "北京市",
    上海: "上海市",
    天津: "天津市",
    重庆: "重庆市"
  };
  return cityAliases[text] || text;
}

function buildResult(ip, info) {
  const data = {
    ip,
    type: info.type || "未知",
    country: info.country || "未知",
    province: info.province || "未知",
    city: info.city || "未知",
    district: info.district || "未知",
    isp: info.isp || "未知",
    source: info.source || "ip2region xdb 离线数据库",
    updatedAt: "2026-06-26"
  };
  data.fullLocation = `${data.country}-${data.province}-${data.city}-${data.district}`;
  return { ok: true, data };
}

async function getSearchers() {
  if (!searchersPromise) {
    searchersPromise = (async () => {
      const ip2region = await getIp2regionModule();
      const ipv4Buffer = ip2region.loadContentFromFile(IPV4_DB_PATH);
      const ipv6Buffer = ip2region.loadContentFromFile(IPV6_DB_PATH);
      return {
        ipv4: ip2region.newWithBuffer(ip2region.IPv4, ipv4Buffer),
        ipv6: ip2region.newWithBuffer(ip2region.IPv6, ipv6Buffer)
      };
    })();
  }

  return searchersPromise;
}

function getIp2regionModule() {
  if (!ip2regionModulePromise) {
    ip2regionModulePromise = import("ip2region.js");
  }
  return ip2regionModulePromise;
}

function ipv4ToNumber(ip) {
  return ip.split(".").reduce((sum, part) => sum * 256 + Number(part), 0);
}

module.exports = { lookupIp };
