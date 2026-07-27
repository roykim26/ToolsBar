(function bootstrapCodeFormatterUtils(root) {
  "use strict";

  const MAX_INPUT_SIZE = 1_000_000;

  function describeText(value) {
    const text = String(value || "");
    const lines = text ? text.split(/\r?\n/).length : 0;
    return `${lines}行 / ${text.length}字符`;
  }

  function parseErrorLocation(error) {
    const start = error?.loc?.start || error?.location?.start || error?.location;
    if (Number.isFinite(start?.line)) {
      return {
        line: start.line,
        column: Number.isFinite(start.column) ? start.column + (error?.loc?.start ? 1 : 0) : null
      };
    }

    const message = String(error?.message || "");
    const patterns = [
      /\((\d+):(\d+)\)/,
      /\bline\s+(\d+)(?:\s*,?\s*column\s+(\d+))?/i,
      /\b(\d+):(\d+)\b/
    ];
    for (const pattern of patterns) {
      const match = message.match(pattern);
      if (match) return { line: Number(match[1]), column: match[2] ? Number(match[2]) : null };
    }
    return { line: null, column: null };
  }

  function normalizeError(error) {
    const rawMessage = String(error?.message || "格式化失败，请检查代码语法。")
      .split(/\r?\n/)[0]
      .replace(/^SyntaxError:\s*/i, "")
      .trim();
    const location = parseErrorLocation(error);
    const locationText = location.line
      ? `第 ${location.line} 行${location.column ? `，第 ${location.column} 列` : ""}：`
      : "";
    const reason = rawMessage || "无法解析输入内容";
    const message = `${locationText}${reason}`;
    return {
      line: location.line,
      column: location.column,
      reason,
      message: message.length > 280 ? `${message.slice(0, 280)}…` : message
    };
  }

  function validateFile(file) {
    if (!file) return { ok: false, message: "请选择文本文件。" };
    if (file.size > MAX_INPUT_SIZE) return { ok: false, message: "文件超过 1 MB，暂不支持导入。" };
    const type = String(file.type || "");
    if (type && !type.startsWith("text/") && !/json|javascript|sql|xml|css|html/.test(type)) {
      return { ok: false, message: "仅支持文本代码文件。" };
    }
    return { ok: true };
  }

  function resolveLayout(preference, isMobile) {
    if (isMobile) return "stack";
    return preference === "stack" ? "stack" : "side";
  }

  const api = Object.freeze({
    MAX_INPUT_SIZE,
    describeText,
    normalizeError,
    parseErrorLocation,
    resolveLayout,
    validateFile
  });

  root.ToolsBarCodeFormatterUtils = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
