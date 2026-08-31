const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const { toolsSeo } = require("../src/config/toolsSeo");

const reportPath = path.join(__dirname, "..", "docs", "adsense", "toolsbar-opportunity-score-2026-08-31.md");
const report = fs.readFileSync(reportPath, "utf8");
const fullList = report.slice(report.indexOf("## 4. 全量 S/A/B/C 清单"), report.indexOf("## 5. 下一次重评门槛"));

assert(report.includes("实际曝光") && report.includes("平均排名") && report.includes("CTR 空间") && report.includes("搜索需求") && report.includes("产品相关度"), "Opportunity Score must retain all five required factors.");
assert(report.includes("原始摘要未提供起止日期") && report.includes("不得以 `0` 代替"), "Missing windows and missing values must remain explicit.");
assert(report.includes("B` 当前为空") && report.includes("C 表示证据不足、暂不分配增量资源"), "Empty B and the non-expansion meaning of C must be explicit.");

const listedRoutes = [...fullList.matchAll(/\| \d+ \| `([^`]+)` \|/g)].map((match) => match[1]);
const expectedRoutes = toolsSeo.map((tool) => tool.route);
assert.equal(listedRoutes.length, expectedRoutes.length, "The full list must contain every enabled tool exactly once.");
assert.equal(new Set(listedRoutes).size, listedRoutes.length, "The full list contains duplicate routes.");
assert.deepEqual([...listedRoutes].sort(), [...expectedRoutes].sort(), "The full list is out of sync with toolsSeo.");

for (const route of ["/tools/ip-lookup", "/tools/domain-lookup"]) {
  const row = fullList.split("\n").find((line) => line.includes(`\`${route}\``));
  assert(row && row.includes("| S |"), `${route} must remain S.`);
}
assert(/\| \d+ \| `\/tools\/postcode-lookup` \| A \|/.test(fullList), "Postcode must remain a confirmed A opportunity.");
for (const route of ["site-check", "dns-lookup", "ssl-certificate", "http-headers", "http-status-code"]) {
  const row = fullList.split("\n").find((line) => line.includes(`\`/tools/${route}\``));
  assert(row && row.includes("| A（验证） |"), `${route} must remain validation-only A while search data is missing.`);
}

const cRows = fullList.split("\n").filter((line) => /\| C \|/.test(line));
assert(cRows.length > 30, "The evidence-limited long tail must remain explicitly classified.");
assert(cRows.every((line) => line.includes("N/A") && line.includes("不扩张；收集数据")), "C rows must not turn missing data into fabricated scores or automatic expansion.");

console.log(`Opportunity Score checks passed: ${listedRoutes.length} tools covered, S/A protected, and evidence-limited tools gated.`);
