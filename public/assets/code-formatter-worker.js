"use strict";

const moduleCache = new Map();
let sqlFormatterPromise;

self.addEventListener("message", async (event) => {
  const { id, language, code, options } = event.data || {};
  try {
    const formatted = await formatCode(language, code, options || {});
    self.postMessage({ id, ok: true, formatted });
  } catch (error) {
    self.postMessage({
      id,
      ok: false,
      error: {
        message: error?.message || "格式化失败，请检查代码语法。",
        loc: error?.loc || null,
        location: error?.location || null
      }
    });
  }
});

async function loadModule(path) {
  if (!moduleCache.has(path)) moduleCache.set(path, import(path));
  return moduleCache.get(path);
}

async function loadPrettier(language) {
  const paths = ["/vendor/prettier/standalone.mjs"];
  if (language === "javascript") paths.push("/vendor/prettier/plugins/babel.mjs", "/vendor/prettier/plugins/estree.mjs");
  if (language === "css") paths.push("/vendor/prettier/plugins/postcss.mjs");
  if (language === "html") paths.push(
    "/vendor/prettier/plugins/html.mjs",
    "/vendor/prettier/plugins/babel.mjs",
    "/vendor/prettier/plugins/estree.mjs",
    "/vendor/prettier/plugins/postcss.mjs"
  );
  const [prettier, ...plugins] = await Promise.all(paths.map(loadModule));
  return { prettier, plugins };
}

function loadSqlFormatter() {
  if (self.sqlFormatter) return Promise.resolve(self.sqlFormatter);
  if (!sqlFormatterPromise) {
    sqlFormatterPromise = Promise.resolve().then(() => {
        importScripts("/vendor/sql-formatter/sql-formatter.min.js");
        if (!self.sqlFormatter) throw new Error("SQL 格式化引擎加载失败。");
        return self.sqlFormatter;
      });
  }
  return sqlFormatterPromise;
}

async function formatCode(language, code, options) {
  if (typeof code !== "string" || !code.trim()) throw new Error("请先输入需要格式化的代码。");
  if (code.length > 1_000_000) throw new Error("单次最多处理 100 万个字符。");

  const tabWidth = Number(options.tabWidth) === 4 ? 4 : 2;
  const useTabs = options.useTabs === true;
  if (language === "sql") {
    const sqlFormatter = await loadSqlFormatter();
    return sqlFormatter.format(code, {
      language: options.dialect || "sql",
      tabWidth,
      useTabs,
      keywordCase: options.keywordCase || "upper",
      linesBetweenQueries: 1
    });
  }

  const parser = { javascript: "babel", css: "css", html: "html" }[language];
  if (!parser) throw new Error(`暂不支持 ${language} 格式化。`);
  const { prettier, plugins } = await loadPrettier(language);
  return prettier.format(code, {
    parser,
    plugins,
    tabWidth,
    useTabs,
    printWidth: Number(options.printWidth) || 100,
    singleQuote: options.singleQuote === true,
    semi: options.semi !== false
  });
}
