/**
 * 横向对比页内容源。
 *
 * 与 src/content/reviews.js 分离：本文件只承载「两个厂商同类产品」的对比页，
 * 单品测评、选型指南仍写在 reviews.js。
 *
 * 每个对比对的字段契约（全部由 scripts/check-reviews.js 的 checkCompares 校验）：
 *
 *   pair            必填，小写连字符，全局唯一，公开路由为 /reviews/compare/{pair}
 *   title           必填，标题
 *   titleAccent     选填，标题末尾的高亮片段，必须是 title 的后缀，用于双色标题
 *   description     必填，SEO 描述
 *   summary         必填，30 秒结论
 *   isRealTest      必填布尔值，复用第 2 批证据分级（true 自购实测 / false 资料整理），
 *                   为 true 时必填 testedAt，为 false 时禁止出现 testedAt
 *   author          必填，作者或编辑署名
 *   publishedAt     必填，发布日期 YYYY-MM-DD
 *   updatedAt       必填，更新时间 YYYY-MM-DD
 *   testedAt        测试日期 YYYY-MM-DD，取值规则同上
 *   priceCheckedAt  含商业链接时必填，价格核对日期 YYYY-MM-DD
 *   vendors         必填，恰好两个 { key, name }，顺序即对比表列顺序
 *   rows            必填，对比表行 { dimension, values: [左, 右], audiences: [人群 id], note }
 *                   其中必须存在包含「续费价」的维度——续费价是本栏目认定的核心决策字段
 *   audienceGroups  必填，恰好三组 { id, label, description }，id 供 rows 与 recommendations 引用
 *   recommendations 必填，分人群建议 { audience, vendorKey, reason }，两个字段都必须命中上面的定义
 *   outboundLinks   选填，每项 { key, label }，key 必须命中 affiliateLinks，渲染统一经 /go/{key}/
 *   disclosure      必填，取值见 reviewDisclosureStates
 *   faqs            必填，常见问题，至少两条
 *
 * 骨架阶段尚无对比数据与真实推广链接，因此这里保持为空数组，不得用示例文字或设计稿文案填充。
 */
const compares = [];

module.exports = { compares };