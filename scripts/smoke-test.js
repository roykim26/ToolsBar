const http = require("node:http");

const port = 3999;
process.env.PORT = String(port);
process.env.SITE_ORIGIN = `http://localhost:${port}`;
process.env.RATE_LIMIT_MAX = "3";
process.env.RATE_LIMIT_WINDOW_MS = "60000";

const { createServer } = require("../server");
const server = createServer();

function request(path, headers = {}) {
  return new Promise((resolve, reject) => {
    http
      .get(`http://localhost:${port}${path}`, { headers }, (res) => {
        let body = "";
        res.setEncoding("utf8");
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
      })
      .on("error", reject);
  });
}

async function run() {
  await new Promise((resolve) => server.listen(port, resolve));

  const home = await request("/");
  const api = await request("/api/ip-lookup?ip=39.156.66.10", { "x-forwarded-for": "203.0.113.1" });
  const myIp = await request("/api/my-ip", { "x-forwarded-for": "203.0.113.2" });
  const jsonTool = await request("/tools/json-format");
  const urlTool = await request("/tools/url-encode");
  const base64Tool = await request("/tools/base64");
  const timestampTool = await request("/tools/timestamp");
  const dnsTool = await request("/tools/dns-lookup");
  const domainTool = await request("/tools/domain-lookup");
  const uuidTool = await request("/tools/uuid-generator");
  const hashTool = await request("/tools/hash-generator");
  const utmTool = await request("/tools/utm-builder");
  const currencyTool = await request("/tools/currency-converter");
  const postcodeTool = await request("/tools/postcode-lookup");
  const privacy = await request("/privacy");

  if (home.status !== 200 || !home.body.includes("在线工具集合") || !home.body.includes("高频使用入口")) {
    throw new Error("首页检查失败");
  }

  if (home.body.includes("{{SITE_NAME}}") || home.body.includes("{{ANALYTICS_SNIPPET}}")) {
    throw new Error("模板变量渲染检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/json-format') || !home.body.includes("JSON格式化")) {
    throw new Error("首页 JSON 工具入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/url-encode') || !home.body.includes("URL编码")) {
    throw new Error("首页 URL 工具入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/base64') || !home.body.includes("Base64转换")) {
    throw new Error("首页 Base64 工具入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/timestamp') || !home.body.includes("时间戳转换")) {
    throw new Error("首页时间戳工具入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/dns-lookup') || !home.body.includes("DNS查询")) {
    throw new Error("首页 DNS 工具入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/domain-lookup') || !home.body.includes("域名查询")) {
    throw new Error("首页域名工具入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/uuid-generator') || !home.body.includes("UUID生成器")) {
    throw new Error("首页 UUID 工具入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/hash-generator') || !home.body.includes("哈希生成")) {
    throw new Error("首页哈希生成工具入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/utm-builder') || !home.body.includes("UTM链接生成")) {
    throw new Error("首页 UTM 链接生成工具入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/currency-converter') || !home.body.includes("货币换算")) {
    throw new Error("首页货币换算工具入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/postcode-lookup') || !home.body.includes("邮政编码查询")) {
    throw new Error("首页邮政编码查询工具入口检查失败");
  }

  const ipTool = await request("/tools/ip-lookup");
  if (
    ipTool.status !== 200 ||
    !ipTool.body.includes("IP 地址归属地查询") ||
    !ipTool.body.includes("ipLookupForm") ||
    ipTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("IP 查询页面检查失败");
  }

  if (
    jsonTool.status !== 200 ||
    !jsonTool.body.includes("JSON 格式化工具") ||
    !jsonTool.body.includes('/tools/url-encode') ||
    !jsonTool.body.includes("jsonFormatButton") ||
    jsonTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("JSON 格式化页面检查失败");
  }

  if (
    urlTool.status !== 200 ||
    !urlTool.body.includes("URL 编码解码工具") ||
    !urlTool.body.includes("urlEncodeComponentButton") ||
    urlTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("URL 编码解码页面检查失败");
  }

  if (
    base64Tool.status !== 200 ||
    !base64Tool.body.includes("Base64 编码解码工具") ||
    !base64Tool.body.includes('/tools/timestamp') ||
    !base64Tool.body.includes("base64EncodeButton") ||
    base64Tool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("Base64 编码解码页面检查失败");
  }

  if (
    timestampTool.status !== 200 ||
    !timestampTool.body.includes("时间戳转换工具") ||
    !timestampTool.body.includes("timestampToTimeButton") ||
    timestampTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("时间戳转换页面检查失败");
  }

  if (
    dnsTool.status !== 200 ||
    !dnsTool.body.includes("DNS 查询工具") ||
    !dnsTool.body.includes("dnsLookupForm") ||
    dnsTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("DNS 查询页面检查失败");
  }

  if (
    domainTool.status !== 200 ||
    !domainTool.body.includes("域名查询工具") ||
    !domainTool.body.includes("domainLookupForm") ||
    domainTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("域名查询页面检查失败");
  }

  if (
    uuidTool.status !== 200 ||
    !uuidTool.body.includes("UUID 生成器") ||
    !uuidTool.body.includes("uuidGenerateButton") ||
    uuidTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("UUID 生成器页面检查失败");
  }

  if (
    hashTool.status !== 200 ||
    !hashTool.body.includes("哈希生成工具") ||
    !hashTool.body.includes("hashGenerateButton") ||
    hashTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("哈希生成工具页面检查失败");
  }

  if (
    utmTool.status !== 200 ||
    !utmTool.body.includes("UTM 链接生成器") ||
    !utmTool.body.includes("utmBuildButton") ||
    utmTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("UTM 链接生成器页面检查失败");
  }

  if (
    currencyTool.status !== 200 ||
    !currencyTool.body.includes("货币换算工具") ||
    !currencyTool.body.includes("currencyConvertButton") ||
    currencyTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("货币换算页面检查失败");
  }

  if (
    postcodeTool.status !== 200 ||
    !postcodeTool.body.includes("邮政编码查询工具") ||
    !postcodeTool.body.includes("postcodeLookupForm") ||
    postcodeTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("邮政编码查询页面检查失败");
  }

  if (home.headers["x-frame-options"] !== "SAMEORIGIN" || !home.headers["content-security-policy"]) {
    throw new Error("安全响应头检查失败");
  }

  if (api.status !== 200 || !api.body.includes("北京市") || !api.body.includes("ip2region xdb")) {
    throw new Error("IP 查询接口检查失败");
  }

  if (myIp.status !== 200 || !myIp.body.includes("203.0.113.2")) {
    throw new Error("本机 IP 接口检查失败");
  }

  const rateIp = "203.0.113.99";
  await request("/api/my-ip", { "x-forwarded-for": rateIp });
  await request("/api/my-ip", { "x-forwarded-for": rateIp });
  await request("/api/my-ip", { "x-forwarded-for": rateIp });
  const limited = await request("/api/my-ip", { "x-forwarded-for": rateIp });
  if (limited.status !== 429 || !limited.body.includes("请求过于频繁")) {
    throw new Error("接口限流检查失败");
  }

  if (privacy.status !== 200 || !privacy.body.includes("隐私政策")) {
    throw new Error("隐私页检查失败");
  }

  console.log("Smoke test passed.");
}

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => {
    server.close();
  });
