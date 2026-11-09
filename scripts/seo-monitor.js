#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const args = {
    dataDir: process.env.TRAFFIC_DATA_DIR || path.join(ROOT, "data/traffic"),
    config: process.env.SEO_MONITOR_CONFIG || path.join(ROOT, "data/seo/seo-monitor-baseline.json"),
    history: process.env.SEO_MONITOR_HISTORY || path.join(ROOT, "data/seo/seo-monitor-history.json"),
    snapshot: null,
    today: null,
    mode: "auto",
    json: false,
    noLive: false,
    noHistory: false,
    report: null
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--data-dir") args.dataDir = argv[++i];
    else if (arg === "--config") args.config = argv[++i];
    else if (arg === "--history") args.history = argv[++i];
    else if (arg === "--snapshot") args.snapshot = argv[++i];
    else if (arg === "--today") args.today = argv[++i];
    else if (arg === "--mode") args.mode = argv[++i];
    else if (arg === "--json") args.json = true;
    else if (arg === "--no-live") args.noLive = true;
    else if (arg === "--no-history") args.noHistory = true;
    else if (arg === "--report") args.report = argv[++i];
    else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node scripts/seo-monitor.js [--data-dir DIR] [--snapshot FILE] [--config FILE] [--history FILE] [--today YYYY-MM-DD] [--mode auto|baseline] [--json] [--no-live] [--no-history] [--report FILE]");
      process.exit(0);
    } else {
      throw new Error("Unknown argument: " + arg);
    }
  }
  return args;
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function sum(rows, key) {
  return rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);
}

function latestDate(rows) {
  return rows.reduce((latest, row) => (row.date > latest ? row.date : latest), "");
}

function pagePath(url) {
  return String(url || "").replace(/^https?:\/\/[^/]+/i, "").replace(/\/+$/, "") || "/";
}

function normalizePage(url) {
  return String(url || "").replace(/^https?:\/\/www\./i, "https://");
}

function shanghaiToday() {
  return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

function parseDate(date) {
  return new Date(date + "T00:00:00Z");
}

function addDays(date, days) {
  return new Date(parseDate(date).getTime() + days * 86400000).toISOString().slice(0, 10);
}

function num(value, digits) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

function pct(value, digits) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  return n.toFixed(digits == null ? 2 : digits) + "%";
}

function aggregateQueries(rows) {
  const byQuery = new Map();
  for (const row of rows) {
    const query = String(row.query || "").trim();
    if (!query) continue;
    const current = byQuery.get(query) || { query, impressions: 0, clicks: 0, positionWeighted: 0 };
    current.impressions += Number(row.impressions) || 0;
    current.clicks += Number(row.clicks) || 0;
    current.positionWeighted += (Number(row.avgImpressionPosition) || 0) * (Number(row.impressions) || 0);
    byQuery.set(query, current);
  }
  return [...byQuery.values()].map((row) => ({
    query: row.query,
    impressions: row.impressions,
    clicks: row.clicks,
    ctr: row.impressions ? (row.clicks / row.impressions) * 100 : 0,
    position: row.impressions ? row.positionWeighted / row.impressions : null
  }));
}

function loadSnapshot(args) {
  if (args.snapshot) {
    return { path: args.snapshot, data: readJson(args.snapshot) };
  }
  const files = fs.readdirSync(args.dataDir)
    .filter((file) => /^\d{4}-\d{2}-\d{2}\.json$/.test(file))
    .sort();
  if (!files.length) throw new Error("No snapshot found in " + args.dataDir);
  const file = path.join(args.dataDir, files[files.length - 1]);
  return { path: file, data: readJson(file) };
}

function computeMetrics(snapshot) {
  const source = snapshot.sources && snapshot.sources["bing-webmaster"];
  const data = source && source.data;
  if (!data) throw new Error("Snapshot does not contain bing-webmaster data");

  const daily = Array.isArray(data.daily) ? data.daily : [];
  const pages = Array.isArray(data.pages) ? data.pages : [];
  const queries = Array.isArray(data.queries) ? data.queries : [];

  const last7 = daily.slice(-7);
  const prev7 = daily.slice(-14, -7);
  const dailyClicks = last7.length ? sum(last7, "clicks") / last7.length : 0;
  const dailyImpressions = last7.length ? sum(last7, "impressions") / last7.length : 0;
  const prevDailyClicks = prev7.length ? sum(prev7, "clicks") / prev7.length : 0;
  const prevDailyImpressions = prev7.length ? sum(prev7, "impressions") / prev7.length : 0;

  const pageDate = latestDate(pages);
  const pageRows = pages.filter((row) => row.date === pageDate);
  const pageTotalImpressions = sum(pageRows, "impressions");
  const pageTotalClicks = sum(pageRows, "clicks");
  const normalizedPages = pageRows.map((row) => ({ ...row, path: pagePath(row.page), normalized: normalizePage(row.page) }));
  const domainPage = normalizedPages.find((row) => row.path === "/tools/domain-lookup") || null;
  const domainClicks = domainPage ? domainPage.clicks : 0;
  const domainShare = pageTotalClicks ? (domainClicks / pageTotalClicks) * 100 : 0;
  const nonDomainClicks = pageTotalClicks - domainClicks;
  const wwwImpressions = sum(normalizedPages.filter((row) => String(row.page).includes("//www.")), "impressions");
  const wwwShare = pageTotalImpressions ? (wwwImpressions / pageTotalImpressions) * 100 : 0;

  const lowCtrPaths = [
    { key: "currency", label: "货币", path: "/tools/currency-converter" },
    { key: "postcode", label: "邮编", path: "/tools/postcode-lookup" },
    { key: "password", label: "密码", path: "/tools/password-generator" },
    { key: "xhs", label: "小红书", path: "/tools/xiaohongshu-cover" }
  ];
  const lowCtrPages = lowCtrPaths.map((item) => {
    const row = normalizedPages.find((page) => page.path === item.path);
    return {
      key: item.key,
      label: item.label,
      impressions: row ? row.impressions : 0,
      clicks: row ? row.clicks : 0,
      ctr: row && row.impressions ? (row.clicks / row.impressions) * 100 : 0,
      position: row ? row.avgImpressionPosition : null
    };
  });

  const queryDate = latestDate(queries);
  const queryRows = aggregateQueries(queries.filter((row) => row.date === queryDate));
  const queryTotalImpressions = sum(queryRows, "impressions");
  const sortedQueries = [...queryRows].sort((a, b) => b.impressions - a.impressions);
  let cumulative = 0;
  let k80 = 0;
  for (const row of sortedQueries) {
    cumulative += row.impressions;
    k80 += 1;
    if (cumulative >= queryTotalImpressions * 0.8) break;
  }

  let pos13Impressions = 0;
  let pos410Impressions = 0;
  for (const row of queryRows) {
    const position = Number(row.position);
    if (!Number.isFinite(position) || position <= 0) continue;
    if (position <= 3) pos13Impressions += row.impressions;
    else if (position <= 10) pos410Impressions += row.impressions;
  }

  const pureIpRows = queryRows.filter((row) => /ip/i.test(row.query) && !/域名|网址|网站|网页|解析/i.test(row.query));
  const pureIpImpressions = sum(pureIpRows, "impressions");
  const pureIpClicks = sum(pureIpRows, "clicks");
  const pureIpCtr = pureIpImpressions ? (pureIpClicks / pureIpImpressions) * 100 : 0;

  const domainQuery = queryRows.find((row) => row.query === "域名查询") || null;

  return {
    dailyDate: daily.length ? daily[daily.length - 1].date : null,
    pageDate,
    queryDate,
    dailyClicks,
    dailyImpressions,
    prevDailyClicks,
    prevDailyImpressions,
    siteCtr: dailyImpressions ? (dailyClicks / dailyImpressions) * 100 : 0,
    pageTotalImpressions,
    pageTotalClicks,
    domainPageImpressions: domainPage ? domainPage.impressions : 0,
    domainPageClicks: domainClicks,
    domainPageCtr: domainPage && domainPage.impressions ? (domainPage.clicks / domainPage.impressions) * 100 : 0,
    domainShare,
    nonDomainClicks,
    wwwImpressions,
    wwwShare,
    pagesWithImpressions: pageRows.length,
    lowCtrPages,
    queryTotalImpressions,
    queryTotalClicks: sum(queryRows, "clicks"),
    k80,
    pos410Share: queryTotalImpressions ? (pos410Impressions / queryTotalImpressions) * 100 : 0,
    pos13Share: queryTotalImpressions ? (pos13Impressions / queryTotalImpressions) * 100 : 0,
    pureIpImpressions,
    pureIpClicks,
    pureIpCtr,
    domainQueryPosition: domainQuery && Number.isFinite(Number(domainQuery.position)) ? Number(domainQuery.position) : null,
    domainQueryCtr: domainQuery ? domainQuery.ctr : null,
    domainQueryImpressions: domainQuery ? domainQuery.impressions : 0
  };
}

async function checkLive(actions) {
  if (!actions || !actions.length) return { total: 0, ok: 0, unknown: 0, results: [] };
  if (typeof fetch !== "function") {
    return { total: actions.length, ok: 0, unknown: actions.length, results: actions.map((a) => ({ key: a.key, label: a.label, ok: null, error: "fetch unavailable" })) };
  }
  const results = await Promise.all(actions.map(async (action) => {
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 8000) : null;
    try {
      const cacheBuster = "monitor_ts=" + Date.now() + Math.random().toString(36).slice(2, 8);
      const url = action.url + (action.url.includes("?") ? "&" : "?") + cacheBuster;
      const response = await fetch(url, {
        signal: controller ? controller.signal : undefined,
        headers: { "user-agent": "ToolsBarSeoMonitor/1.0", "cache-control": "no-cache" }
      });
      const body = await response.text();
      return { key: action.key, label: action.label, ok: response.ok && body.includes(action.marker), status: response.status };
    } catch (error) {
      return { key: action.key, label: action.label, ok: null, error: error.name || "error" };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }));
  return {
    total: results.length,
    ok: results.filter((row) => row.ok === true).length,
    unknown: results.filter((row) => row.ok === null).length,
    results
  };
}

const COMPARE_FIELDS = [
  { key: "dailyClicks", label: "点击/天", unit: "rel", digits: 1 },
  { key: "dailyImpressions", label: "展现/天", unit: "rel", digits: 0 },
  { key: "nonDomainClicks", label: "非 domain 点击", unit: "abs", digits: 0 },
  { key: "domainShare", label: "domain 占比", unit: "pp", digits: 1 },
  { key: "pureIpCtr", label: "纯 IP CTR", unit: "pp", digits: 2 },
  { key: "domainQueryPosition", label: "域名查询排名", unit: "pos", digits: 0 },
  { key: "domainQueryCtr", label: "域名查询 CTR", unit: "pp", digits: 2 },
  { key: "pagesWithImpressions", label: "有展现 URL", unit: "abs", digits: 0 },
  { key: "k80", label: "k80", unit: "abs", digits: 0 }
];

function loadHistory(file) {
  try {
    const data = readJson(file);
    if (data && Array.isArray(data.entries)) return data;
  } catch (error) {
    // 首次运行没有历史文件，直接新建。
  }
  return { version: 1, entries: [] };
}

function recordHistory(history, entry) {
  const index = history.entries.findIndex((row) => row.date === entry.date && row.mode === entry.mode);
  if (index >= 0) history.entries[index] = entry;
  else history.entries.push(entry);
  history.entries.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
}

function saveHistory(file, history) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(history, null, 2) + "\n", "utf8");
}

function formatValue(key, value) {
  if (!Number.isFinite(Number(value))) return "—";
  if (key === "dailyClicks") return num(value, 1);
  if (key === "domainShare") return pct(value, 1);
  if (key === "pureIpCtr" || key === "domainQueryCtr") return pct(value, 2);
  if (key === "domainQueryPosition") return "第 " + Number(value).toFixed(0) + " 位";
  return num(value, 0);
}

function buildDelta(current, previous) {
  if (!previous) return null;
  const rows = COMPARE_FIELDS.map((field) => {
    const from = Number(previous.metrics[field.key]);
    const to = Number(current[field.key]);
    if (!Number.isFinite(from) || !Number.isFinite(to)) return null;
    const diff = to - from;
    let text;
    if (field.unit === "rel") text = from ? (diff >= 0 ? "+" : "") + ((to / from - 1) * 100).toFixed(1) + "%" : "—";
    else if (field.unit === "pp") text = (diff >= 0 ? "+" : "") + diff.toFixed(field.digits) + "pp";
    else if (field.unit === "pos") text = diff === 0 ? "持平" : diff > 0 ? "下降 " + Math.abs(diff).toFixed(0) + " 位" : "提升 " + Math.abs(diff).toFixed(0) + " 位";
    else text = (diff >= 0 ? "+" : "") + diff.toFixed(field.digits);
    return { key: field.key, label: field.label, from, to, diff, text, fromText: formatValue(field.key, from), toText: formatValue(field.key, to) };
  }).filter(Boolean);
  return { date: previous.date, mode: previous.mode, checkpoint: previous.checkpoint, rows };
}

function formatDelta(delta) {
  const keys = ["dailyClicks", "nonDomainClicks", "domainShare", "pureIpCtr", "domainQueryPosition", "pagesWithImpressions"];
  return delta.rows
    .filter((row) => keys.includes(row.key))
    .map((row) => row.label + " " + row.fromText + "→" + row.toText + "（" + row.text + "）")
    .join("｜");
}

function buildVerdict(current, baselineEntry) {
  if (!baselineEntry) return null;
  const base = baselineEntry.metrics;
  const clickPct = base.dailyClicks ? (current.dailyClicks / base.dailyClicks - 1) * 100 : 0;
  const nonDomainDiff = current.nonDomainClicks - base.nonDomainClicks;
  const nonDomainPct = base.nonDomainClicks ? (nonDomainDiff / base.nonDomainClicks) * 100 : 0;
  const ipCtrDiff = current.pureIpCtr - base.pureIpCtr;

  let label;
  let detail;
  if (clickPct >= 3 && nonDomainDiff > 0) {
    label = "有提升";
    detail = "站点点击较基线 " + (clickPct >= 0 ? "+" : "") + clickPct.toFixed(1) + "%，非 domain 点击 " + (nonDomainDiff >= 0 ? "+" : "") + nonDomainDiff + "（" + (nonDomainPct >= 0 ? "+" : "") + nonDomainPct.toFixed(1) + "%），与本次改动的方向一致。";
  } else if (clickPct >= 3 && nonDomainDiff <= 0) {
    label = "总量提升，但不是本次改动带来的";
    detail = "站点点击较基线 " + clickPct.toFixed(1) + "%，但非 domain 点击 " + nonDomainDiff + "，增量来自 domain-lookup 等非目标页面。";
  } else if (clickPct <= -3) {
    label = "下滑";
    detail = "站点点击较基线 " + clickPct.toFixed(1) + "%，非 domain 点击 " + (nonDomainDiff >= 0 ? "+" : "") + nonDomainDiff + "；需要先排除抓取、排名或季节性波动，再判断改动影响。";
  } else if (nonDomainDiff > 0 && ipCtrDiff > 0) {
    label = "结构改善，总量尚未体现";
    detail = "非 domain 点击 " + (nonDomainDiff >= 0 ? "+" : "") + nonDomainDiff + "，纯 IP CTR " + (ipCtrDiff >= 0 ? "+" : "") + ipCtrDiff.toFixed(2) + "pp，但站点点击仅 " + (clickPct >= 0 ? "+" : "") + clickPct.toFixed(1) + "%，仍被 domain-lookup 的波动掩盖。";
  } else {
    label = "暂不明显";
    detail = "站点点击较基线 " + (clickPct >= 0 ? "+" : "") + clickPct.toFixed(1) + "%，非 domain 点击 " + (nonDomainDiff >= 0 ? "+" : "") + nonDomainDiff + "，尚未形成可确认的提升。";
  }

  return { label, detail, clickPct, nonDomainDiff, nonDomainPct, ipCtrDiff };
}

function buildMetrics(config, metrics, targets) {
  const base = config.baseline;
  return [
    { key: "dailyClicks", label: "点击/天", value: metrics.dailyClicks, baseline: base.dailyClicks, target: targets.dailyClicks, direction: "up", display: (v) => num(v, 1), delta: (v, b) => (b ? ((v / b - 1) * 100).toFixed(1) + "%" : "—") },
    { key: "dailyImpressions", label: "展现/天", value: metrics.dailyImpressions, baseline: base.dailyImpressions, target: null, direction: "up", display: (v) => num(v, 0), delta: (v, b) => (b ? ((v / b - 1) * 100).toFixed(1) + "%" : "—") },
    { key: "domainShare", label: "domain 点击占比", value: metrics.domainShare, baseline: base.domainShare, target: targets.domainShare, direction: "down", display: (v) => pct(v, 1), delta: (v, b) => (Number.isFinite(b) ? (v - b).toFixed(1) + "pp" : "—") },
    { key: "nonDomainClicks", label: "非 domain 点击", value: metrics.nonDomainClicks, baseline: base.nonDomainClicks, target: targets.nonDomainClicks, direction: "up", display: (v) => num(v, 0), delta: (v, b) => (Number.isFinite(b) ? (v >= b ? "+" : "") + (v - b) : "—") },
    { key: "pureIpCtr", label: "纯 IP 意图 CTR", value: metrics.pureIpCtr, baseline: base.pureIpCtr, target: targets.pureIpCtr, direction: "up", display: (v) => pct(v, 2), delta: (v, b) => (Number.isFinite(b) ? (v - b >= 0 ? "+" : "") + (v - b).toFixed(2) + "pp" : "—") },
    { key: "domainQueryPosition", label: "域名查询排名", value: metrics.domainQueryPosition, baseline: base.domainQueryPosition, target: targets.domainQueryPosition, direction: "down", display: (v) => (v == null ? "—" : "第 " + Number(v).toFixed(0) + " 位"), delta: (v, b) => (v == null || b == null ? "—" : "基线第 " + b + " 位") },
    { key: "domainQueryCtr", label: "域名查询 CTR", value: metrics.domainQueryCtr, baseline: base.domainQueryCtr, target: targets.domainQueryCtr, direction: "up", display: (v) => (v == null ? "—" : pct(v, 2)), delta: (v, b) => (v == null || b == null ? "—" : (v - b >= 0 ? "+" : "") + (v - b).toFixed(2) + "pp") },
    { key: "wwwShare", label: "www 展现占比", value: metrics.wwwShare, baseline: base.wwwShare, target: targets.wwwShare, direction: "down", display: (v) => pct(v, 1), delta: (v, b) => (Number.isFinite(b) ? (v - b).toFixed(1) + "pp" : "—") },
    { key: "pagesWithImpressions", label: "有展现 URL", value: metrics.pagesWithImpressions, baseline: base.pagesWithImpressions, target: targets.pagesWithImpressions, direction: "up", display: (v) => num(v, 0), delta: (v, b) => (Number.isFinite(b) ? (v >= b ? "+" : "") + (v - b) : "—") },
    { key: "k80", label: "k80", value: metrics.k80, baseline: base.k80, target: targets.k80, direction: "up", display: (v) => num(v, 0), delta: (v, b) => (Number.isFinite(b) ? (v >= b ? "+" : "") + (v - b) : "—") }
  ];
}

function statusOf(metric) {
  if (metric.target == null || metric.value == null) return "observe";
  if (metric.direction === "down") return metric.value <= metric.target ? "pass" : "fail";
  return metric.value >= metric.target ? "pass" : "fail";
}

function buildText({ config, metrics, metricRows, checkpoint, days, today, nextCheckpoint, nextDate, live, mode, baselineDelta, prevDelta, verdict }) {
  const lines = [];
  const header = mode === "baseline"
    ? "ToolsBar SEO 监测｜基线（" + today + "）"
    : "ToolsBar SEO 监测｜第 " + days + " 天（" + today + "）";
  lines.push(header);
  lines.push("数据：查询 " + (metrics.queryDate || "—") + " / 页面 " + (metrics.pageDate || "—"));
  if (live.total) {
    const liveText = "动作上线：" + live.ok + "/" + live.total + (live.unknown ? "（" + live.unknown + " 项未探测）" : "");
    lines.push(liveText + (live.ok === 0 && live.unknown === 0 ? "，线上未检测到本次改动（可能尚未发布）" : ""));
  }
  const clicksDelta = config.baseline.dailyClicks
    ? ((metrics.dailyClicks / config.baseline.dailyClicks - 1) * 100).toFixed(1).replace("-0.0", "0.0") + "%"
    : "—";
  lines.push("点击 " + num(metrics.dailyClicks, 1) + "/天（基线 " + num(config.baseline.dailyClicks, 1) + "，" + clicksDelta + "）");
  lines.push("展现 " + num(metrics.dailyImpressions, 0) + "/天（基线 " + num(config.baseline.dailyImpressions, 0) + "）");

  const pick = (key) => metricRows.find((row) => row.key === key);
  const lineWithTarget = (key, targetText) => {
    const row = pick(key);
    const target = row.target == null ? targetText : targetText.replace("{t}", row.display(row.target));
    return row.label + " " + row.display(row.value) + "（基线 " + row.display(row.baseline) + (target ? "，" + target : "") + "）";
  };
  lines.push(lineWithTarget("domainShare", pick("domainShare").target == null ? "" : "目标 ≤{t}"));
  lines.push(lineWithTarget("nonDomainClicks", pick("nonDomainClicks").target == null ? "" : "目标 ≥{t}"));
  lines.push(lineWithTarget("pureIpCtr", pick("pureIpCtr").target == null ? "" : "目标 ≥{t}"));
  lines.push('域名查询 ' + pick("domainQueryPosition").display(metrics.domainQueryPosition) + " / CTR " + pick("domainQueryCtr").display(metrics.domainQueryCtr) + "（基线 第 " + config.baseline.domainQueryPosition + " 位 / " + pct(config.baseline.domainQueryCtr, 2) + (pick("domainQueryPosition").target == null ? "" : "，目标 ≤第 " + pick("domainQueryPosition").target + " 位 / ≥" + pct(pick("domainQueryCtr").target, 1)) + "）");
  lines.push(lineWithTarget("wwwShare", pick("wwwShare").target == null ? "" : "目标 ≤{t}"));
  lines.push("有展现 URL " + num(metrics.pagesWithImpressions, 0) + "（基线 " + config.baseline.pagesWithImpressions + (pick("pagesWithImpressions").target == null ? "" : "，目标 ≥" + pick("pagesWithImpressions").target) + "）｜k80 " + num(metrics.k80, 0) + "（基线 " + config.baseline.k80 + (pick("k80").target == null ? "" : "，目标 ≥" + pick("k80").target) + "）");
  lines.push("低 CTR 页：" + metrics.lowCtrPages.map((row) => row.label + " " + pct(row.ctr, 1)).join("｜"));

  if (mode !== "baseline") {
    if (metrics.prevDailyClicks) {
      const trendPct = ((metrics.dailyClicks / metrics.prevDailyClicks - 1) * 100).toFixed(1).replace("-0.0", "0.0");
      const trendImp = ((metrics.dailyImpressions / metrics.prevDailyImpressions - 1) * 100).toFixed(1).replace("-0.0", "0.0");
      lines.push("近 7 天 vs 前 7 天：点击 " + num(metrics.prevDailyClicks, 1) + "→" + num(metrics.dailyClicks, 1) + "（" + trendPct + "%）｜展现 " + num(metrics.prevDailyImpressions, 0) + "→" + num(metrics.dailyImpressions, 0) + "（" + trendImp + "%）");
    }
    if (baselineDelta) lines.push("较基线（" + baselineDelta.date + "）：" + formatDelta(baselineDelta));
    if (prevDelta) lines.push("较上次（" + (prevDelta.checkpoint ? "第 " + prevDelta.checkpoint + " 天，" : "") + prevDelta.date + "）：" + formatDelta(prevDelta));
    if (verdict) lines.push("判断：" + verdict.label + "。" + verdict.detail);
  }

  const judged = metricRows.map((row) => ({ ...row, status: statusOf(row) })).filter((row) => row.status !== "observe");
  if (mode === "baseline") {
    lines.push("结论：基线已记录，监测已启用。首个检查点 " + nextDate + "。");
  } else if (!judged.length) {
    lines.push("结论：观察期，暂无硬性目标；第 28 天做达标判定。");
  } else {
    const passed = judged.filter((row) => row.status === "pass");
    const failed = judged.filter((row) => row.status === "fail");
    lines.push("结论：达标 " + passed.length + "/" + judged.length + (failed.length ? "；未达标 " + failed.map((row) => row.label).join("、") : "；全部达标") + "。");
    if (failed.length) lines.push("建议：优先处理「" + failed.slice(0, 2).map((row) => row.label).join("」「") + "」，下一检查点继续对比。");
  }
  if (nextCheckpoint && mode !== "baseline") lines.push("下一检查点：" + nextDate + "（第 " + nextCheckpoint + " 天）。");
  if (mode !== "baseline" && checkpoint === 14) lines.push("说明：Bing 数据滞后约 2–3 天，第 14 天只判断方向，不做最终归因。");
  return lines.join("\n");
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const config = readJson(args.config);
  const snapshot = loadSnapshot(args);
  const metrics = computeMetrics(snapshot.data);

  const today = args.today || shanghaiToday();
  const days = Math.max(0, Math.floor((parseDate(today) - parseDate(config.startedAt)) / 86400000));
  const checkpoints = [...config.checkpoints].sort((a, b) => a - b);
  let checkpoint = null;
  for (const item of checkpoints) if (days >= item) checkpoint = item;
  const nextCheckpoint = checkpoints.find((item) => item > days) || null;
  const nextDate = nextCheckpoint ? addDays(config.startedAt, nextCheckpoint) : null;
  const mode = args.mode === "baseline" ? "baseline" : "auto";
  const targets = mode === "baseline" || !checkpoint ? {} : (config.targets[String(checkpoint)] || {});
  const metricRows = buildMetrics(config, metrics, targets);
  const live = args.noLive ? { total: 0, ok: 0, unknown: 0, results: [] } : await checkLive(config.actions);

  const history = loadHistory(args.history);
  const baselineEntry = history.entries.find((row) => row.mode === "baseline") || history.entries[0] || null;
  const previousEntry = [...history.entries].reverse().find((row) => row.date < today && (row.checkpoint != null || row.mode === "baseline")) || null;
  const usePrevious = previousEntry && (!baselineEntry || previousEntry.date !== baselineEntry.date) ? previousEntry : null;
  const baselineDelta = mode === "auto" && baselineEntry ? buildDelta(metrics, baselineEntry) : null;
  const prevDelta = mode === "auto" && usePrevious ? buildDelta(metrics, usePrevious) : null;
  const verdict = mode === "auto" ? buildVerdict(metrics, baselineEntry) : null;

  const text = buildText({
    config,
    metrics,
    metricRows,
    checkpoint,
    days,
    today,
    nextCheckpoint,
    nextDate,
    live,
    mode,
    baselineDelta,
    prevDelta,
    verdict
  });

  if (!args.noHistory) {
    recordHistory(history, {
      date: today,
      mode,
      days,
      checkpoint: mode === "baseline" ? null : checkpoint,
      metrics,
      liveOk: live.ok,
      liveTotal: live.total
    });
    saveHistory(args.history, history);
  }

  const payload = {
    generatedAt: new Date().toISOString(),
    snapshot: snapshot.path,
    mode,
    today,
    days,
    checkpoint: mode === "baseline" ? null : checkpoint,
    nextCheckpoint,
    nextDate,
    metrics,
    baseline: config.baseline,
    targets,
    baselineComparison: baselineDelta,
    previousComparison: prevDelta,
    verdict,
    status: metricRows.reduce((result, row) => {
      result[row.key] = statusOf(row);
      return result;
    }, {}),
    live,
    text
  };

  if (args.report) fs.writeFileSync(args.report, text + "\n", "utf8");
  if (args.json) process.stdout.write(JSON.stringify(payload, null, 2) + "\n");
  else process.stdout.write(text + "\n");
}

main().catch((error) => {
  console.error("seo-monitor failed: " + error.message);
  process.exit(1);
});
