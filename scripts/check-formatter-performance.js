const fs = require("node:fs");
const path = require("node:path");
const { performance } = require("node:perf_hooks");
const prettier = require("prettier/standalone");
const babel = require("prettier/plugins/babel");
const estree = require("prettier/plugins/estree");

const root = path.join(__dirname, "..");
const maxInputSize = 1_000_000;
const initialFormatterFiles = [
  "public/code-formatter.html",
  "public/assets/code-formatter-utils.js",
  "public/assets/code-formatter-engine.js",
  "public/assets/code-formatter.js"
];
const formatterInitialBytes = initialFormatterFiles.reduce(
  (total, file) => total + fs.statSync(path.join(root, file)).size,
  0
);
const jsonPageBytes = fs.statSync(path.join(root, "public", "json-format.html")).size;
const workerSource = fs.readFileSync(path.join(root, "public", "assets", "code-formatter-worker.js"), "utf8");

assert(workerSource.includes("self.addEventListener(\"message\""), "Formatter must isolate heavy work in a Web Worker.");
assert(formatterInitialBytes < Math.max(jsonPageBytes * 3, 80_000), "Formatter initial page payload is unexpectedly large.");

const statement = "const total=items.map(item=>item.price*item.quantity).reduce((sum,value)=>sum+value,0);\n";
const largeInput = statement.repeat(Math.floor(maxInputSize / statement.length));
assert(largeInput.length <= maxInputSize && largeInput.length > 990_000, "Performance fixture must be close to 1 MB.");

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

async function run() {
  const startedAt = performance.now();
  const output = await prettier.format(largeInput, {
    parser: "babel",
    plugins: [babel, estree],
    printWidth: 100
  });
  const elapsed = performance.now() - startedAt;
  assert(output.length > 0, "Large input formatting returned no output.");
  assert(elapsed < 15_000, `Near-1 MB JavaScript formatting took ${Math.round(elapsed)} ms.`);
  console.log(`Formatter performance check passed: ${largeInput.length} characters in ${Math.round(elapsed)} ms; heavy work is isolated from the UI thread.`);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
