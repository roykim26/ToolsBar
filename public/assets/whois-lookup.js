"use strict";

// 域名注册信息（RDAP）前端渲染。后端：/api/whois-lookup（server.js），
// 数据源：注册局 RDAP / rdap.org 网关，服务端 10 分钟内做缓存。
(function () {
  const form = document.getElementById("whoisForm");
  const input = document.getElementById("whoisDomainInput");
  const resultBox = document.getElementById("whoisResultBox");
  const resultTitle = document.getElementById("whoisResultTitle");
  const metaGrid = document.getElementById("whoisMetaGrid");
  const statusBlock = document.getElementById("whoisStatusBlock");
  const statusList = document.getElementById("whoisStatusList");
  const nameserverBlock = document.getElementById("whoisNameserverBlock");
  const nameserverList = document.getElementById("whoisNameserverList");
  const sourceNote = document.getElementById("whoisSourceNote");
  const errorBox = document.getElementById("whoisErrorBox");
  const fallbackBox = document.getElementById("whoisFallbackBox");
  const introCards = document.getElementById("whoisIntroCards");
  const sampleButton = document.getElementById("whoisSampleButton");
  const clearButton = document.getElementById("whoisClearButton");
  const submitButton = form
    ? form.querySelector("button[type='submit']")
    : null;

  if (!form || !input || !resultBox) return;

  function track(event, slug) {
    try {
      if (typeof window.trackToolEvent === "function")
        window.trackToolEvent(event, slug);
    } catch (error) {
      // 埋点失败不影响查询。
    }
  }

  function formatDate(value) {
    if (!value) return "未提供";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    const iso = date.toISOString();
    return `${iso.slice(0, 10)} UTC`;
  }

  function metaItem(label, value) {
    const item = document.createElement("div");
    const key = document.createElement("span");
    key.className = "meta-label";
    key.textContent = label;
    const content = document.createElement("strong");
    content.textContent = value;
    item.append(key, content);
    return item;
  }

  function reset() {
    errorBox.hidden = true;
    errorBox.textContent = "";
    fallbackBox.hidden = true;
    fallbackBox.replaceChildren();
    resultBox.hidden = true;
    metaGrid.replaceChildren();
    statusList.replaceChildren();
    nameserverList.replaceChildren();
    statusBlock.hidden = true;
    nameserverBlock.hidden = true;
    sourceNote.textContent = "";
  }

  const REGISTRY_WHOIS = {
    cn: { label: ".cn 注册局 WHOIS（CNNIC）", href: "https://whois.cnnic.cn/" },
    io: { label: ".io 注册局 WHOIS（NIC.IO）", href: "https://www.nic.io/" },
  };

  function showError(message, options = {}) {
    resultBox.hidden = true;
    errorBox.hidden = false;
    errorBox.textContent = message;
    fallbackBox.replaceChildren();

    const domain = String(options.domain || "").trim();
    if (!domain) {
      fallbackBox.hidden = true;
      return;
    }

    const tld = domain.split(".").pop();
    const links = [];
    if (REGISTRY_WHOIS[tld]) links.push(REGISTRY_WHOIS[tld]);
    links.push({
      label: "在 whois.com 查询",
      href: `https://www.whois.com/whois/${encodeURIComponent(domain)}`,
    });
    links.push({
      label: "ICANN Lookup",
      href: "https://lookup.icann.org/lookup",
    });

    const hint = document.createElement("p");
    hint.className = "whois-fallback-hint";
    hint.style.margin = "8px 0 0";
    hint.style.fontSize = "14px";
    hint.textContent =
      ".cn / .de / .jp 等 ccTLD 由各自注册局维护，RDAP 未覆盖；下面是能直接查到注册信息的页面。";

    fallbackBox.replaceChildren(
      hint,
      ...links.map((link) => {
        const anchor = document.createElement("a");
        anchor.className = "secondary-button";
        anchor.href = link.href;
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        anchor.style.marginRight = "12px";
        anchor.style.marginTop = "8px";
        anchor.style.display = "inline-block";
        anchor.textContent = link.label;
        return anchor;
      }),
    );
    fallbackBox.hidden = false;
  }

  function render(data) {
    errorBox.hidden = true;
    resultBox.hidden = false;
    // 查询成功后收起三张功能说明卡，把版面让给结果。
    if (introCards) introCards.hidden = true;
    resultTitle.textContent = `${data.ldhName || data.domain} 的注册信息`;

    const items = [
      ["注册商", data.registrar || "未在 RDAP 数据中提供"],
      ["注册时间", formatDate(data.events && data.events.registered)],
      ["到期时间", formatDate(data.events && data.events.expires)],
      ["最后更新", formatDate(data.events && data.events.updated)],
      ["DNSSEC", data.dnssec ? "已启用（delegationSigned）" : "未启用或未提供"],
      [
        "查询耗时",
        `${data.elapsedMs || 0} ms${data.cached ? "（命中缓存）" : ""}`,
      ],
    ];
    metaGrid.replaceChildren(
      ...items.map(([label, value]) => metaItem(label, value)),
    );

    const status = Array.isArray(data.status) ? data.status : [];
    if (status.length) {
      statusList.replaceChildren(
        ...status.map((item) => {
          const chip = document.createElement("div");
          const code = document.createElement("code");
          code.textContent = item.code;
          const label = document.createElement("span");
          label.textContent =
            item.label && item.label !== item.code ? ` ${item.label}` : "";
          chip.append(code, label);
          return chip;
        }),
      );
      statusBlock.hidden = false;
    }

    const nameservers = Array.isArray(data.nameservers) ? data.nameservers : [];
    if (nameservers.length) {
      nameserverList.replaceChildren(
        ...nameservers.map((server) => {
          const li = document.createElement("li");
          li.textContent = server;
          return li;
        }),
      );
      nameserverBlock.hidden = false;
    }

    const sourceLabels = {
      registry: "注册局 RDAP",
      gateway: "RDAP 公共网关",
      whois: "注册局 WHOIS",
    };
    sourceNote.textContent = `数据来自 ${data.sourceUrl}（${sourceLabels[data.source] || "公开注册数据"}）；同一域名 10 分钟内重复查询使用缓存。`;
  }

  async function lookup() {
    const domain = input.value.trim();
    reset();
    if (!domain) {
      showError("请输入要查询的域名，例如 example.com。");
      input.focus();
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "查询中…";
    track("tool_submit", "whois_lookup");

    try {
      const response = await fetch(
        `/api/whois-lookup?domain=${encodeURIComponent(domain)}`,
        {
          headers: { accept: "application/json" },
        },
      );
      const payload = await response.json();
      if (payload && payload.ok) {
        render(payload);
      } else {
        showError(
          (payload && payload.message) ||
            "查询失败，请稍后重试。.cn 等 ccTLD 的注册数据由注册局单独维护，可改用注册局 WHOIS 页面查询。",
          {
            domain: payload && payload.code === "RDAP_NOT_FOUND" ? domain : "",
          },
        );
      }
    } catch (error) {
      showError("网络请求失败，请检查连接后重试。");
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "查询";
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    lookup();
  });

  if (sampleButton) {
    sampleButton.addEventListener("click", () => {
      input.value = "example.com";
      lookup();
    });
  }

  if (clearButton) {
    clearButton.addEventListener("click", () => {
      input.value = "";
      reset();
      // 清空后回到「查询前」的版式，三张说明卡重新出现。
      if (introCards) introCards.hidden = false;
      input.focus();
    });
  }

  const initial = new URLSearchParams(window.location.search).get("domain");
  if (initial) {
    input.value = initial;
    lookup();
  }
})();
