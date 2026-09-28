/**
 * 选型测评内容源。
 *
 * 与 src/content/articles.js 的教学内容彻底分离：本文件只承载测评内容，
 * 商业字段不得写入 articles.js 的教程模型。
 *
 * 每篇测评的字段契约（全部由 scripts/check-reviews.js 校验）：
 *
 *   slug            必填，小写连字符，全局唯一，不得占用 reservedReviewSlugs
 *   title           必填，标题
 *   titleAccent     选填，标题末尾的高亮片段，必须是 title 的后缀，用于详情页双色标题
 *   description     必填，SEO 描述
 *   summary         必填，30 秒结论，须既能说清结论也要说清适用范围
 *   contentType     必填，取值见 reviewContentTypes
 *   scenarios       必填，至少一个，填用户意图 id，取值见 reviewScenarios
 *   intentTag       选填，细分标识（a–e），用于域名解析结果页的推荐匹配与列表分栏
 *   isRealTest      必填布尔值（门禁强制），true 为自购实例实测（P0），false 为基于公开资料整理（P1），
 *                   驱动详情页与列表页的分级标识及两套来源声明文案
 *   author          必填，作者或编辑署名
 *   publishedAt     必填，发布日期 YYYY-MM-DD
 *   updatedAt       必填，更新时间 YYYY-MM-DD
 *   testedAt        当 isRealTest 为 true 时必填、为 false 时禁止出现，测试日期 YYYY-MM-DD
 *   priceCheckedAt  含商业链接时必填，价格核对日期 YYYY-MM-DD
 *   disclosure      必填，取值见 reviewDisclosureStates
 *   outboundLinks   合作或购买链接，每条必填 key，key 必须命中 affiliateLinks；
 *                   渲染统一经 /go/{key}/，域名仍须命中 allowedOutboundHosts
 *   suitableFor     必填，「适合谁」
 *   notSuitableFor  必填，「可能不适合谁」
 *   testConditions  必填，测试条件与限制
 *   alternatives    必填，替代方案
 *   evidence        测试证据，逐条记录指标与来源（本站测得 / 官方宣称）
 *   sections        正文小节，至少三段
 *   faqs            常见问题，至少两条
 *   relatedTools    相关免费工具路由，必须真实存在
 *
 * 骨架阶段尚无合作服务商、套餐、佣金规则与实测数据，
 * 因此这里保持为空数组，不得用示例文字或设计稿文案填充。
 */
const reviews = [];

module.exports = { reviews };
