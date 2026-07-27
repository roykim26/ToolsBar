(function initCodeFormatterPage() {
  "use strict";

  const config = window.TOOL_PAGE_CONFIG;
  const engine = window.ToolsBarCodeFormatter;
  const utils = window.ToolsBarCodeFormatterUtils;
  if (!config?.language || !engine || !utils || !window.ToolsBar) return;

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
  const editors = document.getElementById("formatterEditors");
  const dropZone = document.getElementById("formatterDropZone");
  const sideLayoutButton = document.getElementById("formatterLayoutSide");
  const stackLayoutButton = document.getElementById("formatterLayoutStack");
  const indent = document.getElementById("formatterIndent");
  const width = document.getElementById("formatterWidth");
  const quote = document.getElementById("formatterQuote");
  const semi = document.getElementById("formatterSemi");
  const dialect = document.getElementById("formatterDialect");
  const keywordCase = document.getElementById("formatterKeywordCase");
  const storageKey = `toolsbar:formatter:${config.slug}`;
  const layoutStorageKey = "toolsbar:formatter:layout";
  const mobileLayoutQuery = window.matchMedia("(max-width: 860px)");
  let layoutPreference = readStorage(layoutStorageKey) || "side";

  document.querySelectorAll(".formatter-js-option").forEach((element) => { element.hidden = config.language !== "javascript"; });
  document.querySelectorAll(".formatter-sql-option").forEach((element) => { element.hidden = config.language !== "sql"; });
  fileInput.accept = `.${config.fileExtension},text/plain`;

  input.value = readStorage(storageKey) || "";
  applyLayout();
  updateStats();

  input.addEventListener("input", () => {
    updateStats();
    try {
      if (input.value.length <= utils.MAX_INPUT_SIZE) localStorage.setItem(storageKey, input.value);
    } catch (error) {}
  });

  runButton.addEventListener("click", () => {
    setBusy(true);
    hideStatus();
    runtime.run("format", () => engine.formatCode(config.language, input.value, getOptions()))
      .then((formatted) => {
        output.value = formatted;
        input.removeAttribute("aria-invalid");
        updateStats();
        showStatus("格式化完成。", "success");
      })
      .catch((error) => showFormatError(error))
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
    const downloadUrl = URL.createObjectURL(blob);
    link.href = downloadUrl;
    link.download = `formatted.${config.fileExtension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    runtime.trackDownload("formatted_code");
  });

  sampleButton.addEventListener("click", () => {
    input.value = config.sample || "";
    input.dispatchEvent(new Event("input"));
    output.value = "";
    input.removeAttribute("aria-invalid");
    updateStats();
    hideStatus();
  });

  clearButton.addEventListener("click", () => {
    input.value = "";
    output.value = "";
    input.removeAttribute("aria-invalid");
    try { localStorage.removeItem(storageKey); } catch (error) {}
    updateStats();
    hideStatus();
    input.focus();
  });

  fileInput.addEventListener("change", async () => {
    await importFile(fileInput.files?.[0]);
    fileInput.value = "";
  });

  for (const eventName of ["dragenter", "dragover"]) {
    dropZone.addEventListener(eventName, (event) => {
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
      dropZone.classList.add("is-dragging");
    });
  }
  for (const eventName of ["dragleave", "dragend"]) {
    dropZone.addEventListener(eventName, () => dropZone.classList.remove("is-dragging"));
  }
  dropZone.addEventListener("drop", async (event) => {
    event.preventDefault();
    dropZone.classList.remove("is-dragging");
    await importFile(event.dataTransfer?.files?.[0]);
  });

  sideLayoutButton.addEventListener("click", () => setLayoutPreference("side"));
  stackLayoutButton.addEventListener("click", () => setLayoutPreference("stack"));
  mobileLayoutQuery.addEventListener("change", applyLayout);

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
    inputStats.textContent = utils.describeText(input.value);
    outputStats.textContent = utils.describeText(output.value);
    copyButton.disabled = !output.value;
    downloadButton.disabled = !output.value;
  }

  async function importFile(file) {
    const validation = utils.validateFile(file);
    if (!validation.ok) {
      showStatus(validation.message, "error");
      return;
    }
    try {
      input.value = await file.text();
      input.dispatchEvent(new Event("input"));
      output.value = "";
      input.removeAttribute("aria-invalid");
      updateStats();
      showStatus(`已导入 ${file.name || "文本文件"}。`, "success");
    } catch (error) {
      showStatus("文件读取失败，请重试。", "error");
    }
  }

  function setLayoutPreference(layout) {
    layoutPreference = layout;
    try { localStorage.setItem(layoutStorageKey, layout); } catch (error) {}
    applyLayout();
  }

  function applyLayout() {
    const effectiveLayout = utils.resolveLayout(layoutPreference, mobileLayoutQuery.matches);
    editors.dataset.layout = effectiveLayout;
    sideLayoutButton.classList.toggle("active", effectiveLayout === "side");
    stackLayoutButton.classList.toggle("active", effectiveLayout === "stack");
    sideLayoutButton.setAttribute("aria-pressed", String(effectiveLayout === "side"));
    stackLayoutButton.setAttribute("aria-pressed", String(effectiveLayout === "stack"));
    sideLayoutButton.disabled = mobileLayoutQuery.matches;
    stackLayoutButton.disabled = mobileLayoutQuery.matches;
  }

  function showFormatError(error) {
    const detail = utils.normalizeError(error);
    input.setAttribute("aria-invalid", "true");
    status.dataset.errorLine = detail.line || "";
    status.dataset.errorColumn = detail.column || "";
    showStatus(`语法错误：${detail.message}`, "error");
    if (detail.line) selectErrorLine(detail.line, detail.column);
  }

  function selectErrorLine(line, column) {
    const lines = input.value.split(/\r?\n/);
    const safeLine = Math.min(Math.max(Number(line) || 1, 1), Math.max(lines.length, 1));
    const lineStart = lines.slice(0, safeLine - 1).reduce((total, item) => total + item.length + 1, 0);
    const lineLength = lines[safeLine - 1]?.length || 0;
    const offset = Math.min(Math.max((Number(column) || 1) - 1, 0), lineLength);
    input.focus();
    input.setSelectionRange(lineStart + offset, lineStart + lineLength);
  }

  function showStatus(message, type) {
    status.textContent = message;
    status.className = `formatter-status ${type}`;
    if (type !== "error") {
      delete status.dataset.errorLine;
      delete status.dataset.errorColumn;
    }
    status.hidden = false;
  }

  function hideStatus() {
    status.hidden = true;
    status.textContent = "";
    delete status.dataset.errorLine;
    delete status.dataset.errorColumn;
  }

  function readStorage(key) {
    try { return localStorage.getItem(key); } catch (error) { return null; }
  }
})();
