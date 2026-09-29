// 大促专题位（首页大促专题 + 后续专题页）内容源。
// 契约（由 scripts/check-reviews.js 的 checkPromos 校验）：
//   id            活动标识，小写字母/数字/连字符，唯一
//   title         活动标题
//   description   活动说明（须写明「以官方活动页为准」的口径）
//   startsAt      生效日期（YYYY-MM-DD）
//   endsAt        失效日期（YYYY-MM-DD），须 >= startsAt；过期后不再渲染
//   items         入口条目（非空），每项：
//     text        链接文案
//     linkKey     必须命中 src/config/affiliateLinks.js 的已登记返佣 key
//   disclosure    商业披露状态 key，必须命中 reviews.js 的 isCommercial 披露项
//   priceCheckedAt 价格与规则核对日期（YYYY-MM-DD），超过 PRICE_FRESHNESS_DAYS 天门禁失败
const promos = [];

module.exports = { promos };