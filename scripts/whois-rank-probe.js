#!/usr/bin/env node
/**
 * whois 承接页排名探测：每天查一次 Bing，记录目标词下 toolsbar.cn 的位置。
 * 结果追加到 docs/traffic/whois-rank.csv，由 plan-runner 每日调用。
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const CSV = path.join(ROOT, "docs", "traffic", "whois-rank.csv");
const HEADERS = {
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  "accept-language": "zh-CN,zh;q=0.9",
};
const QUERIES = [
  "域名注册信息查询",
  "域名whois查询",
  "域名到期时间查询",
  "whois查询",
];

function ymd(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function parseResults(html) {
  const out = [];
  for (const m of html.matchAll(/<li class="b_algo"[\s\S]*?<\/li>/g)) {
    const block = m[0];
    const title = ((block.match(/<h2[^>]*>([\s\S]*?)<\/h2>/) || [])[1] || "")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .trim();
    const link =
      (block.match(/<a[^>]+href="(https?:\/\/[^"]+)"/) || [])[1] || "";
    out.push({ title, link });
  }
  return out;
}

async function probeOne(query) {
  const url =
    "https://www.bing.com/search?q=" +
    encodeURIComponent(query) +
    "&count=20&setlang=zh-Hans&mkt=zh-CN";
  try {
    const res = await fetch(url, { headers: HEADERS });
    if (!res.ok) return { query, position: null, error: `HTTP ${res.status}` };
    const results = parseResults(await res.text());
    const idx = results.findIndex((r) =>
      /^https?:\/\/(www\.)?toolsbar\.cn\//.test(r.link),
    );
    return {
      query,
      position: idx >= 0 ? idx + 1 : null,
      total: results.length,
      hit: idx >= 0 ? results[idx].link : "",
    };
  } catch (error) {
    return { query, position: null, error: error.message };
  }
}

async function probe({ queries = QUERIES } = {}) {
  const date = ymd();
  const rows = [];
  for (const q of queries) {
    rows.push(await probeOne(q));
    await new Promise((r) => setTimeout(r, 1200));
  }

  const seen = new Set();
  if (fs.existsSync(CSV)) {
    for (const line of fs.readFileSync(CSV, "utf8").split(/\r?\n/).slice(1)) {
      const cols = line.split(",");
      if (cols[0] && cols[1]) seen.add(cols[0] + "|" + cols[1]);
    }
  }

  const lines = [];
  if (!fs.existsSync(CSV)) {
    lines.push("date,query,position,total,hit");
  }
  for (const r of rows) {
    if (r.error || seen.has(date + "|" + r.query)) continue;
    lines.push(
      [
        date,
        r.query.replace(/,/g, "，"),
        r.position ?? "",
        r.total ?? "",
        r.hit || "",
      ].join(","),
    );
  }
  if (lines.length) fs.appendFileSync(CSV, lines.join("\n") + "\n", "utf8");
  return { date, rows, csv: path.relative(ROOT, CSV) };
}

function renderSection(result) {
  if (!result) return "";
  const L = ["", "## 二·附二、whois 承接页排名（每日自动探测）", ""];
  L.push("| 日期 | 关键词 | 位置 | 命中链接 |");
  L.push("| --- | --- | --- | --- |");
  for (const r of result.rows) {
    if (r.error) {
      L.push(`| ${result.date} | ${r.query} | 探测失败 | ${r.error} |`);
      continue;
    }
    L.push(
      `| ${result.date} | ${r.query} | ${r.position ? "第 " + r.position + " 位" : "未进前 20"} | ${r.hit || "-"} |`,
    );
  }
  return L.join("\n") + "\n";
}

module.exports = { probe, renderSection, QUERIES };

if (require.main === module) {
  probe()
    .then((r) => console.log(renderSection(r)))
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
