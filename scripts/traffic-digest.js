const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = process.env.TRAFFIC_DATA_DIR
  ? path.resolve(process.env.TRAFFIC_DATA_DIR)
  : path.join(ROOT, "data", "traffic");

function parseArgs(argv) {
  const options = { dataDir: DATA_DIR, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--data-dir") options.dataDir = path.resolve(argv[i + 1]);
    else if (arg === "--json") options.json = true;
  }
  return options;
}

function listSnapshots(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name))
    .sort();
}

function loadLatest(dir) {
  const files = listSnapshots(dir);
  if (!files.length) throw new Error(`没有找到流量快照：${dir}`);
  const file = path.join(dir, files[files.length - 1]);
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  const source = data.sources && data.sources["bing-webmaster"];
  if (!source || !source.data) throw new Error("快照里没有 bing-webmaster 数据");
  return { captureDate: data.captureDate || files[files.length - 1].slice(0, 10), data: source.data };
}

function number(value) {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function signed(value, suffix = "%") {
  const rounded = Math.abs(value).toFixed(1);
  if (Math.abs(value) < 0.05) return `0.0${suffix}`;
  return `${value > 0 ? "+" : "-"}${rounded}${suffix}`;
}

function ctrOf(clicks, impressions) {
  return impressions > 0 ? (clicks / impressions) * 100 : 0;
}

function sumWindow(rows, from, to) {
  let clicks = 0;
  let impressions = 0;
  for (const row of rows) {
    if (!row.date || row.date < from || row.date > to) continue;
    clicks += row.clicks || 0;
    impressions += row.impressions || 0;
  }
  return { clicks, impressions };
}

function latestDate(rows) {
  let latest = "";
  for (const row of rows) if (row.date && row.date > latest) latest = row.date;
  return latest;
}

function pickLowCtr(rows, key, minImpressions) {
  const latest = latestDate(rows);
  if (!latest) return null;
  const totals = new Map();
  for (const row of rows) {
    if (row.date !== latest) continue;
    const name = row[key];
    if (!name) continue;
    const item = totals.get(name) || { name, clicks: 0, impressions: 0, positionSum: 0, positionWeight: 0 };
    item.clicks += row.clicks || 0;
    item.impressions += row.impressions || 0;
    if (typeof row.avgImpressionPosition === "number" && row.avgImpressionPosition > 0) {
      item.positionSum += row.avgImpressionPosition * (row.impressions || 0);
      item.positionWeight += row.impressions || 0;
    }
    totals.set(name, item);
  }
  const candidates = [...totals.values()]
    .filter((item) => item.impressions >= minImpressions && item.clicks / item.impressions <= 0.01)
    .sort((a, b) => b.impressions - a.impressions);
  return candidates[0] || null;
}

function buildDigest(snapshot) {
  const { captureDate, data } = snapshot;
  const daily = [...(data.daily || [])].filter((row) => row.date).sort((a, b) => a.date.localeCompare(b.date));
  const lines = [`ToolsBar 流量日报（${captureDate}）`];

  if (daily.length) {
    const end = daily[daily.length - 1].date;
    const endDate = new Date(`${end}T00:00:00Z`);
    const shift = (days) => {
      const d = new Date(endDate);
      d.setUTCDate(d.getUTCDate() - days);
      return d.toISOString().slice(0, 10);
    };
    const current = sumWindow(daily, shift(6), end);
    const previous = sumWindow(daily, shift(13), shift(7));
    const ctr = ctrOf(current.clicks, current.impressions);
    let summary = `数据截至 ${end.slice(5)}，近 7 天展现 ${number(current.impressions)}，点击 ${number(current.clicks)}，CTR ${ctr.toFixed(2)}%`;
    if (previous.impressions > 0) {
      const impChange = ((current.impressions - previous.impressions) / previous.impressions) * 100;
      const clickChange = ((current.clicks - previous.clicks) / previous.clicks) * 100;
      const ctrChange = ctr - ctrOf(previous.clicks, previous.impressions);
      summary += `（环比展现 ${signed(impChange)}、点击 ${signed(clickChange)}、CTR ${signed(ctrChange, "pp")}）`;
    }
    lines.push(summary);
  } else {
    lines.push("近 7 天没有可用的日级数据。");
  }

  const page = pickLowCtr(data.pages || [], "page", 500);
  const query = pickLowCtr(data.queries || [], "query", 3000);
  if (page) {
    const ctr = ctrOf(page.clicks, page.impressions);
    lines.push(`关注：页面 ${page.name.replace(/^https?:\/\/[^/]+/, "")} 周展现 ${number(page.impressions)}，点击 ${page.clicks}，CTR ${ctr.toFixed(2)}%`);
  }
  if (query && (!page || query.impressions >= page.impressions * 2)) {
    const ctr = ctrOf(query.clicks, query.impressions);
    const position = query.positionWeight > 0 ? (query.positionSum / query.positionWeight).toFixed(1) : "-";
    lines.push(`关注：查询「${query.name.trim()}」周展现 ${number(query.impressions)}，点击 ${query.clicks}，CTR ${ctr.toFixed(2)}%，平均排名 ${position}`);
  }
  if (!page && !query) lines.push("本周没有高展现低点击的明显异常。");

  const crawl = [...(data.crawlStats || [])].filter((row) => row.date).sort((a, b) => a.date.localeCompare(b.date)).pop();
  const issues = (data.crawlIssues || []).length;
  if (crawl) {
    lines.push(`抓取：${crawl.date.slice(5)} 抓取 ${number(crawl.crawledPages || 0)} 页，错误 ${crawl.crawlErrors || 0}，索引 ${number(crawl.inIndex || 0)}${issues ? `；另有 ${issues} 个抓取问题待处理` : "；无待处理抓取问题"}`);
  } else {
    lines.push(issues ? `抓取：另有 ${issues} 个抓取问题待处理` : "抓取：暂无抓取统计。");
  }

  return lines.join("\n");
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const snapshot = loadLatest(options.dataDir);
  const text = buildDigest(snapshot);
  if (options.json) console.log(JSON.stringify({ captureDate: snapshot.captureDate, text }));
  else console.log(text);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
