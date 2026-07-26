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

module.exports = { vendorAssets };
