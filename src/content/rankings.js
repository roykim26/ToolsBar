// 分类精选（排行页 /reviews/best）内容源。
// 契约（由 scripts/check-reviews.js 的 checkRankings 校验）：
//   slug          分类标识，小写字母/数字/连字符，全站唯一且不占用保留路径
//   label         分类名称
//   intro         分类导语（1 句话说明本类比较范围）
//   criteria      公开评选维度，至少 2 条（禁用「第一/最佳/最强」等广告法敏感词）
//   items         本类精选条目，首期固定 3 条：
//     productKey  必须命中 src/content/products.js 的产品 key，且同一分类内不重复
//     reason      入选项理由
//     priceNote   价格口径说明（页面另显价格核对时间）
//     linkKey     必须命中 src/config/affiliateLinks.js 的已登记返佣 key
//   updatedAt     本分类内容更新日期（YYYY-MM-DD）
//   priceCheckedAt 价格与条款核对日期（YYYY-MM-DD），超过 PRICE_FRESHNESS_DAYS 天门禁失败
const rankings = [];

module.exports = { rankings };