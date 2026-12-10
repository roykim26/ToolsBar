# whois 页：失败态外链 + 收录观测（2026-12-10）

对应 B8 收尾建议里的推荐项 ①与②。

## ② 失败态外链（已上线）

问题：RDAP 不覆盖 `.cn`（CNNIC）、`.io`（NIC.IO），这两个恰恰是中文用户查得最多的后缀，原来只返回一句提示，用户会直接掉头走。

改动（`bad5e0a`，仅前端，不动 CSP、不动 styles.css）：

- `public/assets/whois-lookup.js`
  - 新增 `fallbackBox`（`#whoisFallbackBox`）与 `REGISTRY_WHOIS` 映射：`cn → https://whois.cnnic.cn/`、`io → https://www.nic.io/`
  - `showError(message, options)` 第二参：`code === "RDAP_NOT_FOUND"` 时渲染三个外链——对应注册局 WHOIS、`whois.com/whois/<domain>`、`ICANN Lookup`，全部 `target="_blank" rel="noopener noreferrer"`，复用 `.secondary-button` 样式（inline margin，避免改公共 CSS 触发格式检查）
- `public/whois-lookup.html`：`#whoisErrorBox` 之后加 `<div id="whoisFallbackBox" hidden></div>`

验证：

| 项 | 结果 |
|---|---|
| 本地门禁 | `npm run check` 15 项绿、`npm run preflight` passed、prettier OK |
| 部署 | release `toolsbar_release_20261210_164856`（上一版 `..._153716` 可回滚） |
| 生产页面 | `/tools/whois-lookup?v=` 200 / 20,992B，含 `whoisFallbackBox` |
| 生产 JS | 含 `REGISTRY_WHOIS`、`whois.cnnic.cn`、`nic.io` |
| 生产接口 | `/api/whois-lookup?domain=toolsbar.cn` → 404 `RDAP_NOT_FOUND`，文案含「改用注册局 WHOIS」 |
| 页面体积 | 28.7KB → 21.0KB（prettier 重排 HTML 所致，内容未减） |

坑：`prettier --write public/whois-lookup.html` 会重排共享页脚，导致 `preflight` 判「页脚不一致」——**该页不要跑 prettier**，改动用手工最小插入。

## ① 收录与曝光核查（首次观测）

| 检查 | 结果 | 判读 |
|---|---|---|
| Bing Webmaster `GetCrawlIssues` | `{"d":[]}` | 无抓取错误 |
| `site:toolsbar.cn/tools/whois-lookup` | 返回 6 条**无关结果**（DeepSeek 等） | Bing 的 `site:` 在这个 HTML 端点不可靠，**不能用来判断收录** |
| 直接查目标词「域名注册信息查询」 | **第 9 条**（第 1 页），前 8 名为腾讯云/站长工具/阿里云/Whois.com.cn/CONAC 等 | 上线约 5 小时即进入目标词首页，承接位置可用 |
| `GetQueryStats`（1,893 行） | 含 whois/域名注册/到期 的查询 **0 行** | 查询级数据滞后，尚无曝光记录 |
| `keyword-track.csv` | whois 类词 0 行 | 尚未进入 Bing 关键词报告 |

结论：**页面已被 Bing 抓取并参与目标词排序**（这是比 `site:` 更硬的证据），但还没有曝光/点击数据。真实排名波动要看 12-17 的 `keyword-track.csv`。

## 后续

- 12-17：查 `keyword-track.csv` 是否有 whois/域名注册类词，与本次第 9 位对照，判断是稳住了还是只是新鲜度红利。
- `.cn`/`.io` 的点击若集中在失败态，说明用户真实需求是「查我的域名」，可考虑在失败态再加一句「为什么要去注册局查」。

## 推荐项 1、2 落地（2026-12-10 17:04 追加）

### 2) 说明文案上移到按钮上方

`showError()` 在 `.cn`/`.io` 这类没有 RDAP 的域名上，先在推荐链接**上方**给一句原因：

> .cn / .io 等后缀的注册数据只由各自注册局维护，RDAP 未覆盖；下面是能直接查到注册信息的页面。

原来只有「查询失败，请稍后重试…」+ 按钮，用户读完提示可能直接关页。改动只在 `public/assets/whois-lookup.js` 一处，未动 HTML、未动 CSS。

### 1) 12-17 复查改成「每天都有数据」

单点复查只能回答「还是不是第 9 位」，看不出是稳住了还是新鲜度衰退。所以加了每日探测：

- 新增 `scripts/whois-rank-probe.js`：查 Bing，解析 `b_algo` 结果，记录 4 个词的 `toolsbar.cn` 位置
  - 词表：`域名注册信息查询`、`域名whois查询`、`域名到期时间查询`、`whois查询`
  - 结果追加到 `docs/traffic/whois-rank.csv`（`date,query,position,total,hit`），同日同词不重复写
- 挂进 `scripts/plan-runner.js`（每日 8:30 的任务）：报告里多一节「二·附二、whois 承接页排名」
- 已实测：runner 跑完 `docs/traffic/plan-log/2026-12-10.md` 第 49 行起出现该节

首日读数（2026-12-10 17:00）：

| 关键词 | 位置 |
| --- | --- |
| 域名注册信息查询 | **第 9 位** |
| 域名whois查询 | 未进前 20 |
| 域名到期时间查询 | 未进前 20 |
| whois查询 | 未进前 20 |

判读：只有与页面 title/h1 完全一致的词进来了，说明当前承接靠的是标题匹配，不是工具数据带来的相关性。「whois查询」这类泛词没进前 20，符合新页面权重低的预期，不用急于加外链，等 12-17 看趋势。

### 部署

- release **toolsbar_release_20261210_170405**（上一版 **toolsbar_release_20261210_164856** 可回滚）
- `GET /healthz` version = **d5a6364755fea553c42e884cff39641bbc0e9943**
- 生产 `/assets/whois-lookup.js` 已含 `whois-fallback-hint` 类名与说明文案；`/tools/whois-lookup` 200 / 20,992B
- 门禁：`npm run check` 15 项绿、`npm run preflight` passed
