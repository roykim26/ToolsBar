(function initTeleprompter() {
  "use strict";

  const editor = document.getElementById("teleprompterScript");
  const stage = document.getElementById("teleprompterStage");
  if (!editor || !stage || !window.ToolsBar || !window.ToolsBarTeleprompter) return;

  const runtime = window.ToolsBar.initTool({ slug: "teleprompter" });
  const engine = window.ToolsBarTeleprompter;
  const viewport = document.getElementById("teleprompterViewport");
  const content = document.getElementById("teleprompterContent");
  const status = document.getElementById("teleprompterStatus");
  const playButton = document.getElementById("teleprompterPlay");
  const restartButton = document.getElementById("teleprompterRestart");
  const fullscreenButton = document.getElementById("teleprompterFullscreen");
  const mirrorButton = document.getElementById("teleprompterMirror");
  const importInput = document.getElementById("teleprompterImport");
  const clearButton = document.getElementById("teleprompterClear");
  const settingInputs = {
    speed: document.getElementById("teleprompterSpeed"),
    fontSize: document.getElementById("teleprompterFontSize"),
    lineHeight: document.getElementById("teleprompterLineHeight"),
    contentWidth: document.getElementById("teleprompterWidth"),
    textColor: document.getElementById("teleprompterTextColor"),
    backgroundColor: document.getElementById("teleprompterBackgroundColor")
  };
  const valueLabels = {
    speed: document.getElementById("teleprompterSpeedValue"),
    fontSize: document.getElementById("teleprompterFontSizeValue"),
    lineHeight: document.getElementById("teleprompterLineHeightValue"),
    contentWidth: document.getElementById("teleprompterWidthValue")
  };
  const storageKeys = {
    script: "toolsbar:teleprompter:script",
    settings: "toolsbar:teleprompter:settings"
  };
  const MAX_FILE_SIZE = 1024 * 1024;

  let settings = loadSettings();
  let playbackState = "idle";
  let animationFrame = 0;
  let previousFrameTime = 0;
  let saveTimer = 0;
  let pointerStart = null;
  let dragged = false;

  restoreScript();
  syncControls();
  renderScript();
  applySettings();
  updatePlaybackUi();

  editor.addEventListener("input", () => {
    renderScript();
    scheduleSave();
  });

  playButton.addEventListener("click", togglePlayback);
  restartButton.addEventListener("click", restart);
  fullscreenButton.addEventListener("click", toggleFullscreen);
  mirrorButton.addEventListener("click", toggleMirror);
  clearButton.addEventListener("click", clearScript);
  importInput.addEventListener("change", importTextFile);

  for (const [name, input] of Object.entries(settingInputs)) {
    input.addEventListener("input", () => {
      const nextValue = input.type === "color" ? input.value : engine.clampSetting(name, input.value);
      settings = engine.normalizeSettings({ ...settings, [name]: nextValue });
      applySettings();
      saveSettings();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (engine.isEditingTarget(event.target)) return;
    const action = engine.mapShortcut(event.key);
    if (!action) return;
    event.preventDefault();
    if (action.type === "toggle") togglePlayback();
    if (action.type === "speed") changeSpeed(action.delta);
    if (action.type === "scroll") manualScroll(action.delta);
    if (action.type === "restart") restart();
    if (action.type === "exit-fullscreen" && document.fullscreenElement) document.exitFullscreen();
  });

  document.addEventListener("fullscreenchange", () => {
    const active = document.fullscreenElement === stage;
    stage.classList.toggle("is-fullscreen", active);
    fullscreenButton.textContent = active ? "退出全屏" : "全屏";
    fullscreenButton.setAttribute("aria-pressed", String(active));
  });

  viewport.addEventListener("pointerdown", (event) => {
    pointerStart = { x: event.clientX, y: event.clientY, scrollTop: viewport.scrollTop };
    dragged = false;
    viewport.setPointerCapture?.(event.pointerId);
  });
  viewport.addEventListener("pointermove", (event) => {
    if (!pointerStart) return;
    const deltaY = event.clientY - pointerStart.y;
    if (Math.abs(deltaY) > 6) dragged = true;
    if (dragged) {
      pause();
      viewport.scrollTop = pointerStart.scrollTop - deltaY;
    }
  });
  viewport.addEventListener("pointerup", () => {
    if (pointerStart && !dragged) togglePlayback();
    pointerStart = null;
    dragged = false;
  });
  viewport.addEventListener("pointercancel", () => {
    pointerStart = null;
    dragged = false;
  });

  function togglePlayback() {
    if (playbackState === "playing") {
      pause();
      return;
    }
    if (!editor.value.trim()) {
      showStatus("请先输入或导入提词文稿。", "error");
      editor.focus();
      return;
    }
    if (viewport.scrollTop >= maxScrollTop() - 1) viewport.scrollTop = 0;
    playbackState = "playing";
    previousFrameTime = 0;
    animationFrame = requestAnimationFrame(animate);
    updatePlaybackUi();
    showStatus("正在滚动。空格可暂停，上下方向键可调速。", "success");
    runtime.track("tool_start", { operation: "play" });
  }

  function pause() {
    if (playbackState !== "playing") return;
    playbackState = "paused";
    cancelAnimationFrame(animationFrame);
    animationFrame = 0;
    previousFrameTime = 0;
    updatePlaybackUi();
    showStatus("已暂停，可按空格或继续按钮恢复。", "success");
    runtime.track("tool_success", { operation: "pause" });
  }

  function restart() {
    cancelAnimationFrame(animationFrame);
    viewport.scrollTop = 0;
    playbackState = "idle";
    previousFrameTime = 0;
    updatePlaybackUi();
    showStatus("已回到文稿开头。按空格开始。", "success");
    runtime.track("tool_success", { operation: "restart" });
  }

  function animate(timestamp) {
    if (playbackState !== "playing") return;
    if (!previousFrameTime) previousFrameTime = timestamp;
    const maximum = maxScrollTop();
    viewport.scrollTop = engine.nextScrollPosition(
      viewport.scrollTop,
      settings.speed,
      timestamp - previousFrameTime,
      maximum
    );
    previousFrameTime = timestamp;

    if (maximum <= 0 || viewport.scrollTop >= maximum - 0.5) {
      playbackState = "ended";
      animationFrame = 0;
      updatePlaybackUi();
      showStatus("文稿已播放完毕。按 R 或重新开始回到开头。", "success");
      runtime.track("tool_success", { operation: "complete" });
      return;
    }
    animationFrame = requestAnimationFrame(animate);
  }

  function renderScript() {
    content.textContent = editor.value || "在左侧输入文稿，或导入 TXT 文件。";
    content.classList.toggle("is-placeholder", !editor.value);
  }

  function applySettings() {
    stage.style.setProperty("--teleprompter-font-size", `${settings.fontSize}px`);
    stage.style.setProperty("--teleprompter-line-height", String(settings.lineHeight));
    stage.style.setProperty("--teleprompter-content-width", `${settings.contentWidth}%`);
    stage.style.setProperty("--teleprompter-text-color", settings.textColor);
    stage.style.setProperty("--teleprompter-background", settings.backgroundColor);
    content.classList.toggle("is-mirrored", settings.mirrored);
    mirrorButton.setAttribute("aria-pressed", String(settings.mirrored));
    mirrorButton.textContent = settings.mirrored ? "取消镜像" : "镜像";
    syncControls();
  }

  function syncControls() {
    for (const [name, input] of Object.entries(settingInputs)) {
      input.value = settings[name];
    }
    valueLabels.speed.textContent = `${settings.speed} px/s`;
    valueLabels.fontSize.textContent = `${settings.fontSize} px`;
    valueLabels.lineHeight.textContent = settings.lineHeight.toFixed(1);
    valueLabels.contentWidth.textContent = `${settings.contentWidth}%`;
  }

  function updatePlaybackUi() {
    const labels = {
      idle: "开始",
      playing: "暂停",
      paused: "继续",
      ended: "重新播放"
    };
    playButton.textContent = labels[playbackState];
    playButton.setAttribute("aria-pressed", String(playbackState === "playing"));
    stage.dataset.state = playbackState;
  }

  function changeSpeed(delta) {
    settings = engine.normalizeSettings({ ...settings, speed: settings.speed + delta });
    applySettings();
    saveSettings();
    showStatus(`滚动速度：${settings.speed} px/s`, "success");
  }

  function manualScroll(delta) {
    viewport.scrollTop = Math.max(0, Math.min(maxScrollTop(), viewport.scrollTop + delta));
    showStatus(delta > 0 ? "已向后手动滚动。" : "已向前手动滚动。", "success");
  }

  function maxScrollTop() {
    return Math.max(0, viewport.scrollHeight - viewport.clientHeight);
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement === stage) {
        await document.exitFullscreen();
      } else {
        await stage.requestFullscreen();
      }
    } catch (error) {
      showStatus("当前浏览器未允许进入全屏，请检查权限后重试。", "error");
    }
  }

  function toggleMirror() {
    settings = engine.normalizeSettings({ ...settings, mirrored: !settings.mirrored });
    applySettings();
    saveSettings();
    showStatus(settings.mirrored ? "已开启镜像模式。" : "已关闭镜像模式。", "success");
  }

  async function importTextFile() {
    const file = importInput.files?.[0];
    importInput.value = "";
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      showStatus("TXT 文件不能超过 1MB。", "error");
      return;
    }
    if (!file.name.toLowerCase().endsWith(".txt") && file.type !== "text/plain") {
      showStatus("请选择 TXT 文本文件。", "error");
      return;
    }
    try {
      editor.value = await file.text();
      renderScript();
      restart();
      saveScript();
      showStatus(`已导入 ${file.name}。`, "success");
      runtime.track("tool_success", { operation: "import_txt" });
    } catch (error) {
      showStatus("TXT 文件读取失败，请重新选择。", "error");
    }
  }

  function clearScript() {
    editor.value = "";
    renderScript();
    restart();
    try { localStorage.removeItem(storageKeys.script); } catch (error) {}
    showStatus("文稿已清空。", "success");
    editor.focus();
  }

  function scheduleSave() {
    clearTimeout(saveTimer);
    saveTimer = window.setTimeout(saveScript, 250);
  }

  function saveScript() {
    try { localStorage.setItem(storageKeys.script, editor.value); } catch (error) {
      showStatus("浏览器存储空间不足，当前文稿暂时无法自动保存。", "error");
    }
  }

  function saveSettings() {
    try { localStorage.setItem(storageKeys.settings, JSON.stringify(settings)); } catch (error) {}
  }

  function restoreScript() {
    try { editor.value = localStorage.getItem(storageKeys.script) || ""; } catch (error) {}
  }

  function loadSettings() {
    try {
      return engine.normalizeSettings(JSON.parse(localStorage.getItem(storageKeys.settings) || "{}"));
    } catch (error) {
      return engine.normalizeSettings();
    }
  }

  function showStatus(message, type) {
    status.textContent = message;
    status.className = `json-status ${type}`;
    status.hidden = false;
  }
})();
