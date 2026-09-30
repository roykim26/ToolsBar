const fs = require("node:fs");
const path = require("node:path");

const { productKeyOverrides } = require("../src/config/productKeyOverrides");

// 把飞书电子表格《云厂商推广产品信息汇总表》的 4 个子表 dump 归一化为产品底库。
// 用法：node scripts/build-products.js <dump 目录>
// dump 目录需含 aliyun.json / tencent-cn.json / tencent-intl.json / overview.json，
// 均由 `lark-cli sheets +cells-get ... --output-path` 落盘。

const SOURCE_URL = "https://my.feishu.cn/sheets/EsOWsLLm3hhxcntO12zcso25nSf";
const EXPECTED_TOTAL = 513;
const OUTPUT_PATH = path.join(__dirname, "..", "src", "content", "products.js");

// 每个产品表的列位（0 基下标）与来源子表名。
const PRODUCT_SHEETS = [
  {
    vendor: "aliyun",
    file: "aliyun.json",
    sheet: "阿里云·云大使返利产品",
    cols: { seq: 0, rebateType: 1, rebateRaw: 2, category: 3, name: 4, url: 6 }
  },
  {
    vendor: "tencent-cn",
    file: "tencent-cn.json",
    sheet: "腾讯云CPS·国内站返佣产品",
    cols: { seq: 0, name: 1, condition: 2, rebateRaw: 3, url: 4 }
  },
  {
    vendor: "tencent-intl",
    file: "tencent-intl.json",
    sheet: "腾讯云CPS·国际站返佣产品",
    cols: { seq: 0, name: 1, condition: 2, rebateRaw: 3, url: 4 }
  }
];

const inputDir = process.argv[2];
if (!inputDir) {
  console.error("用法：node scripts/build-products.js <dump 目录>");
  process.exit(1);
}

function readDump(file) {
  const raw = JSON.parse(fs.readFileSync(path.join(inputDir, file), "utf8"));
  // --output-path 落盘的是 data 载荷本身；重定向 stdout 拿到的是 { ok, data } 外层，两者都兼容。
  const payload = raw.data || raw;
  if (!payload || !Array.isArray(payload.ranges) || payload.ranges.length === 0) {
    throw new Error(`${file} 不是有效的 +cells-get dump（缺少 ranges）`);
  }
  const range = payload.ranges[0];
  return { cells: range.cells || [] };
}

function cellText(row, index) {
  const cell = row && row[index];
  if (!cell || cell.value === undefined || cell.value === null) return "";
  return String(cell.value);
}

function isBlankRow(row) {
  return !Array.isArray(row) || row.every((cell) => !cell || cell.value === undefined || cell.value === null || String(cell.value).trim() === "");
}

// 统一类别写法：去空白（含换行），并去掉结尾的「产品」，让总览的「Agent-A类产品」能对上明细的「Agent-A类」。
function normalizeCategory(value) {
  return String(value || "").replace(/\s+/g, "").replace(/产品$/, "");
}

// 只有形如「10%」「30％」的单一比例才归一化为数值；区间与说明文本一律返回 null（不编造）。
function parsePercent(value) {
  const match = String(value || "").trim().match(/^(\d+(?:\.\d+)?)[%％]$/);
  return match ? Number(match[1]) : null;
}

// 返利规则总览：取「返利类别 -> 返利比例」的对照关系（标题行与星级说明行的比例列不是百分比，会被自动跳过）。
function buildOverviewMap(overviewDump) {
  const map = new Map();
  for (const row of overviewDump.cells) {
    const category = normalizeCategory(cellText(row, 0));
    const rate = parsePercent(cellText(row, 1));
    if (category && rate !== null && !map.has(category)) {
      map.set(category, rate);
    }
  }
  return map;
}

// 阿里云明细的返利比例：优先用「返利类别」回连总览，回连不到再退回本行原始文本。
function resolveAliyunRate(overviewMap, rebateType, rebateRaw) {
  const mapped = overviewMap.get(normalizeCategory(rebateType));
  if (mapped !== undefined) return mapped;
  return parsePercent(rebateRaw);
}

// key 命名：{vendor}_{slug}；slug 取产品名中的 ASCII 字母数字并转小写，不足 2 字符回退为 item{序号}。
function buildSlug(name, seq) {
  const ascii = (String(name).match(/[A-Za-z0-9]/g) || []).join("").toLowerCase();
  if (ascii.length >= 2) return ascii;
  return `item${String(seq).trim() || "0"}`;
}

// 冲突时按处理顺序追加 -2、-3，保证同一输入结果可复现。
function createKeyAllocator() {
  const used = new Map();
  return (base) => {
    const count = used.get(base) || 0;
    used.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
}

function buildRecords() {
  const overviewMap = buildOverviewMap(readDump("overview.json"));
  const allocate = createKeyAllocator();
  const records = [];
  const fallbackNames = [];
  const overrideHits = new Map();

  for (const sheet of PRODUCT_SHEETS) {
    const dump = readDump(sheet.file);
    const { cols } = sheet;
    for (let i = 1; i < dump.cells.length; i++) {
      const row = dump.cells[i];
      if (isBlankRow(row)) continue;

      const name = cellText(row, cols.name).trim();
      const officialUrl = cellText(row, cols.url).trim();
      const rebateRaw = cellText(row, cols.rebateRaw).trim();
      const seq = cellText(row, cols.seq).trim();
      const overrideKey = `${sheet.vendor}|${name}|${officialUrl}`;
      const override = productKeyOverrides[overrideKey];
      if (override !== undefined) overrideHits.set(overrideKey, (overrideHits.get(overrideKey) || 0) + 1);

      const slug = override !== undefined ? override : buildSlug(name, seq);
      if (override === undefined && slug.startsWith("item")) fallbackNames.push(`${sheet.vendor}:${seq}:${name}`);

      const isAliyun = sheet.vendor === "aliyun";
      records.push({
        key: allocate(`${sheet.vendor}_${slug}`),
        vendor: sheet.vendor,
        name,
        category: isAliyun ? cellText(row, cols.category).replace(/\s+/g, "") : "未分类",
        officialUrl,
        internal: {
          rebateRate: isAliyun
            ? resolveAliyunRate(overviewMap, cellText(row, cols.rebateType), rebateRaw)
            : parsePercent(rebateRaw),
          rebateRaw,
          rebateType: isAliyun ? cellText(row, cols.rebateType).trim() : null,
          condition: isAliyun ? null : cellText(row, cols.condition).trim(),
          sourceSheet: sheet.sheet
        }
      });
    }
  }

  return { records, fallbackNames, overrideHits };
}

// 覆盖表失效检查：每条配置都必须命中至少一条产品。
// 若产品名或官方链接被改动导致失配，key 会静默退回 itemN，因此在生成阶段直接失败。
function assertOverrides(overrideHits) {
  const missing = Object.keys(productKeyOverrides).filter((key) => !overrideHits.has(key));
  if (missing.length > 0) {
    console.error("生成失败，语义 key 覆盖表存在未命中的配置（产品名或链接已变）：");
    for (const key of missing) console.error(`  - ${key}`);
    process.exit(1);
  }
}

function isValidHttpsUrl(value) {
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function assertRecords(records) {
  const problems = [];
  if (records.length !== EXPECTED_TOTAL) {
    problems.push(`总条数 ${records.length} !== ${EXPECTED_TOTAL}`);
  }

  const seen = new Set();
  for (const record of records) {
    if (seen.has(record.key)) problems.push(`key 重复: ${record.key}`);
    seen.add(record.key);
    if (!isValidHttpsUrl(record.officialUrl)) {
      problems.push(`officialUrl 非法: ${record.vendor} ${record.key} -> ${JSON.stringify(record.officialUrl)}`);
    }
  }

  if (problems.length > 0) {
    console.error("生成失败，断言未通过：");
    for (const problem of problems) console.error(`  - ${problem}`);
    process.exit(1);
  }
}

function writeOutput(records) {
  const header = [
    "// 由 scripts/build-products.js 生成，请勿手工编辑。",
    "//",
    "// 数据来源：飞书电子表格《云厂商推广产品信息汇总表》（返利规则总览 + 阿里云·云大使返利产品 + 腾讯云 CPS·国内站/国际站返佣产品）",
    `// ${SOURCE_URL}`,
    "//",
    "// 字段说明：",
    "//   key / vendor / name / category / officialUrl 为可渲染字段；",
    "//   internal 为仅内部选品使用，绝不渲染到任何页面。",
    "//   internal.rebateRate 为归一化百分数（10 表示 10%），无法归一化为单一比例时为 null；",
    "//   internal.rebateRaw 保留原始单元格文本。",
    "// 可复现：相同输入两次运行输出字节级一致（不写入生成时间）。",
    ""
  ].join("\n");

  const body = JSON.stringify(records, null, 2);
  fs.writeFileSync(OUTPUT_PATH, `${header}\nconst products = ${body};\n\nmodule.exports = { products };\n`, "utf8");
}

const { records, fallbackNames, overrideHits } = buildRecords();
assertOverrides(overrideHits);
assertRecords(records);
writeOutput(records);

const byVendor = {};
for (const record of records) byVendor[record.vendor] = (byVendor[record.vendor] || 0) + 1;
const hosts = [...new Set(records.map((record) => new URL(record.officialUrl).hostname))].sort();
const unmappedAliyun = [...new Set(
  records
    .filter((record) => record.vendor === "aliyun" && record.internal.rebateRate === null)
    .map((record) => record.internal.rebateType)
)];

console.log(`已生成 ${records.length} 条 -> ${OUTPUT_PATH}`);
for (const [vendor, count] of Object.entries(byVendor)) console.log(`  ${vendor}: ${count}`);
console.log(`官方链接 hostname 去重（${hosts.length}）：${hosts.join(", ")}`);
console.log(`rebateRate 为 null：${records.filter((record) => record.internal.rebateRate === null).length} 条`);
console.log(`阿里云未映射到返利比例的类别：${unmappedAliyun.join("、") || "无"}`);
console.log(`slug 回退为 itemN 的产品：${fallbackNames.length} 条`);
console.log(`语义 key 覆盖：${overrideHits.size} 条配置，命中 ${[...overrideHits.values()].reduce((sum, count) => sum + count, 0)} 行产品`);