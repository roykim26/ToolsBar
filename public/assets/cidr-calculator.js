(function initCidrCalculator() {
  "use strict";

  const form = document.getElementById("cidrForm");
  if (!form || !window.ToolsBar || !window.ToolsBarCidr) return;

  const runtime = window.ToolsBar.initTool({ slug: "cidr-calculator" });
  const input = document.getElementById("cidrInput");
  const status = document.getElementById("cidrStatus");
  const resultPanel = document.getElementById("cidrResult");
  const copyButton = document.getElementById("cidrCopy");
  const sampleButton = document.getElementById("cidrSample");
  const clearButton = document.getElementById("cidrClear");
  const storageKey = "toolsbar:cidr-calculator:input";
  let currentResult = null;

  try { input.value = localStorage.getItem(storageKey) || ""; } catch (error) {}
  input.addEventListener("input", () => {
    try { localStorage.setItem(storageKey, input.value); } catch (error) {}
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      currentResult = await runtime.run("calculate_cidr", () => window.ToolsBarCidr.calculate(input.value));
      render(currentResult);
      resultPanel.hidden = false;
      copyButton.disabled = false;
      showStatus("子网计算完成。", "success");
    } catch (error) {
      currentResult = null;
      resultPanel.hidden = true;
      copyButton.disabled = true;
      showStatus(error.message || "CIDR 输入格式不正确。", "error");
    }
  });

  sampleButton.addEventListener("click", () => {
    input.value = "192.168.10.42/24";
    input.dispatchEvent(new Event("input"));
    form.requestSubmit();
  });

  clearButton.addEventListener("click", () => {
    input.value = "";
    currentResult = null;
    resultPanel.hidden = true;
    status.hidden = true;
    copyButton.disabled = true;
    try { localStorage.removeItem(storageKey); } catch (error) {}
    input.focus();
  });

  copyButton.addEventListener("click", async () => {
    if (!currentResult) return;
    await navigator.clipboard.writeText(window.ToolsBarCidr.toPlainText(currentResult));
    runtime.trackCopy("cidr_result");
    showStatus("计算结果已复制。", "success");
  });

  function render(result) {
    const fields = {
      cidrNetwork: result.networkAddress,
      cidrBroadcast: result.broadcastAddress,
      cidrUsableRange: result.usableRange,
      cidrTotal: result.totalAddresses,
      cidrUsableCount: `可用 ${result.usableAddresses} 个`,
      cidrMask: result.subnetMask,
      cidrWildcard: result.wildcardMask
    };
    for (const [id, value] of Object.entries(fields)) {
      document.getElementById(id).textContent = value;
    }

    const binaryRows = document.getElementById("cidrBinaryRows");
    binaryRows.replaceChildren();
    const labels = {
      ip: "输入 IP",
      network: "网络地址",
      broadcast: "广播地址",
      subnetMask: "子网掩码",
      wildcardMask: "通配符掩码"
    };
    for (const [key, label] of Object.entries(labels)) {
      const row = document.createElement("div");
      const name = document.createElement("span");
      const value = document.createElement("code");
      name.textContent = label;
      value.textContent = result.binary[key];
      row.append(name, value);
      binaryRows.appendChild(row);
    }
  }

  function showStatus(message, type) {
    status.textContent = message;
    status.className = `json-status ${type}`;
    status.hidden = false;
  }
})();
