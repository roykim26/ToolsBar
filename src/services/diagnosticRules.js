const SEVERITY_ORDER = { critical: 0, warning: 1, reminder: 2, normal: 3 };

function finding({ severity, title, evidence, impact, suggestion, relatedRoute, checkedAt, confidence = "high" }) {
  return { severity, title, evidence, impact, suggestion, relatedRoute, checkedAt, confidence };
}

function evaluateHttpFindings(result, checkedAt) {
  if (!result) return [];
  const at = checkedAt || new Date().toISOString();
  const findings = [];
  const protocol = String(result.protocol || "http").toUpperCase();
  if (result.statusCode >= 500) findings.push(finding({ severity: "warning", title: `${protocol} 返回 5xx`, evidence: `${result.statusCode} ${result.statusText || ""}`.trim(), impact: "服务器或上游服务可能存在故障。", suggestion: "检查应用日志、上游服务和代理配置。", relatedRoute: "/tools/http-headers", checkedAt: at }));
  if (result.redirectCount > 3) findings.push(finding({ severity: "warning", title: `${protocol} 重定向较多`, evidence: `检测到 ${result.redirectCount} 次重定向。`, impact: "可能增加访问延迟并影响抓取稳定性。", suggestion: "合并重复跳转，确保最终指向唯一规范地址。", relatedRoute: "/tools/http-headers", checkedAt: at }));
  for (const check of result.securityChecks || []) {
    if (!check.present && ["strict-transport-security", "content-security-policy"].includes(check.header)) {
      findings.push(finding({ severity: "reminder", title: `缺少 ${check.label}`, evidence: `响应头中未发现 ${check.label}。`, impact: check.header === "strict-transport-security" ? "浏览器不会强制后续使用 HTTPS。" : "页面资源来源约束较弱。", suggestion: `按站点实际策略补充 ${check.label}，并先在报告专用环境验证。`, relatedRoute: "/tools/http-headers", checkedAt: at, confidence: "medium" }));
    }
  }
  return findings;
}

function evaluateSslFindings(ssl, checkedAt) {
  if (!ssl) return [];
  const at = checkedAt || new Date().toISOString();
  const findings = [];
  if (!ssl.validNow || !ssl.domainMatches) findings.push(finding({ severity: "critical", title: "SSL 证书无效或域名不匹配", evidence: `${ssl.validNow ? "证书当前有效" : "证书不在有效期内"}；域名匹配：${ssl.domainMatches ? "是" : "否"}。`, impact: "浏览器可能阻止 HTTPS 访问或显示安全警告。", suggestion: "检查证书覆盖域名、有效期、证书链和部署的证书版本。", relatedRoute: "/tools/ssl-certificate", checkedAt: at }));
  else if (ssl.remainingDays <= 7) findings.push(finding({ severity: "warning", title: "SSL 证书即将到期", evidence: `证书剩余约 ${ssl.remainingDays} 天。`, impact: "到期后 HTTPS 访问会出现安全警告。", suggestion: "尽快续期并在所有入口验证新证书。", relatedRoute: "/tools/ssl-certificate", checkedAt: at }));
  else if (ssl.remainingDays <= 30) findings.push(finding({ severity: "reminder", title: "SSL 证书进入续期窗口", evidence: `证书剩余约 ${ssl.remainingDays} 天。`, impact: "需要提前安排续期和发布验证。", suggestion: "记录续期计划，并在续期后复查证书链。", relatedRoute: "/tools/ssl-certificate", checkedAt: at }));
  if (!ssl.authorized) findings.push(finding({ severity: "warning", title: "SSL 证书链不受信任", evidence: ssl.authorizationError || "TLS 授权校验未通过。", impact: "部分浏览器或客户端可能拒绝连接。", suggestion: "部署完整中间证书链并复查服务器配置。", relatedRoute: "/tools/ssl-certificate", checkedAt: at }));
  return findings;
}

function evaluateDiagnostic(modules, checkedAt) {
  const findings = [];
  const dns = modules.dns?.data;
  const http = modules.http?.data || {};
  const ssl = modules.ssl?.data;
  const at = checkedAt || new Date().toISOString();

  if (!dns) {
    findings.push(finding({ severity: "critical", title: "DNS 无法完成检测", evidence: modules.dns?.error || "DNS 模块未返回结果", impact: "无法确认域名是否指向公开地址。", suggestion: "检查域名拼写、DNS 托管和解析记录。", relatedRoute: "/tools/dns-lookup", checkedAt: at, confidence: "medium" }));
  } else {
    const addressStatuses = [dns.statuses?.A, dns.statuses?.AAAA];
    const addressCheckIncomplete = addressStatuses.some((status) => status === "timeout" || status === "error" || status === "failed");
    if (!dns.records.A?.length && !dns.records.AAAA?.length) {
      findings.push(addressCheckIncomplete
        ? finding({ severity: "warning", title: "DNS 地址记录未完成检测", evidence: `A：${dns.statuses?.A || "未知"}；AAAA：${dns.statuses?.AAAA || "未知"}。`, impact: "暂时无法确认域名是否存在可用的 A 或 AAAA 记录。", suggestion: "稍后重试 DNS 查询，不要把超时或失败当作无记录。", relatedRoute: "/tools/dns-lookup", checkedAt: at, confidence: "medium" })
        : finding({ severity: "critical", title: "域名没有 A 或 AAAA 记录", evidence: "A 与 AAAA 查询均未返回记录。", impact: "网站通常无法通过域名访问。", suggestion: "确认 DNS 中存在正确的 A 或 AAAA 记录。", relatedRoute: "/tools/dns-lookup", checkedAt: at }));
    }
    if (!dns.records.AAAA?.length && !["timeout", "error", "failed"].includes(dns.statuses?.AAAA)) {
      findings.push(finding({ severity: "reminder", title: "未发现 IPv6 地址", evidence: "AAAA 查询未返回记录。", impact: "IPv6 用户无法直接使用 IPv6 访问。", suggestion: "如果业务需要 IPv6，配置并验证 AAAA 记录。", relatedRoute: "/tools/dns-lookup", checkedAt: at, confidence: "high" }));
    }
    if (!dns.mail.dmarc) {
      const dmarcIncomplete = ["timeout", "error", "failed"].includes(dns.statuses?.DMARC);
      findings.push(dmarcIncomplete
        ? finding({ severity: "reminder", title: "DMARC 记录未完成检测", evidence: `_dmarc TXT 查询状态：${dns.statuses.DMARC}。`, impact: "暂时无法确认该域名是否配置 DMARC。", suggestion: "稍后重试，不要把查询超时或失败当作未配置。", relatedRoute: "/tools/dns-lookup", checkedAt: at, confidence: "medium" })
        : finding({ severity: "reminder", title: "未发现 DMARC 记录", evidence: "_dmarc 子域 TXT 查询未发现 v=DMARC1 记录。", impact: "邮件域名缺少一层反欺诈策略。", suggestion: "如该域名发送邮件，补充 SPF、DKIM 和 DMARC，并先观察报告。", relatedRoute: "/tools/dns-lookup", checkedAt: at, confidence: "high" }));
    }
  }

  const httpResults = [http.http, http.https].filter(Boolean);
  if (!httpResults.length) {
    findings.push(finding({ severity: "critical", title: "HTTP 与 HTTPS 均不可达", evidence: "两个协议模块均未返回响应。", impact: "网站无法完成基本访问。", suggestion: "检查 DNS、监听端口、防火墙和反向代理。", relatedRoute: "/tools/http-headers", checkedAt: at, confidence: "medium" }));
  } else {
    for (const result of httpResults) {
      findings.push(...evaluateHttpFindings(result, at));
    }
  }

  if (!ssl) {
    findings.push(finding({ severity: "warning", title: "SSL 证书未完成检测", evidence: modules.ssl?.error || "SSL 模块未返回结果。", impact: "暂时无法确认 HTTPS 证书状态。", suggestion: "稍后重试或使用 SSL 证书检测工具单独核对。", relatedRoute: "/tools/ssl-certificate", checkedAt: at, confidence: "medium" }));
  } else {
    findings.push(...evaluateSslFindings(ssl, at));
  }

  if (!findings.length) findings.push(finding({ severity: "normal", title: "未发现明显问题", evidence: "DNS、HTTP/HTTPS 和 SSL 已完成检查，规则未命中异常。", impact: "当前公开访问配置未见本报告覆盖的明显异常。", suggestion: "继续保持证书、重定向和安全响应头的定期复查。", relatedRoute: "/tools/site-check", checkedAt: at }));
  findings.sort((a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity]);
  return findings;
}

function summarizeFindings(findings) {
  return findings.reduce((summary, item) => {
    summary[item.severity] = (summary[item.severity] || 0) + 1;
    return summary;
  }, { critical: 0, warning: 0, reminder: 0, normal: 0 });
}

module.exports = { evaluateDiagnostic, evaluateHttpFindings, evaluateSslFindings, summarizeFindings, SEVERITY_ORDER };
