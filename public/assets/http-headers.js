(function initHttpHeadersTool() {
  "use strict";

  const form = document.getElementById("httpHeadersForm");
  if (!form || !window.ToolsBar) return;

  const runtime = window.ToolsBar.initTool({ slug: "http-headers" });
  const input = document.getElementById("httpHeadersUrl");
  const status = document.getElementById("httpHeadersStatus");
  const result = document.getElementById("httpHeadersResult");
  const submitButton = form.querySelector('button[type="submit"]');
  const sampleButton = document.getElementById("httpHeadersSample");
  const copyJsonButton = document.getElementById("httpHeadersCopyJson");
  const copyTextButton = document.getElementById("httpHeadersCopyText");
  const clearButton = document.getElementById("httpHeadersClear");
  const securityChecks = document.getElementById("httpSecurityChecks");
  const diagnosticFindings = document.getElementById("httpDiagnosticFindings");
  const nextSteps = document.getElementById("httpNextSteps");
  const headerGroups = document.getElementById("httpHeaderGroups");
  const storageKey = "toolsbar:http-headers:url";
  let currentData = null;

  const groupLabels = {
    security: "安全响应头",
    cache: "缓存响应头",
    content: "内容响应头",
    server: "服务器响应头",
    other: "其他响应头"
  };

  try { input.value = localStorage.getItem(storageKey) || ""; } catch (error) {}
  input.addEventListener("input", () => {
    try { localStorage.setItem(storageKey, input.value); } catch (error) {}
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setBusy(true);
    showStatus("正在安全检测目标地址…", "success");
    result.hidden = true;
    currentData = null;
    updateCopyButtons();

    try {
      const payload = await runtime.runQuery("inspect_headers", async () => {
        const response = await fetch(`/api/http-headers?url=${encodeURIComponent(input.value.trim())}`, {
          headers: { Accept: "application/json" }
        });
        const body = await response.json();
        if (!response.ok || !body.ok) throw new Error(body.message || "检测失败，请稍后重试。");
        return body.data;
      });
      currentData = payload;
      renderResult(payload);
      showStatus("检测完成。", "success");
      result.hidden = false;
      updateCopyButtons();
    } catch (error) {
      showStatus(error.message || "检测失败，请稍后重试。", "error");
    } finally {
      setBusy(false);
    }
  });

  sampleButton.addEventListener("click", () => {
    input.value = "https://example.com/";
    input.dispatchEvent(new Event("input"));
    input.focus();
  });

  copyJsonButton.addEventListener("click", async () => {
    if (!currentData) return;
    await navigator.clipboard.writeText(JSON.stringify(currentData, null, 2));
    runtime.trackCopy("headers_json");
    showStatus("JSON 已复制。", "success");
  });

  copyTextButton.addEventListener("click", async () => {
    if (!currentData) return;
    await navigator.clipboard.writeText(toPlainText(currentData));
    runtime.trackCopy("headers_text");
    showStatus("文本结果已复制。", "success");
  });

  clearButton.addEventListener("click", () => {
    input.value = "";
    currentData = null;
    result.hidden = true;
    status.hidden = true;
    updateCopyButtons();
    try { localStorage.removeItem(storageKey); } catch (error) {}
    input.focus();
  });

  function renderResult(data) {
    setText("httpHeadersStatusCode", data.statusCode);
    setText("httpHeadersStatusText", data.statusText);
    setText("httpHeadersResponseTime", `${data.responseTimeMs} ms`);
    setText("httpHeadersRedirects", `${data.redirectCount} 次`);
    setText("httpHeadersFinalUrl", data.finalUrl);
    renderDiagnostics(data.diagnosticFindings || []);

    securityChecks.replaceChildren();
    const presentCount = data.securityChecks.filter((item) => item.present).length;
    setText("httpSecurityScore", `${presentCount}/${data.securityChecks.length} 项已配置`);
    for (const check of data.securityChecks) {
      const card = document.createElement("article");
      card.className = `http-security-check ${check.present ? "present" : "missing"}`;
      const badge = document.createElement("span");
      badge.textContent = check.present ? "已配置" : "未发现";
      const title = document.createElement("strong");
      title.textContent = check.label;
      const description = document.createElement("p");
      description.textContent = check.description;
      card.append(badge, title, description);
      securityChecks.appendChild(card);
    }

    headerGroups.replaceChildren();
    for (const [group, label] of Object.entries(groupLabels)) {
      const entries = Object.entries(data.headers[group] || {});
      if (!entries.length) continue;
      const section = document.createElement("section");
      section.className = "http-header-group";
      const heading = document.createElement("h2");
      heading.textContent = `${label}（${entries.length}）`;
      const tableWrap = document.createElement("div");
      tableWrap.className = "http-header-table-wrap";
      const table = document.createElement("table");
      table.className = "http-header-table";
      const body = document.createElement("tbody");
      for (const [name, value] of entries) {
        const row = document.createElement("tr");
        const nameCell = document.createElement("th");
        const valueCell = document.createElement("td");
        nameCell.scope = "row";
        nameCell.textContent = name;
        valueCell.textContent = value;
        row.append(nameCell, valueCell);
        body.appendChild(row);
      }
      table.appendChild(body);
      tableWrap.appendChild(table);
      section.append(heading, tableWrap);
      headerGroups.appendChild(section);
    }
  }

  function renderDiagnostics(items) {
    const findings = items.length ? items : [{ severity: "normal", title: "未发现明显问题", evidence: "HTTP 响应、重定向和安全响应头已完成检查，规则未命中异常。", impact: "当前结果未见本工具覆盖的明显异常。", suggestion: "继续定期复查响应头和重定向配置。" }];
    const labels = { critical: "严重", warning: "警告", reminder: "提醒", normal: "正常" };
    diagnosticFindings.replaceChildren();
    for (const item of findings) {
      const card = document.createElement("article");
      card.className = `diagnostic-finding severity-${item.severity}`;
      const badge = document.createElement("span");
      badge.className = "diagnostic-badge";
      badge.textContent = labels[item.severity] || "结果";
      const title = document.createElement("h3");
      title.textContent = item.title;
      card.append(badge, title);
      for (const [label, value] of [["证据", item.evidence], ["影响", item.impact], ["建议", item.suggestion]]) {
        const paragraph = document.createElement("p");
        paragraph.textContent = `${label}：${value || "-"}`;
        card.appendChild(paragraph);
      }
      diagnosticFindings.appendChild(card);
    }
    nextSteps.replaceChildren();
    for (const [href, label] of [["/tools/ssl-certificate", "继续检查 SSL 证书"], ["/tools/dns-lookup", "核对 DNS 解析"], ["/tools/domain-lookup", "查看域名信息"]]) {
      const link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      nextSteps.appendChild(link);
    }
  }

  function toPlainText(data) {
    const lines = [
      `状态：${data.statusCode} ${data.statusText}`,
      `最终 URL：${data.finalUrl}`,
      `重定向：${data.redirectCount} 次`,
      `响应时间：${data.responseTimeMs} ms`,
      ""
    ];
    for (const [name, value] of Object.entries(data.headers.all || {})) {
      lines.push(`${name}: ${value}`);
    }
    return lines.join("\n");
  }

  function setText(id, value) {
    document.getElementById(id).textContent = String(value);
  }

  function setBusy(busy) {
    submitButton.disabled = busy;
    submitButton.textContent = busy ? "检测中…" : "开始检测";
  }

  function updateCopyButtons() {
    copyJsonButton.disabled = !currentData;
    copyTextButton.disabled = !currentData;
  }

  function showStatus(message, type) {
    status.textContent = message;
    status.className = `json-status ${type}`;
    status.hidden = false;
  }
})();
