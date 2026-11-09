/**
 * 百度统计数据源适配器（预留，尚未接入）。
 *
 * 百度统计的数据 API 需要账号 + 密码 + token 类凭据，属于账号级授权，
 * 无法像 Bing 那样只用一个 API Key 直接调用。等用户提供凭据并确认可用的
 * 接口方案后再实现 fetchSnapshot，届时只需补齐本文件，无需改动抓取与分析脚本。
 *
 * 预留的环境变量（当前不读取、不校验，避免误报已配置）：
 * - BAIDU_TONGJI_API_USER
 * - BAIDU_TONGJI_API_PASSWORD
 * - BAIDU_TONGJI_API_TOKEN
 * - BAIDU_TONGJI_SITE_ID
 *
 * 注意：仓库里已有的 BAIDU_TONGJI_ID 是页面埋点用的前端统计 ID（hm.js），
 * 用于上报数据，不能用来读取报表，两者不要混用。
 */

const SOURCE_ID = "baidu-tongji";
const SOURCE_LABEL = "百度统计";

function isConfigured() {
  return false;
}

function describeMissingConfig() {
  return [
    "百度统计数据 API 尚未接入：需要百度统计账号（用户名/密码）与开放接口 token，以及站点 ID",
    "获取方式：百度统计控制台 → 管理 → 数据导出服务 / 开放接口 申请 token；拿到后按 BAIDU_TONGJI_API_USER、BAIDU_TONGJI_API_PASSWORD、BAIDU_TONGJI_API_TOKEN、BAIDU_TONGJI_SITE_ID 提供"
  ];
}

async function fetchSnapshot() {
  throw new Error("百度统计数据源尚未实现，请先提供账号与接口凭据");
}

module.exports = {
  id: SOURCE_ID,
  label: SOURCE_LABEL,
  implemented: false,
  isConfigured,
  describeMissingConfig,
  fetchSnapshot
};
