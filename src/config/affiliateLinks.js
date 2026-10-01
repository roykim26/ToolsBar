/**
 * 合作链接占位符映射表。
 *
 * 测评文章的 outboundLinks 只写 key，渲染时统一输出 /go/{key}/，
 * 由跳转中间页完成 302 跳转，文章正文里不再出现厂商真实 URL。
 *
 * key 命名：采用**独立语义 key 词表**（`{厂商}_{产品短名}`），不要求与
 * src/content/products.js 的条目 key 同名——精选产品的推广入口与产品库
 * officialUrl 允许不同（如数字证书：库内是控制台购买页，推广入口是产品介绍页），
 * 产品库仅作回溯参考。可回溯时优先复用库内同名 key（如 aliyun_oss、tencent-cn_cos）。
 *
 * 每条记录的字段：
 *
 *   url            跳转目标，域名必须在 reviews.js 的 allowedOutboundHosts 白名单内
 *   status         active 才跳转；paused 渲染「推广位维护中」页，不跳转也不报 404
 *   lastCheckedAt  最近一次人工核验链接可用性的日期 YYYY-MM-DD
 *   note           内部备注，不渲染
 *
 * 安全约束：checkOutboundLinks 门禁要求任何出现在内容里的商业链接都命中本表、
 * 域名在白名单、且 status 为 active。表为空时所有商业链接都会失败，这是刻意设计。
 * 新增链接必须实测可达（HTTP 200、最终域名命中白名单）后才可置 active。
 */
const affiliateLinks = {
  // ---- 阿里云·云大使（返佣参数 userCode=zzo5y1mb）----
  aliyun_lighthouse: {
    url: "https://www.aliyun.com/product/swas?source=5176.29345612&userCode=zzo5y1mb",
    status: "active",
    lastCheckedAt: "2026-09-29",
    note: "轻量应用服务器；产品库同名条目 aliyun_lighthouse"
  },
  aliyun_ecs: {
    url: "https://www.aliyun.com/product/ecs?userCode=zzo5y1mb",
    status: "active",
    lastCheckedAt: "2026-09-29",
    note: "云服务器ECS（按量付费）；产品库同名条目 aliyun_ecs"
  },
  aliyun_oss: {
    url: "https://www.aliyun.com/product/oss?userCode=zzo5y1mb",
    status: "active",
    lastCheckedAt: "2026-09-29",
    note: "对象存储OSS资源包；产品库同名条目 aliyun_oss"
  },
  aliyun_rds: {
    url: "https://www.aliyun.com/product/rds?userCode=zzo5y1mb",
    status: "active",
    lastCheckedAt: "2026-09-29",
    note: "RDS存储包；产品库同名条目 aliyun_rds"
  },
  aliyun_ssl: {
    url: "https://www.aliyun.com/product/cas?userCode=zzo5y1mb",
    status: "active",
    lastCheckedAt: "2026-09-29",
    note: "数字证书管理服务；库内 aliyun_ssl 官方链接为产品页 /product/ssl-certificate，链接不同"
  },
  aliyun_cdn: {
    url: "https://www.aliyun.com/product/cdn?userCode=zzo5y1mb",
    status: "active",
    lastCheckedAt: "2026-09-29",
    note: "内容分发网络CDN；产品库同名条目 aliyun_cdn（源表 2026-09-30 补充行）"
  },
  aliyun_sms: {
    url: "https://www.aliyun.com/product/sms?userCode=zzo5y1mb",
    status: "active",
    lastCheckedAt: "2026-09-29",
    note: "短信服务；产品库同名条目 aliyun_sms（源表 2026-09-30 补充行）"
  },
  aliyun_wanxiaozhi: {
    url: "https://wanwang.aliyun.com/website/index?userCode=zzo5y1mb",
    status: "active",
    lastCheckedAt: "2026-09-29",
    note: "AI建站万小智3.0；库内 aliyun_item6 指向 /website/xiaozhi，链接不同"
  },
  aliyun_meoo: {
    url: "https://www.aliyun.com/benefit/scene/meoo?userCode=zzo5y1mb",
    status: "active",
    lastCheckedAt: "2026-09-29",
    note: "秒悟；库内 aliyun_meoo / aliyun_item130 链接一致"
  },

  // ---- 腾讯云 CPS（返佣参数 cps_key=d9f58dd80ce97b538864779dbc22ef47）----
  // key 含连字符（对齐产品库 vendor 前缀），必须加引号。
  "tencent-cn_lighthouse": {
    url: "https://cloud.tencent.com/act/cps/redirect?redirect=1079&cps_key=d9f58dd80ce97b538864779dbc22ef47&from=console",
    status: "active",
    lastCheckedAt: "2026-09-29",
    note: "轻量应用服务器；产品库同名条目 tencent-cn_lighthouse"
  },
  "tencent-cn_cvm": {
    url: "https://cloud.tencent.com/act/cps/redirect?redirect=37735&cps_key=d9f58dd80ce97b538864779dbc22ef47",
    status: "active",
    lastCheckedAt: "2026-10-01",
    note: "云服务器CVM；产品库同名条目 tencent-cn_cvm。此前一直记为「腾讯云侧未申请」，2026-10-01 由用户提供产品级推广链接，实测 HTTP 200、无二次跳转，CPS 落地页内解析到的目标为 cloud.tencent.com/product/cvm 且 cps_key 参数保留完整"
  },
  "tencent-cn_cdn": {
    url: "https://cloud.tencent.com/act/cps/redirect?redirect=37568&cps_key=d9f58dd80ce97b538864779dbc22ef47",
    status: "active",
    lastCheckedAt: "2026-10-01",
    note: "内容分发网络CDN；2026-10-01 由用户提供产品级推广链接，实测 HTTP 200、无二次跳转，浏览器实测 CPS 落地页解析到 cloud.tencent.com/product/cdn 且 cps_key 参数保留完整"
  },
  "tencent-cn_cos": {
    url: "https://cloud.tencent.com/act/cps/redirect?redirect=1020&cps_key=d9f58dd80ce97b538864779dbc22ef47&from=console",
    status: "active",
    lastCheckedAt: "2026-09-29",
    note: "对象存储COS资源包；产品库同名条目 tencent-cn_cos"
  },
  "tencent-cn_css": {
    url: "https://cloud.tencent.com/act/cps/redirect?redirect=1038&cps_key=d9f58dd80ce97b538864779dbc22ef47&from=console",
    status: "active",
    lastCheckedAt: "2026-09-29",
    note: "云直播；库内 tencent-cn_item15（产品名为纯中文，key 已退化）"
  },
  "tencent-cn_imageweb": {
    url: "https://cloud.tencent.com/act/pro/imageweb?from=20421&from_column=20421&cps_key=d9f58dd80ce97b538864779dbc22ef47",
    status: "active",
    lastCheckedAt: "2026-09-30",
    note: "云官网AI建站；产品库对应 tencent-cn_imageweb（源表 2026-09-30 新增第 48 行），2026-09-30 实测 HTTP 200、无跳转"
  },
  "tencent-cn_wdc": {
    url: "https://cloud.tencent.com/act/cps/redirect?redirect=2497&cps_key=d9f58dd80ce97b538864779dbc22ef47&from=console",
    status: "paused",
    lastCheckedAt: "2026-09-30",
    note: "网站建设；对应产品已停售，跳转链接抓取失败、无法确认落地页，故置 paused 不跳转（2026-09-30 决策）。库内 tencent-cn_item34（产品名为纯中文，key 已退化）"
  },

  // ---- 腾讯云 CPS·国际站（**参数名不同**：intl_cps_key，域名 www.tencentcloud.com）----
  // 国际站的 key 值与国内站同串，仅参数名与域名不同，故不能用国内站 key 代填。
  "tencent-intl_cosnew": {
    url: "https://www.tencentcloud.com/act/cps/redirect?redirect=38668&intl_cps_key=d9f58dd80ce97b538864779dbc22ef47",
    status: "active",
    lastCheckedAt: "2026-09-30",
    note: "对象存储 COS 标准存储容量包（国际站）；产品库同名条目 tencent-intl_cosnew（源自「腾讯云CPS·国际站返佣产品」子表）。由国际站后台「推广素材 → 自定义生成推广链接」生成的产品级跳转，2026-09-30 实测 HTTP 200、无二次跳转"
  }
};

module.exports = { affiliateLinks };