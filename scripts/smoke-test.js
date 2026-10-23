const http = require("node:http");

const mbti = require("../public/assets/mbti-test.js");

const port = 3999;
process.env.PORT = String(port);
process.env.SITE_ORIGIN = `http://localhost:${port}`;
process.env.RATE_LIMIT_MAX = "3";
process.env.RATE_LIMIT_WINDOW_MS = "60000";
process.env.ADS_ENABLED = "false";
process.env.APP_VERSION = "smoke-test-version";

const { createServer } = require("../server");
const { articles } = require("../src/content/articles");
const { toolsSeo, toolDirectoryPages } = require("../src/config/toolsSeo");
const { toolReviewPickRoutes } = require("../src/services/toolSeoRenderer");
const { publicRoutes } = require("../src/config/publicRoutes");
const server = createServer();
const latestHomeArticleSlugs = articles
  .slice()
  .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt))
  .slice(0, 4)
  .map((article) => article.slug);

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
  const dimensionCounts = mbti.validateQuestionBank();
  if (mbti.QUESTIONS.length !== 44 || Object.values(dimensionCounts).some((count) => count !== 11) || Object.keys(mbti.PROFILES).length !== 16) {
    throw new Error("MBTI 题库结构检查失败");
  }
  for (const type of Object.keys(mbti.PROFILES)) {
    const answers = mbti.QUESTIONS.map((question) => type.includes(question.a[1]) ? 0 : 3);
    const result = mbti.scoreAnswers(answers, 180000);
    if (result.type !== type || result.dimensions.some((dimension) => dimension.leftPercent + dimension.rightPercent !== 100 || dimension.leftScore === dimension.rightScore)) {
      throw new Error(`MBTI ${type} 计分检查失败`);
    }
  }

  await new Promise((resolve) => server.listen(port, resolve));

  const home = await request("/");
  const health = await request("/healthz");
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
  const qrTool = await request("/tools/qr-generator");
  const regexTool = await request("/tools/regex-tester");
  const dedupeTool = await request("/tools/text-dedupe-sort");
  const passwordTool = await request("/tools/password-generator");
  const colorTool = await request("/tools/color-converter");
  const caseTool = await request("/tools/case-converter");
  const jwtTool = await request("/tools/jwt-parser");
  const cronTool = await request("/tools/cron-parser");
  const urlParserTool = await request("/tools/url-parser");
  const jsonCsvTool = await request("/tools/json-to-csv");
  const textStatsTool = await request("/tools/text-stats");
  const timezoneTool = await request("/tools/timezone-converter");
  const utmAnalyzerTool = await request("/tools/utm-analyzer");
  const keywordGrouperTool = await request("/tools/keyword-grouper");
  const batchReplaceTool = await request("/tools/batch-replace");
  const characterLimitTool = await request("/tools/character-limit");
  const runningPaceTool = await request("/tools/running-pace-calculator");
  const mbtiTool = await request("/tools/mbti-test");
  const utmTool = await request("/tools/utm-builder");
  const currencyTool = await request("/tools/currency-converter");
  const postcodeTool = await request("/tools/postcode-lookup");
  const httpHeadersTool = await request("/tools/http-headers");
  const httpStatusTool = await request("/tools/http-status-code");
  const sslTool = await request("/tools/ssl-certificate");
  const cidrTool = await request("/tools/cidr-calculator");
  const teleprompterTool = await request("/tools/teleprompter");
  const blockedHeadersApi = await request("/api/http-headers?url=http%3A%2F%2F127.0.0.1%2F", { "x-forwarded-for": "203.0.113.3" });
  const blockedSslApi = await request("/api/ssl-certificate?target=127.0.0.1", { "x-forwarded-for": "203.0.113.4" });
  const repeatedBlockedSsl = await Promise.all(
    Array.from({ length: 12 }, (_, index) =>
      request("/api/ssl-certificate?target=169.254.169.254", { "x-forwarded-for": `203.0.114.${index + 1}` })
    )
  );
  const healthAfterNetworkFailures = await request("/healthz");
  const privacy = await request("/privacy");
  const robots = await request("/robots.txt");
  const adsTxt = await request("/ads.txt");
  const sitemap = await request("/sitemap.xml");
  const articleIndex = await request("/articles");
  const articlePages = await Promise.all(
    articles.map((article) => request(`/articles/${article.slug}`))
  );
  const topicPages = await Promise.all(
    [
      ["/topics/domain-dns", "按问题开始"],
      ["/topics/developer-debug", "按问题开始"],
      ["/topics/website-operations", "按阶段开始"]
    ].map(([route]) => request(route))
  );
  const toolDirectoryResponses = await Promise.all(
    toolDirectoryPages.map((page) => request(page.route))
  );
  const seoToolPages = await Promise.all(
    toolsSeo.map((tool) => request(tool.route))
  );

  const healthPayload = JSON.parse(health.body);
  if (
    health.status !== 200 ||
    healthPayload.ok !== true ||
    healthPayload.version !== "smoke-test-version" ||
    health.headers["cache-control"] !== "no-store, no-cache, must-revalidate"
  ) {
    throw new Error("健康检查接口失败");
  }

  // HOME-03：独立的「其他常用工具」区块已删除，首页基准断言改挂工具目录区块。
  if (home.status !== 200 || !home.body.includes('id="all-tools"') || !home.body.includes("按场景找到合适工具")) {
    throw new Error("首页检查失败");
  }

  if (
    httpHeadersTool.status !== 200 ||
    !httpHeadersTool.body.includes("HTTP Headers 查看器") ||
    !httpHeadersTool.body.includes("httpHeadersForm") ||
    !httpHeadersTool.body.includes("/assets/http-headers.js") ||
    httpHeadersTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("HTTP Headers 查看器页面检查失败");
  }

  if (
    httpStatusTool.status !== 200 ||
    !httpStatusTool.body.includes("HTTP 状态码查询") ||
    !httpStatusTool.body.includes("httpStatusForm") ||
    !httpStatusTool.body.includes("/assets/http-status-data.js") ||
    httpStatusTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("HTTP 状态码查询页面检查失败");
  }

  if (
    blockedHeadersApi.status !== 400 ||
    !blockedHeadersApi.body.includes("PRIVATE_TARGET") ||
    !blockedHeadersApi.body.includes("禁止访问")
  ) {
    throw new Error("HTTP Headers API SSRF 防护检查失败");
  }

  if (
    sslTool.status !== 200 ||
    !sslTool.body.includes("SSL证书检测") ||
    !sslTool.body.includes("sslForm") ||
    !sslTool.body.includes("/assets/ssl-certificate.js") ||
    sslTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("SSL证书检测页面检查失败");
  }

  if (
    cidrTool.status !== 200 ||
    !cidrTool.body.includes("CIDR/子网计算器") ||
    !cidrTool.body.includes("cidrForm") ||
    !cidrTool.body.includes("/assets/cidr-calculator-engine.js") ||
    cidrTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("CIDR子网计算器页面检查失败");
  }

  if (
    teleprompterTool.status !== 200 ||
    !teleprompterTool.body.includes("在线提词器") ||
    !teleprompterTool.body.includes("teleprompterScript") ||
    !teleprompterTool.body.includes("/assets/teleprompter-engine.js") ||
    !teleprompterTool.body.includes("/assets/teleprompter.js") ||
    teleprompterTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("在线提词器页面检查失败");
  }

  if (
    blockedSslApi.status !== 400 ||
    !blockedSslApi.body.includes("PRIVATE_TARGET") ||
    repeatedBlockedSsl.some((response) => response.status !== 400 || !response.body.includes("PRIVATE_TARGET")) ||
    healthAfterNetworkFailures.status !== 200
  ) {
    throw new Error("SSL API SSRF 或连续异常稳定性检查失败");
  }

  if (
    !home.body.includes("文章指南") ||
    latestHomeArticleSlugs.some((slug) => !home.body.includes(`/articles/${slug}`)) ||
    home.body.includes('class="ad-slot') ||
    !home.body.includes("ad slot home-01 disabled")
  ) {
    throw new Error("首页文章入口或广告默认状态检查失败");
  }

  // HOME-03：分类页入口收敛进工具目录内的链接行，独立的「工具分类入口」「代码处理专题」区块不再渲染。
  if (
    !home.body.includes("directory-category-links") ||
    home.body.includes("home-seo-topical-hub") ||
    home.body.includes("home-code-spotlight") ||
    !home.body.includes("进入分类页") ||
    !home.body.includes("开发常用") ||
    !home.body.includes('href="/tools">全部工具</a>') ||
    !home.body.includes('href="/tools/network">网络查询</a>') ||
    !home.body.includes('href="/tools/developer">开发调试</a>') ||
    !home.body.includes('href="/tools/marketing">营销工具</a>') ||
    !home.body.includes('href="/tools/text">文本处理</a>') ||
    !home.body.includes('href="/tools/converter">转换工具</a>') ||
    !home.body.includes('href="/tools/productivity">效率工具</a>')
  ) {
    throw new Error("首页工具分类入口收敛检查失败");
  }

  if (
    home.body.includes("SEO Tool Categories") ||
    home.body.includes("Find tools by search intent") ||
    home.body.includes("Popular Tools") ||
    home.body.includes("Network Tools")
  ) {
    throw new Error("首页 SEO 分类中文化检查失败");
  }

  if (home.body.includes("{{SITE_NAME}}") || home.body.includes("{{ANALYTICS_SNIPPET}}")) {
    throw new Error("模板变量渲染检查失败");
  }

  if (
    !/\/assets\/styles\.css\?v=smoke-test-version-[a-f0-9]{12}/.test(home.body) ||
    !/\/assets\/app\.js\?v=smoke-test-version-[a-f0-9]{12}/.test(home.body)
  ) {
    throw new Error("发布版本未用于静态资源缓存刷新");
  }

  const workerScript = await request("/assets/code-formatter-worker.js");
  if (
    workerScript.status !== 200 ||
    workerScript.body.includes("__VENDOR_VERSION__") ||
    !/const VENDOR_VERSION = "p\d[^"]*-s\d/.test(workerScript.body)
  ) {
    throw new Error("格式化 Worker 未注入 vendor 版本号");
  }

  if (!home.body.includes('<meta name="baidu-site-verification" content="codeva-eZ7kBRCfwy" />')) {
    throw new Error("百度站点验证标签检查失败");
  }

  if (!home.body.includes('<meta name="shenma-site-verification" content="c93cd9b7b31820ca7766dc72bf9dcb1d_1789190573" />')) {
    throw new Error("神马站点验证标签检查失败");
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

  if (home.status !== 200 || !home.body.includes('/tools/qr-generator') || !home.body.includes("二维码生成器")) {
    throw new Error("首页二维码生成器入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/regex-tester') || !home.body.includes("正则测试器")) {
    throw new Error("首页正则测试器入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/text-dedupe-sort') || !home.body.includes("文本去重排序")) {
    throw new Error("首页文本去重排序入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/password-generator') || !home.body.includes("随机密码生成器")) {
    throw new Error("首页随机密码生成器入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/color-converter') || !home.body.includes("颜色转换工具")) {
    throw new Error("首页颜色转换工具入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/case-converter') || !home.body.includes("大小写转换")) {
    throw new Error("首页大小写转换工具入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/jwt-parser') || !home.body.includes("JWT解析器")) {
    throw new Error("首页 JWT 解析器入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/cron-parser') || !home.body.includes("Cron解析器")) {
    throw new Error("首页 Cron 解析器入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/url-parser') || !home.body.includes("URL解析器")) {
    throw new Error("首页 URL 解析器入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/json-to-csv') || !home.body.includes("JSON转CSV")) {
    throw new Error("首页 JSON 转 CSV 入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/text-stats') || !home.body.includes("文本字符统计")) {
    throw new Error("首页文本统计入口检查失败");
  }

  if (home.status !== 200 || !home.body.includes('/tools/timezone-converter') || !home.body.includes("时区换算器")) throw new Error("首页时区换算器入口检查失败");
  if (home.status !== 200 || !home.body.includes('/tools/utm-analyzer') || !home.body.includes("UTM参数提取器")) throw new Error("首页 UTM 提取器入口检查失败");
  if (home.status !== 200 || !home.body.includes('/tools/keyword-grouper') || !home.body.includes("关键词分组工具")) throw new Error("首页关键词分组入口检查失败");
  if (home.status !== 200 || !home.body.includes('/tools/batch-replace') || !home.body.includes("文本批量替换")) throw new Error("首页批量替换入口检查失败");
  if (home.status !== 200 || !home.body.includes('/tools/character-limit') || !home.body.includes("字符限制检查器")) throw new Error("首页字符限制入口检查失败");
  if (home.status !== 200 || !home.body.includes('/tools/running-pace-calculator') || !home.body.includes("跑步配速计算器")) throw new Error("首页跑步配速入口检查失败");
  if (home.status !== 200 || !home.body.includes('/tools/mbti-test') || !home.body.includes("MBTI性格类型测试")) throw new Error("首页 MBTI 测试入口检查失败");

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
    !ipTool.body.includes("IP地址查询") ||
    !ipTool.body.includes("打开页面即可查看当前公网 IP、网络归属地区与运营商") ||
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
    !jsonTool.body.includes("tool-related-guides") ||
    !jsonTool.body.includes("/articles/json-format-error-guide") ||
    jsonTool.body.includes('class="ad-slot') ||
    !jsonTool.body.includes("ad slot tool-after-workspace disabled")
  ) {
    throw new Error("工具页相关文章或广告默认状态检查失败");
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
    qrTool.status !== 200 ||
    !qrTool.body.includes("二维码生成器") ||
    !qrTool.body.includes("qrGenerateButton") ||
    qrTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("二维码生成器页面检查失败");
  }

  if (
    regexTool.status !== 200 ||
    !regexTool.body.includes("正则表达式测试器") ||
    !regexTool.body.includes("regexRunButton") ||
    regexTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("正则测试器页面检查失败");
  }

  if (
    dedupeTool.status !== 200 ||
    !dedupeTool.body.includes("文本去重排序工具") ||
    !dedupeTool.body.includes("dedupeRunButton") ||
    dedupeTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("文本去重排序工具页面检查失败");
  }

  if (
    passwordTool.status !== 200 ||
    !passwordTool.body.includes("随机密码生成器") ||
    !passwordTool.body.includes("passwordGenerateButton") ||
    passwordTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("随机密码生成器页面检查失败");
  }

  if (
    colorTool.status !== 200 ||
    !colorTool.body.includes("颜色转换工具") ||
    !colorTool.body.includes("colorConvertButton") ||
    colorTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("颜色转换工具页面检查失败");
  }

  if (
    caseTool.status !== 200 ||
    !caseTool.body.includes("大小写转换工具") ||
    !caseTool.body.includes("caseConvertButton") ||
    caseTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("大小写转换工具页面检查失败");
  }

  if (
    jwtTool.status !== 200 ||
    !jwtTool.body.includes("JWT 解析器") ||
    !jwtTool.body.includes("jwtParseButton") ||
    !jwtTool.body.includes("tool-app-workspace") ||
    !jwtTool.body.includes('data-jwt-tab="payload"') ||
    jwtTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("JWT 解析器页面检查失败");
  }

  if (
    cronTool.status !== 200 ||
    !cronTool.body.includes("Cron 表达式解析器") ||
    !cronTool.body.includes("cronParseButton") ||
    !cronTool.body.includes("tool-app-workspace") ||
    !cronTool.body.includes("cron-field-guide") ||
    cronTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("Cron 解析器页面检查失败");
  }

  if (
    urlParserTool.status !== 200 ||
    !urlParserTool.body.includes("URL 解析器") ||
    !urlParserTool.body.includes("urlParserRunButton") ||
    !urlParserTool.body.includes("FAQPage") ||
    urlParserTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("URL 解析器页面检查失败");
  }

  if (
    jsonCsvTool.status !== 200 ||
    !jsonCsvTool.body.includes("JSON 转 CSV") ||
    !jsonCsvTool.body.includes("jsonCsvRunButton") ||
    !jsonCsvTool.body.includes("FAQPage") ||
    jsonCsvTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("JSON 转 CSV 页面检查失败");
  }

  if (
    textStatsTool.status !== 200 ||
    !textStatsTool.body.includes("文本字符统计") ||
    !textStatsTool.body.includes("textStatsRunButton") ||
    !textStatsTool.body.includes("FAQPage") ||
    textStatsTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("文本字符统计页面检查失败");
  }

  for (const [name, page, button] of [
    ["时区换算器", timezoneTool, "timezoneConvertButton"],
    ["UTM 参数提取器", utmAnalyzerTool, "utmAnalyzerRunButton"],
    ["关键词分组工具", keywordGrouperTool, "keywordGrouperRunButton"],
    ["文本批量替换", batchReplaceTool, "batchReplaceRunButton"],
    ["字符限制检查器", characterLimitTool, "characterLimitRunButton"]
  ]) {
    if (page.status !== 200 || !page.body.includes(name) || !page.body.includes(button) || !page.body.includes("FAQPage") || page.body.includes("{{SITE_NAME}}")) {
      throw new Error(`${name}页面检查失败`);
    }
  }

  if (runningPaceTool.status !== 200 || !runningPaceTool.body.includes("跑步配速换算器") || !runningPaceTool.body.includes("runalyzePaceCalculate") || !runningPaceTool.body.includes("FAQPage") || runningPaceTool.body.includes("{{SITE_NAME}}")) {
    throw new Error("跑步配速计算器页面检查失败");
  }

  if (mbtiTool.status !== 200 || !mbtiTool.body.includes("MBTI 性格类型测试") || !mbtiTool.body.includes("mbtiTestApp") || !mbtiTool.body.includes("mbti-test.js") || !mbtiTool.body.includes("FAQPage") || mbtiTool.body.includes("{{SITE_NAME}}")) {
    throw new Error("MBTI 性格类型测试页面检查失败");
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
    !postcodeTool.body.includes("邮政编码查询：邮编与地区双向查询") ||
    !postcodeTool.body.includes("postcodeLookupForm") ||
    !postcodeTool.body.includes("不是官方实时邮政库") ||
    !postcodeTool.body.includes("postcodeDataGeneratedAt") ||
    postcodeTool.body.includes("{{SITE_NAME}}")
  ) {
    throw new Error("邮政编码查询页面检查失败");
  }

  if (
    home.headers["x-frame-options"] !== "SAMEORIGIN" ||
    !home.headers["content-security-policy"] ||
    home.headers["strict-transport-security"] !== "max-age=15552000"
  ) {
    throw new Error("安全响应头检查失败");
  }

  if (api.status !== 200 || !api.body.includes("北京市") || !api.body.includes("ip2region xdb")) {
    throw new Error("IP 查询接口检查失败");
  }

  if (myIp.status !== 200 || !myIp.body.includes("203.0.113.2")) {
    throw new Error("本机 IP 接口检查失败");
  }

  // 反代场景：X-Real-IP 优先；只有 XFF 时取最右一跳，客户端自填的最左段必须被忽略。
  const realIpWins = await request("/api/my-ip", {
    "x-real-ip": "198.51.100.7",
    "x-forwarded-for": "1.2.3.4"
  });
  if (realIpWins.status !== 200 || !realIpWins.body.includes("198.51.100.7") || realIpWins.body.includes("1.2.3.4")) {
    throw new Error("X-Real-IP 优先级检查失败");
  }

  const rightmostForwarded = await request("/api/my-ip", {
    "x-forwarded-for": "1.2.3.4, 203.0.113.8"
  });
  if (rightmostForwarded.status !== 200 || !rightmostForwarded.body.includes("203.0.113.8") || rightmostForwarded.body.includes("1.2.3.4")) {
    throw new Error("X-Forwarded-For 最右一跳检查失败");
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

  if (
    articleIndex.status !== 200 ||
    !articleIndex.body.includes("ItemList") ||
    !articleIndex.body.includes("最新指南") ||
    articles.some((article) => !articleIndex.body.includes(`/articles/${article.slug}`)) ||
    articleIndex.body.includes("AD_SLOT:") ||
    articleIndex.body.includes('class="ad-slot')
  ) {
    throw new Error("文章列表页检查失败");
  }

  articlePages.forEach((page, index) => {
    const article = articles[index];
    if (
      page.status !== 200 ||
      !page.body.includes(article.title) ||
      !page.body.includes('"@type":"Article"') ||
      !page.body.includes('"@type":"BreadcrumbList"') ||
      !page.body.includes('"@type":"FAQPage"') ||
      page.body.includes("AD_SLOT:") ||
      page.body.includes('class="ad-slot') ||
      page.body.includes("{{SITE_ORIGIN}}") ||
      page.body.includes("{{SITE_NAME}}")
    ) {
      throw new Error(`文章详情页检查失败：${article.slug}`);
    }
    if (
      article.relatedTools.some((toolPath) => !page.body.includes(toolPath)) ||
      !page.body.includes('"@type":"SoftwareApplication"')
    ) {
      throw new Error(`文章工具绑定检查失败：${article.slug}`);
    }
    if (
      page.body.includes("Base64 Encoder Decoder") ||
      page.body.includes("URL Encoder Decoder") ||
      page.body.includes("JWT Parser") ||
      page.body.includes("JSON Formatter") ||
      page.body.includes("DNS Lookup") ||
      page.body.includes("UTM Builder") ||
      page.body.includes("Timestamp Converter") ||
      page.body.includes("Text Statistics") ||
      page.body.includes("Encode and decode") ||
      page.body.includes("Decode JWT headers") ||
      page.body.includes("Count characters")
    ) {
      throw new Error(`文章相关工具中文化检查失败：${article.slug}`);
    }
  });

  topicPages.forEach((page, index) => {
    const [route, workflowLabel] = [
      ["/topics/domain-dns", "按问题开始"],
      ["/topics/developer-debug", "按问题开始"],
      ["/topics/website-operations", "按阶段开始"]
    ][index];
    if (
      page.status !== 200 ||
      !page.body.includes('"@type":"CollectionPage"') ||
      !page.body.includes('"@type":"BreadcrumbList"') ||
      !page.body.includes(workflowLabel) ||
      !page.body.includes("topic-step-grid") ||
      page.body.includes("{{SITE_ORIGIN}}") ||
      page.body.includes("{{SITE_NAME}}")
    ) {
      throw new Error(`专题路径页检查失败：${route}`);
    }
  });

  toolDirectoryResponses.forEach((page, index) => {
    const directoryPage = toolDirectoryPages[index];
    if (
      page.status !== 200 ||
      !page.body.includes(directoryPage.h1) ||
      !page.body.includes('"@type":"CollectionPage"') ||
      !page.body.includes('"@type":"ItemList"') ||
      page.body.includes("{{SITE_ORIGIN}}") ||
      page.body.includes("{{SITE_NAME}}")
    ) {
      throw new Error(`工具目录页检查失败：${directoryPage.route}`);
    }
  });

  seoToolPages.forEach((page, index) => {
    const tool = toolsSeo[index];
    const hasNativeRelatedTools = hasNativeRelatedToolsBlockSafe(page.body);
    const hasSeoRelatedTools = page.body.includes("tool-related-tools-grid");
    const hasNativeFaq = hasNativeFaqBlock(page.body);
    const hasSeoFaq = hasSeoFaqBlock(page.body);
    // TOOL-01：挂点内的工具页必须有选型测评反查入口，挂点外的工具页必须没有。
    const needsReviewPicks = toolReviewPickRoutes.includes(tool.route);
    const hasReviewPicks = page.body.includes("tool-review-picks");
    if (
      needsReviewPicks !== hasReviewPicks ||
      page.status !== 200 ||
      !page.body.includes("server-tool-breadcrumbs") ||
      !page.body.includes("tool-seo-module") ||
      !page.body.includes("相关工具") ||
      !page.body.includes("常见问题") ||
      !page.body.includes("tools-seo-schema") ||
      !page.body.includes('"@type":"SoftwareApplication"') ||
      !page.body.includes('"@type":"FAQPage"') ||
      !page.body.includes('"@type":"BreadcrumbList"') ||
      (!hasNativeRelatedTools && !hasSeoRelatedTools) ||
      (hasSeoRelatedTools && tool.relatedTools.some((slug) => !page.body.includes(`/tools/${slug}`))) ||
      (hasNativeRelatedTools && hasSeoRelatedTools) ||
      hasDuplicateNativeRelatedTools(page.body) ||
      !hasNativeFaq && !hasSeoFaq ||
      hasNativeFaq && hasSeoFaq ||
      page.body.includes("{{SITE_ORIGIN}}") ||
      page.body.includes("{{SITE_NAME}}")
    ) {
      throw new Error(`工具页 SEO 模板检查失败：${tool.route}`);
    }

    assertValidToolSchema(page.body, tool.route);

    if (
      page.body.includes("Tool Guide") ||
      page.body.includes("What is ") ||
      page.body.includes("How to use ") ||
      page.body.includes("Features") ||
      page.body.includes("Related Tools") ||
      page.body.includes("Frequently asked questions") ||
      page.body.includes("Free to use")
    ) {
      throw new Error(`工具页 SEO 中文化检查失败：${tool.route}`);
    }
  });

  const sitemapUrlCount = (sitemap.body.match(/<loc>/g) || []).length;
  if (
    robots.status !== 200 ||
    !robots.body.includes(`Sitemap: http://localhost:${port}/sitemap.xml`) ||
    robots.body.includes("{{SITE_ORIGIN}}")
  ) {
    throw new Error("robots.txt Sitemap 地址检查失败");
  }

  if (
    adsTxt.status !== 200 ||
    !adsTxt.body.includes("google.com, pub-9280880914358196, DIRECT, f08c47fec0942fa0")
  ) {
    throw new Error("ads.txt 授权文件检查失败");
  }

  if (
    sitemap.status !== 200 ||
    sitemapUrlCount !== publicRoutes.size ||
    !sitemap.body.includes(`<loc>http://localhost:${port}/</loc>`) ||
    !sitemap.body.includes(`<loc>http://localhost:${port}/tools</loc>`) ||
    toolDirectoryPages.some((page) => !sitemap.body.includes(`<loc>http://localhost:${port}${page.route}</loc>`)) ||
    !sitemap.body.includes(`<loc>http://localhost:${port}/articles</loc>`) ||
    articles.some((article) => !sitemap.body.includes(`<loc>http://localhost:${port}/articles/${article.slug}</loc>`)) ||
    sitemap.body.includes("{{SITE_ORIGIN}}") ||
    sitemap.body.includes("/404") ||
    sitemap.body.includes("/api/")
  ) {
    throw new Error("Sitemap 渲染检查失败");
  }

  console.log("Smoke test passed.");
}

function hasNativeRelatedToolsBlock(html) {
  const candidatePattern = /<(aside|section)\b[^>]*(?:class=["'][^"']*\b(side-panel|utm-related)\b[^"']*["']|aria-label=["'][^"']*相关工具[^"']*["'])[^>]*>/gi;
  for (const match of html.matchAll(candidatePattern)) {
    const tagName = match[1].toLowerCase();
    const rest = html.slice(match.index);
    const closeIndex = rest.indexOf(`</${tagName}>`);
    const block = closeIndex >= 0 ? rest.slice(0, closeIndex) : rest.slice(0, 1600);
    if (/<h2[^>]*>[^<]*相关工具[^<]*<\/h2>/i.test(block)) return true;
  }
  return false;
}

function hasNativeRelatedToolsBlockSafe(html) {
  const candidatePattern = /<(aside|section)\b[^>]*(?:class=["'][^"']*\b(side-panel|utm-related)\b[^"']*["']|aria-label=["'][^"']*\u76f8\u5173\u5de5\u5177[^"']*["'])[^>]*>/gi;
  for (const match of html.matchAll(candidatePattern)) {
    const tagName = match[1].toLowerCase();
    const rest = html.slice(match.index);
    const closeIndex = rest.indexOf(`</${tagName}>`);
    const block = closeIndex >= 0 ? rest.slice(0, closeIndex) : rest.slice(0, 1600);
    if (/<h2[^>]*>[^<]*\u76f8\u5173\u5de5\u5177[^<]*<\/h2>/i.test(block)) return true;
  }
  return false;
}

function hasDuplicateNativeRelatedTools(html) {
  const articleIndex = html.indexOf('class="article-band"');
  return html.includes("utm-related") && articleIndex >= 0 && html.slice(articleIndex).includes("side-panel");
}

function hasNativeFaqBlock(html) {
  return html.includes('<section id="faq"') || /<section\b[^>]*class=["'][^"']*\bfaq-section\b/i.test(html);
}

function hasSeoFaqBlock(html) {
  return html.includes('class="section tool-seo-faq"') || html.includes('id="seo-faq"');
}

function assertValidToolSchema(html, route) {
  const doctypeCount = (html.match(/<!doctype html>/gi) || []).length;
  if (doctypeCount !== 1) {
    throw new Error(`工具页 HTML 文档被重复注入：${route}`);
  }

  const schemaMatch = html.match(/<script class="tools-seo-schema" type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  if (!schemaMatch) {
    throw new Error(`工具页 JSON-LD 标签缺失：${route}`);
  }

  let schemas;
  try {
    schemas = JSON.parse(schemaMatch[1]);
  } catch (error) {
    throw new Error(`工具页 JSON-LD 无法解析：${route}（${error.message}）`);
  }

  if (!Array.isArray(schemas) || schemas.length !== 3) {
    throw new Error(`工具页 JSON-LD 结构异常：${route}`);
  }
}

run()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => {
    server.close();
  });
