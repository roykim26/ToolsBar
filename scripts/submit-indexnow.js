// IndexNow 提交脚本：把站点 URL 推送给 IndexNow 聚合端点（覆盖 Bing/Yandex/Seznam/Naver 等）。
// 用法：
//   node scripts/submit-indexnow.js                 # 提交线上 sitemap.xml 中的全部 URL
//   node scripts/submit-indexnow.js /about /tools   # 只提交指定路径
//   node scripts/submit-indexnow.js --dry           # 只打印请求体，不实际发送
// 环境变量：SITE_ORIGIN 可覆盖站点域名（默认 https://toolsbar.cn）。

const fs = require("node:fs");
const path = require("node:path");

const INDEXNOW_KEY = "3fce311d9f104e8da8292aeeb6938735";
const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
// 提交目标始终是线上站点；本地默认正式域名，与部署时的 SITE_ORIGIN 一致。
const SITE_ORIGIN = process.env.SITE_ORIGIN || "https://toolsbar.cn";
const MAX_URLS_PER_REQUEST = 10000;

const args = process.argv.slice(2);
const dryRun = args.includes("--dry");
const paths = args.filter((arg) => arg.startsWith("/"));

async function main() {
  const urlList = paths.length > 0 ? paths.map((p) => `${SITE_ORIGIN}${p}`) : await collectSitemapUrls();
  const uniqueUrls = [...new Set(urlList)];

  if (uniqueUrls.length === 0) {
    fail("没有可提交的 URL。");
  }
  if (uniqueUrls.length > MAX_URLS_PER_REQUEST) {
    fail(`URL 数量 ${uniqueUrls.length} 超过单次上限 ${MAX_URLS_PER_REQUEST}，请分批提交。`);
  }

  for (const url of uniqueUrls) {
    if (!url.startsWith(`${SITE_ORIGIN}/`)) {
      fail(`URL 与站点域名不匹配：${url}`);
    }
  }

  const payload = {
    host: new URL(SITE_ORIGIN).host,
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_ORIGIN}/${INDEXNOW_KEY}.txt`,
    urlList: uniqueUrls
  };

  if (dryRun) {
    console.log(`[dry] POST ${INDEXNOW_ENDPOINT}`);
    console.log(JSON.stringify({ ...payload, urlList: `${payload.urlList.length} 个 URL，首条：${payload.urlList[0]}` }, null, 2));
    return;
  }

  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload)
  });

  console.log(`提交 ${payload.urlList.length} 个 URL，HTTP ${response.status} ${response.statusText}`);
  explainStatus(response.status);
  if (!response.ok) {
    process.exitCode = 1;
  }
}

async function collectSitemapUrls() {
  const sitemapUrl = `${SITE_ORIGIN}/sitemap.xml`;
  const response = await fetch(sitemapUrl);
  if (!response.ok) {
    fail(`获取 sitemap 失败：HTTP ${response.status} ${sitemapUrl}`);
  }
  const xml = await response.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
  if (locs.length === 0) {
    fail(`sitemap 中没有解析到 <loc>：${sitemapUrl}`);
  }
  if (xml.includes("{{SITE_ORIGIN}}")) {
    fail("sitemap 响应中仍包含 {{SITE_ORIGIN}} 占位符，请检查服务端替换逻辑。");
  }
  return locs;
}

function explainStatus(status) {
  const hints = {
    200: "已接受，URL 将被索引评估。",
    202: "已接受，key 会在首次换页验证后生效。",
    400: "请求格式无效，检查 payload 字段。",
    403: "key 文件校验失败——确认线上能访问 keyLocation 且内容与 key 一致（需要先部署 public/<key>.txt）。",
    422: "提交的 URL 不属于 host，或 key 与 keyLocation 不匹配。",
    429: "提交过于频繁，稍后重试。"
  };
  if (hints[status]) {
    console.log(`说明：${hints[status]}`);
  }
}

function fail(message) {
  console.error(`错误：${message}`);
  process.exit(1);
}

// key 文件内容必须与 key 完全一致，脚本启动前先做本地自检，避免部署旧文件导致 403。
const keyFile = path.join(__dirname, "..", "public", `${INDEXNOW_KEY}.txt`);
if (!fs.existsSync(keyFile) || fs.readFileSync(keyFile, "utf8").trim() !== INDEXNOW_KEY) {
  fail(`public/${INDEXNOW_KEY}.txt 缺失或内容与 key 不一致。`);
}

main().catch((error) => {
  console.error(`提交失败：${error.message}`);
  process.exit(1);
});
