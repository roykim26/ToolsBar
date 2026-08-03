(function bootstrapToolRuntime() {
  "use strict";

  const allowedDetailKeys = new Set(["operation", "status", "errorType"]);
  const toolSlug = getToolSlug(window.location.pathname);
  let viewTracked = false;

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
    }
    window.dispatchEvent(new CustomEvent("toolsbar:tool-event", {
      detail: { tool: toolSlug, action, ...safeDetails }
    }));
  }

  function trackQueryEvent(status, operation = "lookup") {
    if (!toolSlug || !["success", "error"].includes(status)) return;

    const safeDetails = sanitizeDetails({ operation, status });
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

  function initTool(config = {}) {
    const slug = config.slug || toolSlug;
    if (!slug || slug !== toolSlug) {
      throw new Error(`Tool runtime slug mismatch: expected ${toolSlug || "a tool route"}, received ${slug || "empty"}.`);
    }

    async function run(operation, task) {
      if (typeof task !== "function") {
        throw new TypeError("Tool operation must be a function.");
      }

      track("tool_start", { operation });
      try {
        const result = await task();
        track("tool_success", { operation });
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
        trackQueryEvent("success", operation);
        return result;
      } catch (error) {
        trackQueryEvent("error", operation);
        throw error;
      }
    }

    return Object.freeze({
      slug,
      run,
      runQuery,
      trackQueryEvent: (status, operation = "lookup") => trackQueryEvent(status, operation),
      trackCopy: (operation = "") => track("tool_copy", { operation }),
      trackDownload: (operation = "") => track("tool_download", { operation }),
      trackShare: (operation = "") => track("tool_share", { operation }),
      track
    });
  }

  window.ToolsBar = Object.freeze({
    initTool,
    trackToolEvent: track,
    trackQueryEvent
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", trackView, { once: true });
  } else {
    trackView();
  }
})();
