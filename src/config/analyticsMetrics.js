const ANONYMOUS_SESSION = Object.freeze({
  scope: "browser-tab",
  storage: "sessionStorage",
  reset: "tab-session-end",
  persistentId: false,
  keys: Object.freeze(["tHubFirstSuccessfulTool", "tHubSecondToolTracked"]),
  collectsUserInput: false
});

const ANALYTICS_METRICS = Object.freeze({
  ipQuerySuccessRate: Object.freeze({
    numerator: Object.freeze({ tool: "ip-lookup", action: "tool_success", operation: "ip_lookup" }),
    denominator: Object.freeze({ tool: "ip-lookup", action: "tool_submit", operation: "ip_lookup" })
  }),
  ipNextActionRate: Object.freeze({
    numerator: Object.freeze({ tool: "ip-lookup", action: "related_tool_click" }),
    denominator: Object.freeze({ tool: "ip-lookup", action: "tool_success", operation: "ip_lookup" })
  }),
  domainToSiteCheckCtr: Object.freeze({
    numerator: Object.freeze({ tool: "domain-lookup", action: "related_tool_click", operation: "site-check" }),
    denominator: Object.freeze({ tool: "domain-lookup", action: "tool_success", operation: "domain_lookup" })
  }),
  ipToSecondToolCtr: Object.freeze({
    numerator: Object.freeze({ action: "second_tool_use", operationPrefix: "ip-lookup_to_" }),
    denominator: Object.freeze({ tool: "ip-lookup", action: "tool_success", operation: "ip_lookup" })
  }),
  diagnosticCompletion: Object.freeze({
    numerator: Object.freeze({ tool: "site-check", action: "diagnostic_complete", operation: "complete" }),
    denominator: Object.freeze({ tool: "site-check", action: "diagnostic_start", operation: "site_check" }),
    terminalStatuses: Object.freeze(["complete", "partial", "error"])
  })
});

module.exports = {
  ANALYTICS_METRICS,
  ANONYMOUS_SESSION
};
