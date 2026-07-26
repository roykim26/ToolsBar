const fs = require("node:fs");
const path = require("node:path");

const { toolsSeo, getToolCatalogForClient } = require("../src/config/toolsSeo");
const { publicRoutes } = require("../src/config/publicRoutes");
const { enhancePageHtml } = require("../src/services/pageEnhancer");
const { buildToolFiles } = require("./create-tool");

const root = path.join(__dirname, "..");
const appSource = fs.readFileSync(path.join(root, "public", "assets", "app.js"), "utf8");
const runtimePath = path.join(root, "public", "assets", "tool-runtime.js");
const catalog = getToolCatalogForClient();
const catalogTools = catalog.flatMap((category) => category.items);
const formatterTools = toolsSeo.filter((tool) => tool.formatter);

assert(fs.existsSync(runtimePath), "Missing public/assets/tool-runtime.js.");
assert(appSource.includes("const TOOL_GROUPS = window.TOOL_GROUPS || [];"), "Client tool catalog must come from the server-injected catalog.");
assert(!appSource.includes('title: "开发调试"'), "Manual client tool catalog still exists in app.js.");
assert(catalogTools.length === toolsSeo.length, "Client catalog and enabled tool count differ.");
assert(formatterTools.length === 4, `Expected 4 formatter tools, found ${formatterTools.length}.`);

for (const tool of toolsSeo) {
  assert(publicRoutes.get(tool.route) === tool.page, `Route is not derived correctly for ${tool.slug}.`);
  assert(fs.existsSync(path.join(root, "public", tool.page)), `Missing page for ${tool.slug}: public/${tool.page}.`);
  assert(catalogTools.some((item) => item.href === tool.route), `Client catalog is missing ${tool.slug}.`);
}

for (const tool of formatterTools) {
  assert(tool.page === "code-formatter.html", `${tool.slug} must use the shared formatter page.`);
  assert(tool.formatter.language && tool.formatter.fileExtension && tool.formatter.sample, `Incomplete formatter config for ${tool.slug}.`);
}

const sampleHtml = '<!doctype html><html><head></head><body></body></html>';
const enhanced = enhancePageHtml(sampleHtml, toolsSeo[0].route);
assert(enhanced.includes("window.TOOL_GROUPS="), "Tool catalog was not injected.");
assert(enhanced.includes("/assets/tool-runtime.js"), "Tool runtime was not injected.");

const formatterEnhanced = enhancePageHtml(sampleHtml, formatterTools[0].route);
assert(formatterEnhanced.includes("window.TOOL_PAGE_CONFIG="), "Formatter page config was not injected.");
assert(formatterEnhanced.includes(formatterTools[0].formatter.sample.replaceAll("<", "\\u003c")), "Formatter sample config was not injected safely.");

const scaffold = buildToolFiles({
  slug: "sample-tool",
  name: "示例工具",
  category: "developer",
  description: "用于验证工具脚手架。"
});
assert(scaffold.html.includes("/tools/sample-tool"), "Scaffold canonical route is incorrect.");
assert(scaffold.html.includes("© {{COPYRIGHT_YEAR}} {{SITE_NAME}}"), "Scaffold footer is incomplete.");
assert(scaffold.script.includes('initTool({ slug: "sample-tool" })'), "Scaffold does not use the common tool runtime.");
assert(scaffold.draft.enabled === false, "New tool drafts must be disabled by default.");

console.log(`Tool platform check passed: ${toolsSeo.length} enabled tools across ${catalog.length} categories.`);

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
