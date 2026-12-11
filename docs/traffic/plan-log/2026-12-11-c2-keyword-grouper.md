# C2：核 keyword grouper 的 SERP 与摘要

日期：2026-12-11 ｜ 数据源：`api-snapshots/GetQueryStats.json`（9 个数据点）+ cn.bing.com 实时 SERP

## 一、Bing API 的口径

| 指标 | 值 |
|---|---|
| 数据点 | 9 个（约 5 周） |
| 位次 | 3–7（最近 5 个点：4/3/4/3/4） |
| 展现合计 | **129**（周均约 26，日均约 3.7） |
| 点击合计 | **0** |
| 查询语言 | 英文 `keyword grouper` |

## 二、实时 SERP（2026-12-11，cn.bing.com，count=20，抓 10 条 b_algo）

| # | 站点 | 标题摘要 |
|---|---|---|
| 1 | keywordtool.io | Keyword (Research) Tool ⚠️ Plan Google Keywords【FREE】 |
| 2 | www.keyword.io | Free Keyword Research Tool - Get 1000s of Longtail Keywords |
| 3 | dictionary.cambridge.org | KEYWORD中文 (简体)翻译：剑桥词典 |
| 4 | www.iciba.com | keyword 是什么意思 |
| 5 | baike.baidu.com | 关键字（搜索引擎用语） |
| 6 | www.semrush.com | Keyword Tool: Free Keyword Research |
| 7 | zh.semrush.com | 关键词工具：免费关键词研究 |
| 8 | ahrefs.com | 免费关键词生成器 |
| 9 | docs.quickcreator.io | 什么是关键词（Keyword） |
| 10 | dictionary.cambridge.org | KEYWORD \| English meaning |

**toolsbar.cn 未出现在前 10；全文 HTML 里也没有本站任何链接。**

## 三、结论：不是「摘要问题」，是「幻影位次 + 微量 + 语言错配」，三项叠加，不值得投

1. **位次是幻影**：API 报 3–7，实时 SERP 前 10 无本站。与 B7（域名查询）同一类现象——API 的统计位次混入了低置信/长尾/地区变体槽位，不能当可见性用。
2. **量级太小**：5 周 129 展现 ≈ 日均 3.7。即使把 CTR 做到 50%，也只有约 1.8 点击/天；当前是 0。
3. **语言错配**：query 是英文，落地页是中文《关键词分组工具》。要捞这个词得做英文版页面（title/description/正文全英文），成本 ≫ 该词全部潜在收益。

原 A4 判断「位置 3.8、5 周有展现却 0 点击，属摘要/语言错配，值得单独核一次」——**核完的结果是：只有语言错配成立，且不投的理由比 A4 预估的更充分**。

## 四、处置

- C2 关闭，不占用 12-17/12-18 的发布窗口。
- 附带产出一条可复用的判据：**API 位次 ≤7 但实时 SERP 前 10 无本站 ⇒ 按「幻影位次」处理，不得据 API 位次做 CTR/摘要归因**（B7 与 C2 已各证一次）。
- 英文词一律不做：本站是中文工具站，英文 query 的落地页成本远高于收益。
