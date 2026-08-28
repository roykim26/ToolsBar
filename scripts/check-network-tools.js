const fs = require("node:fs");
const path = require("node:path");
const {
  publicError,
  resolvePublicHost,
  validatePublicHostname,
  validateResolvedAddresses
} = require("../src/services/networkTargetPolicy");
const {
  SSL_TIMEOUT_MS,
  classifyTlsError,
  getExpiryStatus,
  inspectSslCertificate,
  normalizeSslTarget,
  serializeCertificateChain
} = require("../src/services/sslCertificateInspector");
const { lookupIp, lookupReverseDns } = require("../src/services/ipLookup");
const cidr = require("../public/assets/cidr-calculator-engine");
const { evaluateSslFindings } = require("../src/services/diagnosticRules");
const { toolsSeo } = require("../src/config/toolsSeo");

const root = path.join(__dirname, "..");

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});

async function run() {
  const sslFindings = evaluateSslFindings({ validNow: false, domainMatches: false, authorized: false, authorizationError: "unable to verify", remainingDays: -1 }, "2026-08-28T00:00:00.000Z");
  assert(sslFindings.some((item) => item.title === "SSL 证书无效或域名不匹配") && sslFindings.some((item) => item.title === "SSL 证书链不受信任"), "SSL single-page rules are not aligned with site diagnostics.");
  assert(sslFindings.every((item) => item.checkedAt === "2026-08-28T00:00:00.000Z" && item.evidence && item.suggestion), "SSL diagnostic findings must include evidence and suggestions.");
  checkTargetPolicy();
  await checkIpLookup();
  await checkSslInspector();
  checkCidrCalculator();
  await checkFailureStability();
  checkIntegrationSources();
  console.log("Network tools checks passed: shared SSRF policy, SSL error classes, CIDR calculations, and failure stability.");
}

async function checkIpLookup() {
  const reverse = await lookupReverseDns("8.8.8.8", { reverseLookup: async () => ["dns.google", "resolver.example"] });
  assert(reverse.status === "ok" && reverse.hostnames.length === 2, "Reverse DNS hostnames were not returned.");

  const missing = await lookupReverseDns("8.8.8.8", {
    reverseLookup: async () => { throw Object.assign(new Error("no PTR"), { code: "ENOTFOUND" }); }
  });
  assert(missing.status === "not_found" && missing.hostnames.length === 0, "Missing Reverse DNS should be classified.");

  const timedOut = await lookupReverseDns("8.8.8.8", {
    reverseTimeoutMs: 10,
    reverseLookup: () => new Promise(() => {})
  });
  assert(timedOut.status === "timeout", "Reverse DNS timeout should be contained.");

  const privateIpv6 = await lookupIp("fc00::1");
  assert(privateIpv6.ok && privateIpv6.data.type === "IPv6", "Private IPv6 lookup should return a typed result.");
  assert(privateIpv6.data.scope === "non-public" && privateIpv6.data.reverseDnsStatus === "not_applicable", "Private IPv6 scope was not explained.");
  assert(privateIpv6.data.scopeLabel === "内网或保留地址", "Private IPv6 scope label is incorrect.");
}

function checkTargetPolicy() {
  for (const hostname of ["localhost", "service.local", "10.0.0.1", "127.0.0.1", "::1", "169.254.169.254", "100.100.100.200"]) {
    assertThrows(() => validatePublicHostname(hostname), "PRIVATE_TARGET");
  }
  assert(validatePublicHostname("example.com") === "example.com", "Public hostname should be accepted.");
  assertThrows(
    () => validateResolvedAddresses([{ address: "93.184.216.34", family: 4 }, { address: "192.168.1.2", family: 4 }]),
    "PRIVATE_TARGET"
  );
  assertThrows(() => normalizeSslTarget("https://example.com:8443"), "PORT_BLOCKED");
  assertThrows(() => normalizeSslTarget("http://example.com"), "UNSUPPORTED_PROTOCOL");
  assertThrows(() => normalizeSslTarget("https://user:pass@example.com"), "URL_CREDENTIALS_BLOCKED");
  assert(normalizeSslTarget("example.com").hostname === "example.com", "Bare SSL hostname should normalize.");
  assert(normalizeSslTarget("https://example.com/path").port === 443, "HTTPS URL should use port 443.");
}

async function checkSslInspector() {
  const rootCertificate = certificate({
    commonName: "Example Root CA",
    issuerName: "Example Root CA",
    validFrom: "2020-01-01T00:00:00Z",
    validTo: "2035-01-01T00:00:00Z",
    fingerprint: "ROOT"
  });
  rootCertificate.issuerCertificate = rootCertificate;
  const leaf = certificate({
    commonName: "example.com",
    issuerName: "Example Root CA",
    validFrom: "2026-06-01T00:00:00Z",
    validTo: "2026-08-20T00:00:00Z",
    fingerprint: "LEAF",
    subjectAltName: "DNS:example.com, DNS:www.example.com"
  });
  leaf.issuerCertificate = rootCertificate;

  const result = await inspectSslCertificate("example.com", {
    now: "2026-07-27T00:00:00Z",
    resolveHost: async () => [{ address: "93.184.216.34", family: 4 }],
    connectTls: async () => ({
      authorized: true,
      authorizationError: "",
      protocol: "TLSv1.3",
      cipher: { name: "TLS_AES_256_GCM_SHA384", version: "TLSv1.3" },
      peerCertificate: leaf
    })
  });
  assert(result.issuer.CN === "Example Root CA", "SSL issuer is incorrect.");
  assert(result.remainingDays === 24, `Expected 24 remaining days, received ${result.remainingDays}.`);
  assert(result.expiryStatus === "warning", "SSL expiry warning should activate within 30 days.");
  assert(result.domainMatches, "Certificate should match example.com.");
  assert(result.chain.length === 2, "Certificate chain should contain leaf and root.");
  assert(result.chain[1].selfSigned, "Root certificate should be marked self-signed.");
  assert(result.subjectAltName.length === 2, "Subject alternative names were not parsed.");

  let tlsFallbackAttempts = 0;
  const tlsFallbackResult = await inspectSslCertificate("example.com", {
    resolveHost: async () => [
      { address: "93.184.216.34", family: 4 },
      { address: "93.184.216.35", family: 4 }
    ],
    connectTls: async (_target, address) => {
      tlsFallbackAttempts += 1;
      if (address.address === "93.184.216.34") throw Object.assign(new Error("first address unavailable"), { code: "ECONNREFUSED" });
      return {
        authorized: true,
        authorizationError: "",
        protocol: "TLSv1.3",
        cipher: { name: "TLS_AES_256_GCM_SHA384", version: "TLSv1.3" },
        peerCertificate: leaf
      };
    }
  });
  assert(tlsFallbackAttempts === 2 && tlsFallbackResult.authorized, "SSL probe did not fall back to the next resolved address.");

  const mismatch = certificate({
    commonName: "other.example",
    issuerName: "Example Root CA",
    validFrom: "2026-01-01T00:00:00Z",
    validTo: "2027-01-01T00:00:00Z",
    fingerprint: "MISMATCH",
    subjectAltName: "DNS:other.example"
  });
  const mismatchResult = await inspectSslCertificate("example.com", {
    now: "2026-07-27T00:00:00Z",
    resolveHost: async () => [{ address: "93.184.216.34", family: 4 }],
    connectTls: async () => ({
      authorized: false,
      authorizationError: "ERR_TLS_CERT_ALTNAME_INVALID",
      peerCertificate: mismatch
    })
  });
  assert(!mismatchResult.domainMatches, "Mismatched certificate hostname should be reported.");
  assert(!mismatchResult.authorized, "Untrusted certificate should remain visible but untrusted.");

  assert(getExpiryStatus(-1) === "expired", "Expired status is incorrect.");
  assert(getExpiryStatus(7) === "critical", "Critical expiry status is incorrect.");
  assert(getExpiryStatus(30) === "warning", "Warning expiry status is incorrect.");
  assert(getExpiryStatus(31) === "healthy", "Healthy expiry status is incorrect.");
  assert(SSL_TIMEOUT_MS === 8_000, "SSL timeout changed unexpectedly.");
  assert(serializeCertificateChain(leaf).length === 2, "Certificate chain serialization failed.");
  assert(classifyTlsError({ code: "ECONNREFUSED" }).publicCode === "CONNECTION_FAILED", "Connection errors must be classified.");
  assert(classifyTlsError({ code: "ERR_TLS_HANDSHAKE_TIMEOUT" }).publicCode === "CERTIFICATE_FAILED", "TLS errors must be classified.");
  assert(classifyTlsError({ code: "ETIMEDOUT" }).publicCode === "REQUEST_TIMEOUT", "Timeout errors must be classified.");

  await assertRejects(
    () => inspectSslCertificate("example.com", {
      resolveHost: async () => { throw publicError("DNS failed", "DNS_LOOKUP_FAILED"); }
    }),
    "DNS_LOOKUP_FAILED"
  );
  await assertRejects(
    () => inspectSslCertificate("example.com", {
      timeoutMs: 20,
      resolveHost: () => new Promise(() => {})
    }),
    "DNS_LOOKUP_TIMEOUT"
  );
  await assertRejects(
    () => inspectSslCertificate("example.com", {
      timeoutMs: 20,
      resolveHost: async () => [{ address: "93.184.216.34", family: 4 }],
      connectTls: () => new Promise(() => {})
    }),
    "REQUEST_TIMEOUT"
  );

  const resolved = await resolvePublicHost("8.8.8.8");
  assert(resolved[0].address === "8.8.8.8", "Public IP resolution should not require DNS.");
}

function checkCidrCalculator() {
  const subnet24 = cidr.calculate("192.168.1.10/24");
  assert(subnet24.networkAddress === "192.168.1.0", "/24 network address is incorrect.");
  assert(subnet24.broadcastAddress === "192.168.1.255", "/24 broadcast address is incorrect.");
  assert(subnet24.usableRange === "192.168.1.1 – 192.168.1.254", "/24 usable range is incorrect.");
  assert(subnet24.totalAddresses === "256" && subnet24.usableAddresses === "254", "/24 counts are incorrect.");
  assert(subnet24.subnetMask === "255.255.255.0", "/24 subnet mask is incorrect.");
  assert(subnet24.wildcardMask === "0.0.0.255", "/24 wildcard mask is incorrect.");
  assert(subnet24.binary.network === "11000000.10101000.00000001.00000000", "Binary network display is incorrect.");

  const subnet31 = cidr.calculate("10.0.0.4/31");
  assert(subnet31.usableRange === "10.0.0.4 – 10.0.0.5" && subnet31.usableAddresses === "2", "/31 point-to-point handling is incorrect.");
  const subnet32 = cidr.calculate("8.8.8.8/32");
  assert(subnet32.networkAddress === "8.8.8.8" && subnet32.totalAddresses === "1", "/32 handling is incorrect.");
  const subnet0 = cidr.calculate("1.2.3.4/0");
  assert(subnet0.networkAddress === "0.0.0.0" && subnet0.broadcastAddress === "255.255.255.255", "/0 handling is incorrect.");
  for (const invalid of ["192.168.1.1", "192.168.1.256/24", "192.168.1.1/33", "2001:db8::1/64"]) {
    assertThrows(() => cidr.calculate(invalid), "");
  }
  assert(cidr.toPlainText(subnet24).includes("子网掩码：255.255.255.0"), "CIDR copy output is incomplete.");
}

async function checkFailureStability() {
  const unhandled = [];
  const listener = (reason) => unhandled.push(reason);
  process.on("unhandledRejection", listener);
  try {
    const tasks = Array.from({ length: 100 }, () => inspectSslCertificate("example.com", {
      resolveHost: async () => [{ address: "93.184.216.34", family: 4 }],
      connectTls: async () => { throw Object.assign(new Error("refused"), { code: "ECONNREFUSED" }); }
    }));
    const results = await Promise.allSettled(tasks);
    assert(results.every((item) => item.status === "rejected" && item.reason.publicCode === "CONNECTION_FAILED"), "Repeated failures were not contained.");
    await new Promise((resolve) => setImmediate(resolve));
    assert(unhandled.length === 0, "Repeated SSL failures caused unhandled rejections.");
  } finally {
    process.removeListener("unhandledRejection", listener);
  }
}

function checkIntegrationSources() {
  const serverSource = fs.readFileSync(path.join(root, "server.js"), "utf8");
  const pm2Source = fs.readFileSync(path.join(root, "ecosystem.config.cjs"), "utf8");
  assert(serverSource.includes('url.pathname === "/api/ssl-certificate"'), "SSL API route is missing.");
  assert(serverSource.includes("query strings, request headers, and request bodies"), "API log privacy guard is missing.");
  assert(!serverSource.includes("logError(error, { path: url.pathname, clientIp"), "API error logs must not include client IP or query values.");
  assert(pm2Source.includes('exec_mode: "fork"') && pm2Source.includes('max_memory_restart: "512M"'), "PM2 stability settings are incomplete.");

  const releaseTools = ["http-headers", "http-status-code", "ssl-certificate", "cidr-calculator"];
  for (const slug of releaseTools) {
    assert(toolsSeo.some((tool) => tool.slug === slug && tool.enabled), `v0.4.0 network tool is not enabled: ${slug}.`);
  }
  const diagnosticChain = ["ip-lookup", "dns-lookup", "domain-lookup", "http-headers", "ssl-certificate"];
  for (const slug of diagnosticChain) {
    const tool = toolsSeo.find((item) => item.slug === slug);
    assert(tool && diagnosticChain.some((related) => related !== slug && tool.relatedTools.includes(related)), `Diagnostic chain is incomplete for ${slug}.`);
  }
}

function certificate({ commonName, issuerName, validFrom, validTo, fingerprint, subjectAltName = "" }) {
  return {
    subject: { CN: commonName, O: "Example Organization" },
    issuer: { CN: issuerName, O: "Example CA" },
    valid_from: validFrom,
    valid_to: validTo,
    subjectaltname: subjectAltName,
    serialNumber: `SERIAL-${fingerprint}`,
    fingerprint256: fingerprint
  };
}

function assertThrows(task, expectedCode) {
  try {
    task();
  } catch (error) {
    if (expectedCode) assert(error.publicCode === expectedCode, `Expected ${expectedCode}, received ${error.publicCode}.`);
    return;
  }
  throw new Error(`Expected task to throw${expectedCode ? ` ${expectedCode}` : ""}.`);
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
