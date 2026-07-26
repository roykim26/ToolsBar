const prettier = require("prettier/standalone");
const babel = require("prettier/plugins/babel");
const estree = require("prettier/plugins/estree");
const html = require("prettier/plugins/html");
const postcss = require("prettier/plugins/postcss");
const { format: formatSql } = require("sql-formatter");

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

async function run() {
  const javascript = await prettier.format("const add=(a,b)=>{return a+b}", {
    parser: "babel",
    plugins: [babel, estree],
    semi: true,
    singleQuote: false
  });
  assert(javascript.includes("const add = (a, b) =>"), "JavaScript formatter output is incorrect.");
  assert(javascript.trimEnd().endsWith(";"), "JavaScript semicolon option is not applied.");

  const css = await prettier.format(".card{color:red;padding:8px 12px}", {
    parser: "css",
    plugins: [postcss]
  });
  assert(css.includes("color: red;"), "CSS formatter output is incorrect.");
  assert(css.includes("padding: 8px 12px;"), "CSS formatter lost a declaration.");

  const markup = await prettier.format("<main><h1>ToolsBar</h1><p>Formatter</p></main>", {
    parser: "html",
    plugins: [html, babel, estree, postcss]
  });
  assert(markup.includes("<main>"), "HTML formatter output is incorrect.");
  assert(markup.includes("  <h1>ToolsBar</h1>"), "HTML formatter did not indent nested tags.");

  const sql = formatSql("select id,name from users where active=1 order by name", {
    language: "sql",
    keywordCase: "upper",
    tabWidth: 2
  });
  assert(sql.includes("SELECT"), "SQL formatter did not uppercase keywords.");
  assert(sql.includes("\nFROM\n"), "SQL formatter did not split clauses.");

  let invalidJavaScriptRejected = false;
  try {
    await prettier.format("const =", { parser: "babel", plugins: [babel, estree] });
  } catch (error) {
    invalidJavaScriptRejected = true;
  }
  assert(invalidJavaScriptRejected, "Invalid JavaScript should produce a syntax error.");

  console.log("Code formatter checks passed for JavaScript, CSS, HTML, and SQL.");
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
