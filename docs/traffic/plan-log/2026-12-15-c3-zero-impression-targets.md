# C3 第一批：零展现 URL 盘点与 18 个目标（2026-12-15）

数据快照：`data/traffic/2026-12-15.json`（Bing Webmaster API）
口径：sitemap 地址（`public/sitemap.xml`，113 条）与 `pageStats` 对比。`pageStats` 只返回有展现的页面行，所以「零展现」= sitemap 里有、报表里没有。

## 一、盘点

| 口径 | 数量 |
| --- | ---: |
| sitemap URL | 113 |
| 最近一周（2026-12-11 周）有展现的页面 | 19 |
| 最近一周零展现的 URL | **96**（tools 39 / articles 38 / reviews 10 / topics 3 / 静态 5） |
| 21 周内**从未出现**过的 URL | **56**（tools 19 / articles 20 / 其他 17） |

对照 12-09 的 68 个：当时是 111 个 URL 里有 68 个没拿到过展现；一周后 sitemap 多 2 篇（whois 等），「从未出现」口径降到 56 —— 变化来自 12-10 的 whois 页开始有展现，不是大面积转好。

## 二、挑选标准

1. **有真实搜索需求**：用户会直接搜的词（格式化、状态码、证书、二维码、JWT、正则…），不是只有站内入口。
2. **工具已可用**：功能稳定、无外部强依赖，能承接「搜到 → 点进来 → 用一次」的路径。
3. **能双向内链**：目标页与一篇讲任务的文章之间互链，构成主题簇。
4. **不在冻结窗口内发布**：12-22 ~ 01-04 只允许 P0。所以本批**不进 12-17/18 窗口**（那个窗口留给 A7），实施从 **2027-01-05** 起。

## 三、18 个目标

「现状」列来自快照：`从未`=21 周无任何展现；`零`=最近一周 0 展现；`有展现零点击`=有曝光但 0 点击（需要先改 intent 匹配）。

| # | 目标 URL | 现状 | 需求词（任务型） | 改造方向 | 内链对（文章） |
| ---: | --- | --- | --- | --- | --- |
| 1 | /tools/ssl-certificate | 从未 | SSL 证书查询、证书到期查询 | 以「证书还能用几天」为入口，给出不登录、免费、过期提醒的读法 | ssl-certificate-expiry-check-guide |
| 2 | /tools/http-status-code | 从未 | http 状态码、状态码 301/404/500 | 按「服务端/客户端/重定向」分组，附排查顺序 | http-status-code-lookup-workflow |
| 3 | /tools/json-format | 从未 | json 格式化、json 在线解析 | 一屏内粘贴→格式化→复制；补错误定位（第几行第几列） | json-format-error-locate-guide |
| 4 | /tools/json-to-csv | 从未 | json 转 csv | 嵌套对象怎么拍平、中文乱码（BOM） | json-to-csv-nested-guide（已有，需改写为任务型） |
| 5 | /tools/regex-tester | 从未 | 正则表达式在线测试 | 常用片段（手机号/邮箱/日期）+ 回溯风险提示 | regex-tester-snippets-guide |
| 6 | /tools/jwt-parser | 从未 | jwt 解析、jwt 解码 | 只做本地解码不验证签名，讲清 alg:none 风险 | jwt-decode-vs-verify-guide |
| 7 | /tools/uuid-generator | 从未 | uuid 生成、guid | 选版本（v4/v7）、批量、去重 | uuid-vs-hash-identifiers（已有，需改写） |
| 8 | /tools/javascript-formatter | 从未 | js 格式化、javascript 压缩 | 压缩/美化/粘贴即用 | javascript-formatting-guide（已有，需改写） |
| 9 | /tools/css-formatter | 从未 | css 格式化 | 同上 | css-formatting-guide（已有，需改写） |
| 10 | /tools/html-formatter | 从未 | html 格式化 | 同上 | html-formatting-guide（已有，需改写） |
| 11 | /tools/color-converter | 从未 | 颜色转换、rgb 转 hex | HEX/RGB/HSL 三向互转 + 透明度 | color-format-conversion-guide |
| 12 | /tools/qr-generator | 从未 | 二维码生成 | 本地生成不联网、尺寸与容错级 | qr-code-generation-guide |
| 13 | /tools/dns-lookup | 零（累计 2 展现） | dns 查询、dns 记录查询 | 记录类型（A/AAAA/CNAME/MX/TXT/SOA）+ ALL 选项说明 | dns-record-types-guide（已有，改写为任务型） |
| 14 | /tools/url-encode | 有展现零点击（143 展现） | url 编码、url 解码 | 讲清什么时候该用 %20 而不是 + | url-encode-guide |
| 15 | /tools/timestamp | 有展现零点击（226 展现） | 时间戳转换 | 秒/毫秒、时区 | timestamp-conversion-guide |
| 16 | /articles/dns-to-https-failure-case-study | 从未 | dns 解析正常但 https 打不开 | 改写为「三步定位：DNS→TCP→TLS」任务文，链回 dns-lookup / ssl-certificate | 目标本身 |
| 17 | /articles/dns-timeout-vs-no-data-troubleshooting | 从未 | dns 查询超时/无数据 | 改写为「超时 vs NXDOMAIN vs 空答案」判别清单 | 目标本身 |
| 18 | /articles/site-check-report-reading-workflow | 从未 | 网站检测报告怎么看 | 改写为「看报告顺序：先状态码再 TLS 再 DNS」 | 目标本身 |

说明：第 15–18 是**已有文章**，按 C3「不新增页面」只改写内容；第 1–15 的工具页由文章反链 + 工具页底部「相关阅读」双向互链。

## 四、实施节奏（避开冻结）

| 批次 | 日期 | 内容 | 验收 |
| --- | --- | --- | --- |
| T0（本次） | 12-15 | 清单 + 18 目标 + 内链设计（本文档） | 无代码改动 |
| 冻结 | 12-22 ~ 01-04 | 只允许 P0 | — |
| T1 | 01-05 ~ 01-09 | 目标 1–6：改写/新建任务型文章 + 双向内链，一次部署 | 门禁绿 + IndexNow 推送 |
| T2 | 01-12 ~ 01-16 | 目标 7–12 | 同上 |
| T3 | 01-19 ~ 01-23 | 目标 13–18 | 同上 |
| 复盘 | 01-26 | 每个目标 28 天内是否至少 1 次展现；未达标的停手换题 | 写回 plan-state C3 |

## 五、风险与边界

- 12 个「从未出现」的工具页里有 6 个是格式化/编码类，**竞争极大**（头部站权重高），预期 28 天内多数只会拿到零星长尾展现，不承诺排名。
- 真正可能起量的是第 1、2、13、14、15（证书、状态码、DNS、URL 编码、时间戳）：有明确任务、站内已有工具、对手内容弱。
- 冻结窗口内不发布；若 01-05 前出现 P0，C3 顺延，due 不动。

## 六、下一步

1. 01-05 第一批从目标 1（ssl-certificate）开始：先改写 `/articles/ssl-certificate-expiry-check-guide` 或新建同主题文章（新增文章需要同步 articles.js 注册 + sitemap，按 `generate-articles.js` / `generate-sitemap.js` 流程）。
2. 每个目标完成后在 plan-state 的 C3 追加一行 `done: <url>`。
3. 28 天后（01-26）跑一次快照对比，看哪些目标拿到展现。
