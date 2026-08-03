const fs = require("node:fs");
const path = require("node:path");

const { toolsSeo, getToolCatalogForClient } = require("../src/config/toolsSeo");
const { publicRoutes } = require("../src/config/publicRoutes");
const { siteConfig, renderTemplate } = require("../src/config/siteConfig");
const { enhancePageHtml } = require("../src/services/pageEnhancer");
const { buildToolFiles } = require("./create-tool");

const root = path.join(__dirname, "..");
const appSource = fs.readFileSync(path.join(root, "public", "assets", "app.js"), "utf8");
const runtimePath = path.join(root, "public", "assets", "tool-runtime.js");
const formatterControllerPath = path.join(root, "public", "assets", "code-formatter.js");
const formatterWorkerPath = path.join(root, "public", "assets", "code-formatter-worker.js");
const formatterUtilsPath = path.join(root, "public", "assets", "code-formatter-utils.js");
const formatterPagePath = path.join(root, "public", "code-formatter.html");
const catalog = getToolCatalogForClient();
const catalogTools = catalog.flatMap((category) => category.items);
const formatterTools = toolsSeo.filter((tool) => tool.formatter);
const runtimeSource = fs.readFileSync(runtimePath, "utf8");
const httpHeadersSource = fs.readFileSync(path.join(root, "public", "assets", "http-headers.js"), "utf8");
const httpStatusSource = fs.readFileSync(path.join(root, "public", "assets", "http-status-code.js"), "utf8");
const sslCertificateSource = fs.readFileSync(path.join(root, "public", "assets", "ssl-certificate.js"), "utf8");

assert(fs.existsSync(runtimePath), "Missing public/assets/tool-runtime.js.");
assert(fs.existsSync(formatterWorkerPath), "Missing formatter Web Worker.");
assert(fs.existsSync(formatterUtilsPath), "Missing formatter shared utilities.");
assert(appSource.includes("const TOOL_GROUPS = window.TOOL_GROUPS || [];"), "Client tool catalog must come from the server-injected catalog.");
assert(runtimeSource.includes('["_trackEvent", "tool_query", status, toolSlug, 1]'), "Query events must use the shared Baidu event schema.");
assert(runtimeSource.includes("runQuery"), "Tool runtime must expose query outcome tracking.");
assert(appSource.includes('trackQueryEvent("success", "ip_lookup")'), "IP query success tracking is missing.");
assert(appSource.includes('trackQueryEvent("success", "dns_lookup")'), "DNS query success tracking is missing.");
assert(appSource.includes('trackQueryEvent("success", "domain_lookup")'), "Domain query success tracking is missing.");
assert(appSource.includes('trackQueryEvent("success", "postcode_lookup")'), "Postcode query success tracking is missing.");
assert(httpHeadersSource.includes('runtime.runQuery("inspect_headers"'), "HTTP Headers query tracking is missing.");
assert(httpStatusSource.includes('runtime.trackQueryEvent("success", "status_lookup")'), "HTTP status query tracking is missing.");
assert(sslCertificateSource.includes('runtime.runQuery("inspect_ssl"'), "SSL certificate query tracking is missing.");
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

const formatterController = fs.readFileSync(formatterControllerPath, "utf8");
const formatterWorker = fs.readFileSync(formatterWorkerPath, "utf8");
const formatterPage = fs.readFileSync(formatterPagePath, "utf8");
assert(formatterController.includes("dropZone.addEventListener(\"drop\""), "Formatter drag-and-drop import is missing.");
assert(formatterController.includes("localStorage.getItem"), "Formatter draft restoration is missing.");
assert(formatterController.includes("selectErrorLine"), "Formatter error line selection is missing.");
assert(formatterController.includes("resolveLayout"), "Formatter layout preference handling is missing.");
assert(formatterController.includes("new Blob([output.value]"), "Formatter download must use the exact editor output.");
assert(formatterController.includes("navigator.clipboard.writeText(output.value)"), "Formatter copy must use the exact editor output.");
assert(formatterController.includes("window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000)"), "Formatter download URL must not be revoked before the browser receives it.");
assert(formatterWorker.includes("self.addEventListener(\"message\""), "Large formatting work must run in a Web Worker.");
assert(formatterPage.includes("formatterLayoutSide") && formatterPage.includes("formatterLayoutStack"), "Formatter layout controls are missing.");

const renderedAssets = renderTemplate('<link rel="stylesheet" href="/assets/styles.css?v=legacy"><script src="/assets/app.js?v=legacy"></script><script src="/assets/code-formatter.js"></script>');
assert(/\/assets\/styles\.css\?v=.+-[a-f0-9]{12}/.test(renderedAssets), "Stylesheet cache key must include a content fingerprint.");
assert(/\/assets\/app\.js\?v=.+-[a-f0-9]{12}/.test(renderedAssets), "Main script cache key must include a content fingerprint.");
assert(renderedAssets.includes(`/assets/code-formatter.js?v=${siteConfig.scriptsVersion}`), "Bare local scripts must receive the shared cache key.");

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
