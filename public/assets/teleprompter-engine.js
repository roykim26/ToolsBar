(function exposeTeleprompterEngine(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.ToolsBarTeleprompter = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createTeleprompterEngine() {
  "use strict";

  const LIMITS = Object.freeze({
    speed: [10, 240],
    fontSize: [24, 100],
    lineHeight: [1.1, 2.6],
    contentWidth: [40, 100]
  });

  const DEFAULT_SETTINGS = Object.freeze({
    speed: 55,
    fontSize: 48,
    lineHeight: 1.6,
    contentWidth: 78,
    textColor: "#f8fafc",
    backgroundColor: "#071015",
    mirrored: false
  });

  function normalizeSettings(value = {}) {
    return {
      speed: clampNumber(value.speed, ...LIMITS.speed, DEFAULT_SETTINGS.speed),
      fontSize: clampNumber(value.fontSize, ...LIMITS.fontSize, DEFAULT_SETTINGS.fontSize),
      lineHeight: clampNumber(value.lineHeight, ...LIMITS.lineHeight, DEFAULT_SETTINGS.lineHeight),
      contentWidth: clampNumber(value.contentWidth, ...LIMITS.contentWidth, DEFAULT_SETTINGS.contentWidth),
      textColor: normalizeColor(value.textColor, DEFAULT_SETTINGS.textColor),
      backgroundColor: normalizeColor(value.backgroundColor, DEFAULT_SETTINGS.backgroundColor),
      mirrored: Boolean(value.mirrored)
    };
  }

  function nextScrollPosition(scrollTop, speed, elapsedMs, maxScrollTop) {
    const current = Math.max(0, Number(scrollTop) || 0);
    const maximum = Math.max(0, Number(maxScrollTop) || 0);
    const elapsed = Math.max(0, Math.min(250, Number(elapsedMs) || 0));
    const normalizedSpeed = clampNumber(speed, ...LIMITS.speed, DEFAULT_SETTINGS.speed);
    return Math.min(maximum, current + normalizedSpeed * (elapsed / 1000));
  }

  function mapShortcut(key) {
    if (key === " " || key === "Spacebar") return { type: "toggle" };
    if (key === "ArrowUp") return { type: "speed", delta: 5 };
    if (key === "ArrowDown") return { type: "speed", delta: -5 };
    if (key === "ArrowLeft") return { type: "scroll", delta: -90 };
    if (key === "ArrowRight") return { type: "scroll", delta: 90 };
    if (key === "Escape") return { type: "exit-fullscreen" };
    if (String(key).toLowerCase() === "r") return { type: "restart" };
    return null;
  }

  function isEditingTarget(target) {
    if (!target) return false;
    const tagName = String(target.tagName || "").toLowerCase();
    return Boolean(
      target.isContentEditable ||
      ["input", "textarea", "select", "button"].includes(tagName)
    );
  }

  function clampSetting(name, value) {
    if (!LIMITS[name]) throw new Error(`Unknown teleprompter setting: ${name}`);
    return clampNumber(value, ...LIMITS[name], DEFAULT_SETTINGS[name]);
  }

  function clampNumber(value, min, max, fallback) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, number));
  }

  function normalizeColor(value, fallback) {
    const color = String(value || "").trim();
    return /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : fallback;
  }

  return {
    DEFAULT_SETTINGS,
    LIMITS,
    clampSetting,
    isEditingTarget,
    mapShortcut,
    nextScrollPosition,
    normalizeSettings
  };
});
