initIpTool();

initSiteNavigation();

function initSiteNavigation() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const currentPath = normalizePath(window.location.pathname);
  const isToolPage = currentPath.startsWith("/tools/") || currentPath.startsWith("/ip/");

  const primaryTools = [
    { label: "IP查询", href: "/tools/ip-lookup", match: ["/tools/ip-lookup", "/ip/"] },
    { label: "域名查询", href: "/tools/domain-lookup" },
    { label: "DNS查询", href: "/tools/dns-lookup" },
    { label: "JSON格式化", href: "/tools/json-format" },
    { label: "时间戳", href: "/tools/timestamp" }
  ];

  const toolGroups = [
    {
      title: "网络查询",
      items: [
        { label: "IP归属地查询", href: "/tools/ip-lookup", match: ["/tools/ip-lookup", "/ip/"] },
        { label: "域名查询", href: "/tools/domain-lookup" },
        { label: "DNS查询", href: "/tools/dns-lookup" },
        { label: "邮政编码查询", href: "/tools/postcode-lookup" }
      ]
    },
    {
      title: "文本工具",
      items: [
        { label: "JSON格式化", href: "/tools/json-format" },
        { label: "URL编码", href: "/tools/url-encode" },
        { label: "Base64转换", href: "/tools/base64" },
        { label: "时间戳转换", href: "/tools/timestamp" },
        { label: "UUID生成器", href: "/tools/uuid-generator" },
        { label: "哈希生成", href: "/tools/hash-generator" },
        { label: "UTM链接生成", href: "/tools/utm-builder" }
      ]
    },
    {
      title: "生活查询",
      items: [
        { label: "货币换算", href: "/tools/currency-converter" },
        { label: "邮政编码查询", href: "/tools/postcode-lookup" },
        { label: "手机号归属地" },
        { label: "身份证归属地" }
      ]
    }
  ];

  const primaryNav = header.querySelector(".primary-nav");
  if (primaryNav && isToolPage) {
    primaryNav.setAttribute("aria-label", "主导航");
    primaryNav.replaceChildren(...primaryTools.map((item) => createNavLink(item, currentPath)));
  }

  const navMenu = header.querySelector(".nav-menu");
  if (navMenu) {
    const summary = navMenu.querySelector("summary");
    if (summary) {
      summary.textContent = "工具菜单";
    }

    const panel = navMenu.querySelector(".menu-panel");
    if (panel) {
      panel.setAttribute("aria-label", "工具分类菜单");
      panel.replaceChildren(...toolGroups.map((group) => createMenuSection(group, currentPath)));
    }

    setupNavMenuClose(navMenu);
  }

  const aboutLink = header.querySelector(".about-link");
  if (aboutLink) {
    aboutLink.textContent = "关于本站";
    aboutLink.href = "/about";
  }
}

function createNavLink(item, currentPath) {
  const link = document.createElement("a");
  link.href = item.href;
  link.textContent = item.label;
  if (isCurrentNavItem(item, currentPath)) {
    link.className = "active";
    link.setAttribute("aria-current", "page");
  }
  return link;
}

function createMenuSection(group, currentPath) {
  const section = document.createElement("section");
  const title = document.createElement("h2");
  title.textContent = group.title;
  section.appendChild(title);

  for (const item of group.items) {
    if (item.href) {
      section.appendChild(createNavLink(item, currentPath));
    } else {
      const disabled = document.createElement("span");
      disabled.textContent = item.label;
      section.appendChild(disabled);
    }
  }

  return section;
}

function setupNavMenuClose(navMenu) {
  if (navMenu.dataset.closeReady === "true") return;
  navMenu.dataset.closeReady = "true";

  document.addEventListener("click", (event) => {
    if (navMenu.open && !navMenu.contains(event.target)) {
      navMenu.open = false;
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.open) {
      navMenu.open = false;
      navMenu.querySelector("summary")?.focus();
    }
  });

  navMenu.addEventListener("click", (event) => {
    if (event.target.closest(".menu-panel a")) {
      navMenu.open = false;
    }
  });
}

function normalizePath(pathname) {
  return pathname.replace(/\/+$/, "") || "/";
}

function isCurrentNavItem(item, currentPath) {
  const matches = item.match || [item.href];
  return matches.some((match) => {
    if (match.endsWith("/")) {
      return currentPath.startsWith(match);
    }
    return currentPath === normalizePath(match);
  });
}

function initIpTool() {
const form = document.querySelector("#ipLookupForm");
if (!form) return;
const input = document.querySelector("#ipInput");
const resultBox = document.querySelector("#resultBox");
const errorBox = document.querySelector("#errorBox");
const button = form.querySelector("button");
const myIpValue = document.querySelector("#myIpValue");
const myIpLocation = document.querySelector("#myIpLocation");
const useMyIpButton = document.querySelector("#useMyIpButton");

let currentIp = "";

const fields = {
  ip: document.querySelector("#resultIp"),
  location: document.querySelector("#resultLocation"),
  country: document.querySelector("#resultCountry"),
  province: document.querySelector("#resultProvince"),
  city: document.querySelector("#resultCity"),
  district: document.querySelector("#resultDistrict"),
  isp: document.querySelector("#resultIsp"),
  source: document.querySelector("#resultSource")
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  await queryIp(input.value.trim(), true);
});

useMyIpButton.addEventListener("click", async () => {
  if (!currentIp) return;
  input.value = currentIp;
  await queryIp(currentIp, true);
});

loadCurrentIp();
loadIpFromPath();

async function loadCurrentIp() {
  try {
    const response = await fetch("/api/my-ip");
    const payload = await response.json();
    if (!payload.ok || !payload.data?.ip) {
      throw new Error("empty ip");
    }

    currentIp = payload.data.ip;
    myIpValue.textContent = currentIp;
    useMyIpButton.disabled = false;

    if (payload.data.lookup) {
      myIpLocation.textContent = payload.data.lookup.fullLocation;
    } else {
      myIpLocation.textContent = "暂未查询到当前 IP 的归属地。";
    }
  } catch (error) {
    myIpValue.textContent = "获取失败";
    myIpLocation.textContent = "当前网络暂时无法识别本机 IP。";
  }
}

async function loadIpFromPath() {
  if (!window.location.pathname.startsWith("/ip/")) return;
  const ip = decodeURIComponent(window.location.pathname.slice(4));
  if (!ip) return;
  input.value = ip;
  await queryIp(ip, false);
}

async function queryIp(ip, updateUrl) {
  setError("");
  resultBox.hidden = true;

  if (!ip) {
    setError("请输入要查询的 IP 地址。");
    input.focus();
    return;
  }

  button.disabled = true;
  button.textContent = "查询中";

  try {
    const response = await fetch(`/api/ip-lookup?ip=${encodeURIComponent(ip)}`);
    const payload = await response.json();

    if (!payload.ok) {
      setError(payload.message || "查询失败，请稍后再试。");
      return;
    }

    renderResult(payload.data);
    if (updateUrl) {
      window.history.replaceState(null, "", `/ip/${encodeURIComponent(payload.data.ip)}`);
    }
  } catch (error) {
    setError("网络异常或服务暂不可用，请稍后再试。");
  } finally {
    button.disabled = false;
    button.textContent = "查询";
  }
}

function renderResult(data) {
  fields.ip.textContent = data.ip;
  fields.location.textContent = data.fullLocation;
  fields.country.textContent = data.country;
  fields.province.textContent = data.province;
  fields.city.textContent = data.city;
  fields.district.textContent = data.district;
  fields.isp.textContent = data.isp;
  fields.source.textContent = data.source;
  renderHighlightSummary(resultBox, {
    label: "IP 归属地",
    value: data.ip,
    meta: data.fullLocation,
    badge: data.isp
  });
  resultBox.hidden = false;
}

function setError(message) {
  errorBox.textContent = message;
  errorBox.hidden = !message;
}

}

initJsonTool();
initUrlTool();
initBase64Tool();
initTimestampTool();
initDnsTool();
initDomainTool();
initUuidTool();
initHashTool();
initUtmTool();
initCurrencyTool();
initPostcodeTool();

// const GENERATE_SUCCESS_MESSAGE = "生成成功，点击“复制”按钮即可一键复制生成结果";

function delay(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function runGenerateAction(button, action) {
  const loading = showGenerateLoading(button);
  let success = false;
  try {
    success = Boolean(await action());
  } finally {
    await loading.done();
  }

  // if (success) {
  //   showGenerateSuccessDialog();
  // }

  return success;
}

function showGenerateLoading(button) {
  const loading = document.createElement("div");
  loading.className = "generate-loading-toast";
  loading.setAttribute("role", "status");
  loading.innerHTML = '<span class="generate-spinner" aria-hidden="true"></span><span>生成中</span>';
  document.body.appendChild(loading);

  button?.classList.add("is-generating");
  const startedAt = Date.now();

  return {
    async done() {
      const elapsed = Date.now() - startedAt;
      if (elapsed < 1000) {
        await delay(1000 - elapsed);
      }
      button?.classList.remove("is-generating");
      loading.classList.add("is-hiding");
      setTimeout(() => loading.remove(), 180);
    }
  };
}

// function showGenerateSuccessDialog() {
//   let dialog = document.querySelector("#generateSuccessDialog");
//   if (!dialog) {
//     dialog = document.createElement("div");
//     dialog.id = "generateSuccessDialog";
//     dialog.className = "generate-success-dialog";
//     dialog.innerHTML = `
//       <div class="generate-success-card" role="dialog" aria-modal="true" aria-labelledby="generateSuccessTitle">
//         <button class="generate-success-close" type="button" aria-label="关闭">×</button>
//         <strong id="generateSuccessTitle">生成成功</strong>
//         <p>${GENERATE_SUCCESS_MESSAGE}</p>
//         <button class="generate-success-ok" type="button">知道了</button>
//       </div>
//     `;
//     document.body.appendChild(dialog);
//     dialog.addEventListener("click", (event) => {
//       if (
//         event.target === dialog ||
//         event.target.closest(".generate-success-close") ||
//         event.target.closest(".generate-success-ok")
//       ) {
//         dialog.hidden = true;
//       }
//     });
//   }
//
//   dialog.hidden = false;
// }

function setupCopyButtonState(copyButton, getValue, targets = []) {
  const update = () => {
    copyButton.disabled = !String(getValue() || "").trim();
  };

  for (const target of targets) {
    target?.addEventListener("input", update);
    target?.addEventListener("change", update);
  }

  update();
  return update;
}

function renderHighlightSummary(container, { label, value, meta, badge }) {
  if (!container) return;
  container.querySelector(".highlight-summary-card")?.remove();

  const card = document.createElement("div");
  card.className = "highlight-summary-card";

  const labelNode = document.createElement("span");
  labelNode.className = "highlight-summary-label";
  labelNode.textContent = label;

  const valueNode = document.createElement("strong");
  valueNode.className = "highlight-summary-value";
  valueNode.textContent = value;

  const metaNode = document.createElement("span");
  metaNode.className = "highlight-summary-meta";
  metaNode.textContent = meta || "";

  const badgeNode = document.createElement("span");
  badgeNode.className = "highlight-summary-badge";
  badgeNode.textContent = badge || "";
  badgeNode.hidden = !badge;

  card.append(labelNode, valueNode, metaNode, badgeNode);
  const anchor = container.querySelector(".result-list, .dns-table-wrap, .editor-shell, textarea");
  container.insertBefore(card, anchor || null);
}

function clearHighlightSummary(container) {
  container?.querySelector(".highlight-summary-card")?.remove();
}

function initJsonTool() {
  const input = document.querySelector("#jsonInput");
  if (!input) return;

  const formatButton = document.querySelector("#jsonFormatButton");
  const minifyButton = document.querySelector("#jsonMinifyButton");
  const validateButton = document.querySelector("#jsonValidateButton");
  const copyButton = document.querySelector("#jsonCopyButton");
  const clearButton = document.querySelector("#jsonClearButton");
  const sampleButton = document.querySelector("#jsonSampleButton");
  const statusBox = document.querySelector("#jsonStatus");
  const statsBox = document.querySelector("#jsonStats");
  let hasGeneratedJson = false;

  const sampleJson = {
    site: "实用工具吧",
    tool: "JSON 格式化",
    features: ["格式化", "压缩", "校验", "一键复制"],
    active: true,
    updatedAt: "2026-06-27",
    seo: {
      title: "JSON格式化工具",
      path: "/tools/json-format"
    }
  };

  const updateCopyState = setupCopyButtonState(copyButton, () => (hasGeneratedJson ? input.value : ""));

  formatButton.addEventListener("click", () => runGenerateAction(formatButton, () => transformJson("format")));
  minifyButton.addEventListener("click", () => runGenerateAction(minifyButton, () => transformJson("minify")));
  validateButton.addEventListener("click", () => runGenerateAction(validateButton, () => transformJson("validate")));
  clearButton.addEventListener("click", clearJson);
  sampleButton.addEventListener("click", loadSampleJson);
  copyButton.addEventListener("click", copyJson);

  updateStats();
  input.addEventListener("input", () => {
    hasGeneratedJson = false;
    updateStats();
    updateCopyState();
    setStatus("", "");
  });

  function transformJson(mode) {
    const value = input.value.trim();
    if (!value) {
      setStatus("请输入需要处理的 JSON 内容。", "error");
      input.focus();
      return false;
    }

    try {
      const parsed = JSON.parse(value);
      if (mode === "format") {
        input.value = JSON.stringify(parsed, null, 2);
        setStatus("格式化完成，JSON 语法正确。", "success");
      } else if (mode === "minify") {
        input.value = JSON.stringify(parsed);
        setStatus("压缩完成，JSON 语法正确。", "success");
      } else {
        setStatus("校验通过，当前内容是有效 JSON。", "success");
      }
      hasGeneratedJson = true;
      updateStats();
      updateCopyState();
      return true;
    } catch (error) {
      hasGeneratedJson = false;
      updateCopyState();
      const detail = getJsonErrorDetail(error, value);
      setStatus(detail.message, "error");
      if (Number.isInteger(detail.position)) {
        input.focus();
        input.setSelectionRange(detail.position, detail.position + 1);
      }
      return false;
    }
  }

  async function copyJson() {
    if (!input.value.trim()) {
      setStatus("当前没有可复制的 JSON 内容。", "error");
      input.focus();
      return;
    }

    try {
      await navigator.clipboard.writeText(input.value);
      setStatus("已复制到剪贴板。", "success");
    } catch (error) {
      input.select();
      setStatus("复制失败，请手动复制选中的内容。", "error");
    }
  }

  function clearJson() {
    input.value = "";
    hasGeneratedJson = false;
    updateStats();
    updateCopyState();
    setStatus("已清空编辑区。", "success");
    input.focus();
  }

  function loadSampleJson() {
    input.value = JSON.stringify(sampleJson, null, 2);
    hasGeneratedJson = false;
    updateStats();
    updateCopyState();
    setStatus("已填入示例 JSON。", "success");
    input.focus();
  }

  function updateStats() {
    const value = input.value;
    const lines = value ? value.split(/\r\n|\r|\n/).length : 0;
    statsBox.textContent = `${lines} 行 / ${value.length} 字符`;
  }

  function setStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function getJsonErrorDetail(error, source) {
  const positionMatch = error.message.match(/position\s+(\d+)/i);
  const lineColumnMatch = error.message.match(/line\s+(\d+)\s+column\s+(\d+)/i);

  if (positionMatch) {
    const position = Number(positionMatch[1]);
    const location = getLineAndColumn(source, position);
    return {
      position,
      message: `JSON 语法错误：${error.message}。位置：第 ${location.line} 行，第 ${location.column} 列。`
    };
  }

  if (lineColumnMatch) {
    return {
      position: null,
      message: `JSON 语法错误：${error.message}。位置：第 ${lineColumnMatch[1]} 行，第 ${lineColumnMatch[2]} 列。`
    };
  }

  return {
    position: null,
    message: `JSON 语法错误：${error.message}。请检查引号、逗号、括号和转义字符。`
  };
}

function getLineAndColumn(source, position) {
  const before = source.slice(0, position);
  const lines = before.split(/\r\n|\r|\n/);
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1
  };
}

function initUrlTool() {
  const input = document.querySelector("#urlInput");
  if (!input) return;

  const output = document.querySelector("#urlOutput");
  const encodeComponentButton = document.querySelector("#urlEncodeComponentButton");
  const decodeComponentButton = document.querySelector("#urlDecodeComponentButton");
  const encodeUriButton = document.querySelector("#urlEncodeUriButton");
  const decodeUriButton = document.querySelector("#urlDecodeUriButton");
  const copyButton = document.querySelector("#urlCopyButton");
  const clearButton = document.querySelector("#urlClearButton");
  const sampleButton = document.querySelector("#urlSampleButton");
  const statusBox = document.querySelector("#urlStatus");
  const statsBox = document.querySelector("#urlStats");

  const sampleText = "https://example.com/search?q=JSON 格式化&from=实用工具吧";

  const updateCopyState = setupCopyButtonState(copyButton, () => output.value, [output]);

  encodeComponentButton.addEventListener("click", () => runGenerateAction(encodeComponentButton, () => transformUrl("encodeComponent")));
  decodeComponentButton.addEventListener("click", () => runGenerateAction(decodeComponentButton, () => transformUrl("decodeComponent")));
  encodeUriButton.addEventListener("click", () => runGenerateAction(encodeUriButton, () => transformUrl("encodeUri")));
  decodeUriButton.addEventListener("click", () => runGenerateAction(decodeUriButton, () => transformUrl("decodeUri")));
  copyButton.addEventListener("click", copyUrlResult);
  clearButton.addEventListener("click", clearUrlTool);
  sampleButton.addEventListener("click", loadUrlSample);

  updateUrlStats();
  input.addEventListener("input", () => {
    updateUrlStats();
    updateCopyState();
    setUrlStatus("", "");
  });

  function transformUrl(mode) {
    const value = input.value;
    if (!value) {
      setUrlStatus("请输入需要处理的 URL 或文本。", "error");
      input.focus();
      return false;
    }

    try {
      if (mode === "encodeComponent") {
        output.value = encodeURIComponent(value);
        setUrlStatus("已使用 encodeURIComponent 编码，适合处理查询参数值。", "success");
      } else if (mode === "decodeComponent") {
        output.value = decodeURIComponent(value);
        setUrlStatus("已使用 decodeURIComponent 解码。", "success");
      } else if (mode === "encodeUri") {
        output.value = encodeURI(value);
        setUrlStatus("已使用 encodeURI 编码，适合处理完整 URL。", "success");
      } else {
        output.value = decodeURI(value);
        setUrlStatus("已使用 decodeURI 解码。", "success");
      }
      updateUrlStats();
      updateCopyState();
      return true;
    } catch (error) {
      setUrlStatus("解码失败：内容包含不完整或非法的百分号编码，请检查 % 后面的十六进制字符。", "error");
      output.value = "";
      updateUrlStats();
      updateCopyState();
      return false;
    }
  }

  async function copyUrlResult() {
    const value = output.value;
    if (!value) {
      setUrlStatus("当前没有可复制的内容。", "error");
      input.focus();
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setUrlStatus("已复制到剪贴板。", "success");
    } catch (error) {
      output.select();
      setUrlStatus("复制失败，请手动复制选中的内容。", "error");
    }
  }

  function clearUrlTool() {
    input.value = "";
    output.value = "";
    updateUrlStats();
    updateCopyState();
    setUrlStatus("已清空输入和结果。", "success");
    input.focus();
  }

  function loadUrlSample() {
    input.value = sampleText;
    output.value = "";
    updateUrlStats();
    updateCopyState();
    setUrlStatus("已填入示例 URL。", "success");
    input.focus();
  }

  function updateUrlStats() {
    statsBox.textContent = `输入 ${input.value.length} 字符 / 结果 ${output.value.length} 字符`;
  }

  function setUrlStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function initBase64Tool() {
  const input = document.querySelector("#base64Input");
  if (!input) return;

  const output = document.querySelector("#base64Output");
  const encodeButton = document.querySelector("#base64EncodeButton");
  const decodeButton = document.querySelector("#base64DecodeButton");
  const copyButton = document.querySelector("#base64CopyButton");
  const clearButton = document.querySelector("#base64ClearButton");
  const sampleButton = document.querySelector("#base64SampleButton");
  const statusBox = document.querySelector("#base64Status");
  const statsBox = document.querySelector("#base64Stats");

  const sampleText = "实用工具吧 文本工具：JSON、URL、Base64";

  const updateCopyState = setupCopyButtonState(copyButton, () => output.value, [output]);

  encodeButton.addEventListener("click", () => runGenerateAction(encodeButton, encodeBase64));
  decodeButton.addEventListener("click", () => runGenerateAction(decodeButton, decodeBase64));
  copyButton.addEventListener("click", copyBase64Result);
  clearButton.addEventListener("click", clearBase64Tool);
  sampleButton.addEventListener("click", loadBase64Sample);

  updateBase64Stats();
  input.addEventListener("input", () => {
    updateBase64Stats();
    updateCopyState();
    setBase64Status("", "");
  });

  function encodeBase64() {
    if (!input.value) {
      setBase64Status("请输入需要编码的文本。", "error");
      input.focus();
      return false;
    }

    try {
      output.value = bytesToBase64(new TextEncoder().encode(input.value));
      updateBase64Stats();
      updateCopyState();
      setBase64Status("Base64 编码完成。", "success");
      return true;
    } catch (error) {
      output.value = "";
      updateBase64Stats();
      updateCopyState();
      setBase64Status("编码失败，请检查输入内容。", "error");
      return false;
    }
  }

  function decodeBase64() {
    const value = input.value.trim();
    if (!value) {
      setBase64Status("请输入需要解码的 Base64 内容。", "error");
      input.focus();
      return false;
    }

    try {
      output.value = new TextDecoder("utf-8", { fatal: true }).decode(base64ToBytes(value));
      updateBase64Stats();
      updateCopyState();
      setBase64Status("Base64 解码完成。", "success");
      return true;
    } catch (error) {
      output.value = "";
      updateBase64Stats();
      updateCopyState();
      setBase64Status("解码失败：请输入合法的 Base64 内容，或确认原文是 UTF-8 文本。", "error");
      return false;
    }
  }

  async function copyBase64Result() {
    const value = output.value;
    if (!value) {
      setBase64Status("当前没有可复制的内容。", "error");
      input.focus();
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setBase64Status("已复制到剪贴板。", "success");
    } catch (error) {
      output.select();
      setBase64Status("复制失败，请手动复制选中的内容。", "error");
    }
  }

  function clearBase64Tool() {
    input.value = "";
    output.value = "";
    updateBase64Stats();
    updateCopyState();
    setBase64Status("已清空输入和结果。", "success");
    input.focus();
  }

  function loadBase64Sample() {
    input.value = sampleText;
    output.value = "";
    updateBase64Stats();
    updateCopyState();
    setBase64Status("已填入示例文本。", "success");
    input.focus();
  }

  function updateBase64Stats() {
    statsBox.textContent = `输入 ${input.value.length} 字符 / 结果 ${output.value.length} 字符`;
  }

  function setBase64Status(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

function base64ToBytes(value) {
  const normalized = value.replace(/\s+/g, "");
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(normalized) || normalized.length % 4 === 1) {
    throw new Error("invalid base64");
  }

  const binary = atob(normalized);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function initTimestampTool() {
  const timestampInput = document.querySelector("#timestampInput");
  if (!timestampInput) return;

  const dateTimeInput = document.querySelector("#dateTimeInput");
  const timestampToTimeButton = document.querySelector("#timestampToTimeButton");
  const timeToTimestampButton = document.querySelector("#timeToTimestampButton");
  const nowButton = document.querySelector("#timestampNowButton");
  const copyButton = document.querySelector("#timestampCopyButton");
  const clearButton = document.querySelector("#timestampClearButton");
  const sampleButton = document.querySelector("#timestampSampleButton");
  const statusBox = document.querySelector("#timestampStatus");
  const localTimeValue = document.querySelector("#timestampLocalTime");
  const utcTimeValue = document.querySelector("#timestampUtcTime");
  const secondsValue = document.querySelector("#timestampSeconds");
  const millisecondsValue = document.querySelector("#timestampMilliseconds");
  const isoValue = document.querySelector("#timestampIso");

  let lastCopyValue = "";
  const updateCopyState = setupCopyButtonState(copyButton, () => lastCopyValue);

  timestampToTimeButton.addEventListener("click", () => runGenerateAction(timestampToTimeButton, renderFromTimestamp));
  timeToTimestampButton.addEventListener("click", () => runGenerateAction(timeToTimestampButton, renderFromDateTime));
  nowButton.addEventListener("click", () => runGenerateAction(nowButton, renderNow));
  copyButton.addEventListener("click", copyTimestampResult);
  clearButton.addEventListener("click", clearTimestampTool);
  sampleButton.addEventListener("click", loadTimestampSample);

  renderDate(new Date(), "已显示当前时间。");

  function renderFromTimestamp() {
    const rawValue = timestampInput.value.trim();
    if (!rawValue) {
      setTimestampStatus("请输入 10 位秒级或 13 位毫秒级时间戳。", "error");
      timestampInput.focus();
      return false;
    }

    if (!/^-?\d+$/.test(rawValue)) {
      setTimestampStatus("时间戳只能包含数字，可以带负号。", "error");
      timestampInput.focus();
      return false;
    }

    const numericValue = Number(rawValue);
    if (!Number.isSafeInteger(numericValue)) {
      setTimestampStatus("时间戳数值过大，请检查输入是否完整。", "error");
      timestampInput.focus();
      return false;
    }

    const milliseconds = Math.abs(numericValue) < 10_000_000_000 ? numericValue * 1000 : numericValue;
    const date = new Date(milliseconds);
    if (Number.isNaN(date.getTime())) {
      setTimestampStatus("无法解析该时间戳，请检查输入。", "error");
      timestampInput.focus();
      return false;
    }

    return renderDate(date, "时间戳转换完成。");
  }

  function renderFromDateTime() {
    if (!dateTimeInput.value) {
      setTimestampStatus("请选择或输入日期时间。", "error");
      dateTimeInput.focus();
      return false;
    }

    const date = new Date(dateTimeInput.value);
    if (Number.isNaN(date.getTime())) {
      setTimestampStatus("无法解析该日期时间，请检查输入。", "error");
      dateTimeInput.focus();
      return false;
    }

    return renderDate(date, "日期时间转换完成。");
  }

  function renderNow() {
    return renderDate(new Date(), "已更新为当前时间。");
  }

  async function copyTimestampResult() {
    const value = lastCopyValue || millisecondsValue.textContent;
    if (!value || value === "-") {
      setTimestampStatus("当前没有可复制的转换结果。", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      setTimestampStatus("已复制毫秒级时间戳到剪贴板。", "success");
    } catch (error) {
      setTimestampStatus("复制失败，请手动复制结果。", "error");
    }
  }

  function clearTimestampTool() {
    timestampInput.value = "";
    dateTimeInput.value = "";
    lastCopyValue = "";
    localTimeValue.textContent = "-";
    utcTimeValue.textContent = "-";
    secondsValue.textContent = "-";
    millisecondsValue.textContent = "-";
    isoValue.textContent = "-";
    clearHighlightSummary(localTimeValue.closest(".result-panel"));
    updateCopyState();
    setTimestampStatus("已清空输入和结果。", "success");
    timestampInput.focus();
  }

  function loadTimestampSample() {
    timestampInput.value = "1719460800";
    renderFromTimestamp();
  }

  function renderDate(date, message) {
    const milliseconds = date.getTime();
    const seconds = Math.floor(milliseconds / 1000);

    timestampInput.value = String(milliseconds);
    dateTimeInput.value = toDateTimeLocalValue(date);
    localTimeValue.textContent = formatLocalDateTime(date);
    utcTimeValue.textContent = date.toUTCString();
    secondsValue.textContent = String(seconds);
    millisecondsValue.textContent = String(milliseconds);
    isoValue.textContent = date.toISOString();
    renderHighlightSummary(localTimeValue.closest(".result-panel"), {
      label: "转换结果",
      value: formatLocalDateTime(date),
      meta: `毫秒级时间戳 ${milliseconds}`,
      badge: "本地时间"
    });
    lastCopyValue = String(milliseconds);
    updateCopyState();
    setTimestampStatus(message, "success");
    return true;
  }

  function setTimestampStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function toDateTimeLocalValue(date) {
  const offsetMs = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offsetMs).toISOString().slice(0, 16);
}

function formatLocalDateTime(date) {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function initDnsTool() {
  const form = document.querySelector("#dnsLookupForm");
  if (!form) return;

  const domainInput = document.querySelector("#dnsDomainInput");
  const typeSelect = document.querySelector("#dnsTypeSelect");
  const resultBox = document.querySelector("#dnsResultBox");
  const errorBox = document.querySelector("#dnsErrorBox");
  const tbody = document.querySelector("#dnsResultBody");
  const resultTitle = document.querySelector("#dnsResultTitle");
  const copyButton = document.querySelector("#dnsCopyButton");
  const clearButton = document.querySelector("#dnsClearButton");
  const sampleButton = document.querySelector("#dnsSampleButton");
  const submitButton = form.querySelector("button[type='submit']");

  let lastRecordsText = "";
  const updateCopyState = setupCopyButtonState(copyButton, () => lastRecordsText);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await runGenerateAction(submitButton, queryDns);
  });
  copyButton.addEventListener("click", copyDnsResult);
  clearButton.addEventListener("click", clearDnsTool);
  sampleButton.addEventListener("click", loadDnsSample);

  async function queryDns() {
    const domain = domainInput.value.trim();
    const type = typeSelect.value;
    setDnsError("");
    resultBox.hidden = true;
    tbody.textContent = "";
    lastRecordsText = "";
    updateCopyState();

    if (!domain) {
      setDnsError("请输入要查询的域名。");
      domainInput.focus();
      return false;
    }

    submitButton.disabled = true;
    submitButton.textContent = "查询中";

    try {
      const response = await fetch(`/api/dns-lookup?domain=${encodeURIComponent(domain)}&type=${encodeURIComponent(type)}`);
      const payload = await response.json();

      if (!payload.ok) {
        setDnsError(payload.message || "DNS 查询失败，请稍后再试。");
        return false;
      }

      renderDnsResult(payload.data);
      return true;
    } catch (error) {
      setDnsError("网络异常或服务暂不可用，请稍后再试。");
      return false;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "查询";
    }
  }

  async function copyDnsResult() {
    if (!lastRecordsText) {
      setDnsError("当前没有可复制的 DNS 查询结果。");
      return;
    }

    try {
      await navigator.clipboard.writeText(lastRecordsText);
      setDnsError("");
    } catch (error) {
      setDnsError("复制失败，请手动复制结果。");
    }
  }

  function clearDnsTool() {
    domainInput.value = "";
    typeSelect.value = "A";
    tbody.textContent = "";
    lastRecordsText = "";
    updateCopyState();
    resultBox.hidden = true;
    setDnsError("");
    domainInput.focus();
  }

  function loadDnsSample() {
    domainInput.value = "example.com";
    typeSelect.value = "A";
    domainInput.focus();
  }

  function renderDnsResult(data) {
    resultTitle.textContent = `${data.domain} 的 ${data.type} 记录`;
    const rows = data.records.map((record, index) => {
      const fields = Object.entries(record)
        .filter(([, value]) => value !== undefined && value !== null && value !== "")
        .map(([key, value]) => `${key}: ${value}`)
        .join(" / ");
      return {
        index: index + 1,
        value: record.value || "-",
        detail: fields || "-"
      };
    });

    if (rows.length > 0) {
      const summary = document.createElement("tr");
      summary.className = "lookup-summary-row";
      summary.innerHTML = `
        <td colspan="3">
          <div class="lookup-summary-card">
            <span class="lookup-summary-label">首条记录</span>
            <strong class="lookup-summary-value">${escapeText(rows[0].value)}</strong>
            <span class="lookup-summary-meta">${escapeText(rows[0].detail)}</span>
            <span class="lookup-summary-badge">${escapeText(data.type)}</span>
          </div>
        </td>
      `;
      tbody.appendChild(summary);
    }

    for (const row of rows) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${row.index}</td><td>${escapeText(row.value)}</td><td>${escapeText(row.detail)}</td>`;
      tbody.appendChild(tr);
    }

    lastRecordsText = rows.map((row) => `${row.index}. ${row.detail}`).join("\n");
    updateCopyState();
    resultBox.hidden = false;
  }

  function setDnsError(message) {
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }
}

function escapeText(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function initDomainTool() {
  const form = document.querySelector("#domainLookupForm");
  if (!form) return;

  const input = document.querySelector("#domainInput");
  const resultBox = document.querySelector("#domainResultBox");
  const errorBox = document.querySelector("#domainErrorBox");
  const title = document.querySelector("#domainResultTitle");
  const tbody = document.querySelector("#domainResultBody");
  const copyButton = document.querySelector("#domainCopyButton");
  const clearButton = document.querySelector("#domainClearButton");
  const sampleButton = document.querySelector("#domainSampleButton");
  const submitButton = form.querySelector("button[type='submit']");

  let lastResultText = "";
  const updateCopyState = setupCopyButtonState(copyButton, () => lastResultText);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await runGenerateAction(submitButton, queryDomain);
  });
  copyButton.addEventListener("click", copyDomainResult);
  clearButton.addEventListener("click", clearDomainTool);
  sampleButton.addEventListener("click", loadDomainSample);

  async function queryDomain() {
    const domain = input.value.trim();
    setDomainError("");
    resultBox.hidden = true;
    tbody.textContent = "";
    lastResultText = "";
    updateCopyState();

    if (!domain) {
      setDomainError("请输入要查询的域名。");
      input.focus();
      return false;
    }

    submitButton.disabled = true;
    submitButton.textContent = "查询中";

    try {
      const response = await fetch(`/api/domain-lookup?domain=${encodeURIComponent(domain)}`);
      const payload = await response.json();

      if (!payload.ok) {
        setDomainError(payload.message || "域名查询失败，请稍后再试。");
        return false;
      }

      renderDomainResult(payload.data);
      return true;
    } catch (error) {
      setDomainError("网络异常或服务暂不可用，请稍后再试。");
      return false;
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "查询";
    }
  }

  async function copyDomainResult() {
    if (!lastResultText) {
      setDomainError("当前没有可复制的域名查询结果。");
      return;
    }

    try {
      await navigator.clipboard.writeText(lastResultText);
      setDomainError("");
    } catch (error) {
      setDomainError("复制失败，请手动复制结果。");
    }
  }

  function clearDomainTool() {
    input.value = "";
    tbody.textContent = "";
    lastResultText = "";
    updateCopyState();
    resultBox.hidden = true;
    setDomainError("");
    input.focus();
  }

  function loadDomainSample() {
    input.value = "example.com";
    input.focus();
  }

  function renderDomainResult(data) {
    title.textContent = `${data.domain} 的域名解析结果`;
    const rows = [];

    for (const value of data.cname) {
      rows.push({ type: "CNAME", value, detail: "别名记录" });
    }
    for (const value of data.ipv4) {
      const location = data.ipLocations.find((item) => item.ip === value);
      rows.push({ type: "A", value, detail: location ? `${location.location} / ${location.isp}` : "IPv4 地址" });
    }
    for (const value of data.ipv6) {
      const location = data.ipLocations.find((item) => item.ip === value);
      rows.push({ type: "AAAA", value, detail: location ? `${location.location} / ${location.isp}` : "IPv6 地址" });
    }

    const primary = rows.find((row) => row.type === "A" || row.type === "AAAA") || rows[0];
    if (primary) {
      const summary = document.createElement("tr");
      summary.className = "lookup-summary-row";
      summary.innerHTML = `
        <td colspan="3">
          <div class="lookup-summary-card">
            <span class="lookup-summary-label">主要解析</span>
            <strong class="lookup-summary-value">${escapeText(primary.value)}</strong>
            <span class="lookup-summary-meta">${escapeText(primary.detail)}</span>
            <span class="lookup-summary-badge">${escapeText(primary.type)}</span>
          </div>
        </td>
      `;
      tbody.appendChild(summary);
    }

    for (const row of rows) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${escapeText(row.type)}</td><td>${escapeText(row.value)}</td><td>${escapeText(row.detail)}</td>`;
      tbody.appendChild(tr);
    }

    lastResultText = rows.map((row) => `${row.type}: ${row.value} ${row.detail}`).join("\n");
    updateCopyState();
    resultBox.hidden = false;
  }

  function setDomainError(message) {
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }
}

function initUuidTool() {
  const countInput = document.querySelector("#uuidCountInput");
  if (!countInput) return;

  const uppercaseInput = document.querySelector("#uuidUppercaseInput");
  const hyphenInput = document.querySelector("#uuidHyphenInput");
  const output = document.querySelector("#uuidOutput");
  const generateButton = document.querySelector("#uuidGenerateButton");
  const copyButton = document.querySelector("#uuidCopyButton");
  const clearButton = document.querySelector("#uuidClearButton");
  const sampleButton = document.querySelector("#uuidSampleButton");
  const statusBox = document.querySelector("#uuidStatus");
  const updateCopyState = setupCopyButtonState(copyButton, () => output.value, [output]);

  generateButton.addEventListener("click", () => runGenerateAction(generateButton, generateUuids));
  copyButton.addEventListener("click", copyUuids);
  clearButton.addEventListener("click", clearUuids);
  sampleButton.addEventListener("click", loadUuidSample);

  generateUuids();

  function generateUuids() {
    const count = Number(countInput.value);
    if (!Number.isInteger(count) || count < 1 || count > 100) {
      setUuidStatus("生成数量请输入 1 到 100 之间的整数。", "error");
      countInput.focus();
      return false;
    }

    const values = Array.from({ length: count }, () => formatUuid(crypto.randomUUID()));
    output.value = values.join("\n");
    updateCopyState();
    setUuidStatus(`已生成 ${count} 个 UUID。`, "success");
    return true;
  }

  async function copyUuids() {
    if (!output.value.trim()) {
      setUuidStatus("当前没有可复制的 UUID。", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(output.value);
      setUuidStatus("已复制到剪贴板。", "success");
    } catch (error) {
      output.select();
      setUuidStatus("复制失败，请手动复制选中的内容。", "error");
    }
  }

  function clearUuids() {
    output.value = "";
    updateCopyState();
    setUuidStatus("已清空结果。", "success");
    countInput.focus();
  }

  function loadUuidSample() {
    countInput.value = "5";
    uppercaseInput.checked = false;
    hyphenInput.checked = true;
    generateUuids();
  }

  function formatUuid(value) {
    let result = hyphenInput.checked ? value : value.replaceAll("-", "");
    if (uppercaseInput.checked) {
      result = result.toUpperCase();
    }
    return result;
  }

  function setUuidStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function initHashTool() {
  const input = document.querySelector("#hashInput");
  if (!input) return;

  const algorithmSelect = document.querySelector("#hashAlgorithmSelect");
  const output = document.querySelector("#hashOutput");
  const generateButton = document.querySelector("#hashGenerateButton");
  const copyButton = document.querySelector("#hashCopyButton");
  const clearButton = document.querySelector("#hashClearButton");
  const sampleButton = document.querySelector("#hashSampleButton");
  const uppercaseInput = document.querySelector("#hashUppercaseInput");
  const statusBox = document.querySelector("#hashStatus");
  const updateCopyState = setupCopyButtonState(copyButton, () => output.value, [output]);

  generateButton.addEventListener("click", () => runGenerateAction(generateButton, generateHash));
  copyButton.addEventListener("click", copyHash);
  clearButton.addEventListener("click", clearHashTool);
  sampleButton.addEventListener("click", loadHashSample);
  uppercaseInput.addEventListener("change", () => {
    if (output.value) {
      output.value = uppercaseInput.checked ? output.value.toUpperCase() : output.value.toLowerCase();
      renderHashSummary();
    }
  });

  loadHashSample();

  async function generateHash() {
    if (!input.value) {
      setHashStatus("请输入需要计算哈希的文本。", "error");
      input.focus();
      return false;
    }

    try {
      const bytes = new TextEncoder().encode(input.value);
      const digest = await crypto.subtle.digest(algorithmSelect.value, bytes);
      const hash = [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
      output.value = uppercaseInput.checked ? hash.toUpperCase() : hash;
      renderHashSummary();
      updateCopyState();
      setHashStatus(`${algorithmSelect.value} 计算完成。`, "success");
      return true;
    } catch (error) {
      output.value = "";
      clearHighlightSummary(output.closest(".editor-shell"));
      updateCopyState();
      setHashStatus("哈希计算失败，请检查浏览器是否支持该算法。", "error");
      return false;
    }
  }

  async function copyHash() {
    if (!output.value.trim()) {
      setHashStatus("当前没有可复制的哈希结果。", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(output.value);
      setHashStatus("已复制到剪贴板。", "success");
    } catch (error) {
      output.select();
      setHashStatus("复制失败，请手动复制选中的内容。", "error");
    }
  }

  function clearHashTool() {
    input.value = "";
    output.value = "";
    clearHighlightSummary(output.closest(".editor-shell"));
    updateCopyState();
    setHashStatus("已清空输入和结果。", "success");
    input.focus();
  }

  function loadHashSample() {
    input.value = "实用工具吧 hash generator";
    algorithmSelect.value = "SHA-256";
    uppercaseInput.checked = false;
    generateHash();
  }

  function renderHashSummary() {
    renderHighlightSummary(output.closest(".editor-shell"), {
      label: "哈希摘要",
      value: output.value.slice(0, 32),
      meta: output.value.length > 32 ? output.value : `${input.value.length} 字符`,
      badge: algorithmSelect.value
    });
  }

  function setHashStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function initUtmTool() {
  const baseUrlInput = document.querySelector("#utmBaseUrl");
  if (!baseUrlInput) return;

  const sourceInput = document.querySelector("#utmSource");
  const mediumInput = document.querySelector("#utmMedium");
  const campaignInput = document.querySelector("#utmCampaign");
  const termInput = document.querySelector("#utmTerm");
  const contentInput = document.querySelector("#utmContent");
  const presetSelect = document.querySelector("#utmPresetSelect");
  const output = document.querySelector("#utmOutput");
  const buildButton = document.querySelector("#utmBuildButton");
  const copyButton = document.querySelector("#utmCopyButton");
  const clearButton = document.querySelector("#utmClearButton");
  const sampleButton = document.querySelector("#utmSampleButton");
  const statusBox = document.querySelector("#utmStatus");
  const updateCopyState = setupCopyButtonState(copyButton, () => output.value, [output]);

  const presets = {
    google_cpc: { source: "google", medium: "cpc", campaign: "summer_sale" },
    baidu_cpc: { source: "baidu", medium: "cpc", campaign: "brand_search" },
    wechat_social: { source: "wechat", medium: "social", campaign: "official_account" },
    email_newsletter: { source: "newsletter", medium: "email", campaign: "weekly_digest" },
    xiaohongshu_social: { source: "xiaohongshu", medium: "social", campaign: "kol_launch" }
  };

  buildButton.addEventListener("click", () => runGenerateAction(buildButton, buildUtmUrl));
  copyButton.addEventListener("click", copyUtmUrl);
  clearButton.addEventListener("click", clearUtmTool);
  sampleButton.addEventListener("click", loadUtmSample);
  presetSelect.addEventListener("change", applyUtmPreset);

  loadUtmSample();

  function applyUtmPreset() {
    const preset = presets[presetSelect.value];
    if (!preset) return;

    sourceInput.value = preset.source;
    mediumInput.value = preset.medium;
    campaignInput.value = preset.campaign;
    buildUtmUrl();
  }

  function buildUtmUrl() {
    const baseUrl = baseUrlInput.value.trim();
    if (!baseUrl) {
      setUtmStatus("请输入目标链接。", "error");
      baseUrlInput.focus();
      return false;
    }

    const requiredFields = [
      [sourceInput, "utm_source"],
      [mediumInput, "utm_medium"],
      [campaignInput, "utm_campaign"]
    ];
    const missing = requiredFields.find(([field]) => !field.value.trim());
    if (missing) {
      setUtmStatus(`请填写 ${missing[1]}。`, "error");
      missing[0].focus();
      return false;
    }

    try {
      const url = createUrl(baseUrl);
      appendParam(url, "utm_source", sourceInput.value);
      appendParam(url, "utm_medium", mediumInput.value);
      appendParam(url, "utm_campaign", campaignInput.value);
      appendParam(url, "utm_term", termInput.value);
      appendParam(url, "utm_content", contentInput.value);
      output.value = url.toString();
      updateCopyState();
      setUtmStatus("UTM 链接已生成。", "success");
      return true;
    } catch (error) {
      output.value = "";
      updateCopyState();
      setUtmStatus("目标链接格式不正确，请输入完整 URL 或有效域名。", "error");
      return false;
    }
  }

  async function copyUtmUrl() {
    if (!output.value.trim()) {
      setUtmStatus("当前没有可复制的 UTM 链接。", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(output.value);
      setUtmStatus("已复制到剪贴板。", "success");
    } catch (error) {
      output.select();
      setUtmStatus("复制失败，请手动复制选中的内容。", "error");
    }
  }

  function clearUtmTool() {
    baseUrlInput.value = "";
    sourceInput.value = "";
    mediumInput.value = "";
    campaignInput.value = "";
    termInput.value = "";
    contentInput.value = "";
    output.value = "";
    presetSelect.value = "";
    updateCopyState();
    setUtmStatus("已清空输入和结果。", "success");
    baseUrlInput.focus();
  }

  function loadUtmSample() {
    baseUrlInput.value = "https://example.com/product?id=1001";
    presetSelect.value = "google_cpc";
    sourceInput.value = "google";
    mediumInput.value = "cpc";
    campaignInput.value = "summer_sale";
    termInput.value = "running shoes";
    contentInput.value = "banner_a";
    buildUtmUrl();
  }

  function createUrl(value) {
    if (/^https?:\/\//i.test(value)) {
      return new URL(value);
    }
    return new URL(`https://${value}`);
  }

  function appendParam(url, key, value) {
    const trimmed = value.trim();
    if (trimmed) {
      url.searchParams.set(key, trimmed);
    } else {
      url.searchParams.delete(key);
    }
  }

  function setUtmStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function initCurrencyTool() {
  const amountInput = document.querySelector("#currencyAmount");
  if (!amountInput) return;

  const fromSelect = document.querySelector("#currencyFrom");
  const toSelect = document.querySelector("#currencyTo");
  const rateInput = document.querySelector("#currencyRate");
  const rateSource = document.querySelector("#currencyRateSource");
  const rateMeta = document.querySelector("#currencyRateMeta");
  const convertButton = document.querySelector("#currencyConvertButton");
  const swapButton = document.querySelector("#currencySwapButton");
  const copyButton = document.querySelector("#currencyCopyButton");
  const refreshButton = document.querySelector("#currencyRefreshButton");
  const resetButton = document.querySelector("#currencyResetButton");
  const sampleButton = document.querySelector("#currencySampleButton");
  const statusBox = document.querySelector("#currencyStatus");
  const sourceValue = document.querySelector("#currencySourceValue");
  const targetValue = document.querySelector("#currencyTargetValue");
  const rateValue = document.querySelector("#currencyRateValue");
  const reverseRateValue = document.querySelector("#currencyReverseRateValue");

  const currencies = [
    { code: "CNY", name: "人民币", symbol: "¥", usdRate: 7.25 },
    { code: "USD", name: "美元", symbol: "$", usdRate: 1 },
    { code: "EUR", name: "欧元", symbol: "€", usdRate: 0.92 },
    { code: "JPY", name: "日元", symbol: "¥", usdRate: 157 },
    { code: "HKD", name: "港币", symbol: "HK$", usdRate: 7.81 },
    { code: "GBP", name: "英镑", symbol: "£", usdRate: 0.79 },
    { code: "AUD", name: "澳元", symbol: "A$", usdRate: 1.52 },
    { code: "CAD", name: "加元", symbol: "C$", usdRate: 1.37 },
    { code: "SGD", name: "新加坡元", symbol: "S$", usdRate: 1.35 },
    { code: "KRW", name: "韩元", symbol: "₩", usdRate: 1380 },
    { code: "THB", name: "泰铢", symbol: "฿", usdRate: 36.7 }
  ];

  const byCode = new Map(currencies.map((currency) => [currency.code, currency]));
  let liveRates = null;
  let rateProvider = "";
  let rateUpdatedAt = "";
  let rateNextUpdateAt = "";
  let lastResultText = "";
  const updateCopyState = setupCopyButtonState(copyButton, () => lastResultText);

  for (const currency of currencies) {
    const label = `${currency.code} - ${currency.name}`;
    fromSelect.appendChild(new Option(label, currency.code));
    toSelect.appendChild(new Option(label, currency.code));
  }

  amountInput.value = "1000";
  fromSelect.value = "CNY";
  toSelect.value = "USD";
  syncRateInput();
  convertCurrency();
  loadLiveRates();

  convertButton.addEventListener("click", () => runGenerateAction(convertButton, convertCurrency));
  swapButton.addEventListener("click", () => runGenerateAction(swapButton, swapCurrencies));
  copyButton.addEventListener("click", copyCurrencyResult);
  refreshButton.addEventListener("click", () => runGenerateAction(refreshButton, loadLiveRates));
  resetButton.addEventListener("click", () => runGenerateAction(resetButton, resetCurrencyRate));
  sampleButton.addEventListener("click", () => runGenerateAction(sampleButton, loadCurrencySample));
  fromSelect.addEventListener("change", () => {
    syncRateInput();
    convertCurrency();
  });
  toSelect.addEventListener("change", () => {
    syncRateInput();
    convertCurrency();
  });
  amountInput.addEventListener("input", () => {
    lastResultText = "";
    updateCopyState();
    setCurrencyStatus("", "");
  });
  rateInput.addEventListener("input", () => {
    lastResultText = "";
    updateCopyState();
    setCurrencyStatus("", "");
  });

  async function loadLiveRates() {
    refreshButton.disabled = true;
    setCurrencyMeta("正在更新汇率", "正在为你更新今日参考汇率...");

    try {
      const response = await fetch("/api/exchange-rates");
      const payload = await response.json();

      if (!payload.ok && !payload.data) {
        throw new Error(payload.message || "exchange rate api failed");
      }

      applyLiveRates(payload.data);
      syncRateInput();
      convertCurrency();
      const cacheText = payload.data.cached ? "，已为你快速加载" : "";
      setCurrencyStatus(`今日参考汇率已更新${cacheText}。`, "success");
      return true;
    } catch (error) {
      liveRates = null;
      syncRateInput();
      convertCurrency();
      setCurrencyMeta("备用参考汇率", "暂时没有拿到最新汇率，已使用备用汇率继续计算。");
      setCurrencyStatus("最新汇率暂时不可用，已使用备用汇率，你也可以手动调整。", "error");
      return false;
    } finally {
      refreshButton.disabled = false;
    }
  }

  function applyLiveRates(data) {
    liveRates = data?.rates || null;
    rateProvider = data?.provider || "ExchangeRate-API";
    rateUpdatedAt = data?.updatedAt || data?.fetchedAt || "";
    rateNextUpdateAt = data?.nextUpdateAt || "";
    const updatedText = rateUpdatedAt ? `更新时间：${formatRateTime(rateUpdatedAt)}` : "更新时间：刚刚获取";
    const nextText = rateNextUpdateAt ? `；下次更新：${formatRateTime(rateNextUpdateAt)}` : "";
    setCurrencyMeta("今日参考汇率", `${updatedText}${nextText}。付款前请以实际结算页面为准。`);
  }

  function convertCurrency() {
    const amount = Number(amountInput.value);
    const rate = Number(rateInput.value);
    if (!Number.isFinite(amount) || amount < 0) {
      setCurrencyStatus("请输入大于或等于 0 的金额。", "error");
      amountInput.focus();
      return false;
    }

    if (!Number.isFinite(rate) || rate <= 0) {
      setCurrencyStatus("请输入大于 0 的汇率。", "error");
      rateInput.focus();
      return false;
    }

    const from = byCode.get(fromSelect.value);
    const to = byCode.get(toSelect.value);
    const result = amount * rate;
    sourceValue.textContent = formatCurrencyAmount(amount, from);
    targetValue.textContent = formatCurrencyAmount(result, to);
    rateValue.textContent = `1 ${from.code} = ${formatNumber(rate)} ${to.code}`;
    reverseRateValue.textContent = `1 ${to.code} = ${formatNumber(1 / rate)} ${from.code}`;
    renderHighlightSummary(targetValue.closest(".result-panel"), {
      label: "换算结果",
      value: targetValue.textContent,
      meta: `${sourceValue.textContent} · ${rateValue.textContent}`,
      badge: to.code
    });
    lastResultText = `${sourceValue.textContent} = ${targetValue.textContent}\n${rateValue.textContent}\n汇率说明：${rateProvider ? "今日参考汇率" : "备用参考汇率"}`;
    updateCopyState();
    setCurrencyStatus("货币换算完成。结果适合快速估算，付款前请以实际结算汇率为准。", "success");
    return true;
  }

  function swapCurrencies() {
    const currentFrom = fromSelect.value;
    fromSelect.value = toSelect.value;
    toSelect.value = currentFrom;
    syncRateInput();
    return convertCurrency();
  }

  async function copyCurrencyResult() {
    if (!lastResultText) {
      setCurrencyStatus("当前没有可复制的换算结果。", "error");
      return;
    }

    try {
      await navigator.clipboard.writeText(lastResultText);
      setCurrencyStatus("已复制换算结果到剪贴板。", "success");
    } catch (error) {
      setCurrencyStatus("复制失败，请手动复制结果。", "error");
    }
  }

  function resetCurrencyRate() {
    syncRateInput();
    return convertCurrency();
  }

  function loadCurrencySample() {
    amountInput.value = "1000";
    fromSelect.value = "CNY";
    toSelect.value = "USD";
    syncRateInput();
    return convertCurrency();
  }

  function syncRateInput() {
    rateInput.value = formatInputNumber(getDefaultRate(fromSelect.value, toSelect.value));
  }

  function getDefaultRate(fromCode, toCode) {
    const fromRate = liveRates?.[fromCode] || byCode.get(fromCode).usdRate;
    const toRate = liveRates?.[toCode] || byCode.get(toCode).usdRate;
    return toRate / fromRate;
  }

  function formatCurrencyAmount(value, currency) {
    return `${currency.symbol}${formatNumber(value)} ${currency.code}`;
  }

  function formatNumber(value) {
    const digits = Math.abs(value) >= 100 ? 2 : 6;
    return new Intl.NumberFormat("zh-CN", {
      maximumFractionDigits: digits,
      minimumFractionDigits: 0
    }).format(value);
  }

  function formatInputNumber(value) {
    return Number(value.toFixed(8)).toString();
  }

  function formatRateTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return value;
    }
    return `${formatLocalDateTime(date)}`;
  }

  function setCurrencyMeta(title, detail) {
    rateSource.textContent = title;
    rateMeta.textContent = detail;
  }

  function setCurrencyStatus(message, type) {
    statusBox.textContent = message;
    statusBox.hidden = !message;
    statusBox.className = type ? `json-status ${type}` : "json-status";
  }
}

function initPostcodeTool() {
  const form = document.querySelector("#postcodeLookupForm");
  if (!form) return;

  const input = document.querySelector("#postcodeInput");
  const resultBox = document.querySelector("#postcodeResultBox");
  const errorBox = document.querySelector("#postcodeErrorBox");
  const tbody = document.querySelector("#postcodeResultBody");
  const title = document.querySelector("#postcodeResultTitle");
  const copyButton = document.querySelector("#postcodeCopyButton");
  const clearButton = document.querySelector("#postcodeClearButton");
  const sampleButton = document.querySelector("#postcodeSampleButton");
  const submitButton = form.querySelector("button[type='submit']");

  let lastResultText = "";
  let postcodeRecords = [];
  let postcodeRecordsPromise = null;
  const updateCopyState = setupCopyButtonState(copyButton, () => lastResultText);

  const exactRecords = [
    ["100000", "北京市", "北京市", "全市常用邮编"],
    ["100010", "北京市 东城区", "北京市", "东城区常用邮编"],
    ["100032", "北京市 西城区", "北京市", "西城区常用邮编"],
    ["100020", "北京市 朝阳区", "北京市", "朝阳区常用邮编"],
    ["100080", "北京市 海淀区", "北京市", "海淀区常用邮编"],
    ["100071", "北京市 丰台区", "北京市", "丰台区常用邮编"],
    ["200000", "上海市", "上海市", "全市常用邮编"],
    ["200001", "上海市 黄浦区", "上海市", "黄浦区常用邮编"],
    ["200030", "上海市 徐汇区", "上海市", "徐汇区常用邮编"],
    ["200120", "上海市 浦东新区", "上海市", "浦东新区常用邮编"],
    ["300000", "天津市", "天津市", "全市常用邮编"],
    ["400000", "重庆市", "重庆市", "全市常用邮编"],
    ["510000", "广东省 广州市", "广东省", "广州市常用邮编"],
    ["518000", "广东省 深圳市", "广东省", "深圳市常用邮编"],
    ["519000", "广东省 珠海市", "广东省", "珠海市常用邮编"],
    ["528000", "广东省 佛山市", "广东省", "佛山市常用邮编"],
    ["310000", "浙江省 杭州市", "浙江省", "杭州市常用邮编"],
    ["315000", "浙江省 宁波市", "浙江省", "宁波市常用邮编"],
    ["325000", "浙江省 温州市", "浙江省", "温州市常用邮编"],
    ["210000", "江苏省 南京市", "江苏省", "南京市常用邮编"],
    ["215000", "江苏省 苏州市", "江苏省", "苏州市常用邮编"],
    ["214000", "江苏省 无锡市", "江苏省", "无锡市常用邮编"],
    ["610000", "四川省 成都市", "四川省", "成都市常用邮编"],
    ["430000", "湖北省 武汉市", "湖北省", "武汉市常用邮编"],
    ["710000", "陕西省 西安市", "陕西省", "西安市常用邮编"],
    ["450000", "河南省 郑州市", "河南省", "郑州市常用邮编"],
    ["410000", "湖南省 长沙市", "湖南省", "长沙市常用邮编"],
    ["330000", "江西省 南昌市", "江西省", "南昌市常用邮编"],
    ["350000", "福建省 福州市", "福建省", "福州市常用邮编"],
    ["361000", "福建省 厦门市", "福建省", "厦门市常用邮编"],
    ["250000", "山东省 济南市", "山东省", "济南市常用邮编"],
    ["266000", "山东省 青岛市", "山东省", "青岛市常用邮编"],
    ["230000", "安徽省 合肥市", "安徽省", "合肥市常用邮编"],
    ["030000", "山西省 太原市", "山西省", "太原市常用邮编"],
    ["050000", "河北省 石家庄市", "河北省", "石家庄市常用邮编"],
    ["110000", "辽宁省 沈阳市", "辽宁省", "沈阳市常用邮编"],
    ["116000", "辽宁省 大连市", "辽宁省", "大连市常用邮编"],
    ["130000", "吉林省 长春市", "吉林省", "长春市常用邮编"],
    ["150000", "黑龙江省 哈尔滨市", "黑龙江省", "哈尔滨市常用邮编"],
    ["010000", "内蒙古自治区 呼和浩特市", "内蒙古自治区", "呼和浩特市常用邮编"],
    ["750000", "宁夏回族自治区 银川市", "宁夏回族自治区", "银川市常用邮编"],
    ["730000", "甘肃省 兰州市", "甘肃省", "兰州市常用邮编"],
    ["810000", "青海省 西宁市", "青海省", "西宁市常用邮编"],
    ["830000", "新疆维吾尔自治区 乌鲁木齐市", "新疆维吾尔自治区", "乌鲁木齐市常用邮编"],
    ["850000", "西藏自治区 拉萨市", "西藏自治区", "拉萨市常用邮编"],
    ["650000", "云南省 昆明市", "云南省", "昆明市常用邮编"],
    ["550000", "贵州省 贵阳市", "贵州省", "贵阳市常用邮编"],
    ["530000", "广西壮族自治区 南宁市", "广西壮族自治区", "南宁市常用邮编"],
    ["570000", "海南省 海口市", "海南省", "海口市常用邮编"],
    ["572000", "海南省 三亚市", "海南省", "三亚市常用邮编"]
  ].map(([code, area, province, note]) => ({ code, area, province, note }));

  const prefixRecords = [
    ["10", "北京市"], ["20", "上海市"], ["30", "天津市"], ["40", "重庆市"],
    ["05", "河北省"], ["06", "河北省"], ["07", "河北省"], ["03", "山西省"], ["04", "山西省"],
    ["01", "内蒙古自治区"], ["02", "内蒙古自治区"], ["11", "辽宁省"], ["12", "辽宁省"],
    ["13", "吉林省"], ["15", "黑龙江省"], ["16", "黑龙江省"], ["21", "江苏省"], ["22", "江苏省"],
    ["31", "浙江省"], ["32", "浙江省"], ["23", "安徽省"], ["24", "安徽省"], ["35", "福建省"],
    ["36", "福建省"], ["33", "江西省"], ["34", "江西省"], ["25", "山东省"], ["26", "山东省"],
    ["27", "山东省"], ["45", "河南省"], ["46", "河南省"], ["47", "河南省"], ["43", "湖北省"],
    ["44", "湖北省"], ["41", "湖南省"], ["42", "湖南省"], ["51", "广东省"], ["52", "广东省"],
    ["53", "广西壮族自治区"], ["54", "广西壮族自治区"], ["57", "海南省"], ["61", "四川省"],
    ["62", "四川省"], ["63", "四川省"], ["64", "四川省"], ["55", "贵州省"], ["56", "贵州省"],
    ["65", "云南省"], ["66", "云南省"], ["67", "云南省"], ["85", "西藏自治区"], ["71", "陕西省"],
    ["72", "陕西省"], ["73", "甘肃省"], ["74", "甘肃省"], ["81", "青海省"], ["75", "宁夏回族自治区"],
    ["83", "新疆维吾尔自治区"], ["84", "新疆维吾尔自治区"]
  ].map(([prefix, province]) => ({ prefix, province }));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    runGenerateAction(submitButton, queryPostcode);
  });
  copyButton.addEventListener("click", copyPostcodeResult);
  clearButton.addEventListener("click", clearPostcodeTool);
  sampleButton.addEventListener("click", loadPostcodeSample);

  updateCopyState();
  loadPostcodeRecords();

  function loadPostcodeRecords() {
    if (!postcodeRecordsPromise) {
      postcodeRecordsPromise = fetch("/assets/postcodes.json?v=20260707")
        .then((response) => {
          if (!response.ok) {
            throw new Error("postcode data load failed");
          }
          return response.json();
        })
        .then((payload) => {
          postcodeRecords = Array.isArray(payload.records) ? payload.records : [];
          return postcodeRecords;
        })
        .catch(() => {
          postcodeRecords = [];
          return postcodeRecords;
        });
    }
    return postcodeRecordsPromise;
  }

  async function queryPostcode() {
    const query = input.value.trim();
    setPostcodeError("");
    resultBox.hidden = true;
    tbody.textContent = "";
    lastResultText = "";
    updateCopyState();

    if (!query) {
      setPostcodeError("请输入邮政编码或地区关键词。");
      input.focus();
      return false;
    }

    await loadPostcodeRecords();
    const results = /^\d+$/.test(query) ? searchByCode(query) : searchByArea(query);
    if (results.length === 0) {
      setPostcodeError("暂未找到匹配结果，请尝试输入上一级城市、省份或完整 6 位邮编。");
      return false;
    }

    renderPostcodeResults(query, results.slice(0, 20));
    return true;
  }

  function searchByCode(query) {
    const normalized = query.padStart(query.length < 6 ? query.length : 6, "0");
    if (postcodeRecords.length > 0) {
      const legacyMatches = exactRecords
        .filter((record) => record.code === normalized || record.code.startsWith(normalized))
        .map((record) => ({ ...record, type: record.code === normalized ? "精确匹配" : "邮编前缀" }));
      return uniquePostcodeResults([
        ...legacyMatches,
        ...postcodeRecords
        .filter((record) => record.code === normalized || record.code.startsWith(normalized))
        .map((record) => ({ ...record, type: record.code === normalized ? "精确匹配" : record.type }))
      ]);
    }

    const exact = exactRecords
      .filter((record) => record.code === normalized || record.code.startsWith(normalized))
      .map((record) => ({ ...record, type: record.code === normalized ? "精确匹配" : "邮编前缀" }));

    const prefix = prefixRecords.find((record) => normalized.startsWith(record.prefix));
    if (prefix && normalized.length >= 2 && !exact.some((record) => record.area === prefix.province)) {
      exact.push({
        code: `${prefix.prefix}****`,
        area: prefix.province,
        province: prefix.province,
        type: "省级邮编段",
        note: "根据邮编前两位识别的省级归属，具体投递地址需继续核对。"
      });
    }

    return exact;
  }

  function searchByArea(query) {
    const normalized = query.replace(/\s+/g, "");
    if (postcodeRecords.length > 0) {
      const legacyMatches = exactRecords
        .filter((record) => record.area.replace(/\s+/g, "").includes(normalized) || record.province.includes(normalized))
        .map((record) => ({ ...record, type: record.area.replace(/\s+/g, "").endsWith(normalized) ? "常用区县匹配" : "常用关键词匹配" }));
      return uniquePostcodeResults([
        ...legacyMatches,
        ...postcodeRecords
        .filter((record) => {
          const haystack = `${record.area || ""}${record.province || ""}${record.city || ""}${record.district || ""}${record.keywords || ""}`.replace(/\s+/g, "");
          return haystack.includes(normalized);
        })
      ]).sort((left, right) => rankPostcodeMatch(left, normalized) - rankPostcodeMatch(right, normalized));
    }

    const direct = exactRecords
      .filter((record) => record.area.includes(normalized) || record.province.includes(normalized))
      .map((record) => ({ ...record, type: record.area.endsWith(normalized) ? "地区匹配" : "关键词匹配" }));
    return direct;
  }

  function uniquePostcodeResults(records) {
    const seen = new Set();
    return records.filter((record) => {
      const key = `${record.code}|${record.area}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  function rankPostcodeMatch(record, query) {
    const district = (record.district || "").replace(/\s+/g, "");
    const city = (record.city || "").replace(/\s+/g, "");
    const province = (record.province || "").replace(/\s+/g, "");
    const area = (record.area || "").replace(/\s+/g, "");
    if (String(record.type || "").startsWith("常用") && area.includes(query)) return 0;
    if (district === query) return 0;
    if (district.includes(query)) return 1;
    if (city === query) return 2;
    if (city.includes(query)) return 3;
    if (province === query) return 4;
    if (area.includes(query)) return 5;
    return 6;
  }

  function renderPostcodeResults(query, results) {
    title.textContent = `"${query}" 的邮政编码查询结果`;
    const primary = results[0];
    const summary = document.createElement("tr");
    summary.className = "postcode-summary-row";
    summary.innerHTML = `
      <td colspan="4">
        <div class="postcode-summary-card">
          <span class="postcode-summary-label">最佳匹配</span>
          <strong class="postcode-summary-code">${escapeText(primary.code)}</strong>
          <span class="postcode-summary-area">${escapeText(primary.area)}</span>
          <span class="postcode-summary-type">${escapeText(primary.type)}</span>
        </div>
      </td>
    `;
    tbody.appendChild(summary);

    for (const result of results) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td class="postcode-code-cell">${escapeText(result.code)}</td><td class="postcode-area-cell">${escapeText(result.area)}</td><td class="postcode-type-cell">${escapeText(result.type)}</td><td class="postcode-note-cell">${escapeText(result.note)}</td>`;
      tbody.appendChild(tr);
    }
    lastResultText = results.map((result) => `${result.code} ${result.area} ${result.type} ${result.note}`).join("\n");
    updateCopyState();
    resultBox.hidden = false;
  }

  async function copyPostcodeResult() {
    if (!lastResultText) {
      setPostcodeError("当前没有可复制的邮编查询结果。");
      return;
    }

    try {
      await navigator.clipboard.writeText(lastResultText);
      setPostcodeError("");
    } catch (error) {
      setPostcodeError("复制失败，请手动复制结果。");
    }
  }

  function clearPostcodeTool() {
    input.value = "";
    tbody.textContent = "";
    lastResultText = "";
    updateCopyState();
    resultBox.hidden = true;
    setPostcodeError("");
    input.focus();
  }

  function loadPostcodeSample() {
    input.value = "浦东";
    input.focus();
  }

  function setPostcodeError(message) {
    errorBox.textContent = message;
    errorBox.hidden = !message;
  }
}
