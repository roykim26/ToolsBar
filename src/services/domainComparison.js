const COMPARISON_TYPES = Object.freeze(["A", "AAAA", "CNAME"]);

async function lookupDomainComparison(domain, inputRecords, lookupRecord) {
  if (typeof lookupRecord !== "function") throw new TypeError("Domain comparison requires a DNS record lookup function.");
  const counterpartDomain = domain.startsWith("www.") ? domain.slice(4) : `www.${domain}`;
  const entries = await Promise.all(COMPARISON_TYPES.map(async (type) => [type, await lookupRecord(counterpartDomain, type)]));
  return buildDomainComparison(domain, inputRecords, counterpartDomain, Object.fromEntries(entries));
}

function buildDomainComparison(inputDomain, inputRecords, counterpartDomain, counterpartRecords) {
  const input = summarizeDomain(inputDomain, inputRecords);
  const counterpart = summarizeDomain(counterpartDomain, counterpartRecords);
  const statuses = [...input.statuses, ...counterpart.statuses];
  const incomplete = statuses.some((status) => status === "timeout" || status === "error");
  let relation;
  let explanation;

  if (incomplete) {
    relation = "incomplete";
    explanation = "部分 A、AAAA 或 CNAME 查询超时或失败，暂时不能判断 www 与非 www 的解析关系。";
  } else if (!counterpart.values.length) {
    relation = "no_data";
    explanation = `${counterpart.domain} 当前未返回 A、AAAA 或 CNAME；这只说明本次公开 DNS 查询未发现对照记录。`;
  } else if (sameValues(input.values, counterpart.values)) {
    relation = "same";
    explanation = "www 与非 www 当前返回相同的 A、AAAA 或 CNAME 目标；仍需结合 HTTP 重定向确认最终访问入口。";
  } else if (input.cnameTargets.includes(counterpart.domain) || counterpart.cnameTargets.includes(input.domain)) {
    relation = "cname_alias";
    explanation = "一侧通过 CNAME 指向另一侧，已形成明确的 DNS 别名关系；最终访问入口仍以 HTTP 重定向为准。";
  } else {
    relation = "different";
    explanation = "www 与非 www 当前返回不同的 DNS 目标；这不等于故障，可能是有意配置，需要结合实际站点入口核对。";
  }

  return {
    status: incomplete ? "partial" : "complete",
    relation,
    input,
    counterpart,
    explanation
  };
}

function summarizeDomain(domain, records = {}) {
  const byType = Object.fromEntries(COMPARISON_TYPES.map((type) => [type, normalizedValues(records[type]?.values)]));
  return {
    domain,
    byType,
    values: [...byType.A, ...byType.AAAA, ...byType.CNAME],
    cnameTargets: byType.CNAME.map(normalizeDnsValue),
    statuses: COMPARISON_TYPES.map((type) => records[type]?.status || "error")
  };
}

function normalizedValues(values) {
  return [...new Set((Array.isArray(values) ? values : []).map((item) => {
    const value = item && typeof item === "object" && "value" in item ? item.value : item;
    return String(value || "").trim();
  }).filter(Boolean))].sort((left, right) => left.localeCompare(right));
}

function normalizeDnsValue(value) {
  return String(value || "").replace(/\.$/, "").toLowerCase();
}

function sameValues(left, right) {
  if (!left.length || left.length !== right.length) return false;
  const normalizedLeft = left.map(normalizeDnsValue).sort();
  const normalizedRight = right.map(normalizeDnsValue).sort();
  return normalizedLeft.every((value, index) => value === normalizedRight[index]);
}

module.exports = {
  COMPARISON_TYPES,
  buildDomainComparison,
  lookupDomainComparison
};
