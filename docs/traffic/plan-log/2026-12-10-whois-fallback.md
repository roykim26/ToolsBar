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
