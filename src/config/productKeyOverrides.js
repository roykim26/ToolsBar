/**
 * 产品语义 key 覆盖表。
 *
 * scripts/build-products.js 默认按产品名里的 ASCII 字母数字生成 key，
 * 纯中文产品名（如「轻量应用服务器」）会回退成源表序号 key（aliyun_item10）：
 * 既不可读，又依赖源表行序，源表中间插入一行就可能指向另一个产品。
 * 本表为「会出现在页面上的精选产品」指定语义基名。
 *
 * 匹配键：`${vendor}|${name}|${officialUrl}`，三者完全一致才命中。
 * 之所以带上链接：汇总表里有 5 组「同名但链接不同」的产品
 * （例如「关系型数据库RDS(包月)」同时存在 /rds 与 /rds/mysql 两条），
 * 只用名称会把两个不同产品错误同化。
 * 同名同链接的重复行会共享同一基名，冲突后缀（-2、-3）仍由生成脚本的去重逻辑追加。
 *
 * 未列入本表的产品保持自动 key，不影响入库与门禁。
 * 新增精选产品时，在下方加一行，重跑 `node scripts/build-products.js <dump 目录>` 即可。
 */
const productKeyOverrides = {
  // 对比页「阿里云 vs 腾讯云」轻量服务器组的 CTA 目标
  "aliyun|轻量应用服务器|https://www.aliyun.com/product/swas": "lighthouse",
  // 对比页 SSL 证书组的 CTA 目标（源表 2026-09-30 起官方链接为产品页 /ssl-certificate）
  "aliyun|数字证书管理服务|https://www.aliyun.com/product/ssl-certificate": "ssl",
  // 以下两条当前已是语义 key，显式声明用于锁定：产品名将来若改为纯中文也不会退化
  "aliyun|云服务器ECS(包月)|https://www.aliyun.com/product/ecs": "ecs",
  "aliyun|对象存储OSS资源包|https://www.aliyun.com/product/oss": "oss",
  // 排行页「自助建站与页面生成」腾讯云侧条目；自动 slug 只会取到「AI」→ ai，语义过弱
  "tencent-cn|云官网AI建站|https://cloud.tencent.com/act/pro/imageweb": "imageweb",
  // 排行页「对象存储」腾讯云国际站侧条目。源表该行原名末尾带「new」，
  // 页面标题直取产品名会渲染出「COS标准存储容量包new」，故 2026-09-30 将源表名称
  // 改为「COS标准存储容量包」；改名后自动 slug 只剩 cos（与同表「COS标准存储请求包」撞车），
  // 必须在此显式锁定 cosnew，否则 key 会漂移。
  "tencent-intl|COS标准存储容量包|https://cloud.tencent.com/product/cos": "cosnew",
  // 源表 2026-09-30 新增的补充行（无序号/类别），显式锁定语义 key：
  // CDN 自动 slug 恰好也是 cdn，此处锁定；短信服务为纯中文名，不覆盖会退化成 aliyun_item0
  "aliyun|内容分发网络 CDN|https://www.aliyun.com/product/cdn": "cdn",
  "aliyun|短信服务|https://www.aliyun.com/product/sms": "sms"
};

module.exports = { productKeyOverrides };