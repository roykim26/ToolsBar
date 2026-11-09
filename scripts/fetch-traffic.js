#!/usr/bin/env node
/**
 * 抓取站点流量快照，落到 data/traffic/<YYYY-MM-DD>.json。
 *
 * 用法：
 *   npm run traffic:fetch                     # 抓取所有已配置的数据源
 *   npm run traffic:fetch -- --source=bing    # 只抓 Bing Webmaster
 *   npm run traffic:fetch -- --date=2026-11-09  # 指定快照日期文件名（补抓时用）
 *
 * 凭据只从环境变量读取（本地可写在 .env，生产写在 PM2 ecosystem 的 env 或服务器环境变量）：
 *   BING_WEBMASTER_API_KEY    必填，Bing Webmaster Tools → 设置 → API 访问 生成
 *   BING_WEBMASTER_SITE_URL   可选，默认 https://toolsbar.cn/
 *
 * 退出码：0 至少一个数据源抓取成功；1 全部失败；2 没有任何可用凭据。
 */

const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
// 生产环境把快照写到 release 之外（发布切换会清理旧版本），本地保持仓库内默认目录。
const DEFAULT_OUT_DIR = process.env.TRAFFIC_DATA_DIR
  ? path.resolve(process.env.TRAFFIC_DATA_DIR)
  : path.join(ROOT, "data", "traffic");

loadDotEnv(path.join(ROOT, ".env"));

const { listSources, getSource } = require(path.join(ROOT, "src", "traffic", "sources"));

function loadDotEnv(file) {
  if (!fs.existsSync(file)) return;
  const content = fs.readFileSync(file, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const index = line.indexOf("=");
    if (index <= 0) continue;
    const key = line.slice(0, index).trim();
    let value = line.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function parseArgs(argv) {
  const options = { source: "all", date: "", outDir: DEFAULT_OUT_DIR };
  for (const arg of argv) {
    if (arg.startsWith("--source=")) options.source = arg.slice("--source=".length).trim();
    else if (arg.startsWith("--date=")) options.date = arg.slice("--date=".length).trim();
    else if (arg.startsWith("--out-dir=")) options.outDir = path.resolve(arg.slice("--out-dir=".length).trim());
    else if (arg === "--help" || arg === "-h") options.help = true;
  }
  return options;
}

/** 站点按 Asia/Shanghai 计日，避免服务器 UTC 时区把凌晨的数据记到前一天。 */
function todayInShanghai() {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Shanghai" }).format(new Date());
}

function printUsage() {
  console.log(
    [
      "用法：node scripts/fetch-traffic.js [--source=all|bing|baidu] [--date=YYYY-MM-DD] [--out-dir=路径]",
      "",
      "凭据环境变量：",
      "  BING_WEBMASTER_API_KEY    Bing Webmaster API Key（标准名；BING_WEBMASTER_KEY 作为兼容写法同样可用）",
      "  BING_WEBMASTER_SITE_URL   站点地址，默认 https://toolsbar.cn/"
    ].join("\n")
  );
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    printUsage();
    return 0;
  }

  const date = options.date || todayInShanghai();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    console.error(`日期格式错误：${date}，应为 YYYY-MM-DD`);
    return 1;
  }

  const available = listSources();
  const selected =
    options.source === "all" ? available : available.filter((item) => item.id === options.source);
  if (selected.length === 0) {
    console.error(`未知数据源：${options.source}`);
    console.error(`可用数据源：${available.map((item) => item.id).join("、")}`);
    return 1;
  }

  const attempted = [];
  const skipped = [];
  for (const info of selected) {
    const source = getSource(info.id);
    if (!source.implemented) {
      skipped.push({ info, reasons: source.describeMissingConfig() });
      continue;
    }
    if (!source.isConfigured()) {
      skipped.push({ info, reasons: source.describeMissingConfig() });
      continue;
    }
    attempted.push(source);
  }

  if (skipped.length > 0) {
    for (const item of skipped) {
      console.warn(`[跳过] ${item.info.label}（${item.info.id}）`);
      for (const reason of item.reasons) console.warn(`       - ${reason}`);
    }
  }

  if (attempted.length === 0) {
    console.error("\n没有可用的数据源凭据，未写入快照。");
    return 2;
  }

  const snapshot = {
    schemaVersion: 1,
    captureDate: date,
    capturedAt: new Date().toISOString(),
    sources: {}
  };
  let failures = 0;

  for (const source of attempted) {
    process.stdout.write(`[抓取] ${source.label} ... `);
    try {
      const result = await source.fetchSnapshot();
      snapshot.sources[source.id] = result;
      const counts = Object.entries(result.data)
        .map(([key, rows]) => `${key}=${rows.length}`)
        .join(" ");
      console.log(`完成（${counts}）`);
      if (result.errors.length > 0) {
        for (const error of result.errors) {
          console.warn(`       ! ${error.method}: ${error.message}`);
        }
      }
    } catch (error) {
      failures += 1;
      console.log("失败");
      // 兜底脱敏：即使上游错误信息回显了 key，也不会出现在终端与快照文件里。
      const apiKey = source.getConfig ? source.getConfig().apiKey : "";
      const message = String(error.message || error).split(apiKey).join("[redacted]");
      console.error(`       ${message}`);
      snapshot.sources[source.id] = {
        source: source.id,
        siteUrl: source.getConfig ? source.getConfig().siteUrl : "",
        data: { daily: [], queries: [], pages: [], crawlStats: [], crawlIssues: [] },
        errors: [{ endpoint: "all", method: "", message }]
      };
    }
  }

  fs.mkdirSync(options.outDir, { recursive: true });
  const outFile = path.join(options.outDir, `${date}.json`);
  fs.writeFileSync(outFile, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
  const shown = path.relative(ROOT, outFile);
  console.log(`\n快照已写入：${shown.startsWith("..") ? outFile : shown}`);

  if (failures === attempted.length) return 1;

  const sourceCount = Object.keys(snapshot.sources).length;
  console.log(`下一步：node scripts/analyze-traffic.js（或用 npm run traffic:report 一次性抓取并分析）`);
  return sourceCount > 0 ? 0 : 1;
}

main()
  .then((code) => process.exit(code))
  .catch((error) => {
    console.error(error.stack || error.message);
    process.exit(1);
  });
