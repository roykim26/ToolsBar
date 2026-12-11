"use strict";

// RDAP 未覆盖后缀的兜底查询。
// - .cn / .中国：CNNIC WHOIS（43 端口纯文本，UTF-8），能给出确定的注册结论；
// - 其它后缀：DNS NS 委派探测，把「可能未注册」换成可证实的判断。
// 只连接固定的注册局主机，不接受用户输入的主机或端口，避免变成任意探针。

const dns = require("node:dns");
const net = require("node:net");

const CNNIC_WHOIS_HOST = "whois.cnnic.cn";
const CNNIC_WHOIS_PORT = 43;
const WHOIS_TIMEOUT_MS = 5000;
const WHOIS_MAX_BYTES = 64 * 1024;
const DNS_TIMEOUT_MS = 3000;
const DNS_SERVERS = ["223.5.5.5", "119.29.29.29", "1.1.1.1"];

const CN_TLDS = new Set(["cn", "xn--fiqs8s", "xn--fiqz9s"]);

const CN_STATUS_LABELS = {
  ok: "正常",
  active: "正常",
  connect: "已连接",
  inactive: "未激活",
  clientUpdateProhibited: "注册商禁止更新",
  clientTransferProhibited: "注册商禁止转移",
  clientDeleteProhibited: "注册商禁止删除",
  clientRenewProhibited: "注册商禁止续费",
  clientHold: "注册商暂停解析",
  serverUpdateProhibited: "注册局禁止更新",
  serverTransferProhibited: "注册局禁止转移",
  serverDeleteProhibited: "注册局禁止删除",
  serverRenewProhibited: "注册局禁止续费",
  serverHold: "注册局暂停解析",
  pendingDelete: "待删除",
  pendingTransfer: "转移处理中",
  pendingRenew: "续费处理中",
  redemptionPeriod: "赎回期",
  autoRenewPeriod: "自动续费期",
  addPeriod: "新增期",
  renewPeriod: "续费期",
  transferPeriod: "转移期",
};

function tldOf(domain) {
  return String(domain || "")
    .split(".")
    .pop()
    .toLowerCase();
}

function isCnTld(domain) {
  return CN_TLDS.has(tldOf(domain));
}

function queryCnnicRaw(domain) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    let settled = false;

    const finish = (error, text) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      if (error) reject(error);
      else resolve(text);
    };

    const socket = net.connect({
      host: CNNIC_WHOIS_HOST,
      port: CNNIC_WHOIS_PORT,
    });
    socket.setTimeout(WHOIS_TIMEOUT_MS, () =>
      finish(Object.assign(new Error("WHOIS_TIMEOUT"), { code: "WHOIS_TIMEOUT" })),
    );
    socket.on("connect", () => socket.write(`${domain}\r\n`));
    socket.on("data", (chunk) => {
      size += chunk.length;
      if (size > WHOIS_MAX_BYTES) {
        finish(
          Object.assign(new Error("WHOIS_RESPONSE_TOO_LARGE"), {
            code: "WHOIS_RESPONSE_TOO_LARGE",
          }),
        );
        return;
      }
      chunks.push(chunk);
    });
    socket.on("end", () => finish(null, Buffer.concat(chunks).toString("utf8")));
    socket.on("error", (error) => finish(error));
  });
}

function parseCnnicWhois(text) {
  const parsed = { fields: {}, status: [], nameservers: [] };
  for (const rawLine of String(text || "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const separator = line.indexOf(":");
    if (separator <= 0) continue;
    const key = line
      .slice(0, separator)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, " ");
    const value = line.slice(separator + 1).trim();
    if (!value) continue;
    if (key === "domain status") parsed.status.push(value);
    else if (key === "name server") parsed.nameservers.push(value);
    else if (!parsed.fields[key]) parsed.fields[key] = value;
  }
  return parsed;
}

// CNNIC 返回的是北京时间（UTC+8），统一成 ISO 再交给前端格式化。
function cnTimeToIso(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/.exec(
    String(value || "").trim(),
  );
  if (!match) return "";
  const [, year, month, day, hour, minute, second] = match;
  return new Date(
    `${year}-${month}-${day}T${hour}:${minute}:${second}+08:00`,
  ).toISOString();
}

function toWhoisResult(domain, parsed, startedAt) {
  return {
    ok: true,
    domain,
    ldhName: parsed.fields["domain name"] || domain.toUpperCase(),
    registrar: parsed.fields["sponsoring registrar"] || "未在 WHOIS 数据中提供",
    registrarAbuse: "",
    status: parsed.status.map((code) => ({
      code,
      label: CN_STATUS_LABELS[code] || code,
    })),
    events: {
      registered: cnTimeToIso(parsed.fields["registration time"]),
      expires: cnTimeToIso(parsed.fields["expiration time"]),
      updated: "",
      transfer: "",
    },
    hasTransferLock: parsed.status.some((code) =>
      /TransferProhibited$/i.test(code),
    ),
    nameservers: parsed.nameservers.map((server) => server.toUpperCase()),
    dnssec: /^signed/i.test(parsed.fields.dnssec || ""),
    registrarId: parsed.fields.roid || "",
    source: "whois",
    sourceUrl: `whois://${CNNIC_WHOIS_HOST}/${domain}`,
    elapsedMs: Date.now() - startedAt,
    // 注册人信息被隐私保护隐藏时，前端可以据此补一句说明。
    registrantRedacted: /隐私保护|redacted|privacy/i.test(
      parsed.fields.registrant || "",
    ),
  };
}

function describeWhoisError(error) {
  const code = error && error.code;
  if (code === "WHOIS_TIMEOUT") return "连接超时";
  if (code === "ECONNREFUSED") return "端口 43 被拒绝";
  if (code === "ENOTFOUND") return "域名解析失败";
  return "连接失败";
}

async function lookupCnWhois(domain, startedAt = Date.now()) {
  let text;
  try {
    text = await queryCnnicRaw(domain);
  } catch (error) {
    return {
      ok: false,
      code: "RDAP_NOT_FOUND",
      message: `.cn 由 CNNIC 管理，不提供 RDAP 查询；CNNIC WHOIS 暂时无法访问（${describeWhoisError(error)}），请稍后重试，或直接打开 whois.cnnic.cn 查询。`,
    };
  }

  const parsed = parseCnnicWhois(text);
  const noRecord = /no matching record|no entries found|not found/i.test(text);

  if (!parsed.fields["domain name"]) {
    if (noRecord) {
      return {
        ok: false,
        code: "RDAP_NOT_FOUND",
        message: `该域名在 CNNIC 注册局没有记录，可以判断为未注册（.cn 不提供 RDAP，本条结论来自 CNNIC WHOIS）。`,
      };
    }
    return {
      ok: false,
      code: "RDAP_NOT_FOUND",
      message: `CNNIC WHOIS 返回了无法解析的内容，注册状态无法判断。可稍后重试，或直接打开 whois.cnnic.cn 查询。`,
    };
  }

  return toWhoisResult(domain, parsed, startedAt);
}

function probeNsDelegation(domain) {
  return new Promise((resolve) => {
    const resolver = new dns.Resolver();
    resolver.setServers(DNS_SERVERS);
    let settled = false;

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      resolver.cancel();
      resolve({ status: "unknown", reason: "timeout" });
    }, DNS_TIMEOUT_MS);

    resolver.resolveNs(domain, (error, records) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (!error && Array.isArray(records) && records.length) {
        resolve({
          status: "delegated",
          nameservers: records.map((record) => String(record).toUpperCase()),
        });
        return;
      }
      const code = error && error.code;
      if (code === "ENOTFOUND" || code === "ENODATA" || code === "NONAME") {
        resolve({ status: "no-ns" });
        return;
      }
      resolve({ status: "unknown", reason: code || "lookup-failed" });
    });
  });
}

module.exports = {
  isCnTld,
  lookupCnWhois,
  probeNsDelegation,
};
