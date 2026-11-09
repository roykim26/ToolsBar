#!/usr/bin/env node
/**
 * 基于 data/traffic/*.json 生成流量诊断报告（Markdown）。
 *
 * 用法：
 *   npm run traffic:analyze
 *   npm run traffic:analyze -- --out=docs/traffic/report.md
 *
 * 设计要点：
 * - 只读快照，不发请求，可离线重复运行；
 * - 数据为空或量级很小时照常出报告，并在报告里明确说明结论的置信度；
 * - 不修改任何页面与发布门禁。
 */

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = process.env.TRAFFIC_DATA_DIR
  ? path.resolve(process.env.TRAFFIC_DATA_DIR)
  : path.join(ROOT, "data", "traffic");
const DEFAULT_OUT = process.env.TRAFFIC_REPORT_PATH
  ? path.resolve(process.env.TRAFFIC_REPORT_PATH)
  : path.join(ROOT, "docs", "traffic", "report.md");

// 阈值按当前站点体量设定，数据量变大后可再上调。
const HIGH_IMPRESSION_MIN = 20; // 「有展现」的最低展现量
const LOW_CTR_MAX = 0.02; // 低于 2% 视为点击率偏低
const RANK_DROP_MIN = 3; // 平均展现排名后退 3 位以上视为下滑
const RANK_MATCH_IMPRESSION_MIN = 10;
const RANK_COMPARE_MIN_DAYS = 6; // 与至少 6 天前的快照对比，避免日间噪声
const LOW_VOLUME_IMPRESSIONS = 1000; // 低于该展现量时提示样本不足

function parseArgs(argv) {
  const options = { out: DEFAULT_OUT };
  for (const arg of argv) {
    if (arg.startsWith("--out=")) options.out = path.resolve(arg.slice("--out=".length).trim());
  }
  return options;
}

function readSnapshots() {
  if (!fs.existsSync(DATA_DIR)) return [];
  return fs
    .readdirSync(DATA_DIR)
    .filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name))
    .sort()
    .map((name) => {
      const file = path.join(DATA_DIR, name);
      try {
        return { file, name, snapshot: JSON.parse(fs.readFileSync(file, "utf8")) };
      } catch (error) {
        return { file, name, snapshot: null, parseError: error.message };
      }
    });
}

function daysBetween(earlier, later) {
  const a = Date.parse(`${earlier}T00:00:00Z`);
  const b = Date.parse(`${later}T00:00:00Z`);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  return Math.round((b - a) / 86400000);
}

function sum(rows, key) {
  return rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);
}

function pct(value) {
  return `${(value * 100).toFixed(2)}%`;
}

function num(value) {
  return Number(value || 0).toLocaleString("zh-CN");
}

function toPath(value) {
  const text = String(value || "").trim();
  if (!text) return "";
  try {
    const url = new URL(text);
    const decoded = decodeURIComponent(url.pathname);
    return decoded.length > 1 ? decoded.replace(/\/+$/, "") : decoded;
  } catch {
    const withoutQuery = text.split("?")[0];
    const normalized = withoutQuery.length > 1 ? withoutQuery.replace(/\/+$/, "") : withoutQuery;
    return normalized;
  }
}

/**
 * Bing 的查询词与页面统计都是「按日期分行」返回的（同一天同一个词可能多行），
 * 直接展示原始行会重复计数，因此先按 key 聚合整个窗口：
 * 展现与点击求和，平均排名按展现量加权。
 */
function aggregateRows(rows, keyOf) {
  const map = new Map();
  for (const row of rows) {
    const key = keyOf(row);
    if (!key) continue;
    let entry = map.get(key);
    if (!entry) {
      entry = {
        key,
        label: row.query || row.page || key,
        impressions: 0,
        clicks: 0,
        positionWeight: 0,
        positionBase: 0,
        days: new Set()
      };
      map.set(key, entry);
    }
    const impressions = Number(row.impressions) || 0;
    entry.impressions += impressions;
    entry.clicks += Number(row.clicks) || 0;
    const position = Number(row.avgImpressionPosition) || 0;
    if (position > 0) {
      entry.positionWeight += position * impressions;
      entry.positionBase += impressions;
    }
    if (row.date) entry.days.add(row.date);
  }
  return Array.from(map.values()).map((entry) => ({
    key: entry.key,
    label: entry.label,
    impressions: entry.impressions,
    clicks: entry.clicks,
    ctr: entry.impressions ? entry.clicks / entry.impressions : 0,
    avgImpressionPosition: entry.positionBase ? entry.positionWeight / entry.positionBase : 0,
    days: entry.days.size
  }));
}

function queryKeyOf(row) {
  return String(row.query || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function pageKeyOf(row) {
  return toPath(row.page);
}

function distinctDays(rows) {
  return new Set(rows.map((row) => row.date).filter(Boolean)).size;
}

/** 站点页面清单：用于识别「没有拿到任何展现」的工具页与测评页。 */
function loadInventory() {
  const items = [];
  const warnings = [];

  try {
    const { toolsSeo } = require(path.join(ROOT, "src", "config", "toolsSeo"));
    for (const tool of toolsSeo) {
      items.push({ path: tool.route, label: tool.seo?.h1 || tool.name || tool.slug, kind: "工具页" });
    }
  } catch (error) {
    warnings.push(`读取工具目录失败：${error.message}`);
  }

  try {
    const { reviews } = require(path.join(ROOT, "src", "content", "reviews"));
    const { getReviewPath } = require(path.join(ROOT, "src", "config", "reviews"));
    for (const review of reviews) {
      items.push({ path: getReviewPath(review.slug), label: review.title || review.slug, kind: "测评页" });
    }
  } catch (error) {
    warnings.push(`读取测评目录失败：${error.message}`);
  }

  try {
    const { compares } = require(path.join(ROOT, "src", "content", "compare"));
    for (const compare of compares) {
      items.push({ path: `/reviews/compare/${compare.pair}`, label: compare.title || compare.pair, kind: "对比页" });
    }
  } catch (error) {
    warnings.push(`读取对比目录失败：${error.message}`);
  }

  return { items, warnings };
}

function mergeDaily(snapshots, sourceId) {
  const byDate = new Map();
  for (const entry of snapshots) {
    const source = entry.snapshot?.sources?.[sourceId];
    if (!source || !Array.isArray(source.data?.daily)) continue;
    for (const row of source.data.daily) {
      if (!row.date) continue;
      byDate.set(row.date, row);
    }
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function latestSourceData(snapshots, sourceId) {
  for (let index = snapshots.length - 1; index >= 0; index -= 1) {
    const source = snapshots[index].snapshot?.sources?.[sourceId];
    if (source) return { source, entry: snapshots[index] };
  }
  return null;
}

function previousComparableData(snapshots, sourceId, latestDate) {
  for (let index = snapshots.length - 1; index >= 0; index -= 1) {
    const entry = snapshots[index];
    const date = entry.snapshot?.captureDate || entry.name.replace(/\.json$/, "");
    const gap = daysBetween(date, latestDate);
    if (gap === null || gap < RANK_COMPARE_MIN_DAYS) continue;
    const source = entry.snapshot?.sources?.[sourceId];
    if (source) return { source, date };
  }
  return null;
}

function pickSourceId(snapshots) {
  const counts = new Map();
  for (const entry of snapshots) {
    for (const [sourceId, source] of Object.entries(entry.snapshot?.sources || {})) {
      const rows =
        (source.data?.daily?.length || 0) +
        (source.data?.queries?.length || 0) +
        (source.data?.pages?.length || 0);
      counts.set(sourceId, (counts.get(sourceId) || 0) + rows);
    }
  }
  if (counts.size === 0) return null;
  return Array.from(counts.entries()).sort((a, b) => b[1] - a[1])[0][0];
}

function table(headers, rows) {
  const head = `| ${headers.join(" | ")} |`;
  const divider = `| ${headers.map(() => "---").join(" | ")} |`;
  if (rows.length === 0) return `${head}\n${divider}\n| ${headers.map(() => "—").join(" | ")} |`;
  return [head, divider, ...rows.map((row) => `| ${row.join(" | ")} |`)].join("\n");
}

function buildReport({ snapshots, today }) {
  const lines = [];
  const parseErrors = snapshots.filter((entry) => !entry.snapshot);

  lines.push("# 站点流量诊断报告");
  lines.push("");
  lines.push(`- 生成时间：${new Date().toISOString()}`);
  lines.push(`- 报告日期：${today}`);
  lines.push(`- 快照文件数：${snapshots.length - parseErrors.length}`);
  if (parseErrors.length > 0) {
    lines.push(`- 解析失败：${parseErrors.map((entry) => entry.name).join("、")}（已跳过）`);
  }
  lines.push("");

  if (snapshots.length === 0 || parseErrors.length === snapshots.length) {
    lines.push("## 暂无数据");
    lines.push("");
    lines.push("`data/traffic/` 下还没有可用的快照。获取方式：");
    lines.push("");
    lines.push("1. 在 Bing Webmaster Tools → 设置 → API 访问 生成 API Key；");
    lines.push("2. 以环境变量 `BING_WEBMASTER_API_KEY` 提供（本地写 `.env`，生产写 PM2 环境变量）；");
    lines.push("3. 执行 `npm run traffic:fetch` 抓取，再执行 `npm run traffic:analyze` 生成报告。");
    lines.push("");
    return lines.join("\n");
  }

  const sourceId = pickSourceId(snapshots);
  const latest = latestSourceData(snapshots, sourceId);
  if (!sourceId || !latest) {
    lines.push("## 暂无数据");
    lines.push("");
    lines.push("快照文件存在，但没有任何数据源返回内容。请检查 `npm run traffic:fetch` 的输出与 API 凭据。");
    lines.push("");
    return lines.join("\n");
  }

  const daily = mergeDaily(snapshots, sourceId);
  const pages = Array.isArray(latest.source.data?.pages) ? latest.source.data.pages : [];
  const queries = Array.isArray(latest.source.data?.queries) ? latest.source.data.queries : [];
  const crawlIssues = Array.isArray(latest.source.data?.crawlIssues) ? latest.source.data.crawlIssues : [];
  const crawlStats = Array.isArray(latest.source.data?.crawlStats) ? latest.source.data.crawlStats : [];

  // Bing 的查询词/页面统计是按日期分行的，先聚合到整个窗口再分析。
  const queryRows = aggregateRows(queries, queryKeyOf);
  const pageRows = aggregateRows(pages, pageKeyOf);

  const totalClicks = sum(daily, "clicks");
  const totalImpressions = sum(daily, "impressions");
  const latestDate = latest.entry.snapshot.captureDate || daily.at(-1)?.date || today;

  // ---- 概览 ----
  lines.push("## 一、概览");
  lines.push("");
  lines.push(`- 数据源：${sourceId}`);
  lines.push(`- 站点：${latest.source.siteUrl || "未记录"}`);
  lines.push(`- 数据窗口：${daily[0]?.date || "无"} ~ ${daily.at(-1)?.date || "无"}`);
  lines.push(`- 累计展现：${num(totalImpressions)}；累计点击：${num(totalClicks)}；整体点击率：${pct(totalImpressions ? totalClicks / totalImpressions : 0)}`);
  lines.push(
    `- 明细覆盖：查询词 ${num(distinctDays(queries))} 个周采样点 / ${num(queryRows.length)} 个去重词；页面 ${num(distinctDays(pages))} 个周采样点 / ${num(pageRows.length)} 个去重页面`
  );
  lines.push(
    "- 明细粒度：查询词与页面统计均为周粒度（每行是截至采样日的 7 天聚合，已与日级总量核对）；查询词每周只返回 Top 100，因此查询汇总会低于站点总量"
  );
  if (latest.source.errors?.length > 0) {
    lines.push(`- 未取到的端点：${latest.source.errors.map((error) => error.method || error.endpoint).join("、")}`);
  }
  if (totalImpressions < LOW_VOLUME_IMPRESSIONS) {
    lines.push("");
    lines.push(`> 数据量较小（累计展现 ${num(totalImpressions)} < ${num(LOW_VOLUME_IMPRESSIONS)}），以下结论只能作为方向性参考，不宜据此做大幅改版。`);
  }
  lines.push("");

  // ---- 趋势 ----
  lines.push("## 二、整体点击与展现趋势");
  lines.push("");
  if (daily.length === 0) {
    lines.push("Bing 未返回日级流量数据（`GetRankAndTrafficStats` 为空）。");
  } else {
    const recent = daily.slice(-14);
    const window = daily.slice(-7);
    const previous = daily.slice(-14, -7);
    const recentClicks = sum(window, "clicks");
    const recentImpressions = sum(window, "impressions");
    const prevClicks = sum(previous, "clicks");
    const prevImpressions = sum(previous, "impressions");
    lines.push(
      `最近 7 天：展现 ${num(recentImpressions)}、点击 ${num(recentClicks)}、点击率 ${pct(recentImpressions ? recentClicks / recentImpressions : 0)}。`
    );
    if (previous.length > 0) {
      const impressionDelta = recentImpressions - prevImpressions;
      const clickDelta = recentClicks - prevClicks;
      lines.push(
        `与前 7 天相比：展现 ${impressionDelta >= 0 ? "+" : ""}${num(impressionDelta)}，点击 ${clickDelta >= 0 ? "+" : ""}${num(clickDelta)}。`
      );
    } else {
      lines.push("前 7 天无对比数据（快照窗口不足 14 天）。");
    }
    lines.push("");
    lines.push(
      table(
        ["日期", "展现", "点击", "点击率"],
        recent.map((row) => [row.date, num(row.impressions), num(row.clicks), pct(row.ctr ?? (row.impressions ? row.clicks / row.impressions : 0))])
      )
    );

    // 按月汇总，避免只看近 14 天而漏掉中长期的结构性变化。
    const months = new Map();
    for (const row of daily) {
      const month = row.date.slice(0, 7);
      const entry = months.get(month) || { impressions: 0, clicks: 0, days: 0 };
      entry.impressions += row.impressions;
      entry.clicks += row.clicks;
      entry.days += 1;
      months.set(month, entry);
    }
    lines.push("");
    lines.push("按月汇总（日均展现用于消除月份天数差异）：");
    lines.push("");
    lines.push(
      table(
        ["月份", "展现", "点击", "点击率", "日均展现"],
        Array.from(months.entries()).map(([month, entry]) => [
          month,
          num(entry.impressions),
          num(entry.clicks),
          pct(entry.impressions ? entry.clicks / entry.impressions : 0),
          num(Math.round(entry.impressions / (entry.days || 1)))
        ])
      )
    );
  }
  lines.push("");

  // ---- 高展现低点击 ----
  const lowCtrQueries = queryRows
    .filter((row) => row.impressions >= HIGH_IMPRESSION_MIN && row.ctr <= LOW_CTR_MAX)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 15);
  const lowCtrPages = pageRows
    .filter((row) => row.impressions >= HIGH_IMPRESSION_MIN && row.ctr <= LOW_CTR_MAX)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 15);

  lines.push("## 三、高展现、低点击");
  lines.push("");
  lines.push(`判定口径：窗口内累计展现 ≥ ${HIGH_IMPRESSION_MIN} 且累计点击率 ≤ ${pct(LOW_CTR_MAX)}（已按查询词/页面聚合去重；明细为周粒度聚合值）。`);
  lines.push("");
  lines.push("### 3.1 查询词");
  lines.push("");
  lines.push(
    table(
      ["查询词", "展现", "点击", "点击率", "平均展现排名"],
      lowCtrQueries.map((row) => [
        row.label.replace(/\|/g, "\\|"),
        num(row.impressions),
        num(row.clicks),
        pct(row.ctr),
        row.avgImpressionPosition ? row.avgImpressionPosition.toFixed(1) : "—"
      ])
    )
  );
  if (lowCtrQueries.length === 0) lines.push("\n当前没有满足条件的查询词（也可能是数据量不足）。");
  lines.push("");
  lines.push("### 3.2 页面");
  lines.push("");
  lines.push(
    table(
      ["页面", "展现", "点击", "点击率", "平均展现排名"],
      lowCtrPages.map((row) => [
        row.key,
        num(row.impressions),
        num(row.clicks),
        pct(row.ctr),
        row.avgImpressionPosition ? row.avgImpressionPosition.toFixed(1) : "—"
      ])
    )
  );
  if (lowCtrPages.length === 0) lines.push("\n当前没有满足条件的页面（也可能是数据量不足）。");
  lines.push("");

  // ---- 排名下滑 ----
  const previous = previousComparableData(snapshots, sourceId, latestDate);
  lines.push("## 四、排名下滑页面");
  lines.push("");
  if (!previous) {
    lines.push(`需要至少 ${RANK_COMPARE_MIN_DAYS} 天前的历史快照才能比较排名，当前只有一个时间点的数据。`);
  } else {
    const prevPageRows = aggregateRows(previous.source.data?.pages || [], pageKeyOf);
    const prevPages = new Map(prevPageRows.map((row) => [row.key, row]));
    const drops = pageRows
      .map((row) => {
        const before = prevPages.get(row.key);
        if (!before) return null;
        if (row.impressions < RANK_MATCH_IMPRESSION_MIN) return null;
        const delta = row.avgImpressionPosition - before.avgImpressionPosition;
        if (delta < RANK_DROP_MIN) return null;
        return { page: row.key, before: before.avgImpressionPosition, after: row.avgImpressionPosition, delta, impressions: row.impressions };
      })
      .filter(Boolean)
      .sort((a, b) => b.delta - a.delta);

    lines.push(`对比基准：${previous.date} 的快照（平均展现排名，数值越大越靠后）。`);
    lines.push("");
    lines.push(
      table(
        ["页面", "此前排名", "当前排名", "后退", "当前展现"],
        drops.map((row) => [row.page, row.before.toFixed(1), row.after.toFixed(1), `+${row.delta.toFixed(1)}`, num(row.impressions)])
      )
    );
    if (drops.length === 0) lines.push("\n没有识别到明显的排名下滑页面。");
  }
  lines.push("");

  // ---- 抓取 ----
  lines.push("## 五、抓取错误与 404");
  lines.push("");
  if (crawlStats.length > 0) {
    const last = crawlStats.at(-1);
    lines.push(
      `最近一次抓取统计（${last.date}）：抓取页面 ${num(last.crawledPages)}，抓取错误 ${num(last.crawlErrors)}${last.inIndex ? `，索引中 ${num(last.inIndex)}` : ""}。`
    );
    lines.push("");
  }
  if (crawlIssues.length === 0) {
    lines.push("Bing 未返回抓取问题列表（可能为 0，也可能是该端点未取到数据）。");
  } else {
    const byCode = new Map();
    for (const issue of crawlIssues) {
      const key = issue.httpCode || 0;
      byCode.set(key, (byCode.get(key) || 0) + 1);
    }
    lines.push(
      table(
        ["HTTP 状态", "数量"],
        Array.from(byCode.entries())
          .sort((a, b) => b[1] - a[1])
          .map(([code, count]) => [code === 0 ? "未知" : String(code), num(count)])
      )
    );
    lines.push("");
    const notFound = crawlIssues.filter((issue) => issue.httpCode === 404).slice(0, 20);
    lines.push("### 404 页面（最多列 20 条）");
    lines.push("");
    lines.push(
      table(
        ["URL", "问题类型"],
        notFound.map((issue) => [toPath(issue.url) || issue.url, issue.issues.join("、") || "—"])
      )
    );
    if (notFound.length === 0) lines.push("\n没有 404 条目。");
  }
  lines.push("");

  // ---- 零流量页面 ----
  const inventory = loadInventory();
  const seenPaths = new Set(pageRows.map((row) => row.key));
  const zeroTraffic = inventory.items.filter((item) => !seenPaths.has(item.path));
  const zeroByKind = zeroTraffic.reduce((acc, item) => {
    acc[item.kind] = (acc[item.kind] || 0) + 1;
    return acc;
  }, {});

  lines.push("## 六、未获得展现的工具页与测评页");
  lines.push("");
  lines.push(
    "> 重要口径：Bing 的页面统计只返回 Top 页面，因此「未出现」既可能是真的零流量，也可能是排在榜单之外。要确认是否被收录，请结合 Bing 的站点索引与收录数据判断，不要直接当作零流量结论。"
  );
  lines.push("");
  if (inventory.items.length === 0) {
    lines.push("无法读取站点页面清单，跳过本节。");
  } else {
    lines.push(
      `清单共 ${inventory.items.length} 个页面（工具页、测评页、对比页），其中 ${zeroTraffic.length} 个未出现在页面统计中（${Object.entries(zeroByKind)
        .map(([kind, count]) => `${kind} ${count}`)
        .join("、") || "无"}）。`
    );
    lines.push("");
    const grouped = ["工具页", "测评页", "对比页"]
      .map((kind) => ({ kind, items: zeroTraffic.filter((item) => item.kind === kind) }))
      .filter((group) => group.items.length > 0);
    for (const group of grouped) {
      lines.push(`### ${group.kind}（${group.items.length}）`);
      lines.push("");
      lines.push(table(["路径", "标题"], group.items.slice(0, 40).map((item) => [item.path, item.label.replace(/\|/g, "\\|")])));
      if (group.items.length > 40) lines.push(`\n仅列出前 40 条，共 ${group.items.length} 条。`);
      lines.push("");
    }
  }
  for (const warning of inventory.warnings) {
    lines.push(`> ${warning}`);
  }
  if (inventory.warnings.length > 0) lines.push("");

  // ---- 建议 ----
  lines.push("## 七、建议动作");
  lines.push("");
  const actions = [];
  if (lowCtrQueries.length > 0 || lowCtrPages.length > 0) {
    actions.push("对高展现低点击的查询与页面优先改标题与 description：让标题包含查询词，描述给出具体结果预期，再观察 2-4 周点击率变化。");
  }
  const dropPages = [];
  if (previous) {
    const prevPages = new Map(
      aggregateRows(previous.source.data?.pages || [], pageKeyOf).map((row) => [row.key, row])
    );
    for (const row of pageRows) {
      const before = prevPages.get(row.key);
      if (!before || row.impressions < RANK_MATCH_IMPRESSION_MIN) continue;
      if (row.avgImpressionPosition - before.avgImpressionPosition >= RANK_DROP_MIN) dropPages.push(row);
    }
  }
  if (dropPages.length > 0) {
    actions.push("对排名下滑页面检查内容时效、内链与 canonical，并确认是否有同类页面互相竞争同一查询词。");
  }
  if (crawlIssues.some((issue) => issue.httpCode === 404)) {
    actions.push("逐条处理 404：仍然有效的 URL 做 301 到新地址，已废弃的从站内链接与 sitemap 中移除。");
  }
  if (zeroTraffic.length > 0) {
    actions.push("对未出现在页面统计中的工具页与测评页，先用 Bing URL 检查确认收录状态，再决定是补内链还是重写内容。");
  }
  if (totalImpressions < LOW_VOLUME_IMPRESSIONS) {
    actions.push("当前样本量小，建议先积累 2-4 周快照再据此排序优先级，避免被单日波动带偏。");
  }
  if (actions.length === 0) {
    actions.push("本期未发现明显异常；保持每日抓取，待数据积累后再评估趋势。");
  }
  for (const action of actions) lines.push(`- ${action}`);
  lines.push("");

  return lines.join("\n");
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const snapshots = readSnapshots();
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" }).format(new Date());
  const report = buildReport({ snapshots, today });

  fs.mkdirSync(path.dirname(options.out), { recursive: true });
  fs.writeFileSync(options.out, `${report}\n`, "utf8");
  const shown = path.relative(ROOT, options.out);
  console.log(`报告已写入：${shown.startsWith("..") ? options.out : shown}（读取 ${snapshots.length} 个快照）`);
}

main();
