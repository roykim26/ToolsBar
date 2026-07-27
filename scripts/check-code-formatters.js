const { performance } = require("node:perf_hooks");
const prettier = require("prettier/standalone");
const babel = require("prettier/plugins/babel");
const estree = require("prettier/plugins/estree");
const html = require("prettier/plugins/html");
const postcss = require("prettier/plugins/postcss");
const { format: formatSql } = require("sql-formatter");
const utils = require("../public/assets/code-formatter-utils");

const formatters = {
  javascript: (code, options = {}) => prettier.format(code, {
    parser: "babel",
    plugins: [babel, estree],
    printWidth: 100,
    ...options
  }),
  css: (code, options = {}) => prettier.format(code, {
    parser: "css",
    plugins: [postcss],
    printWidth: 100,
    ...options
  }),
  html: (code, options = {}) => prettier.format(code, {
    parser: "html",
    plugins: [html, babel, estree, postcss],
    printWidth: 100,
    ...options
  }),
  sql: (code, options = {}) => Promise.resolve(formatSql(code, {
    language: "sql",
    keywordCase: "upper",
    tabWidth: 2,
    ...options
  }))
};

const cases = {
  javascript: [
    ["arrow function", "const add=(a,b)=>{return a+b}", {}, (out) => out.includes("const add = (a, b) =>")],
    ["semicolon disabled", "const value=1", { semi: false }, (out) => !out.trimEnd().endsWith(";")],
    ["single quotes", "const label=\"ToolsBar\";", { singleQuote: true }, (out) => out.includes("'ToolsBar'")],
    ["four-space indent", "if(true){console.log('ok')}", { tabWidth: 4 }, (out) => out.includes("    console.log")],
    ["object literal", "const user={name:'A',active:true}", {}, (out) => out.includes("active: true")],
    ["array map", "const ids=[1,2,3].map(x=>x*2)", {}, (out) => out.includes(".map((x) => x * 2)")],
    ["async function", "async function load(){return await fetch('/api')}", {}, (out) => out.includes("async function load()")],
    ["class method", "class Box{open(){return true}}", {}, (out) => out.includes("open() {")],
    ["optional chaining", "const city=user?.address?.city??'unknown'", {}, (out) => out.includes("user?.address?.city ??")],
    ["template literal", "const msg=`hello ${name}`", {}, (out) => out.includes("`hello ${name}`")]
  ],
  css: [
    ["declarations", ".card{color:red;padding:8px 12px}", {}, (out) => out.includes("color: red;")],
    ["media query", "@media(max-width:600px){.card{display:block}}", {}, (out) => out.includes("@media (max-width: 600px)")],
    ["keyframes", "@keyframes fade{from{opacity:0}to{opacity:1}}", {}, (out) => out.includes("@keyframes fade")],
    ["custom property", ":root{--brand:#0f6970}", {}, (out) => out.includes("--brand: #0f6970;")],
    ["pseudo class", "a:hover{text-decoration:none}", {}, (out) => out.includes("a:hover {")],
    ["grid", ".grid{display:grid;grid-template-columns:1fr 2fr}", {}, (out) => out.includes("grid-template-columns: 1fr 2fr;")],
    ["supports", "@supports(display:grid){main{display:grid}}", {}, (out) => out.includes("@supports (display: grid)")],
    ["font face", "@font-face{font-family:Demo;src:url(demo.woff2)}", {}, (out) => out.includes("font-family: Demo;")],
    ["multiple selectors", "h1,h2,h3{line-height:1.2}", {}, (out) => out.includes("h1,")],
    ["four-space indent", "@media print{body{color:black}}", { tabWidth: 4 }, (out) => out.includes("    body")]
  ],
  html: [
    ["nested tags", "<main><h1>ToolsBar</h1><p>Formatter</p></main>", {}, (out) => out.includes("  <h1>ToolsBar</h1>")],
    ["attributes", "<button type=\"button\" aria-label=\"Run\">Go</button>", {}, (out) => out.includes('aria-label="Run"')],
    ["list", "<ul><li>One</li><li>Two</li></ul>", {}, (out) => out.includes("  <li>One</li>")],
    ["document", "<!doctype html><html><head><title>A</title></head><body></body></html>", {}, (out) => out.includes("<!doctype html>")],
    ["form", "<form><label>Name<input name=\"name\"></label></form>", {}, (out) => out.includes("<form>")],
    ["inline script", "<script>const add=(a,b)=>a+b</script>", {}, (out) => out.includes("const add = (a, b) => a + b;")],
    ["inline style", "<style>.card{color:red}</style>", {}, (out) => out.includes("color: red;")],
    ["data attribute", "<div data-tool=\"json\"><span>JSON</span></div>", {}, (out) => out.includes('data-tool="json"')],
    ["table", "<table><tr><td>A</td><td>B</td></tr></table>", {}, (out) => out.includes("<td>A</td>")],
    ["four-space indent", "<main><section><p>A</p></section></main>", { tabWidth: 4 }, (out) => out.includes("    <section>")]
  ],
  sql: [
    ["select", "select id,name from users", {}, (out) => out.includes("SELECT") && out.includes("FROM")],
    ["where", "select * from users where active=1", {}, (out) => out.includes("WHERE")],
    ["join", "select * from users u left join orders o on o.user_id=u.id", {}, (out) => out.includes("LEFT JOIN")],
    ["group by", "select role,count(*) from users group by role", {}, (out) => out.includes("GROUP BY")],
    ["order by", "select * from users order by created_at desc", {}, (out) => out.includes("ORDER BY")],
    ["insert", "insert into users(name,active) values('A',1)", {}, (out) => out.includes("INSERT INTO")],
    ["update", "update users set active=0 where id=1", {}, (out) => out.includes("UPDATE") && out.includes("SET")],
    ["cte", "with active as(select * from users where active=1)select * from active", {}, (out) => out.includes("WITH")],
    ["lowercase keywords", "SELECT id FROM users WHERE active=1", { keywordCase: "lower" }, (out) => out.includes("select") && out.includes("from")],
    ["postgresql", "select id::text from users limit 10", { language: "postgresql" }, (out) => out.includes("id::text")]
  ]
};

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

async function run() {
  const startedAt = performance.now();
  const summaries = [];

  for (const [language, languageCases] of Object.entries(cases)) {
    assert(languageCases.length >= 10, `${language} needs at least 10 automated cases.`);
    let passed = 0;
    for (const [name, input, options, verify] of languageCases) {
      const output = await formatters[language](input, options);
      assert(typeof output === "string" && output.length > 0, `${language}/${name} returned no output.`);
      assert(verify(output), `${language}/${name} output verification failed.`);
      passed += 1;
    }
    const completionRate = passed / languageCases.length;
    assert(completionRate >= 0.95, `${language} completion rate is below 95%.`);
    summaries.push(`${language} ${passed}/${languageCases.length}`);
  }

  await assertRejects(
    () => formatters.javascript("const ="),
    (error) => utils.normalizeError(error).line === 1,
    "Invalid JavaScript must expose an error line."
  );
  await assertRejects(
    () => formatters.css(".card { color: red;"),
    (error) => Boolean(utils.normalizeError(error).reason),
    "Invalid CSS must expose an error reason."
  );

  assert(utils.resolveLayout("side", true) === "stack", "Mobile layout must automatically stack.");
  assert(utils.resolveLayout("side", false) === "side", "Desktop side layout preference was lost.");
  assert(utils.resolveLayout("stack", false) === "stack", "Desktop stack layout preference was lost.");
  assert(utils.validateFile({ size: utils.MAX_INPUT_SIZE, type: "text/plain" }).ok, "A 1 MB text file must be accepted.");
  assert(!utils.validateFile({ size: utils.MAX_INPUT_SIZE + 1, type: "text/plain" }).ok, "Files larger than 1 MB must be rejected.");
  assert(utils.describeText("a\nb") === "2行 / 3字符", "Text statistics are incorrect.");

  const elapsed = Math.round(performance.now() - startedAt);
  console.log(`Code formatter checks passed (${summaries.join(", ")}) in ${elapsed} ms.`);
}

async function assertRejects(task, verify, message) {
  try {
    await task();
  } catch (error) {
    assert(verify(error), message);
    return;
  }
  throw new Error(message);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
