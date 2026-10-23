const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..", "..");

const vendorAssets = new Map([
  ["/vendor/prettier/standalone.mjs", path.join(root, "node_modules", "prettier", "standalone.mjs")],
  ["/vendor/prettier/plugins/babel.mjs", path.join(root, "node_modules", "prettier", "plugins", "babel.mjs")],
  ["/vendor/prettier/plugins/estree.mjs", path.join(root, "node_modules", "prettier", "plugins", "estree.mjs")],
  ["/vendor/prettier/plugins/html.mjs", path.join(root, "node_modules", "prettier", "plugins", "html.mjs")],
  ["/vendor/prettier/plugins/postcss.mjs", path.join(root, "node_modules", "prettier", "plugins", "postcss.mjs")],
  ["/vendor/sql-formatter/sql-formatter.min.js", path.join(root, "node_modules", "sql-formatter", "dist", "sql-formatter.min.js")]
]);

function readInstalledVersion(packageName) {
  const manifest = path.join(root, "node_modules", packageName, "package.json");
  return JSON.parse(fs.readFileSync(manifest, "utf8")).version;
}

// 依赖升级后 URL 必须同步变化，否则浏览器会按 immutable 缓存继续使用旧模块，
// 且部署新版本也修不好，只能让用户手动强刷。
const vendorVersion = (() => {
  try {
    return `p${readInstalledVersion("prettier")}-s${readInstalledVersion("sql-formatter")}`;
  } catch (error) {
    return "dev";
  }
})();

module.exports = { vendorAssets, vendorVersion };
