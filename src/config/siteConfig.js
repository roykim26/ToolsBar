const fs = require("node:fs");
const path = require("node:path");

loadDotEnv();

const PORT = Number(process.env.PORT || 3000);
const DEFAULT_BAIDU_TONGJI_ID = "fa321c88e91e8898aa92a339b2d9d854";

const siteConfig = {
  port: PORT,
  origin: process.env.SITE_ORIGIN || `http://localhost:${PORT}`,
  name: process.env.SITE_NAME || "实用工具吧",
  brandMark: process.env.SITE_BRAND_MARK || '<img src="/assets/logo.png" alt="" decoding="async" />',
  stylesVersion: process.env.SITE_STYLES_VERSION || "20260716mbti1",
  scriptsVersion: process.env.SITE_SCRIPTS_VERSION || "20260716nav3",
  copyrightYear: process.env.SITE_COPYRIGHT_YEAR || "2026",
  icpBeian: process.env.SITE_ICP_BEIAN || "黔ICP备2026012117号-1",
  publicSecurityBeian: process.env.SITE_PUBLIC_SECURITY_BEIAN || "",
  baiduTongjiId: process.env.BAIDU_TONGJI_ID || DEFAULT_BAIDU_TONGJI_ID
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
      ? `<span>${siteConfig.publicSecurityBeian}</span>`
      : "",
    ...extra
  };
}

function renderTemplate(content, extra = {}) {
  const variables = getTemplateVariables(extra);
  let rendered = Object.entries(variables).reduce((html, [key, value]) => {
    return html.replaceAll(`{{${key}}}`, String(value ?? ""));
  }, content);

  const analyticsSnippet = getAnalyticsSnippet();
  if (analyticsSnippet && rendered.includes("</head>")) {
    rendered = rendered.replace("</head>", `${analyticsSnippet}\n</head>`);
  }

  return rendered
    .replace(
      /\/assets\/styles\.css\?v=[^"'\s>]+/g,
      `/assets/styles.css?v=${siteConfig.stylesVersion}`
    )
    .replace(
      /\/assets\/app\.js\?v=[^"'\s>]+/g,
      `/assets/app.js?v=${siteConfig.scriptsVersion}`
    );
}

module.exports = { siteConfig, renderTemplate };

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
