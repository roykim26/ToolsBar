const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const port = 3996;
process.env.PORT = String(port);
process.env.SITE_ORIGIN = `http://localhost:${port}`;
process.env.ADS_ENABLED = "false";
process.env.APP_VERSION = "sitemap-audit";

const { createServer } = require("../server");
const { publicRoutes } = require("../src/config/publicRoutes");
const { toolDirectoryPages, toolsSeo } = require("../src/config/toolsSeo");
const { articles } = require("../src/content/articles");

const root = path.join(__dirname, "..");
const sitemapPath = path.join(root, "public", "sitemap.xml");
const server = createServer();

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => {
    server.close();
  });

async function run() {
  const sitemap = fs.readFileSync(sitemapPath, "utf8");
  const sitemapRoutes = Array.from(sitemap.matchAll(/<loc>\{\{SITE_ORIGIN\}\}(.*?)<\/loc>/g), (match) => match[1] || "/");
  const expectedRoutes = Array.from(publicRoutes.keys());
  const normalizedSitemapRoutes = sitemapRoutes.map((route) => route || "/");

  assertSameSet(normalizedSitemapRoutes, expectedRoutes, "Sitemap routes must match public routes.");
  assert(!normalizedSitemapRoutes.some((route) => route.startsWith("/api/") || route === "/404"), "Sitemap must not include API or 404 routes.");
  assert(toolDirectoryPages.every((page) => normalizedSitemapRoutes.includes(page.route)), "Sitemap is missing one or more tool directory pages.");
  assert(toolsSeo.every((tool) => normalizedSitemapRoutes.includes(tool.route)), "Sitemap is missing one or more tool pages.");
  assert(articles.every((article) => normalizedSitemapRoutes.includes(`/articles/${article.slug}`)), "Sitemap is missing one or more article pages.");

  await new Promise((resolve) => server.listen(port, resolve));

  const sitemapResponse = await request("/sitemap.xml");
  assert(sitemapResponse.status === 200, `/sitemap.xml returned ${sitemapResponse.status}.`);
  assert(!sitemapResponse.body.includes("{{SITE_ORIGIN}}"), "Rendered sitemap still contains SITE_ORIGIN placeholder.");

  const responses = await Promise.all(expectedRoutes.map(async (route) => {
    const response = await request(route);
    return { route, status: response.status };
  }));
  const failed = responses.filter((response) => response.status !== 200);
  if (failed.length > 0) {
    throw new Error(`Sitemap URL audit failed:\n${failed.map((item) => `- ${item.route}: HTTP ${item.status}`).join("\n")}`);
  }

  console.log(`Sitemap URL audit passed with ${expectedRoutes.length} public routes.`);
}

function request(route) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:${port}${route}`, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => resolve({ status: res.statusCode, body }));
    }).on("error", reject);
  });
}

function assertSameSet(left, right, message) {
  const leftSet = new Set(left);
  const rightSet = new Set(right);
  const missing = right.filter((item) => !leftSet.has(item));
  const unexpected = left.filter((item) => !rightSet.has(item));
  if (missing.length || unexpected.length) {
    throw new Error(`${message}\nMissing: ${missing.join(", ") || "none"}\nUnexpected: ${unexpected.join(", ") || "none"}`);
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}
