(function initCodeFormatterPage() {
  "use strict";

  const config = window.TOOL_PAGE_CONFIG;
  const engine = window.ToolsBarCodeFormatter;
  if (!config?.language || !engine || !window.ToolsBar) return;

  const runtime = window.ToolsBar.initTool({ slug: config.slug });
  const input = document.getElementById("formatterInput");
  const output = document.getElementById("formatterOutput");
  const inputStats = document.getElementById("formatterInputStats");
  const outputStats = document.getElementById("formatterOutputStats");
  const status = document.getElementById("formatterStatus");
  const runButton = document.getElementById("formatterRun");
  const copyButton = document.getElementById("formatterCopy");
  const downloadButton = document.getElementById("formatterDownload");
  const sampleButton = document.getElementById("formatterSample");
  const clearButton = document.getElementById("formatterClear");
  const fileInput = document.getElementById("formatterFile");
  const indent = document.getElementById("formatterIndent");
  const width = document.getElementById("formatterWidth");
  const quote = document.getElementById("formatterQuote");
  const semi = document.getElementById("formatterSemi");
  const dialect = document.getElementById("formatterDialect");
  const keywordCase = document.getElementById("formatterKeywordCase");
  const storageKey = `toolsbar:formatter:${config.slug}`;

  document.querySelectorAll(".formatter-js-option").forEach((element) => { element.hidden = config.language !== "javascript"; });
  document.querySelectorAll(".formatter-sql-option").forEach((element) => { element.hidden = config.language !== "sql"; });
  fileInput.accept = `.${config.fileExtension},text/plain`;

  try { input.value = localStorage.getItem(storageKey) || ""; } catch (error) {}
  updateStats();

  input.addEventListener("input", () => {
    updateStats();
    try {
      if (input.value.length <= 1_000_000) localStorage.setItem(storageKey, input.value);
    } catch (error) {}
  });

  runButton.addEventListener("click", () => {
    setBusy(true);
    hideStatus();
    runtime.run("format", () => engine.formatCode(config.language, input.value, getOptions()))
      .then((formatted) => {
        output.value = formatted;
        updateStats();
        showStatus("格式化完成。", "success");
      })
      .catch((error) => showStatus(normalizeError(error), "error"))
      .finally(() => setBusy(false));
  });

  copyButton.addEventListener("click", async () => {
    if (!output.value) return;
    await navigator.clipboard.writeText(output.value);
    runtime.trackCopy("formatted_code");
    showStatus("结果已复制。", "success");
  });

  downloadButton.addEventListener("click", () => {
    if (!output.value) return;
    const blob = new Blob([output.value], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `formatted.${config.fileExtension}`;
    link.click();
    URL.revokeObjectURL(link.href);
    runtime.trackDownload("formatted_code");
  });

  sampleButton.addEventListener("click", () => {
    input.value = config.sample || "";
    input.dispatchEvent(new Event("input"));
    output.value = "";
    updateStats();
    hideStatus();
  });

  clearButton.addEventListener("click", () => {
    input.value = "";
    output.value = "";
    try { localStorage.removeItem(storageKey); } catch (error) {}
    updateStats();
    hideStatus();
    input.focus();
  });

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      showStatus("文件超过 1 MB，暂不支持导入。", "error");
      fileInput.value = "";
      return;
    }
    input.value = await file.text();
    input.dispatchEvent(new Event("input"));
    output.value = "";
    updateStats();
    hideStatus();
    fileInput.value = "";
  });

  function getOptions() {
    return {
      tabWidth: indent.value === "4" ? 4 : 2,
      useTabs: indent.value === "tab",
      printWidth: Number(width.value),
      singleQuote: quote.value === "single",
      semi: semi.value === "yes",
      dialect: dialect.value,
      keywordCase: keywordCase.value
    };
  }

  function setBusy(busy) {
    runButton.disabled = busy;
    runButton.textContent = busy ? "正在格式化…" : "格式化代码";
  }

  function updateStats() {
    inputStats.textContent = describeText(input.value);
    outputStats.textContent = describeText(output.value);
    copyButton.disabled = !output.value;
    downloadButton.disabled = !output.value;
  }

  function describeText(value) {
    const lines = value ? value.split(/\r?\n/).length : 0;
    return `${lines}行 / ${value.length}字符`;
  }

  function showStatus(message, type) {
    status.textContent = message;
    status.className = `formatter-status ${type}`;
    status.hidden = false;
  }

  function hideStatus() {
    status.hidden = true;
    status.textContent = "";
  }

  function normalizeError(error) {
    const message = error?.message || "格式化失败，请检查代码语法。";
    return message.length > 240 ? `${message.slice(0, 240)}…` : message;
  }
})();
