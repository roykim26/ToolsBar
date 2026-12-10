# ToolsBar Opportunity Score 与工具候选清单

> Task：`P1-OPP-01`
>
> 评估日期：2026-08-31
>
> 适用范围：`src/config/toolsSeo.js` 当前启用的 41 个工具
> 产物边界：仅用于资源排序和数据验证，不授权生成 FAQ、文章、地区页、新工具或修改现有页面。

## 1. 数据来源与时间窗

| 来源 ID | 来源 | 数据性质 | 时间窗 |
|---|---|---|---|
| `SP-29` | `toolsbar.cn Bing关键词数据诊断后的开发计划调整需求说明书｜2026-08-29.md` 第 3～5 节 | toolsbar.cn 实际 Search Performance 摘要 | 原始摘要未提供起止日期；不得推定为关键词研究的 3 个月窗口 |
| `KW-29` | 同一说明书第 2 节 | Bing 关键词研究市场需求，不是本站曝光 | 报告明确为 3 个月；原始摘要未提供起止日期 |
| `AUDIT-26` | `toolsbar-self-audit-2026-08-26.md` 第 5 节 | 已知流量与产品相关度审计 | 截至 2026-08-26；原始摘要未提供统计起止日期 |
| `PLAN-29` | `toolsbar-p0-p1-p2-plan-2026-08-29.md` 的 `P1-OPP-01` | 分级规则与执行边界 | 计划版本日期 2026-08-29 |

时间窗不一致时不合并为增长率，也不把市场需求当作本站曝光。来源没有提供精确日期的字段保留“未提供”，不自行补齐。

## 2. Opportunity Score 规则

五个因素均保留，采用离散证据分而非带小数的预测模型：

| 因素 | 1 分 | 2 分 | 3 分 | 4 分 |
|---|---|---|---|---|
| 实际曝光 | `>0` 且 `<1K` | `1K～<10K` | `10K～<30K` | `≥30K` |
| 平均排名的提升空间 | `1～4` | `>20` | `11～20` | `5～10` |
| CTR 空间 | `≥10%` | `5%～<10%` | `2%～<5%` | `<2%` |
| 搜索需求 | `>0` 且 `<10K` | `10K～<50K` | `50K～<250K` | `≥250K` |
| 产品相关度 | 外围 `1` | — | 相邻诊断链 `3` | 核心网络诊断 `4` |

规则：

1. 任一输入缺失时，该因素为 `N/A`，不得以 `0` 代替；只有五项齐全才展示总分。
2. 分数表示“有证据的机会强度”，不单独决定等级。S 还必须满足“高流量 + 核心产品”；A 可分为已确认机会与“只验证、不开发”的候选。
3. `A（验证）` 的优先事项仅是取得同一时间窗的 Search Performance 与关键词研究数据。在数据补齐前，不授权页面深化或内容扩张。
4. B 要求已有真实曝光但潜力一般。当前没有可追溯数据支持任何额外工具进入 B，因此 B 暂空。
5. C 表示证据不足、暂不分配增量资源，不等同于“搜索需求为零”或“删除工具”。

## 3. S / A 优先候选

| 路由 | 等级 | 实际曝光 | 平均排名 | CTR 空间 | 搜索需求 | 产品相关度 | Opportunity Score | 决策与来源 |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `/tools/ip-lookup` | S | N/A | 部分主词约 5～7（4） | 低于 Domain，缺精确值（N/A） | `ip` 约 1.3M（4） | 核心（4） | N/A；已知分 12 | 保护并继续验证曝光/CTR；`SP-29`、`KW-29`、`AUDIT-26` |
| `/tools/domain-lookup` | S | 约 44.1K（4） | 部分词约 2～4（1） | 约 10%～30%（1） | `域名查询` 约 57.1K（3） | 核心（4） | 13/20 | 保护现有优势；`SP-29`、`KW-29`、`AUDIT-26` |
| `/tools/postcode-lookup` | A | 约 30.2K（4） | 约 7.31（4） | CTR 约 0.52%（4） | `邮编查询` 约 66.5K（3） | 外围（1） | 16/20 | 已确认的第二增长曲线；`SP-29`、`KW-29`、`AUDIT-26` |
| `/tools/site-check` | A（验证） | N/A | N/A | N/A | N/A | 核心（4） | N/A | 只补数据；产品方向来自 `PLAN-29`，无可追溯搜索数据 |
| `/tools/dns-lookup` | A（验证） | N/A | N/A | N/A | N/A | 核心（4） | N/A | 只补数据；`AUDIT-26`、`PLAN-29` |
| `/tools/ssl-certificate` | A（验证） | N/A | N/A | N/A | N/A | 核心（4） | N/A | 只补数据；`AUDIT-26`、`PLAN-29` |
| `/tools/http-headers` | A（验证） | N/A | N/A | N/A | N/A | 相邻（3） | N/A | 只补数据；`AUDIT-26`、`PLAN-29` |
| `/tools/http-status-code` | A（验证） | N/A | N/A | N/A | N/A | 相邻（3） | N/A | 只补数据；`AUDIT-26`、`PLAN-29` |

以上顺序表示：先保护 S，再执行已确认的 A 机会；`A（验证）` 只排数据验证，不排开发。

## 4. 全量 S/A/B/C 清单

`B` 当前为空。以下清单覆盖全部 41 个启用工具；C 级动作统一为“维持现状、收集同窗数据、不扩张”。

| # | 路由 | 等级 | 实际曝光 | 平均排名 | CTR 空间 | 搜索需求 | 产品相关度 | 增量动作 |
|---:|---|---|---|---|---|---|---|---|
| 1 | `/tools/ip-lookup` | S | `SP-29` 有定性曝光，缺总量 | 约 5～7 | 缺精确值 | `KW-29`：约 1.3M（主词） | 核心 | 保护；补齐同窗数据 |
| 2 | `/tools/domain-lookup` | S | `SP-29`：约 44.1K | 约 2～4 | CTR 约 10%～30% | `KW-29`：约 57.1K（主词） | 核心 | 保护现有优势 |
| 3 | `/tools/postcode-lookup` | A | `SP-29`：约 30.2K | 约 7.31 | CTR 约 0.52% | `KW-29`：约 66.5K | 外围 | 已确认机会，后续按计划专项执行 |
| 4 | `/tools/site-check` | A（验证） | N/A | N/A | N/A | N/A | 核心 | 仅补数据 |
| 5 | `/tools/dns-lookup` | A（验证） | N/A | N/A | N/A | N/A | 核心 | 仅补数据 |
| 6 | `/tools/ssl-certificate` | A（验证） | N/A | N/A | N/A | N/A | 核心 | 仅补数据 |
| 7 | `/tools/http-headers` | A（验证） | N/A | N/A | N/A | N/A | 相邻 | 仅补数据 |
| 8 | `/tools/http-status-code` | A（验证） | N/A | N/A | N/A | N/A | 相邻 | 仅补数据 |
| 9 | `/tools/cidr-calculator` | C | N/A | N/A | N/A | N/A | 相邻 | 不扩张；收集数据 |
| 10 | `/tools/url-parser` | C | N/A | N/A | N/A | N/A | 相邻 | 不扩张；收集数据 |
| 11 | `/tools/json-format` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 12 | `/tools/json-to-csv` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 13 | `/tools/base64` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 14 | `/tools/timestamp` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 15 | `/tools/uuid-generator` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 16 | `/tools/hash-generator` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 17 | `/tools/regex-tester` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 18 | `/tools/jwt-parser` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 19 | `/tools/cron-parser` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 20 | `/tools/javascript-formatter` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 21 | `/tools/css-formatter` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 22 | `/tools/html-formatter` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 23 | `/tools/sql-formatter` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 24 | `/tools/utm-builder` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 25 | `/tools/utm-analyzer` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 26 | `/tools/keyword-grouper` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 27 | `/tools/xiaohongshu-cover` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 28 | `/tools/text-stats` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 29 | `/tools/text-dedupe-sort` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 30 | `/tools/character-limit` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 31 | `/tools/batch-replace` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 32 | `/tools/case-converter` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 33 | `/tools/currency-converter` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 34 | `/tools/timezone-converter` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 35 | `/tools/color-converter` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 36 | `/tools/url-encode` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 37 | `/tools/qr-generator` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 38 | `/tools/password-generator` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 39 | `/tools/mbti-test` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 42 | `/tools/whois-lookup` | C | N/A | N/A | N/A | N/A | 核心 | 不扩张；收集数据 |
| 40 | `/tools/running-pace-calculator` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |
| 41 | `/tools/teleprompter` | C | N/A | N/A | N/A | N/A | 外围 | 不扩张；收集数据 |

## 5. 下一次重评门槛

只在获得同一时间窗的数据后重评，最少包含：页面或查询维度的实际曝光、点击、CTR、平均排名，以及对应关键词研究需求。重评时保留导出日期、统计起止日期和来源文件；不得因单一关键词高需求直接新增页面，也不得因无数据把 C 级工具删除或批量扩充。
