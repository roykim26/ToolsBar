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
const rulesSource = fs.readFileSync(path.join(root, "src", "services", "diagnosticRules.js"), "utf8");
const topicPages = [
  ["domain-dns", "/topics/domain-dns", "按问题开始"],
  ["developer-debug", "/topics/developer-debug", "按问题开始"],
  ["website-operations", "/topics/website-operations", "按阶段开始"]
];
const dnsPageSource = fs.readFileSync(path.join(root, "public", "dns-lookup.html"), "utf8");
const postcodePageSource = fs.readFileSync(path.join(root, "public", "postcode-lookup.html"), "utf8");
const homeSource = fs.readFileSync(path.join(root, "public", "index.html"), "utf8");
const homeRendererSource = fs.readFileSync(path.join(root, "src", "services", "homeSeoRenderer.js"), "utf8");
const serverSource = fs.readFileSync(path.join(root, "server.js"), "utf8");
const pageEnhancerSource = fs.readFileSync(path.join(root, "src", "services", "pageEnhancer.js"), "utf8");
const sitemapSource = fs.readFileSync(path.join(root, "scripts", "generate-sitemap.js"), "utf8");

assert(fs.existsSync(runtimePath), "Missing public/assets/tool-runtime.js.");
assert(fs.existsSync(formatterWorkerPath), "Missing formatter Web Worker.");
assert(fs.existsSync(formatterUtilsPath), "Missing formatter shared utilities.");
assert(appSource.includes("const TOOL_GROUPS = window.TOOL_GROUPS || [];"), "Client tool catalog must come from the server-injected catalog.");
assert(runtimeSource.includes('["_trackEvent", "tool_query", status, toolSlug, 1]'), "Query events must use the shared Baidu event schema.");
assert(runtimeSource.includes("runQuery"), "Tool runtime must expose query outcome tracking.");
for (const action of ["tool_view", "tool_submit", "tool_success", "tool_error", "result_copy", "related_tool_click", "second_tool_use", "diagnostic_start", "diagnostic_complete", "article_from_tool", "tool_from_article"]) {
  assert(runtimeSource.includes(`\"${action}\"`), `Canonical ${action} tracking is missing.`);
}
assert(runtimeSource.includes("tHubFirstSuccessfulTool") && runtimeSource.includes("tHubSecondToolTracked"), "Anonymous second-tool session tracking is missing.");
assert(runtimeSource.includes("sessionStorage"), "Usage funnel tracking must use session-scoped storage.");
assert(appSource.includes('trackToolEvent("tool_submit", "ip_lookup")'), "IP submit tracking is missing.");
assert(appSource.includes('trackToolEvent("tool_submit", "domain_lookup")'), "Domain submit tracking is missing.");
assert(dnsPageSource.includes('<option value="ALL">全部常见记录</option>') && dnsPageSource.includes("dnsMailPolicy"), "DNS batch record view is missing.");
assert(serverSource.includes("DNS_LOOKUP_TIMEOUT_MS") && serverSource.includes("DNS_CACHE_TTL_MS") && serverSource.includes("lookupDnsBundle"), "DNS timeout/cache/batch implementation is missing.");
assert(serverSource.includes("mailPolicy") && serverSource.includes("explainTxtRecord"), "SPF/DMARC explanation is missing.");
assert(appSource.includes('trackQueryEvent("success", "ip_lookup")'), "IP query success tracking is missing.");
assert(appSource.includes('trackQueryEvent("success", "dns_lookup")'), "DNS query success tracking is missing.");
assert(appSource.includes('trackQueryEvent("success", "domain_lookup")'), "Domain query success tracking is missing.");
assert(appSource.includes('trackQueryEvent("success", "postcode_lookup")'), "Postcode query success tracking is missing.");
assert(appSource.includes("hasConsistentPostcodeProvince") && appSource.includes("prefix.province === record.province"), "Postcode province-prefix consistency filter is missing.");
assert(appSource.includes("formatPostcodeCodeMatchType(record.type") && appSource.includes('const matchType = isExactCode ? "邮编完全命中" : "邮编前缀"'), "Postcode code matches must preserve the source match type.");
assert(appSource.includes("共找到 ${results.length} 条候选") && appSource.includes("结果涉及多个省份"), "Postcode result count or same-name area guidance is missing.");
assert(postcodePageSource.includes('id="postcodeDataCoverage"') && postcodePageSource.includes('id="postcodeDataGeneratedAt"'), "Postcode source coverage metadata is missing.");
assert(postcodePageSource.includes("province-city-china 8.5.8") && postcodePageSource.includes("不是官方实时邮政库"), "Postcode source or capability disclosure is missing.");
assert(postcodePageSource.includes("不解析街道、路名或门牌号"), "Postcode street-address limitation is missing.");
assert(httpHeadersSource.includes('runtime.runQuery("inspect_headers"'), "HTTP Headers query tracking is missing.");
assert(httpStatusSource.includes('runtime.trackQueryEvent("success", "status_lookup")'), "HTTP status query tracking is missing.");
assert(sslCertificateSource.includes('runtime.runQuery("inspect_ssl"'), "SSL certificate query tracking is missing.");
assert(homeSource.includes("网站综合诊断") && homeSource.includes('data-home-entry="site-check"'), "Homepage must prioritize the network diagnostic entry.");
assert(!homeRendererSource.includes("home-seo-topical-hub") && !homeRendererSource.includes("home-code-spotlight"), "The duplicated homepage tool blocks must stay removed after the HOME-03 consolidation.");
assert(appSource.includes('"home_entry"') && appSource.includes('"toolsbar:home-entry"'), "Homepage core-entry CTR tracking is missing.");
assert(rulesSource.includes("evaluateHttpFindings") && rulesSource.includes("evaluateSslFindings"), "HTTP/SSL rules must be shared with site diagnostics.");
assert(httpHeadersSource.includes("diagnosticFindings") && sslCertificateSource.includes("diagnosticFindings"), "HTTP/SSL pages must render structured diagnostic findings.");
assert(sitemapSource.includes("getLastModified(route)") && !sitemapSource.includes("fs.statSync(filePath).mtime"), "Sitemap lastmod must use content dates instead of file mtime.");
assert(pageEnhancerSource.includes("enhanceSocialMetadata") && pageEnhancerSource.includes('property=\"og:title\"') && pageEnhancerSource.includes('name=\"twitter:card\"'), "Shared social metadata enhancement is missing.");
for (const [slug, route, workflowLabel] of topicPages) {
  const topicSource = fs.readFileSync(path.join(root, "public", "topics", `${slug}.html`), "utf8");
  assert(topicSource.includes('"@type":"CollectionPage"') && topicSource.includes('"@type":"BreadcrumbList"'), `${slug} topic schema is missing.`);
  assert(topicSource.includes(workflowLabel) && topicSource.includes("topic-step-grid"), `${slug} topic workflow path is missing.`);
  assert(topicSource.includes(`{{SITE_ORIGIN}}${route}`), `${slug} topic canonical/schema route is missing.`);
}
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
