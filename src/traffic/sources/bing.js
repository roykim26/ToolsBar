/**
 * Bing Webmaster 数据源适配器。
 *
 * 依赖两个环境变量（不写入仓库）：
 * - BING_WEBMASTER_API_KEY：Bing Webmaster Tools → 设置 → API 访问 中生成
 * - BING_WEBMASTER_SITE_URL：站点在 Bing 中登记的地址，默认 https://toolsbar.cn/
 *
 * 接口文档：https://learn.microsoft.com/en-us/bingwebmaster/getting-started
 * 端点形如 https://ssl.bing.com/webmaster/api.svc/json/<Method>?apikey=<KEY>&siteUrl=<URL>
 */

const API_BASE = "https://ssl.bing.com/webmaster/api.svc/json";
const DEFAULT_SITE_URL = "https://toolsbar.cn/";
const REQUEST_TIMEOUT_MS = 20000;

const SOURCE_ID = "bing-webmaster";
const SOURCE_LABEL = "Bing Webmaster";

/**
 * 环境变量读取的唯一入口。
 *
 * 兼容两种写法，按优先级取：
 * 1. BING_WEBMASTER_API_KEY（文档与 .env.example 中的标准名）
 * 2. BING_WEBMASTER_KEY（历史/手工写入时常用的简写）
 * 值只在内存中使用，绝不打印、落盘或写入报告。
 */
const API_KEY_ENV_NAMES = ["BING_WEBMASTER_API_KEY", "BING_WEBMASTER_KEY"];

function readApiKey() {
  for (const name of API_KEY_ENV_NAMES) {
    const value = String(process.env[name] || "").trim();
    if (value) return { value, envName: name };
  }
  return { value: "", envName: "" };
}

function getConfig() {
  const apiKey = readApiKey();
  return {
    apiKey: apiKey.value,
    apiKeyEnvName: apiKey.envName,
    siteUrl: String(process.env.BING_WEBMASTER_SITE_URL || DEFAULT_SITE_URL).trim()
  };
}

function isConfigured() {
  return getConfig().apiKey !== "";
}

function describeMissingConfig() {
  const missing = [];
  if (!getConfig().apiKey) {
    missing.push(
      `BING_WEBMASTER_API_KEY 或 BING_WEBMASTER_KEY：在 https://www.bing.com/webmasters → 设置 → API 访问 生成 API Key 后，以环境变量方式提供（本地写入 .env，生产写入 PM2 ecosystem 的 env 或服务器环境变量）`
    );
  }
  return missing;
}

async function callApi(apiKey, method, siteUrl) {
  // 错误信息可能来自服务端回显或代理，落盘/打印前一律把 key 替换掉。
  const redact = (text) => String(text || "").split(apiKey).join("[redacted]");
  const url = new URL(`${API_BASE}/${method}`);
  url.searchParams.set("apikey", apiKey);
  if (siteUrl) url.searchParams.set("siteUrl", siteUrl);

  let response;
  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    });
  } catch (error) {
    throw new Error(redact(`${method} 请求失败：${error.message}`));
  }

  const text = await response.text();
  if (!response.ok) {
    const hint = /InvalidApiKey|Unauthorized|AccessDenied/i.test(text)
      ? "（API Key 无效或没有该站点权限，请核对 BING_WEBMASTER_API_KEY 与 BING_WEBMASTER_SITE_URL）"
      : "";
    throw new Error(redact(`${method} HTTP ${response.status}${hint}：${text.slice(0, 200)}`));
  }
  if (!text.trim()) return [];
  if (/^\s*<\?xml/i.test(text)) {
    throw new Error(redact(`${method} 返回 XML 而非 JSON，可能是 API 地址或 Key 参数有误`));
  }

  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    throw new Error(redact(`${method} 返回内容不是合法 JSON：${text.slice(0, 120)}`));
  }
  if (payload && typeof payload === "object" && !Array.isArray(payload) && "d" in payload) {
    payload = payload.d;
  }
  if (payload && !Array.isArray(payload) && (payload.ErrorMessage || payload.error)) {
    throw new Error(redact(`${method} 返回错误：${payload.ErrorMessage || payload.error}`));
  }
  if (payload === null || payload === undefined) return [];
  return Array.isArray(payload) ? payload : [payload];
}

/** 字段读取：优先精确匹配，其次忽略大小写，兼容不同版本的序列化结果。 */
function pick(row, names) {
  if (!row || typeof row !== "object") return undefined;
  for (const name of names) {
    if (row[name] !== undefined && row[name] !== null) return row[name];
  }
  const lower = new Map(Object.keys(row).map((key) => [key.toLowerCase(), key]));
  for (const name of names) {
    const key = lower.get(name.toLowerCase());
    if (key !== undefined && row[key] !== null) return row[key];
  }
  return undefined;
}

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Bing 的日期是 /Date(1700000000000)/ 形式，也兼容 ISO 字符串。 */
function toIsoDate(value) {
  if (!value) return null;
  const text = String(value);
  const msMatch = text.match(/\/Date\((-?\d+)/);
  const date = msMatch ? new Date(Number(msMatch[1])) : new Date(text);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function computeCtr(clicks, impressions) {
  if (!impressions) return 0;
  return Number((clicks / impressions).toFixed(4));
}

function normalizeDaily(rows) {
  return rows
    .map((row) => ({
      date: toIsoDate(pick(row, ["Date", "date"])),
      clicks: toNumber(pick(row, ["Clicks", "clicks"])),
      impressions: toNumber(pick(row, ["Impressions", "impressions"]))
    }))
    .filter((row) => row.date)
    .sort((a, b) => a.date.localeCompare(b.date));
}

function normalizeQueries(rows) {
  return rows
    .map((row) => {
      const impressions = toNumber(pick(row, ["Impressions", "impressions"]));
      const clicks = toNumber(pick(row, ["Clicks", "clicks"]));
      return {
        query: String(pick(row, ["Query", "query"]) || "").trim(),
        date: toIsoDate(pick(row, ["Date", "date"])),
        impressions,
        clicks,
        ctr: computeCtr(clicks, impressions),
        avgImpressionPosition: toNumber(pick(row, ["AvgImpressionPosition", "avgImpressionPosition"])),
        avgClickPosition: toNumber(pick(row, ["AvgClickPosition", "avgClickPosition"]))
      };
    })
    .filter((row) => row.query);
}

function normalizePages(rows) {
  return rows
    .map((row) => {
      const impressions = toNumber(pick(row, ["Impressions", "impressions"]));
      const clicks = toNumber(pick(row, ["Clicks", "clicks"]));
      return {
        // 注意：GetPageStats 实际把页面 URL 放在 Query 字段里返回（实测 200 + 183 行），
        // 因此这里必须把 Query 作为 page 的兜底字段，否则页面统计会被整段过滤成空。
        page: String(pick(row, ["Page", "Url", "URL", "page", "Query", "query"]) || "").trim(),
        date: toIsoDate(pick(row, ["Date", "date"])),
        impressions,
        clicks,
        ctr: computeCtr(clicks, impressions),
        avgImpressionPosition: toNumber(pick(row, ["AvgImpressionPosition", "avgImpressionPosition"])),
        avgClickPosition: toNumber(pick(row, ["AvgClickPosition", "avgClickPosition"]))
      };
    })
    .filter((row) => row.page);
}

function normalizeCrawlStats(rows) {
  return rows
    .map((row) => ({
      date: toIsoDate(pick(row, ["Date", "date"])),
      crawledPages: toNumber(pick(row, ["CrawledPages", "crawledPages"])),
      crawlErrors: toNumber(pick(row, ["CrawlErrors", "crawlErrors"])),
      inIndex: toNumber(pick(row, ["InIndex", "inIndex"]))
    }))
    .filter((row) => row.date)
    .sort((a, b) => a.date.localeCompare(b.date));
}

function normalizeCrawlIssues(rows) {
  return rows.map((row) => {
    const rawIssues = pick(row, ["Issues", "issues", "CrawlIssues", "crawlIssues"]);
    const issues = Array.isArray(rawIssues)
      ? rawIssues.map((item) => String(item))
      : rawIssues
        ? [String(rawIssues)]
        : [];
    return {
      url: String(pick(row, ["Url", "URL", "url"]) || "").trim(),
      httpCode: toNumber(pick(row, ["HttpCode", "httpCode"])),
      issues,
      date: toIsoDate(pick(row, ["Date", "date"]))
    };
  });
}

const ENDPOINTS = [
  { key: "daily", method: "GetRankAndTrafficStats", normalize: normalizeDaily },
  { key: "queries", method: "GetQueryStats", normalize: normalizeQueries },
  { key: "pages", method: "GetPageStats", normalize: normalizePages },
  { key: "crawlStats", method: "GetCrawlStats", normalize: normalizeCrawlStats },
  { key: "crawlIssues", method: "GetCrawlIssues", normalize: normalizeCrawlIssues }
];

/**
 * 抓取一次快照。某个端点失败不影响其余端点，失败原因收集在 errors 中，
 * 便于在报告里区分「确实没有数据」和「这次没抓到」。
 */
async function fetchSnapshot() {
  const { apiKey, siteUrl } = getConfig();
  if (!apiKey) {
    throw new Error(`缺少凭据。${describeMissingConfig().join("；")}`);
  }

  const results = await Promise.allSettled(
    ENDPOINTS.map(async (endpoint) => {
      const rows = await callApi(apiKey, endpoint.method, siteUrl);
      return { key: endpoint.key, rows: endpoint.normalize(rows) };
    })
  );

  const data = { daily: [], queries: [], pages: [], crawlStats: [], crawlIssues: [] };
  const errors = [];
  results.forEach((result, index) => {
    const endpoint = ENDPOINTS[index];
    if (result.status === "fulfilled") {
      data[endpoint.key] = result.value.rows;
    } else {
      errors.push({ endpoint: endpoint.key, method: endpoint.method, message: result.reason.message });
    }
  });

  return { source: SOURCE_ID, siteUrl, data, errors };
}

module.exports = {
  id: SOURCE_ID,
  label: SOURCE_LABEL,
  implemented: true,
  getConfig,
  isConfigured,
  describeMissingConfig,
  fetchSnapshot
};
