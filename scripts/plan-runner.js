#!/usr/bin/env node
/**
 * toolsbar.cn 流量恢复计划 · 执行器
 *
 * 用法：
 *   node scripts/plan-runner.js --run              体检 + KPI + 到期项，写报告到 plan-log/YYYY-MM-DD.md
 *   node scripts/plan-runner.js --run --fetch      先抓最新流量再算（默认周一自动抓）
 *   node scripts/plan-runner.js --status           只看到期/逾期清单，不写文件
 *   node scripts/plan-runner.js --mark A3=done --note "已算基线"
 *   node scripts/plan-runner.js --item A5         单独执行某个可自动化项
 *
 * 设计原则：
 * - 确定性：所有数字都从 data/traffic/*.json 与 plan-state.json 算出来，不靠模型记忆。
 * - 幂等：同一天重复跑只会覆盖当天报告，不改历史。
 * - 失败不阻断：抓取失败就用上一份快照，并在报告里写明。
 */
"use strict";

const fs = require("fs");
const path = require("path");
const cp = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const STATE_FILE = path.join(ROOT, "docs", "traffic", "plan-state.json");
const LOG_DIR = path.join(ROOT, "docs", "traffic", "plan-log");
const DATA_DIR = path.join(ROOT, "data", "traffic");
const KEYWORD_CSV = path.join(ROOT, "docs", "traffic", "keyword-track.csv");
const NODE = process.execPath;

const argv = process.argv.slice(2);
const has = (f) => argv.includes(f);
const argOf = (f) => {
  const i = argv.indexOf(f);
  return i >= 0 ? argv[i + 1] : null;
};

// ---------- 基础工具 ----------
const pad = (v) => String(v).padStart(2, "0");
function ymd(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function today() {
  return ymd(new Date());
}
function dayDiff(a, b) {
  return Math.round(
    (new Date(`${a}T00:00:00`) - new Date(`${b}T00:00:00`)) / 86400000,
  );
}
function weekday(dateStr) {
  return new Date(`${dateStr}T00:00:00`).getDay();
}
const isBiz = (d) => weekday(d) >= 1 && weekday(d) <= 5;
const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
function fmt(v, d = 0) {
  if (!Number.isFinite(v)) return "—";
  return v.toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
}
function delta(cur, base) {
  if (!base) return "—";
  const p = ((cur - base) / base) * 100;
  return `${p >= 0 ? "+" : ""}${p.toFixed(1)}%`;
}
function truncate(s, n) {
  return s.length <= n ? s : `${s.slice(0, n)}…`;
}

// ---------- 状态 ----------
function loadState() {
  return JSON.parse(fs.readFileSync(STATE_FILE, "utf8"));
}
function saveState(state) {
  state.updatedAt = today();
  fs.writeFileSync(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}

// ---------- 流量快照 ----------
function latestSnapshot() {
  if (!fs.existsSync(DATA_DIR))
    throw new Error(`没有流量数据目录：${DATA_DIR}`);
  const files = fs
    .readdirSync(DATA_DIR)
    .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort();
  if (!files.length)
    throw new Error("没有流量快照，先跑 npm run traffic:fetch");
  const file = files[files.length - 1];
  const raw = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), "utf8"));
  const bing = raw.sources && raw.sources["bing-webmaster"];
  if (!bing || !bing.data) throw new Error("快照里没有 bing-webmaster 数据");
  return {
    file,
    captureDate: raw.captureDate || file.slice(0, 10),
    data: bing.data,
  };
}

function bizWindows(daily) {
  const rows = daily
    .filter((r) => r && r.date && isBiz(r.date))
    .sort((a, b) => a.date.localeCompare(b.date));
  const last7 = rows.slice(-7);
  const prev7 = rows.slice(-14, -7);
  return { last7, prev7 };
}

function agg(rows) {
  const clicks = rows.reduce((s, r) => s + num(r.clicks), 0);
  const impressions = rows.reduce((s, r) => s + num(r.impressions), 0);
  return {
    days: rows.length,
    clicks,
    impressions,
    clicksPerDay: rows.length ? clicks / rows.length : 0,
    impressionsPerDay: rows.length ? impressions / rows.length : 0,
    ctr: impressions ? (clicks / impressions) * 100 : 0,
  };
}

function pageAgg(pages, needle, days = 14) {
  const cutoff = ymd(new Date(Date.now() - days * 86400000));
  const rows = pages.filter(
    (r) => r.page && r.page.includes(needle) && r.date >= cutoff,
  );
  if (!rows.length) return null;
  const impressions = rows.reduce((s, r) => s + num(r.impressions), 0);
  const clicks = rows.reduce((s, r) => s + num(r.clicks), 0);
  const weeks = new Set(rows.map((r) => r.date)).size || 1;
  const latestRow = rows
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date))
    .pop();
  const posRows = rows.filter((r) => num(r.avgImpressionPosition) > 0);
  const position = posRows.length
    ? posRows.reduce(
        (s, r) => s + num(r.avgImpressionPosition) * num(r.impressions),
        0,
      ) / posRows.reduce((s, r) => s + num(r.impressions), 0)
    : null;
  return {
    impressions,
    clicks,
    ctr: impressions ? (clicks / impressions) * 100 : 0,
    position,
    weeks,
    perWeekImpressions: impressions / weeks,
    perWeekClicks: clicks / weeks,
    // 健康判断只看最新一次快照的位置，避免多周混合造成"位置变好"的假象
    latest: {
      date: latestRow.date,
      impressions: num(latestRow.impressions),
      clicks: num(latestRow.clicks),
      ctr: num(latestRow.ctr) * 100,
      position: num(latestRow.avgImpressionPosition) || null,
    },
  };
}

function crawlAgg(crawlStats, days = 7) {
  const cutoff = ymd(new Date(Date.now() - days * 86400000));
  const rows = crawlStats
    .filter((r) => r.date >= cutoff)
    .sort((a, b) => a.date.localeCompare(b.date));
  const latest =
    crawlStats
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .pop() || {};
  const prev = rows.length ? rows[0] : null;
  return {
    errors: rows.reduce((s, r) => s + num(r.crawlErrors), 0),
    crawled: rows.reduce((s, r) => s + num(r.crawledPages), 0),
    inIndex: num(latest.inIndex),
    inIndexAtStart: prev ? num(prev.inIndex) : num(latest.inIndex),
    latestDate: latest.date || "",
  };
}

function topZeroClickQueries(queries) {
  const latestDate = queries.reduce((m, q) => (q.date > m ? q.date : m), "");
  const rows = queries.filter(
    (q) => q.date === latestDate && num(q.impressions) >= 300,
  );
  return rows
    .map((q) => ({
      query: q.query,
      impressions: num(q.impressions),
      clicks: num(q.clicks),
      ctr: num(q.ctr),
      position: num(q.avgImpressionPosition),
    }))
    .filter((q) => q.clicks / Math.max(q.impressions, 1) < 0.01)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 10);
}

// ---------- 体检 ----------
/**
 * view = { clicksPerDay, prevClicksPerDay, domain, ip, crawl }
 * 注意：这里每个入参都必须是已解析的数值，不要传 undefined，
 * 否则 `undefined < 阈值` 会静默落到 else 分支，产生"假绿"。
 */
function health(view, state) {
  const b = state.baseline || {};
  const out = [];
  const push = (level, text) => out.push({ level, text });
  const cur = num(view.clicksPerDay);
  const base = num(b.bizClicks);

  if (!Number.isFinite(view.clicksPerDay)) {
    push("bad", "取不到工作日日均点击，先检查流量快照是否完整");
  } else if (cur < base * 0.85) {
    push(
      "bad",
      `工作日日均点击 ${fmt(cur)}，比基线 ${fmt(base)} 低超过 15% —— 仍在恶化，优先看主力页位置`,
    );
  } else if (cur < base * 0.97) {
    push("warn", `工作日日均点击 ${fmt(cur)}，略低于基线 ${fmt(base)}`);
  } else {
    push(
      "ok",
      `工作日日均点击 ${fmt(cur)}（前 7 个工作日 ${fmt(num(view.prevClicksPerDay))}），不低于基线 ${fmt(base)}`,
    );
  }

  const domPos =
    view.domain && view.domain.latest ? view.domain.latest.position : null;
  if (domPos != null) {
    if (domPos >= 5.6) {
      push(
        "bad",
        `主力页 domain-lookup 位置掉到 ${fmt(domPos, 2)}（基线 ${b.domainPosition}）—— 这是点击的第一驱动，立刻查 SERP 与收录`,
      );
    } else if (domPos >= 5.2) {
      push(
        "warn",
        `主力页 domain-lookup 位置 ${fmt(domPos, 2)}，低于基线 ${b.domainPosition}`,
      );
    } else {
      push(
        "ok",
        `主力页 domain-lookup 位置 ${fmt(domPos, 2)}（${view.domain.latest.date}），守住基线 ${b.domainPosition}`,
      );
    }
  } else {
    push("warn", "近 14 天没有 domain-lookup 的页面级数据，无法判断主力页状态");
  }

  if (view.crawl.inIndex > num(b.inIndex) * 1.25) {
    push(
      "warn",
      `索引 ${fmt(view.crawl.inIndex)}，比基线 ${fmt(b.inIndex)} 多 ${fmt(view.crawl.inIndex - num(b.inIndex))} —— 索引膨胀仍在继续`,
    );
  } else {
    push("ok", `索引 ${fmt(view.crawl.inIndex)}（基线 ${fmt(b.inIndex)}）`);
  }

  if (view.crawl.errors >= 15) {
    push("bad", `近 7 天抓取错误合计 ${fmt(view.crawl.errors)} 条，异常`);
  } else if (view.crawl.errors >= 5) {
    push(
      "warn",
      `近 7 天抓取错误合计 ${fmt(view.crawl.errors)} 条，比常态偏高`,
    );
  } else {
    push("ok", `近 7 天抓取错误 ${fmt(view.crawl.errors)} 条，正常`);
  }

  const ipPos = view.ip && view.ip.latest ? view.ip.latest.position : null;
  if (ipPos != null && ipPos >= 15) {
    push(
      "warn",
      `ip-lookup 位置 ${fmt(ipPos, 1)}、最新周曝光 ${fmt(view.ip.latest.impressions)} —— 已不属于可优化资产，走 B3 的"救不救"决策，不要投 CTR 优化`,
    );
  }

  return out;
}

// ---------- 报告 ----------
// ---------- 关键词轨迹（跨快照增量维护 keyword-track.csv） ----------
function keywordTrack(snap) {
  const rows = (snap.data && snap.data.queries) || [];
  const merged = new Map();
  if (fs.existsSync(KEYWORD_CSV)) {
    for (const line of fs
      .readFileSync(KEYWORD_CSV, "utf8")
      .split(/\r?\n/)
      .slice(1)) {
      const cols = line.split(",");
      if (cols.length < 6 || !cols[0] || !cols[1]) continue;
      merged.set(cols[0] + "|" + cols[1], {
        date: cols[0],
        query: cols[1],
        position: num(cols[2]),
        impressions: num(cols[3]),
        clicks: num(cols[4]),
        ctr: cols[5],
      });
    }
  }
  const csvQueries = new Set([...merged.values()].map((r) => r.query));
  const beforeKeys = new Set(merged.keys());
  for (const r of rows) {
    if (!r || !r.date || !r.query) continue;
    const k = r.date + "|" + r.query;
    const prev = merged.get(k);
    if (!prev || num(r.impressions) >= prev.impressions) {
      merged.set(k, {
        date: r.date,
        query: r.query,
        position: num(r.avgImpressionPosition),
        impressions: num(r.impressions),
        clicks: num(r.clicks),
        ctr: (num(r.ctr) * 100).toFixed(2) + "%",
      });
    }
  }
  const tot = {};
  for (const r of rows) tot[r.query] = (tot[r.query] || 0) + num(r.clicks);
  const top = Object.entries(tot)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map((x) => x[0]);
  const watch = new Set([...top, ...csvQueries]);
  const kept = [...merged.values()]
    .filter((r) => watch.has(r.query))
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.query.localeCompare(b.query),
    );
  const csv = ["date,query,avg_position,impressions,clicks,ctr"];
  for (const r of kept)
    csv.push(
      [r.date, r.query, r.position, r.impressions, r.clicks, r.ctr].join(","),
    );
  fs.writeFileSync(KEYWORD_CSV, csv.join("\n") + "\n", "utf8");
  const series = [];
  for (const q of top.slice(0, 8)) {
    const rs = kept.filter((r) => r.query === q);
    if (!rs.length) continue;
    const last = rs[rs.length - 1];
    const prev = rs.length > 1 ? rs[rs.length - 2] : null;
    series.push({
      query: q,
      last,
      prev,
      posDelta: prev ? last.position - prev.position : null,
      clickDelta: prev ? last.clicks - prev.clicks : null,
    });
  }
  return {
    rows: kept.length,
    watch: watch.size,
    added: kept.filter((r) => !beforeKeys.has(r.date + "|" + r.query)).length,
    series,
    latestDate: kept.length ? kept[kept.length - 1].date : null,
  };
}

function buildReport({ state, snap, kpi, checks, due, soon, track }) {
  const t = today();
  const b = state.baseline || {};
  const L = [];
  L.push(`# 计划执行报告 · ${t}`);
  L.push("");
  L.push(`数据快照：${snap.captureDate}（${snap.file}）`);
  L.push("");

  L.push("## 一、KPI（工作日窗口）");
  L.push("");
  L.push("| 指标 | 近 7 个工作日 | 前 7 个工作日 | 基线 | 对比基线 |");
  L.push("| --- | ---: | ---: | ---: | ---: |");
  L.push(
    `| 日均点击 | ${fmt(kpi.last7.clicksPerDay)} | ${fmt(kpi.prev7.clicksPerDay)} | ${fmt(b.bizClicks)} | ${delta(kpi.last7.clicksPerDay, num(b.bizClicks))} |`,
  );
  L.push(
    `| 日均展现 | ${fmt(kpi.last7.impressionsPerDay)} | ${fmt(kpi.prev7.impressionsPerDay)} | ${fmt(b.bizImpressions)} | ${delta(kpi.last7.impressionsPerDay, num(b.bizImpressions))} |`,
  );
  L.push(
    `| 加权 CTR | ${fmt(kpi.last7.ctr, 2)}% | ${fmt(kpi.prev7.ctr, 2)}% | ${b.ctr}% | — |`,
  );
  if (kpi.domain) {
    L.push(
      `| domain-lookup 位置（最新周） | ${fmt(kpi.domain.latest.position, 2)} | ${kpi.domain.latest.date} | ${b.domainPosition} | — |`,
    );
    L.push(
      `| domain-lookup 周均点击 | ${fmt(kpi.domain.perWeekClicks)} | — | ${fmt(b.domainWeeklyClicks)}/周 | ${delta(kpi.domain.perWeekClicks, num(b.domainWeeklyClicks))} |`,
    );
  }
  if (kpi.ip) {
    L.push(
      `| ip-lookup 最新周曝光/位置 | ${fmt(kpi.ip.latest.impressions)} / ${fmt(kpi.ip.latest.position, 1)} | ${kpi.ip.latest.date} | ${fmt(b.ipImpressions)} / ${b.ipPosition} | — |`,
    );
  }
  L.push(
    `| 索引 inIndex | ${fmt(kpi.crawl.inIndex)} | — | ${fmt(b.inIndex)} | ${delta(kpi.crawl.inIndex, num(b.inIndex))} |`,
  );
  L.push(`| 抓取错误（7 天合计） | ${fmt(kpi.crawl.errors)} | — | — | — |`);
  L.push("");

  L.push("## 二、体检结论");
  L.push("");
  for (const c of checks) {
    const mark = c.level === "bad" ? "❌" : c.level === "warn" ? "⚠️" : "✅";
    L.push(`- ${mark} ${c.text}`);
  }
  L.push("");

  if (track && track.series && track.series.length) {
    L.push("## 二·附、关键词轨迹（自动同步 docs/traffic/keyword-track.csv）");
    L.push("");
    L.push(
      `轨迹累计 ${track.rows} 行 / ${track.watch} 个词｜本次快照新增 ${track.added} 个点｜最近数据日 ${track.latestDate}`,
    );
    L.push("");
    L.push(
      "| 关键词 | 最近日期 | 位次 | 曝光 | 点击 | CTR | 位次变化 | 点击变化 |",
    );
    L.push("| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |");
    for (const s0 of track.series) {
      const p =
        s0.posDelta === null
          ? "—"
          : s0.posDelta > 0
            ? `+${s0.posDelta}`
            : `${s0.posDelta}`;
      const c =
        s0.clickDelta === null
          ? "—"
          : s0.clickDelta >= 0
            ? `+${s0.clickDelta}`
            : `${s0.clickDelta}`;
      L.push(
        `| ${s0.query} | ${s0.last.date} | ${fmt(s0.last.position, 1)} | ${fmt(s0.last.impressions)} | ${fmt(s0.last.clicks)} | ${s0.last.ctr} | ${p} | ${c} |`,
      );
    }
    L.push("");
  }

  L.push("## 三、计划状态");
  L.push("");
  if (due.length) {
    L.push("**到期未完成：**");
    L.push("");
    for (const it of due) {
      const od = dayDiff(t, it.due);
      L.push(
        `- \`${it.id}\` ${it.title} —— 应于 ${it.due} 完成（${od > 0 ? `逾期 ${od} 天` : "今天到期"}）｜${it.owner === "human" ? "需你操作" : "可自动化"}`,
      );
    }
  } else {
    L.push("**无逾期项。**");
  }
  L.push("");
  if (soon.length) {
    L.push("**7 天内到期：**");
    L.push("");
    for (const it of soon) L.push(`- \`${it.id}\` ${it.title} —— ${it.due}`);
    L.push("");
  }

  const next = state.items.find(
    (it) => it.status === "pending" && it.owner !== "human",
  );
  if (next) {
    L.push(
      `**建议下一步：** 推进 \`${next.id}\` ${next.title}${next.gate ? `（前置 ${next.gate}）` : ""}`,
    );
    L.push("");
  }

  if (kpi.zeroClick.length) {
    L.push("## 四、高曝光零点击词（最新周，展现≥300 且 CTR<1%）");
    L.push("");
    L.push("| 查询 | 展现 | 点击 | 位置 |");
    L.push("| --- | ---: | ---: | ---: |");
    for (const q of kpi.zeroClick) {
      L.push(
        `| ${q.query} | ${fmt(q.impressions)} | ${q.clicks} | ${fmt(q.position, 1)} |`,
      );
    }
    L.push("");
  }

  L.push("---");
  L.push(
    "完整明细见 `docs/traffic/plan-log/`；口径与基线见 `docs/traffic/plan-state.json`。",
  );
  return L.join("\n");
}

// ---------- 可自动化项 ----------
const EXEC = {
  A3({ snap, state }) {
    const daily = snap.data.daily || [];
    const { last7 } = bizWindows(daily);
    const domain = pageAgg(snap.data.pages || [], "/tools/domain-lookup", 14);
    const lines = [
      `# A3 主力页位次与点击基线（生成于 ${today()}）`,
      "",
      `数据快照：${snap.captureDate}`,
      "",
      "## 最近 7 个工作日（逐日）",
      "",
      "| 日期 | 点击 | 展现 | CTR |",
      "| --- | ---: | ---: | ---: |",
      ...last7.map(
        (r) =>
          `| ${r.date} | ${r.clicks} | ${r.impressions} | ${r.impressions ? ((r.clicks / r.impressions) * 100).toFixed(2) : "0.00"}% |`,
      ),
      "",
      "## domain-lookup（近 14 天页面级）",
      "",
      domain
        ? `- 曝光 ${domain.impressions}｜点击 ${domain.clicks}｜CTR ${domain.ctr.toFixed(2)}%｜平均位置 ${domain.position ? domain.position.toFixed(2) : "—"}`
        : "- 近 14 天无页面级数据",
      "",
      `冻结基线：日均点击 ${state.baseline.bizClicks}｜日均展现 ${state.baseline.bizImpressions}｜位置 ${state.baseline.domainPosition}`,
      "",
    ];
    return { md: lines.join("\n"), name: "A3-baseline.md" };
  },

  A5() {
    // Windows 下 execSync 走 cmd.exe，git 的 --pretty 格式必须用双引号，单引号会被当成命令分隔
    const raw = cp
      .execSync(
        'git log --since=2026-10-15 --no-merges --pretty=format:"%h|%ad|%s" --date=short',
        {
          cwd: ROOT,
          maxBuffer: 20 * 1024 * 1024,
        },
      )
      .toString()
      .trim();
    const rows = raw ? raw.split("\n").filter(Boolean) : [];
    const touchSeo =
      /seo|title|meta|sitemap|canonical|robots|tool|article|review|index/i;
    const lines = [
      `# A5 改动时间线（2026-10-15 起，生成于 ${today()}）`,
      "",
      `共 ${rows.length} 个提交。标记 ★ 的是可能影响搜索表现的提交。`,
      "",
      "| 提交 | 日期 | 说明 |",
      "| --- | --- | --- |",
      ...rows.map((r) => {
        const [sha, date, ...rest] = r.split("|");
        const subject = rest.join("|");
        return `| ${sha} | ${date} | ${touchSeo.test(subject) ? "★ " : ""}${subject} |`;
      }),
      "",
      "## 已知的三次关键上线",
      "",
      "- 2026-10-28 `be3e5c3` 上线「未来六个月定时发布」",
      "- 2026-11-09 `04874b4` 给 5 个重点页加长尾解释段",
      "- 2026-11-14 `ddfc888` 同日改内链 + 精简测评簇 + 加 CPS 位（三变量同时改，无法归因）",
      "",
    ];
    return { md: lines.join("\n"), name: "A5-timeline.md" };
  },

  B4({ snap, state }) {
    return EXEC.A3({ snap, state });
  },
};

// ---------- 主流程 ----------
function main() {
  if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
  const state = loadState();

  if (has("--mark")) {
    const pair = argOf("--mark") || "";
    const [id, status] = pair.split("=");
    const it = state.items.find((x) => x.id === id);
    if (!it) {
      console.error(`没有这一项：${id}`);
      process.exit(2);
    }
    it.status = status || "done";
    if (has("--note")) it.note = argOf("--note");
    it.updatedAt = today();
    saveState(state);
    console.log(`${id} → ${it.status}${it.note ? `（${it.note}）` : ""}`);
    return;
  }

  let fetched = "skip";
  const shouldFetch =
    has("--fetch") || (weekday(today()) === 1 && !has("--no-fetch"));
  if (has("--run") && shouldFetch) {
    try {
      cp.execSync(`"${NODE}" scripts/fetch-traffic.js`, {
        cwd: ROOT,
        stdio: "pipe",
        timeout: 180000,
      });
      fetched = "ok";
    } catch (e) {
      fetched = `failed: ${(e.message || "").split("\n")[0]}`;
    }
  }

  const snap = latestSnapshot();
  const daily = snap.data.daily || [];
  const { last7, prev7 } = bizWindows(daily);
  const kpi = {
    last7: agg(last7),
    prev7: agg(prev7),
    domain: pageAgg(snap.data.pages || [], "/tools/domain-lookup", 14),
    ip: pageAgg(snap.data.pages || [], "/tools/ip-lookup", 14),
    crawl: crawlAgg(snap.data.crawlStats || []),
    zeroClick: topZeroClickQueries(snap.data.queries || []),
  };

  const track = keywordTrack(snap);

  let whoisSection = "";
  try {
    whoisSection = cp.execFileSync(
      NODE,
      [path.join(__dirname, "whois-rank-probe.js")],
      { encoding: "utf8", timeout: 120000 },
    );
  } catch (error) {
    console.error("[whois-rank] 探测失败：" + error.message);
  }

  if (has("--item")) {
    const id = argOf("--item");
    const item = state.items.find((x) => x.id === id);
    if (!item) {
      console.error(`没有这一项：${id}`);
      process.exit(2);
    }
    if (!EXEC[id]) {
      console.error(`${id} 不能自动执行（需要 agent 或人工）。`);
      process.exit(3);
    }
    const res = EXEC[id]({ snap, state });
    const out = path.join(LOG_DIR, res.name);
    fs.writeFileSync(out, res.md, "utf8");
    console.log(`已生成 ${path.relative(ROOT, out)}`);
    return;
  }

  const t = today();
  const pending = state.items.filter((it) => it.status === "pending" && it.due);
  const due = pending
    .filter((it) => dayDiff(t, it.due) >= 0)
    .sort((a, b) => a.due.localeCompare(b.due));
  const soon = pending
    .filter((it) => dayDiff(t, it.due) < 0 && dayDiff(t, it.due) > -7)
    .sort((a, b) => a.due.localeCompare(b.due));

  if (has("--status")) {
    console.log(`今天 ${t}｜快照 ${snap.captureDate}｜抓取 ${fetched}`);
    console.log(`到期未完成 ${due.length} 项，7 天内到期 ${soon.length} 项`);
    for (const it of due)
      console.log(`  逾期/到期 ${it.id} ${it.title}（${it.due}, ${it.owner}）`);
    for (const it of soon)
      console.log(`  即将到期  ${it.id} ${it.title}（${it.due}, ${it.owner}）`);
    return;
  }

  const checks = health(
    {
      clicksPerDay: kpi.last7.clicksPerDay,
      prevClicksPerDay: kpi.prev7.clicksPerDay,
      domain: kpi.domain,
      ip: kpi.ip,
      crawl: kpi.crawl,
    },
    state,
  );
  const report =
    buildReport({ state, snap, kpi, checks, due, soon, track }) + whoisSection;

  const outFile = path.join(LOG_DIR, `${t}.md`);
  fs.writeFileSync(outFile, report, "utf8");
  fs.writeFileSync(path.join(LOG_DIR, "latest.md"), report, "utf8");

  state.lastRun = {
    at: new Date().toISOString(),
    snapshot: snap.captureDate,
    fetch: fetched,
  };
  saveState(state);

  const bad = checks.filter((c) => c.level !== "ok").length;
  console.log(report);
  console.log("");
  console.log(
    `[plan-runner] 报告 ${path.relative(ROOT, outFile)}｜异常 ${bad} 项｜抓取 ${fetched}`,
  );
}

try {
  main();
} catch (e) {
  console.error(`[plan-runner] 失败：${e.message}`);
  process.exit(1);
}
