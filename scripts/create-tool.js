const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const validCategories = new Set(["network", "developer", "marketing", "text", "converter", "productivity"]);

function buildToolFiles(options) {
  const slug = options.slug;
  const name = options.name || slug.split("-").map(capitalize).join(" ");
  const category = options.category || "network";
  const description = options.description || `${name}，在浏览器中快速完成处理。`;

  if (!slugPattern.test(slug || "")) {
    throw new Error("Tool slug must contain lowercase letters, numbers, and single hyphens only.");
  }
  if (!validCategories.has(category)) {
    throw new Error(`Unknown category: ${category}.`);
  }

  const template = fs.readFileSync(path.join(__dirname, "templates", "tool-page.html"), "utf8");
  const replacements = {
    "{{TOOL_SLUG}}": slug,
    "{{TOOL_NAME}}": name,
    "{{TOOL_CATEGORY}}": category,
    "{{TOOL_DESCRIPTION}}": description
  };
  const html = Object.entries(replacements).reduce(
    (content, [token, value]) => content.replaceAll(token, escapeHtml(value)),
    template
  );
  const script = `(() => {
  "use strict";

  const runtime = window.ToolsBar.initTool({ slug: "${slug}" });
  const input = document.getElementById("${slug}Input");
  const runButton = document.getElementById("${slug}Run");
  const copyButton = document.getElementById("${slug}Copy");
  const clearButton = document.getElementById("${slug}Clear");
  const status = document.getElementById("${slug}Status");

  runButton?.addEventListener("click", () => runtime.run("run", async () => {
    // TODO: Implement the tool operation without sending input to analytics.
    status.textContent = "工具逻辑尚未实现。";
    status.hidden = false;
  }));

  copyButton?.addEventListener("click", async () => {
    await navigator.clipboard.writeText(input?.value || "");
    runtime.trackCopy("result");
  });

  clearButton?.addEventListener("click", () => {
    if (input) input.value = "";
    if (status) status.hidden = true;
  });
})();
`;
  const draft = {
    slug,
    name,
    category,
    page: `${slug}.html`,
    enabled: false,
    description,
    keywords: [],
    relatedTools: []
  };

  return { html, script, draft };
}

function writeToolFiles(options) {
  const files = buildToolFiles(options);
  const targets = [
    [path.join(root, "public", `${options.slug}.html`), files.html],
    [path.join(root, "public", "assets", "tools", `${options.slug}.js`), files.script],
    [path.join(root, "src", "config", "tool-drafts", `${options.slug}.json`), `${JSON.stringify(files.draft, null, 2)}\n`]
  ];

  const existing = targets.filter(([target]) => fs.existsSync(target));
  if (existing.length) {
    throw new Error(`Refusing to overwrite existing files:\n${existing.map(([target]) => `- ${path.relative(root, target)}`).join("\n")}`);
  }

  for (const [target, content] of targets) {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content, "utf8");
  }
  return targets.map(([target]) => path.relative(root, target));
}

function parseArgs(argv) {
  const slug = argv.find((arg) => !arg.startsWith("--"));
  const getOption = (name) => argv.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
  return {
    slug,
    name: getOption("name"),
    category: getOption("category"),
    description: getOption("description"),
    dryRun: argv.includes("--dry-run")
  };
}

function capitalize(value) {
  return value ? value[0].toUpperCase() + value.slice(1) : value;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

if (require.main === module) {
  try {
    const options = parseArgs(process.argv.slice(2));
    if (!options.slug) throw new Error("Usage: npm run tool:new -- <slug> [--name=Name] [--category=developer] [--dry-run]");
    if (options.dryRun) {
      const files = buildToolFiles(options);
      console.log(JSON.stringify({ slug: options.slug, pageBytes: files.html.length, scriptBytes: files.script.length, draft: files.draft }, null, 2));
    } else {
      const written = writeToolFiles(options);
      console.log(`Created tool scaffold:\n${written.map((file) => `- ${file}`).join("\n")}`);
      console.log("Review the draft against docs/product-scope.md, add it to src/config/toolsSeo.js, then enable it only after implementation and data-based approval.");
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}

module.exports = { buildToolFiles, parseArgs, writeToolFiles };
