(function bootstrapToolRuntime() {
  "use strict";

  const allowedDetailKeys = new Set(["operation", "status", "errorType"]);
  const toolSlug = getToolSlug(window.location.pathname);
  let viewTracked = false;

  function getToolSlug(pathname) {
    const match = String(pathname || "").match(/^\/tools\/([a-z0-9-]+)\/?$/);
    return match ? match[1] : "";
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

    return Object.freeze({
      slug,
      run,
      trackCopy: (operation = "") => track("tool_copy", { operation }),
      trackDownload: (operation = "") => track("tool_download", { operation }),
      trackShare: (operation = "") => track("tool_share", { operation }),
      track
    });
  }

  window.ToolsBar = Object.freeze({
    initTool,
    trackToolEvent: track
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", trackView, { once: true });
  } else {
    trackView();
  }
})();
