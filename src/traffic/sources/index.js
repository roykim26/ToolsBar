/**
 * 流量数据源注册表。
 *
 * 新增数据源只需在同目录实现 { id, label, implemented, isConfigured,
 * describeMissingConfig, fetchSnapshot } 并在此登记；抓取与分析脚本不感知具体来源，
 * 只消费统一的快照结构。
 */

const bing = require("./bing");
const baidu = require("./baidu");

const sources = [bing, baidu];

const sourceById = new Map(sources.map((source) => [source.id, source]));

function listSources() {
  return sources.map((source) => ({
    id: source.id,
    label: source.label,
    implemented: source.implemented,
    configured: source.isConfigured()
  }));
}

function getSource(id) {
  const source = sourceById.get(String(id || ""));
  if (!source) {
    throw new Error(`未知数据源：${id}。可用数据源：${sources.map((item) => item.id).join("、")}`);
  }
  return source;
}

module.exports = { listSources, getSource, sources };
