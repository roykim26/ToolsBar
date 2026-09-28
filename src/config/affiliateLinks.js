/**
 * 合作链接占位符映射表。
 *
 * 测评文章的 outboundLinks 只写 key，渲染时统一输出 /go/{key}/，
 * 由跳转中间页完成 302 跳转，文章正文里不再出现厂商真实 URL。
 *
 * 骨架阶段（REVIEWS_PUBLISHED=false）不注册 /go/ 路由，因此本表保持为空：
 * 空表意味着任何商业链接都会在门禁阶段失败，避免未核验前产生真实跳转。
 * 每条记录的字段：
 *
 *   url            跳转目标，须与 src/content/products.js 的同名条目一致
 *   status         active 才跳转；paused 渲染「推广位维护中」页，不跳转也不报 404
 *   lastCheckedAt  最近一次人工核验链接可用性的日期 YYYY-MM-DD
 *   note           内部备注，不渲染
 *
 * key 与 src/content/products.js 的条目 key 同名，便于从产品库回溯官方链接。
 */
const affiliateLinks = {};

module.exports = { affiliateLinks };