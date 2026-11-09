#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const args = {
    dataDir: process.env.TRAFFIC_DATA_DIR || path.join(ROOT, "data/traffic"),
    config: process.env.SEO_MONITOR_CONFIG || path.join(ROOT, "data/seo/seo-monitor-baseline.json"),
    snapshot: null,
    today: null,
    mode: "auto",
    json: false,
    noLive: false,
    report: null
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--data-dir") args.dataDir = argv[++i];
    else if (arg === "--config") args.config = argv[++i];
    else if (arg === "--snapshot") args.snapshot = argv[++i];
    else if (arg === "--today") args.today = argv[++i];
    else if (arg === "--mode") args.mode = argv[++i];
    else if (arg === "--json") args.json = true;
    else if (arg === "--no-live") args.noLive = true;
    else if (arg === "--report") args.report = argv[++i];
    else if (arg === "--help" || arg === "-h") {
      console.log("Usage: node scripts/seo-monitor.js [--data-dir DIR] [--snapshot FILE] [--config FILE] [--today YYYY-MM-DD] [--mode auto|baseline] [--json] [--no-live] [--report FILE]");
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

function buildText({ config, metrics, metricRows, checkpoint, days, today, nextCheckpoint, nextDate, live, mode }) {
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
    mode
  });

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
