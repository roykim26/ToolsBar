(function bootstrapCodeFormatterEngine() {
  "use strict";

  let worker;
  let requestId = 0;
  const pending = new Map();

  function getWorker() {
    if (worker) return worker;
    worker = new Worker("/assets/code-formatter-worker.js");
    worker.addEventListener("message", (event) => {
      const task = pending.get(event.data?.id);
      if (!task) return;
      pending.delete(event.data.id);
      if (event.data.ok) task.resolve(event.data.formatted);
      else task.reject(Object.assign(new Error(event.data.error?.message), event.data.error || {}));
    });
    worker.addEventListener("error", () => {
      for (const task of pending.values()) task.reject(new Error("格式化引擎运行失败，请刷新后重试。"));
      pending.clear();
      worker.terminate();
      worker = null;
    });
    return worker;
  }

  function formatCode(language, code, options = {}) {
    if (typeof code !== "string" || !code.trim()) throw new Error("请先输入需要格式化的代码。");
    if (code.length > 1_000_000) throw new Error("单次最多处理 100 万个字符。");
    const id = ++requestId;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      getWorker().postMessage({ id, language, code, options });
    });
  }

  window.ToolsBarCodeFormatter = Object.freeze({ formatCode });
})();
