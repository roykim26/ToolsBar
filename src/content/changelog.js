/**
 * 首页「近期新增与优化」卡片的内容源。
 *
 * 背景：这块卡片原先写死在 public/index.html 里，既没有数据源也没有生成脚本，
 * 所以 2026-07 之后长期停更。本文件把它拆成「人工条目 + 自动派生」两层：
 *
 *   1. changelogEntries —— 人工条目。只承载没有结构化载体的事件：改样式、调交互、
 *      改文案这类「优化」。发布批里如果有这类改动，在数组里加一条即可。
 *   2. getRecentUpdates() —— 自动派生「新增」事件：
 *        工具   src/config/toolsSeo.js 的 TOOL_ADDED_DATES
 *        文章   articles.publishedAt
 *        测评   reviews / compares 的 updatedAt
 *        精选   rankings.updatedAt
 *
 * 每个 kind 只取最新一条，保证卡片是「新增工具 / 新增测评 / 新增指南 / 优化」的混合，
 * 而不是被同一天批量入库的内容刷屏；再按日期倒序取前 N 条（默认 3）。
 *
 * 契约：
 *   date    必填，YYYY-MM 或 YYYY-MM-DD。排序按字符串比较，因此月份级条目会排在
 *           同月的日期级条目之前；写 YYYY-MM 只用于「只知道到月份」的历史事件。
 *   kind    必填，取值见 KIND_ORDER
 *   title   必填，卡片上的短标题
 *   summary 必填，一句话说明改了什么
 */
const { articles } = require("./articles");
const { reviews } = require("./reviews");
const { compares } = require("./compare");
const { rankings } = require("./rankings");
const { toolsSeo, toolAddedDates } = require("../config/toolsSeo");

const DISPLAY_LIMIT = 3;

// 同日期时的展示优先级，用于让月份级条目稳定排序，避免每次发布顺序漂移。
const KIND_ORDER = ["tool", "review", "guide", "optimize"];

const KIND_TITLES = {
  tool: "新增工具",
  guide: "新增使用指南"
};

// 2026-07 的两条「新增工具」已由 TOOL_ADDED_DATES 自动派生，此处不再手写，避免重复。
const changelogEntries = [
  { date: "2026-07", kind: "optimize", title: "优化首页与移动端体验", summary: "加强工具搜索、分类筛选和常用入口展示。" },
  { date: "2026-10-25", kind: "optimize", title: "优化域名查询页", summary: "新增 CNAME 服务商速查表、结果解读与 10 条常见问题。" }
];

function getRecentUpdates(limit = DISPLAY_LIMIT) {
  const candidates = [
    ...changelogEntries,
    ...deriveToolUpdates(),
    deriveContentUpdate({ items: articles, dateField: "publishedAt", kind: "guide", title: KIND_TITLES.guide, toLabel: (item) => shortTitle(item.title) }),
    deriveContentUpdate({ items: reviews, dateField: "updatedAt", kind: "review", title: "新增测评", toLabel: (item) => shortTitle(item.title) }),
    deriveContentUpdate({ items: compares, dateField: "updatedAt", kind: "review", title: "新增横向对比", toLabel: (item) => shortTitle(item.title) }),
    deriveContentUpdate({ items: rankings, dateField: "updatedAt", kind: "review", title: "更新分类精选", toLabel: (item) => item.label })
  ].filter(Boolean);

  const newestByKind = new Map();
  for (const item of candidates) {
    const current = newestByKind.get(item.kind);
    if (!current || item.date > current.date) {
      newestByKind.set(item.kind, item);
    }
  }

  return Array.from(newestByKind.values())
    .sort((left, right) => (right.date.localeCompare(left.date)) || (KIND_ORDER.indexOf(left.kind) - KIND_ORDER.indexOf(right.kind)))
    .slice(0, limit);
}

/**
 * 首页 lastmod。首页包含「近期新增与优化」自动区块，内容随全站最新内容变动，
 * 因此不能写死。月份级条目按当月 1 日参与比较，保证 lastmod 始终是合法的 YYYY-MM-DD。
 */
function getHomeUpdatedAt() {
  const dates = getRecentUpdates(Number.MAX_SAFE_INTEGER).map((item) => normalizeDate(item.date));
  return dates.length ? dates.reduce((left, right) => (right > left ? right : left)) : null;
}

function normalizeDate(date) {
  return date.length === 7 ? `${date}-01` : date;
}

function deriveToolUpdates() {
  // 按月份归并，让一批同时上线的工具显示成一条，而不是占满整个卡片；
  // 顺序沿用 toolsSeo 里 TOOL_ADDED_DATES 的登记顺序，保证摘要是可预期的。
  const byMonth = new Map();
  for (const [slug, addedAt] of Object.entries(toolAddedDates)) {
    const tool = toolsSeo.find((item) => item.slug === slug);
    if (!tool) continue;
    const month = addedAt.slice(0, 7);
    if (!byMonth.has(month)) byMonth.set(month, []);
    byMonth.get(month).push(tool.seo.h1);
  }

  return Array.from(byMonth, ([month, names]) => ({
    date: month,
    kind: "tool",
    title: KIND_TITLES.tool,
    summary: names.length > 3 ? `${names.slice(0, 3).join("、")}等 ${names.length} 款` : names.join("、")
  }));
}

function deriveContentUpdate({ items, dateField, kind, title, toLabel }) {
  const newest = items.reduce((best, item) => (!best || item[dateField] > best[dateField] ? item : best), null);
  if (!newest) return null;

  return { date: newest[dateField], kind, title, summary: toLabel(newest) };
}

// 卡片宽度有限，取标题里第一个分隔符之前的部分，避免整句长标题撑破布局。
function shortTitle(title) {
  return String(title).split(/[：:｜|]/)[0].trim();
}

module.exports = { getRecentUpdates, getHomeUpdatedAt };
