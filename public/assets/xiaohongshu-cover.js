(function initXiaohongshuCover() {
  "use strict";

  const canvas = document.getElementById("xhsCanvas");
  if (!canvas) return;

  const runtime = window.ToolsBar?.initTool?.({ slug: "xiaohongshu-cover" });
  const ctx = canvas.getContext("2d");
  const elements = {
    title: document.getElementById("xhsTitle"), subtitle: document.getElementById("xhsSubtitle"), tag: document.getElementById("xhsTag"),
    fontSize: document.getElementById("xhsFontSize"), fontSizeValue: document.getElementById("xhsFontSizeValue"),
    textPositions: Array.from(document.querySelectorAll('input[name="xhsTextPosition"]')),
    accent: document.getElementById("xhsAccent"), imageUpload: document.getElementById("xhsImageUpload"), removeImage: document.getElementById("xhsRemoveImage"),
    reset: document.getElementById("xhsReset"), download: document.getElementById("xhsDownload"), status: document.getElementById("xhsStatus"), templateLists: Array.from(document.querySelectorAll(".xhs-template-list"))
  };
  const defaults = { title: "新手也能学会的\n封面排版技巧", subtitle: "3 个步骤做出高点击率图文封面", tag: "内容运营笔记", template: "cream", fontSize: 84, textPosition: 1, accent: "#ff5f55" };
  const templates = {
    cream: { bg: "#fff4df", paper: "#fffaf0", text: "#25211d", muted: "#776b60", accent: "#ff5f55", shape: "#ffd7c7", label: "奶油手账" },
    red: { bg: "#f13f36", paper: "#fff7ed", text: "#2b1720", muted: "#73373a", accent: "#ffdc3c", shape: "#fd887b", label: "醒目红" },
    mint: { bg: "#ccefe5", paper: "#f7fffb", text: "#173c36", muted: "#5b8179", accent: "#f26c5e", shape: "#9edfd1", label: "薄荷绿" },
    dark: { bg: "#17191d", paper: "#262a31", text: "#fffaf0", muted: "#b8c0c8", accent: "#e2b45e", shape: "#3e4652", label: "黑金杂志" },
    lavender: { bg: "#ded5fa", paper: "#fbf9ff", text: "#373052", muted: "#756e94", accent: "#8c6be6", shape: "#c4b4f0", label: "薰衣草" },
    sky: { bg: "#cde8ff", paper: "#f8fcff", text: "#153f67", muted: "#63829c", accent: "#287edb", shape: "#9ac9f3", label: "晴空蓝" },
    lemon: { bg: "#ffe670", paper: "#fffdf2", text: "#40391f", muted: "#83774d", accent: "#f16f42", shape: "#ffd23f", label: "柠檬黄" },
    rose: { bg: "#f7d6dc", paper: "#fffafb", text: "#522f3e", muted: "#926877", accent: "#df5b7b", shape: "#eeafbd", label: "玫瑰粉" }
  };
  const state = { ...defaults, image: null };
  function getTheme() { return { ...templates[state.template], accent: state.accent }; }
  function roundedRect(x, y, width, height, radius) { ctx.beginPath(); ctx.roundRect(x, y, width, height, radius); }
  function setStatus(message) { elements.status.textContent = message; }
  function wrapText(text, maxWidth, fontSize) {
    const lines = [];
    String(text || "").split("\n").forEach((paragraph) => {
      let line = "";
      for (const char of paragraph) {
        if (ctx.measureText(line + char).width > maxWidth && line) { lines.push(line); line = char; } else line += char;
      }
      lines.push(line || " ");
    });
    return lines;
  }
  function drawImageCover(image) {
    const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
    ctx.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    ctx.fillStyle = "rgba(17, 18, 20, .24)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  function drawDecoration(theme) {
    ctx.save();
    ctx.fillStyle = theme.shape;
    ctx.globalAlpha = .8;
    ctx.beginPath(); ctx.arc(1080, 180, 190, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(110, 1450, 235, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = .5;
    ctx.lineWidth = 18; ctx.strokeStyle = theme.accent;
    ctx.beginPath(); ctx.arc(1020, 1310, 130, 0.1, 2.15); ctx.stroke();
    ctx.restore();
  }
  function drawCover() {
    const theme = getTheme();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (state.image) drawImageCover(state.image); else drawDecoration(theme);
    ctx.save();
    ctx.fillStyle = state.image ? "rgba(255,255,255,.92)" : theme.paper;
    ctx.globalAlpha = state.image ? .94 : 1;
    roundedRect(76, 76, 1090, 1508, 32); ctx.fill(); ctx.restore();
    ctx.fillStyle = theme.accent; roundedRect(134, 170, 230, 66, 33); ctx.fill();
    ctx.fillStyle = templates[state.template].text === "#fffaf0" ? "#17191d" : "#fff";
    ctx.font = "700 30px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText((state.tag || "内容运营笔记").slice(0, 18), 249, 204);
    ctx.fillStyle = theme.text; ctx.textAlign = "left";
    ctx.font = `800 ${state.fontSize}px system-ui, 'Microsoft YaHei', sans-serif`;
    const titleLines = wrapText(state.title, 900, state.fontSize); const lineHeight = Math.round(state.fontSize * 1.12);
    ctx.font = "500 36px system-ui, 'Microsoft YaHei', sans-serif";
    const subLines = wrapText(state.subtitle, 900, 36);
    const contentHeight = titleLines.length * lineHeight + 34 + 100 + subLines.length * 52;
    const contentBounds = { top: 330, bottom: 1390 };
    const textTop = [contentBounds.top, (contentBounds.top + contentBounds.bottom - contentHeight) / 2, contentBounds.bottom - contentHeight][Number(state.textPosition)];
    ctx.font = `800 ${state.fontSize}px system-ui, 'Microsoft YaHei', sans-serif`;
    titleLines.forEach((line, index) => ctx.fillText(line, 136, textTop + index * lineHeight));
    const underlineY = textTop + titleLines.length * lineHeight + 34;
    ctx.fillStyle = theme.accent; roundedRect(136, underlineY, 160, 16, 8); ctx.fill();
    ctx.fillStyle = theme.muted; ctx.font = "500 36px system-ui, 'Microsoft YaHei', sans-serif";
    subLines.forEach((line, index) => ctx.fillText(line, 136, underlineY + 100 + index * 52));
  }
  function syncControls() {
    elements.title.value = state.title; elements.subtitle.value = state.subtitle; elements.tag.value = state.tag;
    elements.fontSize.value = state.fontSize; elements.fontSizeValue.textContent = state.fontSize;
    elements.textPositions.forEach((input) => { input.checked = Number(input.value) === state.textPosition; }); elements.accent.value = state.accent;
    elements.templateLists.flatMap((list) => Array.from(list.querySelectorAll(".xhs-template"))).forEach((button) => { const active = button.dataset.template === state.template; button.classList.toggle("is-active", active); button.setAttribute("aria-pressed", String(active)); });
  }
  function updateFromInputs() { state.title = elements.title.value; state.subtitle = elements.subtitle.value; state.tag = elements.tag.value; state.fontSize = Number(elements.fontSize.value); state.textPosition = Number(elements.textPositions.find((input) => input.checked)?.value || 1); state.accent = elements.accent.value; syncControls(); drawCover(); }
  [elements.title, elements.subtitle, elements.tag, elements.fontSize, elements.accent].forEach((input) => input.addEventListener("input", updateFromInputs));
  elements.textPositions.forEach((input) => input.addEventListener("change", updateFromInputs));
  elements.templateLists.forEach((list) => list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-template]"); if (!button) return;
    state.template = button.dataset.template; state.accent = templates[state.template].accent; syncControls(); drawCover(); runtime?.track?.("template", { template: state.template });
  }));
  elements.imageUpload.addEventListener("change", () => {
    const file = elements.imageUpload.files?.[0]; if (!file) return;
    if (file.size > 12 * 1024 * 1024) { setStatus("图片请控制在 12MB 以内后再试。"); return; }
    const reader = new FileReader();
    reader.onload = () => { const image = new Image(); image.onload = () => { state.image = image; elements.removeImage.hidden = false; drawCover(); setStatus("背景图片已应用，仅在当前浏览器中处理。"); }; image.src = reader.result; };
    reader.readAsDataURL(file);
  });
  elements.removeImage.addEventListener("click", () => { state.image = null; elements.imageUpload.value = ""; elements.removeImage.hidden = true; drawCover(); setStatus("已移除背景图片。"); });
  elements.reset.addEventListener("click", () => { Object.assign(state, defaults, { image: null }); elements.imageUpload.value = ""; elements.removeImage.hidden = true; syncControls(); drawCover(); setStatus("已恢复默认封面样式。"); });
  elements.download.addEventListener("click", () => {
    drawCover(); canvas.toBlob((blob) => { if (!blob) return; const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "xiaohongshu-cover.png"; anchor.click(); window.setTimeout(() => URL.revokeObjectURL(url), 1000); runtime?.track?.("download"); setStatus("封面已开始下载，尺寸为 1242 × 1660 px。"); }, "image/png");
  });
  syncControls(); drawCover();
})();
