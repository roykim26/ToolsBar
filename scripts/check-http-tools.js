const fs = require("node:fs");
const path = require("node:path");
const {
  MAX_HEADER_BYTES,
  MAX_REDIRECTS,
  MAX_RESPONSE_BYTES,
  REQUEST_TIMEOUT_MS,
  classifyHeaders,
  inspectHttpHeaders,
  isBlockedAddress,
  validateResolvedAddresses,
  validateTargetUrl
} = require("../src/services/httpHeadersInspector");
const statusData = require("../public/assets/http-status-data");
const { evaluateHttpFindings } = require("../src/services/diagnosticRules");

const root = path.join(__dirname, "..");

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

async function run() {
  const blockedUrls = [
    "ftp://example.com/file",
    "http://localhost/",
    "http://app.local/",
    "http://127.0.0.1/",
    "http://[::1]/",
    "http://10.0.0.1/",
    "http://169.254.169.254/latest/meta-data/",
    "http://100.100.100.200/latest/meta-data/",
    "http://192.168.1.1/",
    "https://user:pass@example.com/",
    "https://example.com:8443/"
  ];
  for (const url of blockedUrls) {
    assertThrows(() => validateTargetUrl(url), `Unsafe URL should be blocked: ${url}`);
  }

  assert(validateTargetUrl("https://example.com/path?x=1").protocol === "https:", "Public HTTPS URL should be accepted.");
  assert(validateTargetUrl("http://8.8.8.8/").hostname === "8.8.8.8", "Public IPv4 URL should be accepted.");

  const blockedAddresses = [
    "0.0.0.0",
    "10.0.0.1",
    "100.64.0.1",
    "127.0.0.1",
    "169.254.169.254",
    "172.16.0.1",
    "192.168.0.1",
    "198.18.0.1",
    "224.0.0.1",
    "::",
    "::1",
    "fc00::1",
    "fe80::1",
    "2001:db8::1",
    "ff02::1"
  ];
  for (const address of blockedAddresses) {
    assert(isBlockedAddress(address), `Blocked address was accepted: ${address}`);
  }
  assert(!isBlockedAddress("8.8.8.8"), "Public IPv4 address was blocked.");
  assert(!isBlockedAddress("2606:4700:4700::1111"), "Public IPv6 address was blocked.");
  assertThrows(
    () => validateResolvedAddresses([{ address: "93.184.216.34", family: 4 }, { address: "127.0.0.1", family: 4 }]),
    "A hostname with any private DNS answer must be blocked."
  );

  const responses = [
    {
      statusCode: 301,
      headers: { location: "https://www.example.com/final", server: "edge" }
    },
    {
      statusCode: 200,
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=60",
        "content-security-policy": "default-src 'self'",
        "x-content-type-options": "nosniff",
        server: "origin",
        "x-request-id": "abc"
      }
    }
  ];
  const inspected = await inspectHttpHeaders("http://example.com/start", {
    resolveHost: async () => [{ address: "93.184.216.34", family: 4 }],
    requestOnce: async () => responses.shift()
  });
  assert(inspected.statusCode === 200, "Final status code is incorrect.");
  assert(inspected.redirectCount === 1, "Redirect count is incorrect.");
  assert(inspected.finalUrl === "https://www.example.com/final", "Final URL is incorrect.");
  assert(inspected.headers.security["content-security-policy"], "Security header classification failed.");
  assert(inspected.headers.cache["cache-control"], "Cache header classification failed.");
  assert(inspected.headers.content["content-type"], "Content header classification failed.");
  assert(inspected.headers.server.server === "origin", "Server header classification failed.");
  assert(inspected.headers.other["x-request-id"] === "abc", "Other header classification failed.");
  assert(inspected.securityChecks.find((item) => item.header === "content-security-policy").present, "Security check presence failed.");
  const httpFindings = evaluateHttpFindings({ protocol: "http", statusCode: 503, statusText: "Service Unavailable", redirectCount: 4, securityChecks: [{ header: "strict-transport-security", label: "HSTS", present: false }] }, "2026-08-28T00:00:00.000Z");
  assert(JSON.stringify(httpFindings.map((item) => item.title)) === JSON.stringify(["HTTP 返回 5xx", "HTTP 重定向较多", "缺少 HSTS"]), "HTTP single-page rules are not aligned with site diagnostics.");
  assert(httpFindings.every((item) => item.checkedAt === "2026-08-28T00:00:00.000Z" && item.evidence && item.suggestion), "HTTP diagnostic findings must include evidence and suggestions.");

  let fallbackAttempts = 0;
  const fallbackInspected = await inspectHttpHeaders("https://example.com/", {
    resolveHost: async () => [
      { address: "93.184.216.34", family: 4 },
      { address: "93.184.216.35", family: 4 }
    ],
    requestOnce: async (_target, address) => {
      fallbackAttempts += 1;
      if (address.address === "93.184.216.34") throw new Error("first address unavailable");
      return { statusCode: 200, headers: { "content-type": "text/html" } };
    }
  });
  assert(fallbackAttempts === 2 && fallbackInspected.statusCode === 200, "HTTP probe did not fall back to the next resolved address.");

  await assertRejects(
    () => inspectHttpHeaders("https://example.com/", {
      maxRedirects: 0,
      resolveHost: async () => [{ address: "93.184.216.34", family: 4 }],
      requestOnce: async () => ({ statusCode: 302, headers: { location: "https://www.example.com/" } })
    }),
    "TOO_MANY_REDIRECTS"
  );
  await assertRejects(
    () => inspectHttpHeaders("https://example.com/", {
      resolveHost: async () => [{ address: "93.184.216.34", family: 4 }],
      requestOnce: async () => ({ statusCode: 302, headers: { location: "http://127.0.0.1/" } })
    }),
    "PRIVATE_TARGET"
  );

  const grouped = classifyHeaders({ etag: "abc", "content-type": "text/plain", server: "test", custom: "value" });
  assert(grouped.cache.etag === "abc" && grouped.other.custom === "value", "Header grouping helper failed.");
  assert(MAX_REDIRECTS === 5, "Redirect limit changed unexpectedly.");
  assert(REQUEST_TIMEOUT_MS === 8_000, "Request timeout changed unexpectedly.");
  assert(MAX_RESPONSE_BYTES === 256 * 1024, "Response size limit changed unexpectedly.");
  assert(MAX_HEADER_BYTES === 32 * 1024, "Header size limit changed unexpectedly.");

  const priorityCodes = [301, 302, 304, 400, 401, 403, 404, 429, 500, 502, 503, 504];
  for (const code of priorityCodes) {
    const entry = statusData.getByCode(code);
    assert(entry, `Missing priority HTTP status ${code}.`);
    assert(entry.meaning && entry.causes.length >= 2 && entry.advice.length >= 2, `Incomplete HTTP status entry ${code}.`);
  }
  assert(statusData.statuses.length >= 24, "HTTP status knowledge base is too small.");
  assert(!fs.readFileSync(path.join(root, "public", "assets", "http-status-code.js"), "utf8").includes("/api/"), "HTTP status tool must not depend on an external API.");

  console.log(`HTTP tools checks passed: SSRF protections, limits, header classification, and ${statusData.statuses.length} local status entries.`);
}

function assertThrows(task, message) {
  try {
    task();
  } catch (error) {
    return;
  }
  throw new Error(message);
}

async function assertRejects(task, expectedCode) {
  try {
    await task();
  } catch (error) {
    assert(error.publicCode === expectedCode, `Expected ${expectedCode}, received ${error.publicCode}.`);
    return;
  }
  throw new Error(`Expected rejection ${expectedCode}.`);
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}
