module.exports = {
  apps: [
    {
      name: "toolsbar",
      script: "server.js",
      cwd: __dirname,
      instances: 1,
      exec_mode: "fork",
      env: {
        NODE_ENV: "production",
        // Empty falls back to the release-directory SHA in server.js, so a manual
        // PM2 reload can never keep serving an old static-asset cache key.
        APP_VERSION: process.env.APP_VERSION || "",
        PORT: process.env.PORT || 3000,
        SITE_ORIGIN: process.env.SITE_ORIGIN || "https://toolsbar.cn",
        SITE_NAME: process.env.SITE_NAME || "实用工具吧",
        SITE_BRAND_MARK: process.env.SITE_BRAND_MARK || '<img src="/assets/logo.png" alt="Toolsbar 在线工具平台" decoding="async" />',
        SITE_COPYRIGHT_YEAR: process.env.SITE_COPYRIGHT_YEAR || "2026",
        SITE_ICP_BEIAN: process.env.SITE_ICP_BEIAN || "黔ICP备2026012117号-1",
        SITE_PUBLIC_SECURITY_BEIAN: process.env.SITE_PUBLIC_SECURITY_BEIAN || "贵公网安备52011502010128号",
        BAIDU_TONGJI_ID: process.env.BAIDU_TONGJI_ID || "",
        ADS_ENABLED: process.env.ADS_ENABLED || "true",
        RATE_LIMIT_MAX: process.env.RATE_LIMIT_MAX || 120,
        RATE_LIMIT_WINDOW_MS: process.env.RATE_LIMIT_WINDOW_MS || 60000
      },
      error_file: "logs/pm2-error.log",
      out_file: "logs/pm2-out.log",
      merge_logs: true,
      time: true,
      max_memory_restart: "512M"
    }
  ]
};
