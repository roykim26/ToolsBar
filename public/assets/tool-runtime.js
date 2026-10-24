(function bootstrapToolRuntime() {
  "use strict";

  const allowedDetailKeys = new Set(["operation", "status", "errorType"]);
  const toolSlug = getToolSlug(window.location.pathname);
  let viewTracked = false;
  let firstSuccessfulTool = null;
  let secondToolTracked = false;
  const copyClicks = new WeakSet();
  const activeDiagnostics = new Map();

  function getToolSlug(pathname) {
    const normalizedPath = String(pathname || "");
    const match = normalizedPath.match(/^\/tools\/([a-z0-9-]+)\/?$/);
    if (match) return match[1];
    return /^\/ip(?:\/|$)/.test(normalizedPath) ? "ip-lookup" : "";
  }

  function sanitizeDetails(details) {
    const sanitized = {};
    for (const [key, value] of Object.entries(details || {})) {
      if (!allowedDetailKeys.has(key)) continue;
      if (!["string", "number", "boolean"].includes(typeof value)) continue;
      sanitized[key] = String(value).slice(0, 80);
    }
    return sanitized;
  }

  function track(action, details = {}) {
    if (!toolSlug || !/^[a-z][a-z0-9_]*$/.test(action)) return;

    const safeDetails = sanitizeDetails(details);
    const operation = safeDetails.operation || "";
    window._hmt = window._hmt || [];
    if (typeof window._hmt.push === "function") {
      window._hmt.push(["_trackEvent", "tool", action, toolSlug, operation]);
      if (action === "tool_submit") window._hmt.push(["_trackEvent", "tool_engagement", "tool_start", toolSlug, operation]);
      if (action === "tool_success") window._hmt.push(["_trackEvent", "tool_engagement", "tool_success", toolSlug, operation]);
      if (action === "tool_error") window._hmt.push(["_trackEvent", "tool_engagement", "tool_error", toolSlug, operation]);
    }
    window.dispatchEvent(new CustomEvent("toolsbar:tool-event", {
      detail: { tool: toolSlug, action, ...safeDetails }
    }));
  }

  function trackQueryEvent(status, operation = "lookup", options = {}) {
    if (!toolSlug || !["success", "error"].includes(status)) return;

    const safeDetails = sanitizeDetails({ operation, status });
    if (options.canonical !== false) {
      track(status === "success" ? "tool_success" : "tool_error", safeDetails);
      if (status === "success") recordSuccessfulTool();
    }
    window._hmt = window._hmt || [];
    if (typeof window._hmt.push === "function") {
      window._hmt.push(["_trackEvent", "tool_query", status, toolSlug, 1]);
    }
    window.dispatchEvent(new CustomEvent("toolsbar:query-event", {
      detail: { tool: toolSlug, status, ...safeDetails }
    }));
  }

  function trackView() {
    if (viewTracked || !toolSlug) return;
    viewTracked = true;
    track("tool_view");
  }

  function recordSuccessfulTool() {
    if (!toolSlug) return;
    try {
      firstSuccessfulTool = firstSuccessfulTool || sessionStorage.getItem("tHubFirstSuccessfulTool");
      secondToolTracked = secondToolTracked || sessionStorage.getItem("tHubSecondToolTracked") === "1";
      if (!firstSuccessfulTool) {
        sessionStorage.setItem("tHubFirstSuccessfulTool", toolSlug);
        firstSuccessfulTool = toolSlug;
        return;
      }
      if (!secondToolTracked && firstSuccessfulTool !== toolSlug) {
        track("second_tool_use", { operation: `${firstSuccessfulTool}_to_${toolSlug}` });
        sessionStorage.setItem("tHubSecondToolTracked", "1");
        secondToolTracked = true;
      }
    } catch (error) {
      // 隐私存储不可用时不影响工具功能或页面操作。
    }
  }

  function trackCrossContentNavigation(event) {
    const link = event.target.closest?.("a[href]");
    if (!link) return;
    const nextAction = String(link.dataset.nextAction || "");
    if (["ip-lookup", "domain-lookup"].includes(toolSlug) && /^[a-z0-9-]{1,40}$/.test(nextAction)) {
      track("related_tool_click", { operation: nextAction });
      return;
    }
    let target;
    try {
      target = new URL(link.href, window.location.origin);
    } catch (error) {
      return;
    }
    if (target.origin !== window.location.origin) return;
    const targetTool = getToolSlug(target.pathname);
    const targetArticle = target.pathname.match(/^\/articles\/([a-z0-9-]+)\/?$/)?.[1] || "";
    const currentArticle = window.location.pathname.match(/^\/articles\/([a-z0-9-]+)\/?$/)?.[1] || "";
    if (toolSlug && targetArticle) track("article_from_tool", { operation: targetArticle });
    if (currentArticle && targetTool) track("tool_from_article", { operation: targetTool });
    if (toolSlug && targetTool && targetTool !== toolSlug) track("related_tool_click", { operation: targetTool });
  }

  function trackCopyClick(event) {
    const button = event.target.closest?.("button");
    if (!button || !/copy/i.test(button.id || "")) return;
    copyClicks.add(button);
    track("result_copy", { operation: button.id });
  }

  function startDiagnostic(operation = "diagnostic") {
    const safeOperation = sanitizeDetails({ operation }).operation || "diagnostic";
    const active = activeDiagnostics.get(safeOperation);
    if (active) return active;

    let finished = false;
    const lifecycle = Object.freeze({
      complete(status = "complete", errorType = "") {
        if (finished) return false;
        if (!["complete", "partial", "error"].includes(status)) {
          throw new TypeError(`Unsupported diagnostic status: ${status}.`);
        }
        finished = true;
        activeDiagnostics.delete(safeOperation);
        track("diagnostic_complete", { operation: status, status, errorType });
        return true;
      }
    });
    activeDiagnostics.set(safeOperation, lifecycle);
    track("diagnostic_start", { operation: safeOperation, status: "started" });
    return lifecycle;
  }

  // 深链参数属于用户输入：读取后立即从地址栏移除，避免统计 SDK 的页面浏览和分享链接把参数带出去。
  function scrubQueryParams(names) {
    const params = new URLSearchParams(window.location.search);
    const values = {};
    let changed = false;
    for (const name of names) {
      values[name] = (params.get(name) || "").trim();
      if (params.has(name)) {
        params.delete(name);
        changed = true;
      }
    }
    if (changed) {
      const query = params.toString();
      window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`);
    }
    return values;
  }

  function initTool(config = {}) {
    const slug = config.slug || toolSlug;
    if (!slug || slug !== toolSlug) {
      throw new Error(`Tool runtime slug mismatch: expected ${toolSlug || "a tool route"}, received ${slug || "empty"}.`);
    }

    async function run(operation, task) {
      if (typeof task !== "function") {
        throw new TypeError("Tool operation must be a function.");
      }

      track("tool_submit", { operation });
      try {
        const result = await task();
        track("tool_success", { operation });
        recordSuccessfulTool();
        return result;
      } catch (error) {
        track("tool_error", {
          operation,
          errorType: error && error.name ? error.name : "Error"
        });
        throw error;
      }
    }

    async function runQuery(operation, task) {
      try {
        const result = await run(operation, task);
        trackQueryEvent("success", operation, { canonical: false });
        return result;
      } catch (error) {
        trackQueryEvent("error", operation, { canonical: false });
        throw error;
      }
    }

    return Object.freeze({
      slug,
      run,
      runQuery,
      startDiagnostic,
      trackQueryEvent: (status, operation = "lookup") => trackQueryEvent(status, operation),
      trackCopy: (operation = "") => {
        const button = document.activeElement;
        if (button && copyClicks.has(button)) return;
        track("result_copy", { operation });
      },
      trackDownload: (operation = "") => track("tool_download", { operation }),
      trackShare: (operation = "") => track("tool_share", { operation }),
      track
    });
  }

  window.ToolsBar = Object.freeze({
    initTool,
    scrubQueryParams,
    trackToolEvent: track,
    trackQueryEvent
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", trackView, { once: true });
  } else {
    trackView();
  }
  document.addEventListener("click", trackCopyClick, true);
  document.addEventListener("click", trackCrossContentNavigation);
})();
