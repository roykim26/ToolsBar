const http = require("node:http");

const port = 3994;
process.env.PORT = String(port);
process.env.SITE_ORIGIN = `http://localhost:${port}`;
process.env.ADS_ENABLED = "false";
process.env.APP_VERSION = "url-audit";

const { createServer } = require("../server");
const { publicRoutes } = require("../src/config/publicRoutes");
const server = createServer();

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => server.close());

async function run() {
  await new Promise((resolve) => server.listen(port, resolve));

  const canonicalRoutes = Array.from(publicRoutes.keys());
  const htmlAliases = new Map();
  for (const [route, page] of publicRoutes) {
    const alias = `/${page}`;
    if (!htmlAliases.has(alias)) htmlAliases.set(alias, route);
  }

  for (const route of canonicalRoutes) {
    const response = await request(route);
    assert(response.status === 200, `Canonical route ${route} returned ${response.status}.`);
    if (route !== "/") {
      await assertRedirect(`${route}/?check=trailing`, `${route}?check=trailing`);
    }
  }

  for (const [alias, route] of htmlAliases) {
    await assertRedirect(`${alias}?check=html`, `${route}?check=html`);
    await assertRedirect(`${alias}/?check=html-trailing`, `${route}?check=html-trailing`);
  }

  await assertRedirect("/ip/8.8.8.8", "/tools/ip-lookup?ip=8.8.8.8");
  await assertRedirect("/ip/2001%3A4860%3A4860%3A%3A8888", "/tools/ip-lookup?ip=2001%3A4860%3A4860%3A%3A8888");
  const parameterizedIpPage = await request("/tools/ip-lookup?ip=8.8.8.8");
  assert(parameterizedIpPage.status === 200, "Parameterized IP tool URL must return 200.");
  assert(parameterizedIpPage.body.includes(`rel="canonical" href="http://localhost:${port}/tools/ip-lookup"`), "Parameterized IP tool URL must keep the canonical URL free of query parameters.");

  const parameterizedDomainPage = await request("/tools/domain-lookup?domain=example.com");
  assert(parameterizedDomainPage.status === 200, "Parameterized Domain tool URL must return 200.");
  assert(parameterizedDomainPage.body.includes(`rel="canonical" href="http://localhost:${port}/tools/domain-lookup"`), "Parameterized Domain tool URL must keep the canonical URL free of query parameters.");
  for (const competingRoute of ["/domain-ip", "/domain-analysis", "/domain-query"]) {
    const response = await request(competingRoute);
    assert(response.status === 404 && !response.headers.location, `Competing Domain route ${competingRoute} must remain unavailable.`);
  }

  const assets = ["/assets/app.js", "/assets/styles.css", "/assets/logo.png"];
  for (const asset of assets) {
    const response = await request(`${asset}/`);
    assert(response.status === 200 && !response.headers.location, `Static asset with trailing slash must not redirect: ${asset}/ returned ${response.status}.`);
  }

  const unknown = await request("/not-a-public-route/");
  assert(unknown.status === 404, `Unknown trailing-slash route returned ${unknown.status}.`);

  console.log(`URL canonicalization audit passed: ${canonicalRoutes.length} canonical routes, ${htmlAliases.size} HTML aliases.`);
}

function assertRedirect(path, expectedLocation) {
  return request(path).then((response) => {
    assert(response.status === 301, `${path} returned ${response.status}, expected 301.`);
    assert(response.headers.location === expectedLocation, `${path} redirected to ${response.headers.location || "(missing)"}, expected ${expectedLocation}.`);
    return request(response.headers.location).then((target) => {
      assert(target.status === 200, `${path} required more than one hop; ${expectedLocation} returned ${target.status}.`);
    });
  });
}

function request(route) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:${port}${route}`, (res) => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (chunk) => {
        body += chunk;
      });
      res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
    }).on("error", reject);
  });
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
