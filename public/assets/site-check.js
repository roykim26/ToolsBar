(function initSiteCheckTool() {
  "use strict";
  const form = document.getElementById("siteCheckForm");
  if (!form || !window.ToolsBar) return;
  const runtime = window.ToolsBar.initTool({ slug: "site-check" });
  const input = document.getElementById("siteCheckTarget");
  const status = document.getElementById("siteCheckStatus");
  const result = document.getElementById("siteCheckResult");
  const resultPromotion = document.getElementById("siteCheckResultPromotion");
  const progress = document.getElementById("siteCheckProgress");
  const submit = form.querySelector('button[type="submit"]');
  let diagnosticRunning = false;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (diagnosticRunning) return;
    diagnosticRunning = true;
    const lifecycle = runtime.startDiagnostic("site_check");
    setBusy(true); result.hidden = true; if (resultPromotion) resultPromotion.hidden = true; markProgress("running"); showStatus("正在分阶段检查 DNS、IP、HTTP/HTTPS 和 SSL…", "success");
    try {
      const data = await runtime.runQuery("site_check", async () => { const response = await fetch(`/api/site-check?target=${encodeURIComponent(input.value.trim())}`, { headers: { Accept: "application/json" } }); const body = await response.json(); if (!response.ok || !body.ok) throw new Error(body.message || "诊断失败，请稍后重试。"); return body.data; });
      lifecycle.complete(data.status === "complete" ? "complete" : "partial");
      render(data); result.hidden = false; if (resultPromotion) { resultPromotion.dataset.promoRelevance = data.summary.attentionCount > 0 ? "hit" : "miss"; resultPromotion.hidden = false; } markProgress(data.status === "complete" ? "done" : "partial"); showStatus(data.status === "complete" ? "诊断完成。" : "诊断部分完成，已保留成功模块。", data.status === "complete" ? "success" : "error");
    } catch (error) { lifecycle.complete("error", error && error.name ? error.name : "Error"); markProgress("error"); showStatus(error.message || "诊断失败，请稍后重试。", "error"); } finally { diagnosticRunning = false; setBusy(false); }
  });
  document.getElementById("siteCheckSample").addEventListener("click", () => { input.value = "example.com"; input.focus(); });
  document.getElementById("siteCheckClear").addEventListener("click", () => { input.value = ""; result.hidden = true; if (resultPromotion) resultPromotion.hidden = true; status.hidden = true; markProgress(""); input.focus(); });
  const presetTarget = window.ToolsBar.scrubQueryParams(["target"]).target;
  if (presetTarget) input.value = presetTarget;

  function render(data) {
    setText("siteCheckReportStatus", data.status === "complete" ? "完成" : "部分完成"); setText("siteCheckCheckedAt", data.checkedAt); setText("siteCheckDuration", `${data.durationMs} ms`); setText("siteCheckCache", data.cached ? "来自缓存" : "实时检测"); setText("siteCheckCounts", `${data.summary.normalCount} / ${data.summary.attentionCount}`);
    const findings = document.getElementById("siteCheckFindings"); findings.replaceChildren(); data.findings.forEach((item) => { const card = document.createElement("article"); card.className = `diagnostic-finding severity-${item.severity}`; const title = document.createElement("h3"); title.textContent = `${label(item.severity)} · ${item.title}`; const evidence = document.createElement("p"); evidence.textContent = `证据：${item.evidence}`; const detail = document.createElement("p"); detail.textContent = `影响：${item.impact} 建议：${item.suggestion}`; card.append(title, evidence, detail); findings.appendChild(card); });
    const modules = document.getElementById("siteCheckModules"); modules.replaceChildren(); Object.entries(data.modules).forEach(([name, item]) => { const card = document.createElement("article"); card.className = `diagnostic-module ${item.status}`; const title = document.createElement("h3"); const stateLabel = item.status === "ok" ? "已完成" : item.status === "partial" ? "部分完成" : item.status === "timeout" ? "检测超时" : "未完成"; title.textContent = `${name.toUpperCase()}：${stateLabel}`; const body = document.createElement("p"); body.textContent = item.status === "ok" || item.status === "partial" ? summarizeModule(name, item.data) : item.error; card.append(title, body); modules.appendChild(card); });
    const next = document.getElementById("siteCheckNextSteps"); next.replaceChildren(); (data.nextSteps.length ? data.nextSteps : [{ title: "继续定期复查", suggestion: "保持 DNS、证书、重定向和安全响应头的定期检查。" }]).forEach((item) => { const card = document.createElement("article"); const title = document.createElement("h3"); title.textContent = item.title; const body = document.createElement("p"); body.textContent = item.suggestion; card.append(title, body); if (item.relatedRoute) { const link = document.createElement("a"); link.href = item.relatedRoute; link.textContent = "打开相关工具"; card.appendChild(link); } next.appendChild(card); });
  }
  function summarizeModule(name, data) { if (name === "dns") return `A ${data.records.A.length} 条，AAAA ${data.records.AAAA.length} 条，MX ${data.records.MX.length} 条，TXT ${data.records.TXT.length} 条。`; if (name === "ip") return `${data.length} 个公开地址已完成归属地查询。`; if (name === "http") return `HTTP ${data.http ? data.http.statusCode : "不可达"}，HTTPS ${data.https ? data.https.statusCode : "不可达"}。`; if (name === "ssl") return `${data.issuer?.CN || data.issuer?.O || "证书"}，剩余 ${data.remainingDays} 天。`; return "已完成。"; }
  function label(value) { return { normal: "正常", reminder: "提醒", warning: "警告", critical: "严重" }[value] || "结果"; }
  function markProgress(state) { progress.querySelectorAll("li").forEach((item) => { item.classList.remove("running", "done", "partial", "error"); if (state) item.classList.add(state); }); }
  function setBusy(value) { submit.disabled = value; submit.textContent = value ? "诊断中…" : "开始诊断"; }
  function setText(id, value) { document.getElementById(id).textContent = String(value ?? "-"); }
  function showStatus(message, type) { status.textContent = message; status.className = `json-status ${type}`; status.hidden = false; }
})();
