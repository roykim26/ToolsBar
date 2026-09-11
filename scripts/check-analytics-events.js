const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const { ANALYTICS_METRICS, ANONYMOUS_SESSION } = require("../src/config/analyticsMetrics");

const root = path.join(__dirname, "..");
const runtimeSource = fs.readFileSync(path.join(root, "public", "assets", "tool-runtime.js"), "utf8");
const siteCheckSource = fs.readFileSync(path.join(root, "public", "assets", "site-check.js"), "utf8");
const privacySource = fs.readFileSync(path.join(root, "public", "privacy.html"), "utf8");

checkDiagnosticLifecycle();
checkAnonymousSecondToolTransition();
checkPayloadPrivacy();
checkMetricDefinitions();
checkIntegrationSources();
console.log("Analytics event checks passed: lifecycle deduplication, five metrics, anonymous session boundary, and input privacy.");

function checkDiagnosticLifecycle() {
  const page = bootRuntime("/tools/site-check");
  const runtime = page.window.ToolsBar.initTool({ slug: "site-check" });
  const first = runtime.startDiagnostic("site_check");
  const duplicate = runtime.startDiagnostic("site_check");
  assert.equal(first, duplicate, "Repeated active diagnostics must share one lifecycle.");
  assert.equal(events(page, "diagnostic_start").length, 1, "An active diagnostic must emit one start event.");
  assert.equal(first.complete("partial"), true);
  assert.equal(first.complete("complete"), false, "A diagnostic lifecycle must emit only one terminal event.");

  const partial = events(page, "diagnostic_complete");
  assert.equal(partial.length, 1);
  assert.equal(partial[0].operation, "partial");
  assert.equal(partial[0].status, "partial");

  const next = runtime.startDiagnostic("site_check");
  assert.notEqual(next, first, "A completed diagnostic must allow a new lifecycle.");
  next.complete("error", "TimeoutError");
  const terminal = events(page, "diagnostic_complete");
  assert.deepEqual(terminal.map((event) => event.status), ["partial", "error"]);
  assert.equal(terminal[1].errorType, "TimeoutError");
}

function checkAnonymousSecondToolTransition() {
  const storage = new Map();
const ipPage = bootRuntime("/tools/ip-lookup", storage);
  ipPage.window.ToolsBar.initTool({ slug: "ip-lookup" }).trackQueryEvent("success", "ip_lookup");

  const domainPage = bootRuntime("/tools/domain-lookup", storage);
  const domainRuntime = domainPage.window.ToolsBar.initTool({ slug: "domain-lookup" });
  domainRuntime.trackQueryEvent("success", "domain_lookup");
  domainRuntime.trackQueryEvent("success", "domain_lookup");
  const transitions = events(domainPage, "second_tool_use");
  assert.equal(transitions.length, 1, "The second-tool transition must be emitted once per tab session.");
assert.equal(transitions[0].operation, "ip-lookup_to_domain-lookup");

const ipSource = fs.readFileSync(path.join(root, "public", "assets", "app.js"), "utf8");
for (const action of ["ip_page_view", "current_ip_loaded", "current_ip_error", "ip_query_submit", "ip_query_success", "ip_query_error", "ip_result_copy", "ip_next_action_click", "ip_to_domain_click", "ip_to_site_check_click", "ip_article_click"]) {
  assert(ipSource.includes(`\"${action}\"`), `IP analytics action is missing: ${action}`);
}
}

function checkPayloadPrivacy() {
  const page = bootRuntime("/tools/ip-lookup");
  const runtime = page.window.ToolsBar.initTool({ slug: "ip-lookup" });
  runtime.track("tool_success", {
    operation: "ip_lookup",
    status: "complete",
    input: "203.0.113.7",
    domain: "private.example",
    url: "https://private.example/path",
    token: "secret-token"
  });
  const payload = events(page, "tool_success").at(-1);
  assert.deepEqual(Object.keys(payload).sort(), ["action", "operation", "status", "tool"]);
  const serialized = JSON.stringify({ events: page.dispatched, baidu: page.window._hmt });
  for (const secret of ["203.0.113.7", "private.example", "secret-token"]) {
    assert.equal(serialized.includes(secret), false, `Analytics payload leaked prohibited input: ${secret}`);
  }
}

function checkMetricDefinitions() {
  assert.deepEqual(Object.keys(ANALYTICS_METRICS), [
    "ipCurrentIpLoadSuccessRate",
    "ipQuerySuccessRate",
    "ipNextActionRate",
    "domainToSiteCheckCtr",
    "ipToSecondToolCtr",
    "diagnosticCompletion"
  ]);
  for (const [name, metric] of Object.entries(ANALYTICS_METRICS)) {
    assert(metric.numerator && metric.denominator, `${name} must define a numerator and denominator.`);
  }
  assert.equal(ANALYTICS_METRICS.ipToSecondToolCtr.numerator.operationPrefix, "ip-lookup_to_");
  assert.deepEqual(ANALYTICS_METRICS.diagnosticCompletion.terminalStatuses, ["complete", "partial", "error"]);
  assert.equal(ANONYMOUS_SESSION.scope, "browser-tab");
  assert.equal(ANONYMOUS_SESSION.storage, "sessionStorage");
  assert.equal(ANONYMOUS_SESSION.persistentId, false);
  assert.equal(ANONYMOUS_SESSION.collectsUserInput, false);
}

function checkIntegrationSources() {
  assert(siteCheckSource.includes("if (diagnosticRunning) return;"), "Site Check repeated-submit guard is missing.");
  assert(siteCheckSource.includes('runtime.startDiagnostic("site_check")'), "Site Check diagnostic start event is missing.");
  assert(siteCheckSource.includes('lifecycle.complete(data.status === "complete" ? "complete" : "partial")'), "Site Check completion/partial classification is missing.");
  assert(siteCheckSource.includes('lifecycle.complete("error"'), "Site Check error classification is missing.");
  assert(privacySource.includes("sessionStorage") && privacySource.includes("不创建持久用户标识"), "Anonymous session boundary is missing from the privacy policy.");
  for (const prohibited of ["IP、域名、URL、文本、Token", "生成结果内容"]) {
    assert(privacySource.includes(prohibited), `Privacy policy is missing the prohibited payload disclosure: ${prohibited}`);
  }
}

function bootRuntime(pathname, storage = new Map()) {
  const dispatched = [];
  const listeners = new Map();
  const window = {
    location: { pathname, origin: "https://toolsbar.cn" },
    _hmt: [],
    dispatchEvent(event) { dispatched.push(event.detail); }
  };
  const document = {
    readyState: "complete",
    activeElement: null,
    addEventListener(type, listener) { listeners.set(type, listener); }
  };
  const sessionStorage = {
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) { storage.set(key, String(value)); }
  };
  class CustomEvent {
    constructor(type, options) { this.type = type; this.detail = options.detail; }
  }
  vm.runInNewContext(runtimeSource, { window, document, sessionStorage, CustomEvent, URL });
  return { window, document, dispatched, listeners, storage };
}

function events(page, action) {
  return page.dispatched.filter((event) => event.action === action);
}
