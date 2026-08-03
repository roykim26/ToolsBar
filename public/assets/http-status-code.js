(function initHttpStatusCodeTool() {
  "use strict";

  const data = window.ToolsBarHttpStatusCodes;
  const form = document.getElementById("httpStatusForm");
  if (!data || !form || !window.ToolsBar) return;

  const runtime = window.ToolsBar.initTool({ slug: "http-status-code" });
  const input = document.getElementById("httpStatusInput");
  const message = document.getElementById("httpStatusMessage");
  const result = document.getElementById("httpStatusResult");
  const quickButtons = document.getElementById("httpStatusQuickButtons");
  const copyButton = document.getElementById("httpStatusCopy");
  let currentStatus = null;

  for (const code of data.priorityCodes) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = code;
    button.dataset.code = code;
    button.addEventListener("click", () => showCode(code));
    quickButtons.appendChild(button);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    showCode(input.value);
  });

  input.addEventListener("input", () => {
    input.value = input.value.replace(/\D/g, "").slice(0, 3);
  });

  copyButton.addEventListener("click", async () => {
    if (!currentStatus) return;
    await navigator.clipboard.writeText(toPlainText(currentStatus));
    runtime.trackCopy("status_explanation");
    showMessage("状态码说明已复制。", "success");
  });

  const initialCode = new URLSearchParams(window.location.search).get("code");
  if (initialCode && data.getByCode(initialCode)) showCode(initialCode);

  function showCode(value) {
    const code = Number(value);
    const status = data.getByCode(code);
    input.value = Number.isFinite(code) ? String(code) : "";
    if (!status) {
      currentStatus = null;
      result.hidden = true;
      runtime.trackQueryEvent("error", "status_lookup");
      showMessage("暂未收录该状态码，请输入 100–599 范围内的常见 HTTP 状态码。", "error");
      return;
    }

    currentStatus = status;
    runtime.track("status_lookup", { operation: String(code) });
    runtime.trackQueryEvent("success", "status_lookup");
    setText("httpStatusCodeValue", status.code);
    setText("httpStatusName", status.name);
    setText("httpStatusMeaning", status.meaning);
    setText("httpStatusFamily", getFamily(status.code));
    renderList("httpStatusCauses", status.causes);
    renderList("httpStatusAdvice", status.advice);
    result.dataset.family = String(Math.floor(status.code / 100));
    result.hidden = false;
    message.hidden = true;
    updateQuickButtons(status.code);
  }

  function renderList(id, items) {
    const list = document.getElementById(id);
    list.replaceChildren();
    for (const text of items) {
      const item = document.createElement("li");
      item.textContent = text;
      list.appendChild(item);
    }
  }

  function updateQuickButtons(activeCode) {
    for (const button of quickButtons.querySelectorAll("button")) {
      button.classList.toggle("active", Number(button.dataset.code) === activeCode);
    }
  }

  function getFamily(code) {
    return {
      1: "信息响应",
      2: "成功响应",
      3: "重定向",
      4: "客户端错误",
      5: "服务器错误"
    }[Math.floor(code / 100)] || "HTTP 状态";
  }

  function toPlainText(status) {
    return [
      `${status.code} ${status.name}`,
      status.meaning,
      "",
      "常见原因：",
      ...status.causes.map((item) => `- ${item}`),
      "",
      "处理建议：",
      ...status.advice.map((item) => `- ${item}`)
    ].join("\n");
  }

  function showMessage(text, type) {
    message.textContent = text;
    message.className = `json-status ${type}`;
    message.hidden = false;
  }

  function setText(id, value) {
    document.getElementById(id).textContent = String(value);
  }
})();
