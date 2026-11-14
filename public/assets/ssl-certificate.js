(function initSslCertificateTool() {
  "use strict";

  const form = document.getElementById("sslForm");
  if (!form || !window.ToolsBar) return;

  const runtime = window.ToolsBar.initTool({ slug: "ssl-certificate" });
  const input = document.getElementById("sslTarget");
  const status = document.getElementById("sslStatus");
  const resultPanel = document.getElementById("sslResult");
  const resultPromotion = document.getElementById("sslResultPromotion");
  const submitButton = form.querySelector('button[type="submit"]');
  const sampleButton = document.getElementById("sslSample");
  const copyButton = document.getElementById("sslCopy");
  const clearButton = document.getElementById("sslClear");
  const diagnosticFindings = document.getElementById("sslDiagnosticFindings");
  const nextSteps = document.getElementById("sslNextSteps");
  const storageKey = "toolsbar:ssl-certificate:target";
  let currentData = null;

  try { input.value = localStorage.getItem(storageKey) || ""; } catch (error) {}
  input.addEventListener("input", () => {
    try { localStorage.setItem(storageKey, input.value); } catch (error) {}
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setBusy(true);
    currentData = null;
    resultPanel.hidden = true;
    if (resultPromotion) resultPromotion.hidden = true;
    copyButton.disabled = true;
    showStatus("正在安全连接目标的 443 端口…", "success");

    try {
      const data = await runtime.runQuery("inspect_ssl", async () => {
        const response = await fetch(`/api/ssl-certificate?target=${encodeURIComponent(input.value.trim())}`, {
          headers: { Accept: "application/json" }
        });
        const body = await response.json();
        if (!response.ok || !body.ok) {
          const error = new Error(body.message || "SSL证书检测失败。");
          error.code = body.code || "CERTIFICATE_FAILED";
          throw error;
        }
        return body.data;
      });
      currentData = data;
      render(data);
      resultPanel.hidden = false;
      if (resultPromotion) {
        resultPromotion.dataset.promoRelevance = needsCertificate(data) ? "hit" : "miss";
        resultPromotion.hidden = false;
      }
      copyButton.disabled = false;
      showStatus(expiryMessage(data), data.expiryStatus === "healthy" ? "success" : "error");
    } catch (error) {
      showStatus(error.message || "SSL证书检测失败，请稍后重试。", "error");
    } finally {
      setBusy(false);
    }
  });

  sampleButton.addEventListener("click", () => {
    input.value = "example.com";
    input.dispatchEvent(new Event("input"));
    input.focus();
  });

  clearButton.addEventListener("click", () => {
    input.value = "";
    currentData = null;
    resultPanel.hidden = true;
    if (resultPromotion) resultPromotion.hidden = true;
    status.hidden = true;
    copyButton.disabled = true;
    try { localStorage.removeItem(storageKey); } catch (error) {}
    input.focus();
  });

  copyButton.addEventListener("click", async () => {
    if (!currentData) return;
    await navigator.clipboard.writeText(toPlainText(currentData));
    runtime.trackCopy("ssl_result");
    showStatus("SSL检测结果已复制。", "success");
  });

  function render(data) {
    setText("sslRemainingDays", `${data.remainingDays} 天`);
    setText("sslExpiryLabel", expiryLabel(data.expiryStatus));
    setText("sslDomainMatch", data.domainMatches ? "匹配" : "不匹配");
    setText("sslDomainMatchDetail", data.domainMatchError || "证书覆盖当前域名");
    setText("sslTrust", data.authorized ? "可信" : "需注意");
    setText("sslTrustDetail", data.authorizationError || "证书链验证通过");
    setText("sslResponseTime", `${data.responseTimeMs} ms`);
    setText("sslProtocol", data.protocol || "TLS");
    setText("sslHostname", data.hostname);
    setText("sslSubject", formatName(data.subject));
    setText("sslIssuer", formatName(data.issuer));
    setText("sslValidFrom", formatDate(data.validFrom));
    setText("sslValidTo", formatDate(data.validTo));
    setText("sslSerialNumber", data.serialNumber || "-");
    setText("sslFingerprint", data.fingerprint256 || "-");
    setText("sslSubjectAltName", data.subjectAltName.join("、") || "-");
    renderDiagnostics(data.diagnosticFindings || []);

    const chain = document.getElementById("sslChain");
    chain.replaceChildren();
    setText("sslChainCount", `${data.chain.length} 级`);
    for (const certificate of data.chain) {
      const card = document.createElement("article");
      const heading = document.createElement("strong");
      const issuer = document.createElement("p");
      const validity = document.createElement("small");
      heading.textContent = certificate.depth === 0
        ? `站点证书 · ${formatName(certificate.subject)}`
        : `第 ${certificate.depth + 1} 级 · ${formatName(certificate.subject)}`;
      issuer.textContent = `颁发者：${formatName(certificate.issuer)}`;
      validity.textContent = certificate.validFrom && certificate.validTo
        ? `${formatDate(certificate.validFrom)} 至 ${formatDate(certificate.validTo)}${certificate.selfSigned ? " · 自签名根证书" : ""}`
        : "有效期信息不可用";
      card.append(heading, issuer, validity);
      chain.appendChild(card);
    }
  }

  function renderDiagnostics(items) {
    const findings = items.length ? items : [{ severity: "normal", title: "未发现明显问题", evidence: "证书有效期、域名匹配和信任链已完成检查，规则未命中异常。", impact: "当前证书结果未见本工具覆盖的明显异常。", suggestion: "继续定期复查证书有效期、链和部署入口。" }];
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
    for (const [href, label] of [["/tools/http-headers", "检查 HTTP 响应头"], ["/tools/dns-lookup", "核对 DNS 解析"], ["/tools/domain-lookup", "查看域名信息"]]) {
      const link = document.createElement("a");
      link.href = href;
      link.textContent = label;
      nextSteps.appendChild(link);
    }
  }

  function formatName(value) {
    if (!value) return "-";
    return value.CN || value.O || Object.values(value).filter(Boolean).join(", ") || "-";
  }

  function formatDate(value) {
    return new Intl.DateTimeFormat("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).format(new Date(value));
  }

  function expiryLabel(value) {
    return {
      healthy: "有效期充足",
      warning: "临近过期",
      critical: "即将过期",
      expired: "已经过期"
    }[value] || "状态未知";
  }

  function expiryMessage(data) {
    if (data.expiryStatus === "expired") return `证书已过期 ${Math.abs(data.remainingDays)} 天。`;
    if (data.expiryStatus === "critical") return `警告：证书将在 ${data.remainingDays} 天内过期。`;
    if (data.expiryStatus === "warning") return `提醒：证书剩余 ${data.remainingDays} 天，请安排续期。`;
    return `证书检测完成，剩余 ${data.remainingDays} 天。`;
  }

  // 证书异常才把推广位标记为相关，避免对证书状态健康的访客硬推。
  function needsCertificate(data) {
    return !data.authorized || !data.domainMatches || data.expiryStatus !== "healthy";
  }

  function toPlainText(data) {
    return [
      `域名：${data.hostname}`,
      `颁发者：${formatName(data.issuer)}`,
      `生效日期：${formatDate(data.validFrom)}`,
      `过期日期：${formatDate(data.validTo)}`,
      `剩余天数：${data.remainingDays}`,
      `域名匹配：${data.domainMatches ? "是" : "否"}`,
      `证书信任：${data.authorized ? "通过" : data.authorizationError || "未通过"}`,
      `证书链：${data.chain.length} 级`
    ].join("\n");
  }

  function setText(id, value) {
    document.getElementById(id).textContent = String(value);
  }

  function setBusy(busy) {
    submitButton.disabled = busy;
    submitButton.textContent = busy ? "检测中…" : "检测证书";
  }

  function showStatus(message, type) {
    status.textContent = message;
    status.className = `json-status ${type}`;
    status.hidden = false;
  }
})();
