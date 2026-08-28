const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

loadDotEnv();

const PORT = Number(process.env.PORT || 3000);
const DEFAULT_BAIDU_TONGJI_ID = "fa321c88e91e8898aa92a339b2d9d854";
const DEFAULT_51LA_ID = "3R1UlKgP6jgBvo7t";
const GOOGLE_ADSENSE_ACCOUNT = "ca-pub-9280880914358196";
const RELEASE_VERSION = normalizeAssetVersion(process.env.APP_VERSION);
const DEFAULT_ASSET_VERSION = "20260728growth1";
const STYLES_VERSION = createAssetVersion(
  RELEASE_VERSION || normalizeAssetVersion(process.env.SITE_STYLES_VERSION) || DEFAULT_ASSET_VERSION,
  ".css"
);
const SCRIPTS_VERSION = createAssetVersion(
  RELEASE_VERSION || normalizeAssetVersion(process.env.SITE_SCRIPTS_VERSION) || DEFAULT_ASSET_VERSION,
  ".js"
);

const siteConfig = {
  port: PORT,
  origin: process.env.SITE_ORIGIN || `http://localhost:${PORT}`,
  name: process.env.SITE_NAME || "实用工具吧",
  brandMark: process.env.SITE_BRAND_MARK || '<img src="/assets/logo.png" alt="Toolsbar 在线工具平台" decoding="async" />',
  stylesVersion: STYLES_VERSION,
  scriptsVersion: SCRIPTS_VERSION,
  copyrightYear: process.env.SITE_COPYRIGHT_YEAR || "2026",
  icpBeian: process.env.SITE_ICP_BEIAN || "黔ICP备2026012117号-1",
  publicSecurityBeian: process.env.SITE_PUBLIC_SECURITY_BEIAN || "贵公网安备52011502010128号",
  baiduTongjiId: process.env.BAIDU_TONGJI_ID || DEFAULT_BAIDU_TONGJI_ID,
  la51Id: process.env.LA51_ID || DEFAULT_51LA_ID,
  adsEnabled: /^(1|true|yes)$/i.test(process.env.ADS_ENABLED || "")
};

function getAnalyticsSnippet() {
  const id = siteConfig.baiduTongjiId.trim();
  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return "";
  }

  return `<script>
var _hmt = _hmt || [];
(function() {
  var hm = document.createElement("script");
  hm.src = "https://hm.baidu.com/hm.js?${id}";
  var s = document.getElementsByTagName("script")[0];
  s.parentNode.insertBefore(hm, s);
})();
</script>`;
}

function get51laSnippet() {
  const id = siteConfig.la51Id.trim();
  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return "";
  }

  return `<script charset="UTF-8" id="LA_COLLECT" src="//sdk.51.la/js-sdk-pro.min.js"></script>
<script>LA.init({id:"${id}",ck:"${id}",autoTrack:true})</script>`;
}

function getToutiaoPushSnippet() {
  return `<script>
(function(){
var el = document.createElement("script");
el.src = "https://lf1-cdn-tos.bytegoofy.com/goofy/ttzz/push.js?429a901aa91b547d1fcdb7caeb9ddef6c9c7fcb5b0f7cc19838651853541c70e19d1c501ebd3301f5e2290626f5b53d078c8250527fa0dfd9783a026ff3cf719";
el.id = "ttzz";
var s = document.getElementsByTagName("script")[0];
s.parentNode.insertBefore(el, s);
})(window)
</script>`;
}

function getGoogleAdsenseMeta() {
  return `<meta name="google-adsense-account" content="${GOOGLE_ADSENSE_ACCOUNT}">`;
}

function getTemplateVariables(extra = {}) {
  return {
    SITE_ORIGIN: siteConfig.origin,
    SITE_NAME: siteConfig.name,
    SITE_BRAND_MARK: siteConfig.brandMark,
    COPYRIGHT_YEAR: siteConfig.copyrightYear,
    ICP_BEIAN: siteConfig.icpBeian,
    PUBLIC_SECURITY_BEIAN: siteConfig.publicSecurityBeian,
    ANALYTICS_SNIPPET: "",
    ICP_BEIAN_HTML: siteConfig.icpBeian
      ? `<a href="https://beian.miit.gov.cn/" target="_blank" rel="nofollow noopener">${siteConfig.icpBeian}</a>`
      : "",
    PUBLIC_SECURITY_BEIAN_HTML: siteConfig.publicSecurityBeian
      ? `<a href="https://beian.mps.gov.cn/#/query/webSearch?code=52011502010128" rel="noreferrer" target="_blank">${siteConfig.publicSecurityBeian}</a>`
      : "",
    ...extra
  };
}

function renderTemplate(content, extra = {}) {
  const variables = getTemplateVariables(extra);
  let rendered = Object.entries(variables).reduce((html, [key, value]) => {
    return html.replaceAll(`{{${key}}}`, String(value ?? ""));
  }, content);

  const headSnippets = [
    rendered.includes("google-adsense-account") ? "" : getGoogleAdsenseMeta(),
    getAnalyticsSnippet(),
    get51laSnippet(),
    getToutiaoPushSnippet()
  ].filter(Boolean);
  if (headSnippets.length > 0 && rendered.includes("</head>")) {
    rendered = rendered.replace("</head>", `${headSnippets.join("\n")}\n</head>`);
  }

  return rendered
    .replace(
      /\/assets\/styles\.css\?v=[^"'\s>]+/g,
      `/assets/styles.css?v=${siteConfig.stylesVersion}`
    )
    .replace(
      /\/assets\/app\.js\?v=[^"'\s>]+/g,
      `/assets/app.js?v=${siteConfig.scriptsVersion}`
    )
    .replace(/(['"])\/assets\/([^'"?\s>]+\.(js|css))\1/g, (_, quote, assetPath, extension) => {
      const version = extension === "css" ? siteConfig.stylesVersion : siteConfig.scriptsVersion;
      return `${quote}/assets/${assetPath}?v=${version}${quote}`;
    });
}

module.exports = { siteConfig, renderTemplate };

function normalizeAssetVersion(value) {
  const normalized = String(value || "").trim();
  if (normalized === "development") {
    return "";
  }
  return /^[a-zA-Z0-9._-]{1,64}$/.test(normalized) ? normalized : "";
}

function createAssetVersion(baseVersion, extension) {
  const assetsDir = path.join(__dirname, "..", "..", "public", "assets");

  try {
    const digest = crypto.createHash("sha256");
    const assetNames = fs.readdirSync(assetsDir)
      .filter((name) => path.extname(name) === extension)
      .sort();

    for (const assetName of assetNames) {
      digest.update(assetName);
      digest.update("\0");
      digest.update(fs.readFileSync(path.join(assetsDir, assetName)));
      digest.update("\0");
    }

    return `${baseVersion}-${digest.digest("hex").slice(0, 12)}`;
  } catch (error) {
    return baseVersion;
  }
}

function loadDotEnv() {
  const envPath = path.join(__dirname, "..", "..", ".env");
  if (!fs.existsSync(envPath)) {
    return;
  }

  const content = fs.readFileSync(envPath, "utf8").replace(/^\uFEFF/, "");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex <= 0) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const rawValue = trimmed.slice(separatorIndex + 1).trim();
    const value = rawValue.replace(/^['"]|['"]$/g, "");
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}
