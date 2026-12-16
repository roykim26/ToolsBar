const { articleExpansions } = require("./articleExpansions");
const { scheduledArticles } = require("./scheduledArticles");
const { whoisArticles } = require("./articles-whois-2026-12");

const articleCategories = [
  { id: "development", label: "开发与数据", description: "接口调试、格式转换与开发常见问题" },
  { id: "network", label: "网络与域名", description: "域名解析、DNS 记录与网络排查" },
  { id: "operation", label: "运营与增长", description: "推广链接、内容处理与投放规范" },
  { id: "productivity", label: "效率与实用", description: "文本整理、时间换算与日常效率" }
];

const toolCatalog = {
  "/tools/json-format": { label: "JSON 格式化工具", shortLabel: "JSON 格式化" },
  "/tools/json-to-csv": { label: "JSON 转 CSV 工具", shortLabel: "JSON 转 CSV" },
  "/tools/base64": { label: "Base64 编码解码工具", shortLabel: "Base64 转换" },
  "/tools/url-encode": { label: "URL 编码解码工具", shortLabel: "URL 编码" },
  "/tools/url-parser": { label: "URL 解析器", shortLabel: "URL 解析" },
  "/tools/timestamp": { label: "时间戳转换工具", shortLabel: "时间戳转换" },
  "/tools/timezone-converter": { label: "时区换算器", shortLabel: "时区换算" },
  "/tools/jwt-parser": { label: "JWT 解析器", shortLabel: "JWT 解析" },
  "/tools/dns-lookup": { label: "DNS 查询工具", shortLabel: "DNS 查询" },
  "/tools/domain-lookup": { label: "域名查询工具", shortLabel: "域名查询" },
  "/tools/ip-lookup": { label: "IP 归属地查询工具", shortLabel: "IP 查询" },
  "/tools/utm-builder": { label: "UTM 链接生成器", shortLabel: "UTM 生成" },
  "/tools/utm-analyzer": { label: "UTM 参数提取器", shortLabel: "UTM 参数提取" },
  "/tools/cron-parser": { label: "Cron 表达式解析器", shortLabel: "Cron 解析" },
  "/tools/text-dedupe-sort": { label: "文本去重排序工具", shortLabel: "文本去重排序" },
  "/tools/text-stats": { label: "文本字符统计工具", shortLabel: "字符统计" },
  "/tools/case-converter": { label: "大小写转换工具", shortLabel: "大小写转换" }
};

const toolArticleSelections = {
  "/tools/ip-lookup": [
    "ip-address-lookup-results-guide",
    "public-ip-vs-private-ip",
    "reverse-dns-ptr-guide"
  ],
  // C3-T1 分发（2026-12-16）：把零展现文章挂到两个高流量工具页的「相关文章」，
  // 原来 domain-lookup 与 dns-lookup 展示的是同一批 3 篇，零展现文章只在同样零展现的
  // ssl-certificate / site-check 页上出现。-- 待 2027-01-05 随 T1 批次一起发布。
  "/tools/domain-lookup": [
    "dns-record-types-guide",
    "site-check-report-reading-workflow",
    "dns-to-https-failure-case-study"
  ],
  "/tools/dns-lookup": [
    "dns-record-types-guide",
    "dns-timeout-vs-no-data-troubleshooting",
    "domain-resolves-but-site-unreachable"
  ]
};

/**
 * 文章 → 选型测评的内链映射（2026-11-14）。
 *
 * 只挂主题相关的文章：DNS/域名、站点不可达、证书与站点体检类内容，
 * 读者此时正处在「换机器还是换配置、静态资源放哪」的决策点，测评是合理的下一步。
 * JSON、Base64、UTM、文本处理等文章不挂测评，避免无关链接稀释主题相关性。
 * 值为测评路由，generate-articles.js 会用 reviews/compares 反查标题并在构建时校验路由真实存在。
 */
const articleReviewLinks = {
  "dns-record-types-guide": [
    "/reviews/guide/lightweight-server-or-cloud-server",
    "/reviews/aliyun-swas"
  ],
  "public-ip-vs-private-ip": [
    "/reviews/aliyun-ecs",
    "/reviews/tencent-cloud-cvm"
  ],
  "domain-resolves-but-site-unreachable": [
    "/reviews/guide/lightweight-server-or-cloud-server",
    "/reviews/aliyun-swas",
    "/reviews/aliyun-oss"
  ],
  "ip-address-lookup-results-guide": [
    "/reviews/aliyun-ecs",
    "/reviews/tencent-cloud-cvm",
    "/reviews/compare/aliyun-ecs-vs-tencent-cvm"
  ],
  "reverse-dns-ptr-guide": [
    "/reviews/aliyun-ecs",
    "/reviews/guide/lightweight-server-or-cloud-server"
  ],
  "domain-ip-lookup-troubleshooting-guide": [
    "/reviews/guide/lightweight-server-or-cloud-server",
    "/reviews/aliyun-swas",
    "/reviews/compare/aliyun-swas-vs-tencent-lighthouse"
  ],
  "www-root-domain-dns-guide": [
    "/reviews/guide/lightweight-server-or-cloud-server",
    "/reviews/aliyun-swas",
    "/reviews/aliyun-oss"
  ],
  "aaaa-record-ipv6-troubleshooting": [
    "/reviews/guide/lightweight-server-or-cloud-server",
    "/reviews/aliyun-swas"
  ],
  "http-headers-vs-ssl-certificate": [
    "/reviews/aliyun-oss",
    "/reviews/tencent-cloud-cos",
    "/reviews/compare/aliyun-oss-vs-tencent-cos"
  ],
  "dns-to-https-failure-case-study": [
    "/reviews/guide/lightweight-server-or-cloud-server",
    "/reviews/aliyun-swas",
    "/reviews/aliyun-oss"
  ],
  "site-check-report-reading-workflow": [
    "/reviews/guide/lightweight-server-or-cloud-server",
    "/reviews/aliyun-swas",
    "/reviews/tencent-cloud-lighthouse",
    "/reviews/compare/aliyun-swas-vs-tencent-lighthouse"
  ],
  "dns-timeout-vs-no-data-troubleshooting": [
    "/reviews/guide/lightweight-server-or-cloud-server",
    "/reviews/aliyun-swas"
  ],
  "ssl-certificate-chain-untrusted-troubleshooting": [
    "/reviews/aliyun-oss",
    "/reviews/tencent-cloud-cos"
  ],
  "website-unreachable-layered-diagnostic-workflow": [
    "/reviews/guide/lightweight-server-or-cloud-server",
    "/reviews/aliyun-swas",
    "/reviews/tencent-cloud-lighthouse",
    "/reviews/compare/aliyun-ecs-vs-tencent-cvm"
  ],
  "http-status-code-guide": [
    "/reviews/guide/lightweight-server-or-cloud-server",
    "/reviews/aliyun-oss",
    "/reviews/aliyun-swas"
  ],
  "sitemap-placeholder-case-study": [
    "/reviews/guide/lightweight-server-or-cloud-server",
    "/reviews/aliyun-oss",
    "/reviews/tencent-cloud-cos",
    "/reviews/compare/aliyun-oss-vs-tencent-cos"
  ]
};

const authoredArticles = [
  {
    slug: "json-format-error-guide",
    title: "JSON 格式化报错怎么办？常见原因与排查方法",
    description: "整理 JSON 格式化失败时最常见的引号、逗号、转义字符、注释和数据类型问题，说明浏览器报错信息的阅读方式，并给出从报错位置入手的逐步排查方法，帮助快速修复配置文件和接口数据；配套在线 JSON 格式化工具可定位错误行列。排查时从报错行号入手逐项排除，比整体重写更稳妥；文末附有常见报错信息与原因的对照说明。",
    category: "development",
    article_type: "troubleshooting",
    publishedAt: "2026-07-20",
    updatedAt: "2026-07-20",
    readingMinutes: 6,
    summary: "JSON 格式化报错通常不是工具故障，而是原始文本不符合严格 JSON 语法。优先检查单引号、尾随逗号、未转义双引号和缺失括号，通常可以快速定位问题。",
    sections: [
      {
        id: "strict-json",
        title: "先确认输入的是严格 JSON",
        paragraphs: [
          "JSON 和 JavaScript 对象看起来相似，但规则更严格。属性名和字符串必须使用双引号，不能使用单引号，最后一个属性后面也不能保留逗号。",
          "从日志、聊天窗口或代码文件复制内容时，还可能混入注释、不可见字符或代码块标记。排查前应先移除与数据无关的内容。"
        ],
        bullets: ["属性名必须使用双引号", "字符串内部的双引号需要转义", "数组或对象末项后不能有逗号", "不能包含 // 或 /* */ 注释"]
      },
      {
        id: "common-errors",
        title: "四类最常见的语法错误",
        paragraphs: [
          "Unexpected token 往往表示解析器在当前位置遇到了不应该出现的字符；Unexpected end of JSON input 通常表示内容提前结束，常见原因是缺少右括号或右花括号。",
          "如果错误位置靠近中文引号、换行或反斜杠，应检查是否使用了全角标点，或者 Windows 路径中的反斜杠是否正确转义。"
        ],
        bullets: ["单引号替代双引号", "键值之间缺少冒号", "相邻成员之间缺少逗号", "括号、花括号或引号没有成对闭合"]
      },
      {
        id: "debug-steps",
        title: "更快定位错误的步骤",
        paragraphs: [
          "先使用格式化工具执行校验，并记录错误附近的行列位置。然后从外向内确认最外层结构，再逐段缩小内容，直到找到导致解析失败的最小片段。",
          "修复后重新格式化，并用实际程序再次读取。格式化成功只能说明语法有效，不代表字段类型和业务含义一定正确。"
        ]
      }
    ],
    faqs: [
      { question: "JSON 可以使用单引号吗？", answer: "严格 JSON 不可以。属性名和字符串都必须使用双引号。" },
      { question: "格式化成功是否代表接口数据正确？", answer: "不一定。它只代表语法可以解析，字段是否缺失、类型是否正确仍需按接口约定检查。" }
    ],
    relatedTools: ["/tools/json-format", "/tools/json-to-csv", "/tools/jwt-parser"]
  },
  {
    slug: "unix-timestamp-10-vs-13",
    title: "Unix 时间戳 10 位和 13 位有什么区别？",
    description: "详解 10 位秒级与 13 位毫秒级 Unix 时间戳的区别，介绍按位数和数量级快速识别单位的方法、秒与毫秒的互转公式、常见日期格式化方式及接口联调注意事项，并说明时间戳本身为何不含时区、出现 1970 年或固定相差 8 小时应如何排查；配套时间戳转换工具可双向换算。识别方法与互转公式文中都有示例。",
    category: "productivity",
    article_type: "comparison",
    publishedAt: "2026-07-20",
    updatedAt: "2026-07-20",
    readingMinutes: 5,
    summary: "当前常见的 10 位时间戳通常以秒为单位，13 位时间戳通常以毫秒为单位。两者相差 1000 倍，转换时选错单位会得到远离预期的日期。",
    sections: [
      { id: "unit", title: "核心区别是时间单位", paragraphs: ["Unix 时间戳表示从 1970 年 1 月 1 日 00:00:00 UTC 开始经过的时间。10 位值通常记录秒数，13 位值通常记录毫秒数。", "从秒转换为毫秒需要乘以 1000，从毫秒转换为秒需要除以 1000。位数只是快速判断方式，最终仍应以接口文档为准。"], bullets: ["秒级：常见于后端接口和传统系统", "毫秒级：常见于 JavaScript 和前端日志", "微秒、纳秒时间戳可能更长"] },
      { id: "timezone", title: "时间戳本身不包含时区", paragraphs: ["同一个时间戳代表同一个绝对时刻。页面显示为北京时间、UTC 或其他地区时间，是格式化阶段应用时区后的结果。", "遇到固定相差 8 小时的情况，通常不是时间戳错误，而是把 UTC 当成本地时间，或重复执行了时区换算。"] },
      { id: "checks", title: "接口联调时如何避免单位错误", paragraphs: ["在字段名中明确使用 createdAtSeconds、createdAtMs 等单位信息；写入数据库前统一单位；在边界位置使用固定样例做自动化测试。", "转换异常时先检查数量级，再检查时区，最后检查日期字符串是否被浏览器按本地时间自动解释。"] }
    ],
    faqs: [
      { question: "为什么转换结果是 1970 年？", answer: "通常是把毫秒值当成秒值处理，或传入了过小的数字。" },
      { question: "北京时间时间戳需要额外加 8 小时吗？", answer: "不需要。时间戳表示绝对时刻，显示时选择 Asia/Shanghai 时区即可。" }
    ],
    relatedTools: ["/tools/timestamp", "/tools/timezone-converter", "/tools/cron-parser"]
  },
  {
    slug: "base64-chinese-garbled-text",
    title: "Base64 解码出现中文乱码怎么办？",
    description: "说明 Base64 解码后中文乱码与字符编码的关系，解释 UTF-8、GBK 等编码在字节层面的差异如何导致乱码，并给出确认源编码、按字节流处理和浏览器解码的排查思路；配套在线 Base64 工具支持中文 UTF-8 文本编解码验证。排查的关键是先确认文本的原始编码，再选对应的解码方式；按文中步骤处理，多数中文乱码可一次修复。",
    category: "development",
    article_type: "troubleshooting",
    publishedAt: "2026-07-20",
    updatedAt: "2026-07-20",
    readingMinutes: 6,
    summary: "Base64 只负责把字节转换成可打印字符，不记录原文采用哪种字符编码。中文乱码通常是编码和解码两端对字节的解释不一致。",
    sections: [
      { id: "bytes", title: "Base64 处理的是字节，不是文字", paragraphs: ["文本必须先按 UTF-8、GBK 等字符集转换为字节，之后才能进行 Base64 编码。解码得到字节后，还要使用相同字符集还原文本。", "如果编码端使用 UTF-8，解码端却按 Latin-1 或系统默认编码读取，英文可能正常，中文则会乱码。"] },
      { id: "browser", title: "浏览器中的常见陷阱", paragraphs: ["传统 btoa 和 atob 直接处理的是单字节字符串，不能安全地把任意 Unicode 文本直接传入。应先使用 TextEncoder 转为 UTF-8 字节，解码后再用 TextDecoder 还原。", "还要区分普通 Base64 和 Base64URL。后者会把加号和斜杠替换为减号和下划线，并可能省略末尾等号。"] },
      { id: "debug", title: "乱码排查顺序", paragraphs: ["先确认输入是否确实为 Base64，再询问来源系统使用的字符集，然后检查换行、URL 编码和 Base64URL 替换。", "如果来源是文件或接口响应，不要先按错误字符集转成字符串，应尽量保留原始字节后再解码。"] }
    ],
    faqs: [
      { question: "Base64 是加密吗？", answer: "不是。Base64 是可逆编码，不提供保密能力。" },
      { question: "末尾缺少等号一定无法解码吗？", answer: "不一定。部分 Base64URL 实现会省略填充，但普通 Base64 工具可能需要补齐。" }
    ],
    relatedTools: ["/tools/base64", "/tools/url-encode", "/tools/jwt-parser"]
  },
  {
    slug: "jwt-three-parts-explained",
    title: "JWT 为什么由三段组成？Header、Payload、Signature 详解",
    description: "详解 JWT 为何由 Header、Payload、Signature 三段组成，说明 Base64URL 编码、alg、typ、exp、iat、iss、aud、sub 等常见声明的含义，以及解码查看与签名验证的关键区别；并介绍排查 Token 过期、时钟偏差与签名不匹配问题时应注意的安全事项，帮助正确使用 JWT 而不泄露敏感信息。",
    category: "development",
    article_type: "reference",
    publishedAt: "2026-07-20",
    updatedAt: "2026-07-20",
    readingMinutes: 7,
    summary: "JWT 通常由 Header、Payload 和 Signature 三段组成，使用点号分隔。前两段只是 Base64URL 编码，可以直接读取；第三段用于验证内容是否被篡改。",
    sections: [
      { id: "structure", title: "三段分别保存什么", paragraphs: ["Header 描述令牌类型和签名算法；Payload 保存标准声明和业务字段；Signature 根据前两段内容和密钥计算。", "Payload 可被任何拿到令牌的人解码，因此不应存放密码、密钥或不希望客户端看到的敏感信息。"] },
      { id: "claims", title: "常见时间与身份声明", paragraphs: ["exp 表示过期时间，nbf 表示在此时间前不可用，iat 表示签发时间；iss、aud、sub 分别描述签发方、受众和主体。", "这些字段通常使用秒级 Unix 时间戳。检查过期问题时，应同时确认服务器时钟和容许的时钟偏差。"] },
      { id: "verify", title: "解码不能代替验签", paragraphs: ["解码只是读取内容，攻击者也能构造看起来合理的 Header 和 Payload。服务端必须使用允许的算法和正确密钥验签，并校验受众、签发方和有效期。", "调试时可以在本地解析结构，但不要把生产环境令牌提交到不可信的第三方页面。"] }
    ],
    faqs: [
      { question: "JWT Payload 可以加密吗？", answer: "普通签名 JWT 不加密 Payload；如需保密应使用专门的加密方案，并控制令牌内容。" },
      { question: "Token 能解析就代表有效吗？", answer: "不能。必须完成签名、有效期、签发方和受众等校验。" }
    ],
    relatedTools: ["/tools/jwt-parser", "/tools/base64", "/tools/timestamp", "/tools/json-format"]
  },
  {
    slug: "dns-record-types-guide",
    title: "DNS 中 A、AAAA、CNAME、MX、TXT 记录有什么区别？",
    description: "梳理 DNS 中 A、AAAA、CNAME、MX、TXT、NS、SOA 常见记录的用途、查询方法和配置排查重点，解释每种记录在网站访问、邮件收发和验证场景中的作用，帮助读懂域名解析结果；配套在线 DNS 查询工具可逐条核对记录值与 TTL。排查时建议先核对记录类型与值，再按 TTL 判断缓存何时过期。",
    category: "network",
    article_type: "reference",
    publishedAt: "2026-07-20",
    updatedAt: "2026-07-20",
    readingMinutes: 7,
    summary: "A 和 AAAA 记录把域名指向 IP 地址，CNAME 把名称指向另一个名称，MX 负责邮件投递，TXT 常用于域名验证和邮件安全策略。",
    sections: [
      { id: "address", title: "A、AAAA 与 CNAME", paragraphs: ["A 记录返回 IPv4 地址，AAAA 记录返回 IPv6 地址。CNAME 不直接保存 IP，而是指定另一个规范域名，解析器会继续查询目标名称。", "同一个主机名通常不应同时配置 CNAME 和其他业务记录。根域名能否使用类似 CNAME 的功能取决于 DNS 服务商提供的 ALIAS 或 ANAME 能力。"] },
      { id: "mail", title: "MX 与 TXT 的常见用途", paragraphs: ["MX 记录指定接收邮件的服务器，并通过优先级决定投递顺序。TXT 可以保存域名所有权验证、SPF、DKIM 和 DMARC 等文本策略。", "邮件配置不能只看 MX。发信信誉和防伪还依赖多项 TXT 记录，配置后应分别查询并检查语法。"] },
      { id: "propagation", title: "为什么修改后没有立即生效", paragraphs: ["DNS 记录会被递归解析器和客户端缓存，缓存时间通常受 TTL 影响。修改后不同网络看到新结果的时间可能不同。", "排查时应确认查询的名称、记录类型和权威服务器是否正确，并区分权威结果与本地缓存结果。"] }
    ],
    faqs: [
      { question: "TTL 越小越好吗？", answer: "不是。较小 TTL 更新更快，但会增加查询量；稳定后通常可以适当提高。" },
      { question: "CNAME 能直接填写 IP 地址吗？", answer: "不能。CNAME 的目标应是域名，指向 IP 应使用 A 或 AAAA 记录。" }
    ],
    relatedTools: ["/tools/dns-lookup", "/tools/domain-lookup", "/tools/ip-lookup"]
  },
  {
    slug: "utm-parameters-guide",
    title: "UTM 参数怎么设置？来源、媒介和活动命名指南",
    description: "解释 utm_source、utm_medium、utm_campaign、utm_term、utm_content 各参数的含义与填写原则，提供一套可持续维护的命名规则——统一小写、固定枚举值、按渠道分层——并说明命名混乱对报表的影响；配套 UTM 链接生成器可按规则快速生成链接。命名规范建议在团队内先统一，再批量生成。",
    category: "operation",
    article_type: "guide",
    publishedAt: "2026-07-20",
    updatedAt: "2026-07-20",
    readingMinutes: 7,
    summary: "UTM 参数用于标记访问来源。稳定的命名规则比临时填写更重要：来源描述平台，媒介描述流量类型，活动描述具体推广项目。",
    sections: [
      { id: "fields", title: "五个常见 UTM 参数", paragraphs: ["utm_source 标记平台或来源，utm_medium 标记渠道类型，utm_campaign 标记活动。utm_content 可区分素材或按钮，utm_term 可记录关键词。", "多数团队至少应统一前三项。content 和 term 按实际分析需求使用，不要为了字段齐全而填入无意义内容。"] },
      { id: "naming", title: "建立可长期维护的命名规则", paragraphs: ["建议统一使用小写英文、数字和短横线，避免同一平台出现 wx、wechat、weixin 等多个写法。活动名可以包含项目、地区和日期，但应保持顺序固定。", "在多人协作时维护一份允许值清单，并在投放前检查链接。命名规则一旦频繁变化，历史报表会被拆成多个维度。"] },
      { id: "quality", title: "发布前需要检查什么", paragraphs: ["确认落地页可以正常打开，已有查询参数没有被覆盖，中文内容已正确编码，并测试跳转或短链服务是否保留 UTM 参数。", "UTM 适合站外推广链接。站内导航通常不应添加 UTM，否则可能覆盖真实来源并污染会话归因。"] }
    ],
    faqs: [
      { question: "UTM 参数会影响页面 SEO 吗？", answer: "规范使用通常不会，但应通过 canonical 等方式明确主页面地址，并避免生成大量可索引重复链接。" },
      { question: "站内链接可以使用 UTM 吗？", answer: "一般不建议，因为它可能覆盖原始访问来源，影响归因分析。" }
    ],
    relatedTools: ["/tools/utm-builder", "/tools/utm-analyzer", "/tools/url-parser"]
  },
  {
    slug: "cron-expression-examples",
    title: "Cron 表达式常用写法：从每分钟到每月任务",
    description: "通过每分钟、每小时、每天定点、工作日和每月等常见示例解释五字段 Cron 表达式的含义，说明星期与月份字段的易错点、服务器时区对执行时间的影响，以及排查定时任务未按预期触发时的核对方法；配套 Cron 解析器可预览执行时间。把示例粘贴到配套解析器中对照预览的执行时间，比凭想象推算更直观，也更容易发现字段写错。",
    category: "development",
    article_type: "guide",
    publishedAt: "2026-07-20",
    updatedAt: "2026-07-20",
    readingMinutes: 7,
    summary: "传统五字段 Cron 依次表示分钟、小时、日期、月份和星期。写表达式前应先确认执行环境使用哪种语法以及服务器时区。",
    sections: [
      { id: "fields", title: "五个字段如何阅读", paragraphs: ["从左到右依次是分钟、小时、一个月中的日期、月份和一周中的星期。星号表示任意值，逗号表示多个值，短横线表示范围，斜杠表示步长。", "例如 0 9 * * 1-5 表示周一到周五的 9:00 执行。实际星期编号在不同实现中可能略有差异。"] },
      { id: "examples", title: "常见任务示例", paragraphs: ["每 5 分钟可写为 */5 * * * *；每天凌晨 2:30 可写为 30 2 * * *；每月 1 日 8:00 可写为 0 8 1 * *。", "如果平台使用六字段格式，最左侧可能多出秒字段。直接复制五字段表达式前必须阅读平台说明。"] },
      { id: "timezone", title: "时区和重复执行问题", paragraphs: ["Cron 通常按服务器或任务平台配置的时区运行。容器、云函数和托管平台可能默认使用 UTC，与本地时间存在偏差。", "涉及夏令时地区时，某些本地时刻可能不存在或重复。关键任务应记录实际触发时间并设计幂等逻辑，避免重复处理。"] }
    ],
    faqs: [
      { question: "Cron 支持秒吗？", answer: "传统 Unix Cron 通常不支持秒，但部分框架采用六或七字段格式。" },
      { question: "日期和星期同时填写时如何判断？", answer: "不同实现可能采用或关系或其他规则，必须以运行环境文档为准并测试。" }
    ],
    relatedTools: ["/tools/cron-parser", "/tools/timezone-converter", "/tools/timestamp"]
  },
  {
    slug: "text-deduplicate-sort-guide",
    title: "文本批量去重和排序：名单、关键词与日志整理方法",
    description: "介绍按行去重、空白清理、大小写处理和排序策略的组合用法，适用于名单整理、关键词清洗和日志片段归并等场景，说明常见选项对结果的影响与容易踩坑的地方；配套免费文本去重排序工具可在浏览器本地直接完成处理。文章中的每个步骤都能在配套工具中直接操作验证，整理名单、关键词和日志片段时可以边读边做，减少来回切换。",
    category: "productivity",
    article_type: "guide",
    publishedAt: "2026-07-20",
    updatedAt: "2026-07-20",
    readingMinutes: 6,
    summary: "文本去重前应先决定什么算作同一项。空格、大小写、全角半角和标点差异都会影响结果，直接点击去重可能保留肉眼看起来相同的内容。",
    sections: [
      { id: "rules", title: "先定义去重规则", paragraphs: ["名单和关键词通常按整行比较；日志可能需要先移除时间戳或请求编号；域名和邮箱一般可以忽略大小写，但密码、编码值等内容不能随意转换。", "如果顺序有业务意义，应保留首次出现顺序。只有在输出用于查找或展示时，才额外执行字母或数字排序。"] },
      { id: "normalize", title: "去重前先规范化文本", paragraphs: ["常见清理包括删除首尾空格、统一换行、移除空行和处理连续空白。中文数据还可能包含全角空格或不同形式的标点。", "规范化会改变原文，应先保留原始副本，并清楚记录启用了哪些规则。"] },
      { id: "verify", title: "如何核对处理结果", paragraphs: ["比较处理前后总行数、非空行数和唯一行数，抽查被删除的重复项，并确认首行、末行和包含特殊字符的内容。", "数据量较大时可分批处理，但必须保证各批次之间也会进行最终合并去重。"] }
    ],
    faqs: [
      { question: "去重后为什么还有看起来相同的行？", answer: "通常存在不可见空格、不同大小写、全角半角或 Unicode 字符差异。" },
      { question: "排序会影响去重结果吗？", answer: "唯一项集合通常不变，但会改变输出顺序；如需保留原顺序，应先去重且不要排序。" }
    ],
    relatedTools: ["/tools/text-dedupe-sort", "/tools/text-stats", "/tools/case-converter"]
  },
  {
    slug: "public-ip-vs-private-ip",
    title: "公网 IP 和内网 IP 有什么区别？如何判断与查询",
    description: "解释公网 IP、内网 IP、IPv4 私有地址段和 IPv6 常见地址类型的区别，说明运营商 NAT、云服务器弹性 IP 与家庭宽带的归属关系，并给出查询本机公网 IP 与判断内网地址的实用方法；配套 IP 查询工具可查看归属地与运营商参考信息。文章附 IPv4 私有地址段速记表与判断步骤，看到 IP 前缀即可快速判断属于哪一类。",
    category: "network",
    article_type: "comparison",
    publishedAt: "2026-07-26",
    updatedAt: "2026-07-26",
    readingMinutes: 6,
    summary: "公网 IP 可以在互联网中被路由访问，内网 IP 只在局域网或专用网络内有效。排查联网问题时，先分清本机地址、出口公网地址和域名解析到的地址。",
    sections: [
      { id: "difference", title: "公网 IP 与内网 IP 的核心区别", paragraphs: ["公网 IP 是运营商或云服务商分配、可以在公网路由的地址。内网 IP 用于家庭路由器、公司网络、容器网络或云 VPC 内部，不能直接从互联网访问。", "常见 IPv4 私有地址段包括 10.0.0.0/8、172.16.0.0/12 和 192.168.0.0/16。看到这些地址时，通常说明它位于内网、代理或 NAT 之后。"] },
      { id: "how-to-check", title: "如何判断当前看到的是哪类 IP", paragraphs: ["设备网络设置里看到的地址多半是本机局域网 IP；浏览器或查询工具返回的地址通常是出口公网 IP；域名查询得到的地址则是服务器或 CDN 节点地址。", "如果同一设备在不同网络下查询结果不同，通常是出口线路、代理、VPN 或运营商 NAT 造成的。先关闭代理再复测，可以更快定位差异来源。"] },
      { id: "ipv6", title: "IPv6 也需要区分作用范围", paragraphs: ["IPv6 中 ::1 是本机回环地址，fe80::/10 常用于链路本地通信，fc00::/7 属于唯一本地地址范围。它们和 IPv4 私有地址类似，都不适合当作公网访问地址直接发布。", "真正可公网访问的 IPv6 地址还要看网络防火墙、安全组和服务监听状态。能解析到 IPv6，不等于应用一定可以被外部访问。"] },
      { id: "troubleshooting", title: "排查时先对齐三个结果", paragraphs: ["建议同时记录本机 IP、出口公网 IP 和域名解析 IP。如果用户访问异常，但服务器监控正常，常见原因包括 CDN 节点差异、DNS 缓存、代理出口变化或服务只监听内网地址。", "线上排查时不要只截一张查询结果图。最好附上查询时间、网络环境、是否启用 VPN、域名解析结果和失败提示，这些信息能显著缩短定位时间。"] }
    ],
    faqs: [
      { question: "192.168 开头的地址能让别人访问吗？", answer: "通常不能。它是内网地址，外部用户需要访问公网 IP、域名，或通过端口映射、反向代理、内网穿透等方式进入。" },
      { question: "IP 归属地查询为什么不一定精确到真实位置？", answer: "IP 库依赖运营商、云厂商和历史数据，结果常用于参考，不能等同于设备的 GPS 位置。" }
    ],
    relatedTools: ["/tools/ip-lookup", "/tools/domain-lookup", "/tools/dns-lookup"]
  },
  {
    slug: "domain-resolves-but-site-unreachable",
    title: "域名解析正常但网站打不开？逐层排查 DNS、端口与 HTTPS",
    description: "从 DNS 解析、端口连通性、TLS 证书、反向代理和应用状态五个层级，逐层排查域名可解析但网站打不开的问题，每层给出核对命令、判断依据和常见结论，帮助把故障定位到具体环节；可配合网站综合诊断工具一次汇总多层证据。每一层都给出了对应的在线工具入口与判断标准，按顺序执行即可把问题收敛到具体环节。",
    category: "network",
    article_type: "troubleshooting",
    publishedAt: "2026-07-26",
    updatedAt: "2026-07-26",
    readingMinutes: 7,
    summary: "域名能解析只说明 DNS 返回了地址，不代表端口开放、证书正确或应用健康。把问题拆成 DNS、网络、TLS、网关和应用五层，定位会更稳定。",
    sections: [
      { id: "dns-only", title: "解析正常不等于网站可访问", paragraphs: ["DNS 查询返回 A、AAAA 或 CNAME 记录，只能证明域名有解析路径。浏览器打开页面还需要 TCP 连接成功、TLS 握手通过、服务器返回有效响应。", "如果 ping 能通但网页打不开，也不能直接判断服务器正常。很多站点禁用 ICMP，或者只开放 80、443 等特定端口。"] },
      { id: "records", title: "先确认记录是否指向预期地址", paragraphs: ["检查 A、AAAA、CNAME 是否指向正确主机或 CDN。迁移服务器后，旧记录、重复记录和未更新的 IPv6 记录都可能导致部分用户访问到错误节点。", "还要注意 DNS 缓存和 TTL。刚修改记录时，不同地区、不同运营商的生效时间可能不一致，短时间内出现新旧地址并存并不罕见。"] },
      { id: "port-and-tls", title: "再看端口、证书和 HTTPS", paragraphs: ["确认服务器安全组、防火墙、负载均衡和反向代理已开放 80 或 443。若只监听 127.0.0.1 或内网地址，外部解析再正确也无法访问。", "HTTPS 问题常见于证书过期、证书域名不匹配、中间证书链缺失，或反向代理没有把 Host 和协议头正确转发给后端。"] },
      { id: "application", title: "最后检查网关和应用层", paragraphs: ["如果网络和 TLS 都正常，但返回 404、502、503 或超时，应继续查看 Nginx、网关、容器、进程和应用日志。502 常表示上游服务不可用，503 可能是维护、限流或健康检查失败。", "建议按同一时间点保存 DNS 查询结果、访问 URL、状态码、错误页面和服务器日志。把证据按层级排列，比反复刷新页面更有效。"] }
    ],
    faqs: [
      { question: "域名刚改解析，为什么我这里还打不开？", answer: "可能是本地、运营商或公共 DNS 缓存还没过期，也可能是部分记录仍指向旧服务。可以换网络或指定 DNS 复测。" },
      { question: "只查 A 记录够吗？", answer: "不一定。现代站点可能同时使用 CNAME、AAAA、CDN 和负载均衡，IPv6 记录错误也会影响部分用户。" }
    ],
    relatedTools: ["/tools/domain-lookup", "/tools/dns-lookup", "/tools/ip-lookup"]
  },
  {
    slug: "ip-address-lookup-results-guide",
    title: "IP 地址查询结果怎么看？归属地、运营商、公网与代理的判断方法",
    description: "说明 IP 地址查询结果中的国家、省市、运营商、云服务商和参考位置分别代表什么，解释公网 IP、内网 IP、代理与 CDN 节点对归属地结果的影响，并提供查询结果与预期不符时的核实步骤，帮助正确理解和使用归属地数据；配套 IP 查询工具可即时查看结果。文中结论适用于常见查询场景，边界已逐项说明。",
    category: "network",
    article_type: "guide",
    publishedAt: "2026-07-28",
    updatedAt: "2026-07-28",
    readingMinutes: 7,
    summary: "IP 查询结果描述的是网络地址段或出口节点的参考归属，并不等同于设备的真实地理位置。判断异常访问、代理线路或网站节点时，应同时查看地址类型、运营商、访问时间和业务日志，而不是仅凭城市字段下结论。",
    sections: [
      { id: "fields", title: "先理解归属地、运营商和参考位置各表示什么", paragraphs: ["国家、省份、城市等字段通常来自 IP 地址段的注册与运营数据，可用于大致判断网络出口或服务器节点所在区域。云主机、CDN、企业网关和移动网络的地址可能集中注册在某一地区，因此显示结果未必代表实际使用者所在位置。", "运营商字段可帮助区分电信、联通、移动、教育网、云厂商或数据中心网络。它适合用于排查网络路径和访问来源类型，但不能单独作为账户安全、用户身份或精确定位的依据。"] },
      { id: "public-private", title: "先确认查询的是公网 IP 还是内网 IP", paragraphs: ["10.0.0.0/8、172.16.0.0/12 和 192.168.0.0/16 属于常见 IPv4 私有地址段，只能在局域网或私有网络内使用，无法对应真实公网归属地。看到这些地址时，应回到路由器、网关或云网络配置中继续排查。", "浏览器中显示的“我的 IP”通常是当前网络的公网出口地址。家庭宽带、公司网络和移动网络可能经过 NAT，多台设备共享同一个出口 IP；切换网络、代理或 VPN 后，这个地址也会随之变化。"] },
      { id: "proxy-cdn", title: "代理、VPN 和 CDN 会让结果看起来不像真实位置", paragraphs: ["访问者经过代理、VPN 或企业网关后，网站看到的是中转出口 IP；网站部署在 CDN 后，域名解析得到的也可能是边缘节点地址。这些现象并不表示查询失败，而是说明 IP 反映的是当前可见的网络节点。", "如果需要定位问题，建议同时记录查询时间、访问域名、当前网络、是否开启代理，以及服务端日志中的请求路径和状态码。把这些信息组合起来，比反复查询单个 IP 更容易找出原因。"] },
      { id: "workflow", title: "遇到陌生 IP 时的四步判断流程", paragraphs: ["第一步，确认地址格式并排除内网、环回和保留地址；第二步，查看归属地和运营商，识别是否属于云服务商或数据中心；第三步，对照访问时间、账号行为和请求频率；第四步，必要时查询相关域名的 DNS 记录或检查服务器安全日志。", "不要把 IP 归属地作为封禁或身份判断的唯一证据。移动网络、共享出口、地址段调整和数据库更新都可能导致结果变化；风险判断应由多项行为证据共同支持。"] }
    ],
    faqs: [
      { question: "为什么 IP 查询到的城市和我实际所在城市不同？", answer: "结果通常反映运营商出口、云服务节点或地址段注册信息。共享出口、移动网络、代理、VPN 和 CDN 都可能让显示地区与设备实际位置不同。" },
      { question: "可以通过 IP 地址准确定位到一个人吗？", answer: "不可以。公开 IP 查询适合做网络归属参考，不能替代 GPS 定位、运营商实名信息或经过授权的执法调查。" }
    ],
    relatedTools: ["/tools/ip-lookup", "/tools/domain-lookup", "/tools/dns-lookup"]
  },
  {
    slug: "reverse-dns-ptr-guide",
    title: "Reverse DNS 与 PTR 记录是什么？如何查询和验证",
    description: "解释 Reverse DNS、PTR 记录和反向解析区域的工作方式，给出 IPv4 与 IPv6 反向查询、正向复核的验证步骤，说明 PTR 记录在邮件服务器信誉中的作用与配置边界，帮助理解反向解析能证明什么、不能证明什么；配套 DNS 查询工具可核对相关记录。查询与验证步骤均可用 DNS 查询工具完成。",
    category: "network",
    article_type: "guide",
    publishedAt: "2026-08-31",
    updatedAt: "2026-08-31",
    readingMinutes: 8,
    summary: "Reverse DNS 通过 PTR 记录把一个 IP 地址映射到主机名。它由 IP 地址空间的管理方配置，适合核对服务器标识和邮件基础配置，但不能列出该 IP 上的全部域名，也不能单独证明主机归属或可信度。",
    sections: [
      {
        id: "how-ptr-works",
        title: "Reverse DNS 和普通域名解析方向相反",
        paragraphs: ["普通 DNS 查询从域名的 A 或 AAAA 记录得到 IP；Reverse DNS 则把 IP 转换成反向区域中的名称，再查询 PTR 记录得到主机名。IPv4 地址使用 in-addr.arpa 区域并反转地址字节，IPv6 使用 ip6.arpa 并按十六进制半字节反转。", "PTR 通常由持有该 IP 地址空间的运营商、云服务商或机房配置，而不是由网站域名的 DNS 控制台自动生成。使用云主机或托管 IP 时，即使你能修改域名 A 记录，也可能仍需在服务商控制台申请或设置反向解析。"],
        bullets: ["正向解析：域名 → A/AAAA → IP", "反向解析：IP → PTR → 主机名", "IPv4 反向区域：in-addr.arpa", "IPv6 反向区域：ip6.arpa"]
      },
      {
        id: "query-steps",
        title: "先查 PTR，再确认查询状态",
        paragraphs: ["可以先在 IP 查询工具中输入公网 IPv4 或 IPv6，查看 Reverse DNS 字段。命令行也可使用 nslookup IP，或使用 dig -x IP 查询；这些方式会自动构造反向区域名称，不需要手工翻转地址。", "必须区分“未找到 PTR”和“查询超时”。未找到通常表示反向区域明确没有可用记录；超时则表示本次没有及时获得答案，可能与递归 DNS、网络或权威服务器有关，不能写成该 IP 一定没有 PTR。内网、回环和保留地址也不应当被当作公网 PTR 结果解释。"],
        bullets: ["记录查询时间和使用的网络或 DNS 解析器", "保留返回的完整主机名和状态", "超时后更换递归 DNS 复测", "公网与非公网地址分开判断"]
      },
      {
        id: "forward-confirmation",
        title: "把 PTR 主机名再做一次正向解析",
        paragraphs: ["PTR 返回主机名后，继续查询该主机名的 A 和 AAAA 记录，并检查结果中是否包含原始 IP。这一步常称为正向确认的反向 DNS（FCrDNS），可以发现 PTR 指向旧名称、正向记录已迁移或 IPv4/IPv6 配置不一致。", "正向结果未包含原 IP 并不自动等于恶意或配置故障，因为负载均衡、共享服务和迁移过程可能采用不同设计。但在邮件服务器、主机标识或访问控制场景中，正反向不一致通常值得结合服务商配置和实际协议日志继续核对。"],
        bullets: ["复制 PTR 返回的主机名", "查询该名称的 A 与 AAAA", "检查是否包含最初查询的 IP", "结合业务协议和日志判断差异"]
      },
      {
        id: "troubleshooting",
        title: "PTR 缺失或不正确时如何排查",
        paragraphs: ["如果没有 PTR，先确认查询的是实际公网出口或服务器 IP，而不是本机内网地址、代理入口或已经更换的旧地址。随后在 IP 服务商控制台查找 rDNS、Reverse DNS 或 PTR 设置；没有自助入口时，应联系负责该 IP 地址段的服务商，而不是只修改域名 DNS。", "修改后可能受到权威服务器更新和递归缓存影响。应再次查询 PTR，并完成主机名的 A/AAAA 正向复核。若不同解析器结果不一致，保存各自返回状态和查询时间，等待缓存更新后复测；若持续 SERVFAIL 或超时，再由地址空间管理方检查反向区域委派和权威服务器。"],
        bullets: ["确认 IP 当前仍分配给目标服务", "向 IP 地址空间管理方设置 PTR", "等待缓存更新后从不同解析器复测", "同时验证 PTR 与 A/AAAA"]
      },
      {
        id: "limits",
        title: "PTR 能说明什么，不能说明什么",
        paragraphs: ["PTR 主要提供地址管理方声明的主机名。一个 IP 可以托管多个网站，而 PTR 通常不会逐一列出这些域名，所以反向解析不能替代站点清单、证书透明度日志或授权资产记录，也不能用来寻找“绑定在该 IP 上的全部域名”。", "PTR 也不是身份、所有权或安全性的充分证据。邮件系统常把 PTR、正向一致性、HELO 名称、SPF、DKIM、DMARC 和发送信誉一起评估；即使 PTR 正确，也不代表邮件一定投递成功。排障时应把它当作一项可验证证据，而不是最终结论。"],
        bullets: ["不能精确定位设备或用户", "不能枚举共享 IP 上的全部域名", "不能单独证明主机可信或归属", "不能替代邮件认证与信誉检查"]
      }
    ],
    faqs: [
      { question: "为什么域名已经指向服务器 IP，PTR 还是另一个名称？", answer: "A/AAAA 由域名 DNS 管理方配置，PTR 由 IP 地址空间管理方配置，两者不会自动同步。应先确认 PTR 是否需要调整，再由 IP 服务商设置。" },
      { question: "一个 IP 可以有多个 PTR 记录吗？", answer: "DNS 协议可以返回多个 PTR，但常见运维和邮件场景通常配置一个稳定主机名。无论返回几个名称，都应分别做 A/AAAA 正向复核。" },
      { question: "没有 PTR 是否表示网站无法访问？", answer: "通常不会。网站访问主要依赖 A/AAAA、网络端口、TLS 和应用响应；PTR 缺失更常影响主机标识、日志解释或部分邮件系统的信誉检查。" }
    ],
    relatedTools: ["/tools/ip-lookup", "/tools/dns-lookup", "/tools/domain-lookup"]
  },
  {
    slug: "domain-ip-lookup-troubleshooting-guide",
    title: "域名查询到 IP 后怎么排查？A、AAAA、CNAME 与网站访问检查",
    description: "介绍域名查询结果中 A、AAAA、CNAME 记录的含义，以及解析到 IP 之后如何依次检查 DNS 是否全球生效、IPv6 配置、CDN 接入、HTTPS 证书和服务器响应，把「查到 IP」延伸为完整的可访问性核对清单；配套域名查询工具可一次汇总解析、HTTP 与 SSL 结果。按清单逐项核对即可覆盖常见访问故障。",
    category: "network",
    article_type: "troubleshooting",
    publishedAt: "2026-07-28",
    updatedAt: "2026-07-28",
    readingMinutes: 8,
    summary: "域名查询返回 IP 只说明 DNS 找到了目标记录，并不能证明网站已经可访问。实际排查应按记录类型、缓存和 TTL、IPv6、证书、端口与应用响应逐层进行，避免只盯着一个解析结果判断。",
    sections: [
      { id: "record-types", title: "A、AAAA 和 CNAME 分别说明什么", paragraphs: ["A 记录将域名指向 IPv4 地址，AAAA 记录将域名指向 IPv6 地址，CNAME 则把当前名称别名指向另一个域名。一个网站可能同时返回多条记录，负载均衡和 CDN 场景下，不同时间或地区得到不同 IP 也很常见。", "域名查询工具会先展示可用地址和参考归属地。归属地可帮助判断是否命中预期的云厂商或 CDN 节点，但不应将其当作服务器机房或用户位置的精确证明。"] },
      { id: "dns-check", title: "修改解析后，先检查缓存和记录是否一致", paragraphs: ["更换服务器或 CDN 后，应确认 A、AAAA 和 CNAME 是否都已更新，特别是不要遗漏 IPv6 记录。部分用户会优先走 AAAA；若 IPv6 指向旧节点，即使 IPv4 正常，也可能出现“有人能打开、有人打不开”的情况。", "DNS 修改受 TTL 和各层缓存影响。排查时应记录修改时间、当前记录值和查询网络；短时间内同时看到新旧记录并不罕见，稳定后再判断是否需要调整。"] },
      { id: "connectivity", title: "域名能解析，不等于 HTTPS 和应用正常", paragraphs: ["DNS 正常后，还要检查 80 或 443 端口是否可访问、证书是否匹配该域名、反向代理是否正确转发 Host，以及应用服务是否健康。任何一层失败，都可能导致超时、证书警告、502 或 503。", "最实用的证据组合是：域名查询结果、DNS 记录、目标 URL 的响应状态和服务器日志。按同一时间点保存这些信息，可以避免把 DNS、网络和应用问题混在一起。"] },
      { id: "next-step", title: "按结果继续下一步，而不是重新输入", paragraphs: ["查到 A 或 AAAA 地址后，可直接打开 IP 归属地查询，确认节点类型和运营商；需要更多记录时，继续查看 DNS 的 MX、TXT、NS、SOA 等信息；需要确认网站是否真正响应时，再使用 HTTP 响应头和 SSL 证书检测。", "如果域名未返回任何记录，先检查域名拼写、注册状态和权威 DNS 配置；如果只返回 CNAME，则继续查询目标域名的最终 A 或 AAAA 记录。"] }
    ],
    faqs: [
      { question: "为什么同一域名会解析出多个 IP？", answer: "这通常是 CDN、负载均衡、高可用或 IPv4/IPv6 双栈配置的正常表现。应结合记录类型和实际访问结果判断，而不是默认其中一个地址错误。" },
      { question: "删除 A 记录后网站还是能打开，是否表示没有生效？", answer: "不一定。可能仍被本地或递归 DNS 缓存，也可能通过 AAAA、CNAME 或 CDN 记录访问到站点。应完整检查相关记录并等待 TTL 过期。" }
    ],
    relatedTools: ["/tools/domain-lookup", "/tools/dns-lookup", "/tools/ip-lookup", "/tools/http-headers"]
  },
  {
    slug: "www-root-domain-dns-guide",
    title: "www 和根域解析不同怎么办？DNS、跳转与证书核对方法",
    description: "解释 www 与根域是两个独立 DNS 名称的原因，说明 A、AAAA、CNAME、ALIAS 记录与 HTTP 跳转、SSL 证书覆盖范围的关系，并提供两者解析不一致时的验证步骤与限制说明，帮助处理「www 能访问、裸域打不开」类问题；配套 DNS 查询工具可分别核对。两类域名的证书覆盖差异是常见坑，文中已重点说明。",
    category: "network",
    article_type: "troubleshooting",
    publishedAt: "2026-08-31",
    updatedAt: "2026-08-31",
    readingMinutes: 8,
    summary: "www.example.com 与 example.com 是两个需要分别配置和验证的名称。它们可以返回相同地址、通过 CNAME 建立关系，也可以有意指向不同入口；判断是否异常时，必须把 DNS 记录、HTTP 跳转、HTTPS 证书和最终 canonical 分开核对。",
    sections: [
      {
        id: "independent-names",
        title: "www 与根域是两个独立的 DNS 名称",
        paragraphs: ["根域通常指 example.com 这样的区域顶点，www.example.com 则是它下面的主机名。两者不会因为名称相似而自动共享解析记录：根域有 A 或 AAAA，不代表 www 一定有记录；www 使用 CNAME，也不代表根域会自动跟随。", "常见配置包括两侧返回相同 IP、www 通过 CNAME 指向根域、根域和 www 分别接入不同的 CDN 或负载均衡入口。看到结果不同不等于故障，关键是它是否符合预定访问入口，并且两个公开名称的 HTTP 与 HTTPS 行为一致可解释。"],
        bullets: ["根域：example.com", "www 名称：www.example.com", "两侧记录需要分别查询", "DNS 目标不同不自动等于配置错误"]
      },
      {
        id: "dns-evidence",
        title: "分别查询 A、AAAA 和 CNAME，保留完整状态",
        paragraphs: ["先在同一时间分别查询根域和 www 的 A、AAAA、CNAME，记录返回值、status、checkedAt 与 TTL。不要只比较第一条 IP：CDN、负载均衡和双栈站点可能返回多条 A/AAAA，判断关系时应比较完整记录集合和 CNAME 链。", "还要区分无记录与查询失败。某一侧没有 A 或 AAAA，可能是它通过 CNAME 获得最终地址；查询超时或 SERVFAIL 则表示本次证据不完整，不能据此断言该名称没有配置。结果与控制台不同时，应再核对权威 NS 和递归缓存。"],
        bullets: ["查询根域的 A、AAAA、CNAME", "查询 www 的 A、AAAA、CNAME", "比较完整集合而非单个 IP", "区分 no data、timeout 与 error"]
      },
      {
        id: "apex-cname",
        title: "根域 CNAME 与 ALIAS、ANAME、Flattening 不要混为一谈",
        paragraphs: ["传统 DNS 区域顶点需要同时保存 SOA 和 NS 等记录，通常不能像普通主机名那样直接配置标准 CNAME。因此 www 常使用 CNAME，而根域常使用 A/AAAA，或采用 DNS 服务商提供的 ALIAS、ANAME、CNAME Flattening 等能力。", "这些服务商能力会在权威侧追踪目标并向查询者返回 A/AAAA，普通查询结果不一定显示一条可见的 CNAME。排查时应以实际权威结果和服务商文档为准，不能因为控制台写着 ALIAS 就假定所有解析器都会看到 CNAME。"],
        bullets: ["www 常可使用标准 CNAME", "根域通常保留 SOA 与 NS", "ALIAS/ANAME/Flattening 是服务商实现", "最终仍核对实际 A/AAAA 结果"]
      },
      {
        id: "redirect-and-tls",
        title: "DNS 指向一致不等于访问入口已经统一",
        paragraphs: ["DNS 只负责把名称解析到目标，并不会自动把浏览器从 www 跳转到根域，或从根域跳到 www。确定首选入口后，应分别请求 http://根域、https://根域、http://www 和 https://www，记录状态码、每次 Location 与最终 URL。", "HTTPS 跳转发生前，客户端已经需要与当前名称完成 TLS 握手，因此证书通常应覆盖所有公开访问入口。随后再检查页面 canonical 是否指向预定规范 URL。证书、HTTP 重定向和 canonical 各自解决不同问题，不能只配置其中一个就认为入口已统一。"],
        bullets: ["分别测试 HTTP/HTTPS 与 www/根域", "记录跳转链和最终 URL", "确认证书 SAN 覆盖公开入口", "核对页面 canonical 与预定入口一致"]
      },
      {
        id: "verify-and-limits",
        title: "修复后的验证顺序与结果边界",
        paragraphs: ["修复时先确定哪个名称是正式入口，再调整对应 DNS、CDN、自定义域名、证书和重定向配置。等待合理 TTL 后，从至少两个递归 DNS 或网络环境复查两侧记录，然后验证 HTTPS 握手、HTTP 跳转和最终页面响应。", "在线查询只代表某个时间和解析器看到的公开结果。CDN 地理调度、负载均衡、缓存和渐进发布可能让不同地区返回不同 IP；这类差异需要结合时间、TTL、节点和业务配置判断。不要仅凭两侧 IP 不同就删除记录，也不要把解析一致当作网站一定可用。"],
        bullets: ["先确定正式访问名称", "再调整 DNS/CDN/证书/跳转", "等待 TTL 后多网络复查", "最后验证最终页面和 canonical"]
      }
    ],
    faqs: [
      { question: "www 和根域必须解析到同一个 IP 吗？", answer: "不必须。两者可以使用相同地址、CNAME 关系或不同的 CDN/负载均衡入口；只要配置符合设计，并且访问、证书和跳转均经过验证即可。" },
      { question: "把 www CNAME 指向根域后，还需要配置 HTTP 跳转吗？", answer: "如果希望浏览器地址统一到一个正式入口，通常仍需要。CNAME 只影响 DNS 解析，不会向浏览器返回 301 或 308，也不会自动改变最终 URL。" },
      { question: "为什么 DNS 控制台显示 ALIAS，查询时却只看到 A 记录？", answer: "ALIAS、ANAME 或 CNAME Flattening 通常由 DNS 服务商在权威侧展开目标，对外返回最终 A/AAAA；它们不是所有解析器都能直接看到的标准 CNAME 记录。" }
    ],
    relatedTools: ["/tools/domain-lookup", "/tools/dns-lookup", "/tools/http-headers", "/tools/ssl-certificate"]
  },
  {
    slug: "common-regex-examples-guide",
    title: "常用正则表达式示例：手机号、邮箱、URL 与数字校验",
    description: "整理手机号、邮箱、URL、数字等常用正则表达式示例，逐条说明边界处理、转义注意点、贪婪与非贪婪匹配的差异，并给出表单校验中的实用建议，帮助写出更稳健的正则；配套在线正则测试器可即时验证匹配结果与捕获组。每个示例都可在配套的在线正则测试器中直接粘贴验证，边看边试比单纯抄示例更快掌握写法与边界处理。",
    category: "development",
    article_type: "guide",
    publishedAt: "2026-07-26",
    updatedAt: "2026-07-26",
    readingMinutes: 7,
    summary: "正则适合快速筛选和轻量校验，但不要把一个表达式写成无法维护的规则大全。实际使用时应配合样本文本测试边界、空值和异常输入。",
    sections: [
      { id: "examples", title: "几个常见示例", paragraphs: ["中国大陆手机号可用 ^1[3-9]\\d{9}$ 做基础格式检查；邮箱可用 ^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$ 做轻量判断；纯数字可用 ^\\d+$；两位小数金额可用 ^\\d+(?:\\.\\d{1,2})?$。", "这些示例偏向实用而不是覆盖所有标准。邮箱、URL、身份证等复杂格式应根据业务规则再收紧，并准备足够的正反样本。"] },
      { id: "boundaries", title: "锚点和边界决定匹配范围", paragraphs: ["^ 和 $ 用来限制整段文本的开头和结尾。没有锚点时，表达式可能只匹配到字符串中的一小段，导致本该失败的输入通过校验。", "在多行模式下，锚点含义可能随实现变化。处理日志或批量文本时，要确认工具或语言的正则选项是否开启了 multiline、global 或 ignore case。"] },
      { id: "escaping", title: "转义和贪婪匹配最容易出错", paragraphs: ["点号、括号、问号、星号等字符在正则里有特殊含义。想匹配字面量点号时要写成 \\.，在字符串代码里还可能需要再次转义。", ".* 默认会尽可能多地匹配内容。解析 HTML、日志或括号内容时，优先使用更明确的字符范围，或用非贪婪写法减少误伤。"] },
      { id: "testing", title: "上线前用样本验证", paragraphs: ["至少准备正常样本、空字符串、前后空格、中文字符、超长输入和特殊符号。每改一次表达式，都用同一组样本重新测试。", "正则适合第一道格式门槛。真正重要的数据还要在后端做二次校验，避免只依赖前端提示。"] }
    ],
    faqs: [
      { question: "能不能用一个正则完整校验 URL？", answer: "可以写得很复杂，但维护成本高。多数场景建议用 URL 解析器或语言内置 URL API 做严格解析。" },
      { question: "为什么复制到代码里后正则失效了？", answer: "常见原因是字符串转义层级不同，例如 \\d 在某些语言字符串中需要写成 \\\\d。" }
    ],
    relatedTools: ["/tools/regex-tester", "/tools/text-stats", "/tools/batch-replace"]
  },
  {
    slug: "uuid-vs-hash-identifiers",
    title: "UUID、哈希和自增 ID 有什么区别？如何选择标识符",
    description: "比较 UUID、哈希摘要和数据库自增 ID 在唯一性、可读性、可排序性和隐私风险上的差异，说明各自适用的场景——测试数据、文件校验、主键设计——并给出选型判断思路；配套在线 UUID 生成器与哈希计算工具可即时验证想法。文末给出按测试数据、文件校验、主键设计等场景选择的速查结论，可直接对照执行。",
    category: "development",
    article_type: "comparison",
    publishedAt: "2026-07-26",
    updatedAt: "2026-07-26",
    readingMinutes: 6,
    summary: "UUID 适合分布式生成唯一标识，哈希适合生成内容摘要，自增 ID 适合数据库内部排序和引用。三者用途不同，不应只因为看起来像一串字符就混用。",
    sections: [
      { id: "uuid", title: "UUID 适合生成独立标识", paragraphs: ["UUID 常用于请求 ID、测试数据、导入批次、外部资源标识等场景。它的优势是不依赖中心数据库，也能在多个系统中降低冲突概率。", "随机 UUID 不天然按时间排序，作为高频数据库主键时可能影响索引局部性。需要排序能力时，可以评估数据库策略或使用更适合的有序 ID 方案。"] },
      { id: "hash", title: "哈希更像内容指纹", paragraphs: ["哈希摘要由输入内容计算而来，常用于校验文件是否变化、比较文本是否一致、生成缓存键或记录不可逆摘要。相同输入会得到相同摘要。", "普通哈希不等于加密，也不适合作为密码存储方案。密码应使用 Argon2、bcrypt、scrypt 或 PBKDF2 这类专门的密码哈希算法，并加入随机盐。"] },
      { id: "auto-increment", title: "自增 ID 简单但会暴露序列", paragraphs: ["数据库自增 ID 易读、易排序，也方便内部关联。但它会暴露增长趋势，外部接口直接使用时可能带来枚举风险。", "面向用户或开放接口时，可以保留内部自增 ID，同时额外提供 UUID、短码或不可猜测的公开标识。"] },
      { id: "choice", title: "按用途选择而不是按外观选择", paragraphs: ["需要分布式唯一值，优先考虑 UUID；需要判断内容是否相同，使用哈希；需要数据库内部顺序和关联，自增 ID 仍然实用。", "做方案选择时同时看唯一性、可排序性、可读性、长度、是否可猜测、是否会泄露业务规模，以及数据库索引成本。"] }
    ],
    faqs: [
      { question: "UUID 会重复吗？", answer: "理论上可能，实际随机 UUID 的碰撞概率极低。关键业务仍应依赖数据库唯一约束做最终保护。" },
      { question: "MD5 还能用吗？", answer: "MD5 不适合安全场景。它可用于非安全性的快速摘要或兼容旧系统，但不要用于密码、签名或防篡改。" }
    ],
    relatedTools: ["/tools/uuid-generator", "/tools/hash-generator", "/tools/json-format"]
  },
  {
    slug: "password-length-and-strength",
    title: "密码多长才安全？长度、随机性与密码管理建议",
    description: "说明密码长度、字符集广度、随机性和复用风险如何共同决定密码强度，给出不同场景下的长度建议与密码管理器使用方法，并区分生成密码与保存密码的不同关注点；配套随机密码生成器可在浏览器本地生成强密码，不经网络传输。文中的长度建议按账号重要程度区分，重要账号建议更长且开启二次验证，配合密码管理器统一保存。",
    category: "productivity",
    article_type: "guide",
    publishedAt: "2026-07-26",
    updatedAt: "2026-07-26",
    readingMinutes: 6,
    summary: "强密码的关键不是看起来复杂，而是足够长、足够随机、每个账户独立使用。生成密码只是第一步，后续保存、轮换和双重验证同样重要。",
    sections: [
      { id: "length", title: "长度通常比花哨替换更重要", paragraphs: ["把 password 写成 P@ssw0rd 并不会真正安全，因为这类替换太常见。随机生成的 16 位以上密码，通常比短而复杂的人工密码更可靠。", "对重要账户，建议使用更长的随机密码，并配合密码管理器保存。人脑适合记住主密码，不适合记住几十个彼此不同的高强度密码。"] },
      { id: "reuse", title: "不要在多个站点复用密码", paragraphs: ["密码复用是现实中最常见的风险之一。某个小网站泄露后，攻击者可能拿同一组邮箱和密码去尝试登录邮箱、支付、云服务等更重要账户。", "每个站点单独生成一组密码，可以把泄露影响限制在单个账户内。临时账号也不要复用核心账户密码。"] },
      { id: "storage", title: "保存密码要用正确方式", paragraphs: ["个人侧建议使用可信密码管理器，并启用设备锁、主密码和必要的恢复方式。团队场景要使用权限管理清晰的密钥或密码库。", "系统开发侧不要用普通 MD5、SHA-1 或 SHA-256 直接保存用户密码。应使用 Argon2、bcrypt、scrypt 或 PBKDF2，并为每个密码加入随机盐。"] },
      { id: "mfa", title: "双重验证能兜住一部分风险", paragraphs: ["对邮箱、云服务、支付、域名注册商和后台系统，应尽量启用双重验证。密码泄露时，第二因素能增加额外保护。", "短信验证码比没有强，但更推荐验证器 App、硬件安全密钥或平台通行密钥。选择方式时要同时考虑可恢复性，避免把自己锁在账户外。"] }
    ],
    faqs: [
      { question: "密码是不是越复杂越好？", answer: "复杂度有帮助，但长度和随机性更关键。短密码即使包含特殊符号，也可能比长随机密码更弱。" },
      { question: "生成的密码需要定期更换吗？", answer: "发现泄露、共享过、设备失控或服务方要求时应立即更换。没有风险信号时，频繁手动轮换反而可能导致记录混乱。" }
    ],
    relatedTools: ["/tools/password-generator", "/tools/hash-generator", "/tools/character-limit"]
  },
  {
    slug: "qr-code-not-scanning",
    title: "二维码为什么扫不出来？尺寸、容错率与内容排查方法",
    description: "解释二维码无法识别的常见原因，包括尺寸过小、留白不足、对比度不够、容错率等级、链接失效和印刷模糊等，并按顺序给出排查与重新生成建议，帮助快速恢复扫码可用性；配套在线二维码生成器可调整尺寸颜色后重新导出。文章按常见程度排列排查顺序，配合在线二维码生成器重新导出高清版本，多数扫码问题都能现场解决，建议收藏备用。",
    category: "productivity",
    article_type: "troubleshooting",
    publishedAt: "2026-07-26",
    updatedAt: "2026-07-26",
    readingMinutes: 6,
    summary: "二维码扫不出来，常见原因不是生成失败，而是尺寸太小、留白不足、对比度太低、内容过长或目标链接不可访问。发布前应在真实设备和真实距离下测试。",
    sections: [
      { id: "size", title: "尺寸和留白决定基础可扫性", paragraphs: ["二维码四周需要保留空白边界，通常称为 quiet zone。海报、名片、包装或屏幕截图里如果贴得太靠边，扫码器很容易识别失败。", "印刷物上二维码不能只看屏幕预览。实际尺寸、观看距离、纸张反光和打印精度都会影响识别，发布前最好用多部手机实测。"] },
      { id: "contrast", title: "对比度和颜色不要过度设计", paragraphs: ["深色码点配浅色背景最稳定。低对比度、渐变、复杂底图、透明背景或反色设计，都可能让某些扫码 App 失败。", "加入 Logo 时应控制面积，并选择合适容错率。Logo 过大或遮挡关键区域，会让二维码在低清晰度场景下变得很脆弱。"] },
      { id: "content", title: "内容越长，二维码越密", paragraphs: ["长链接、很多参数或大段文本会让二维码格子变密，对打印尺寸和摄像头清晰度要求更高。营销链接可以先清理参数，必要时使用稳定短链。", "二维码本身通常不会过期，但它指向的网页、短链、活动页、文件权限或服务器可能过期。扫不出来和扫出来打不开，是两个不同问题。"] },
      { id: "checklist", title: "发布前的快速检查", paragraphs: ["用目标用户可能使用的手机、扫码 App 和距离测试；确认链接支持 HTTPS、移动端可打开、不会跳到登录失败页；打印后再扫一次实体样张。", "如果二维码会长期使用，应保存原始内容和生成参数，并避免绑定临时链接。线下物料一旦印刷，修复成本会明显高于线上替换图片。"] }
    ],
    faqs: [
      { question: "二维码会过期吗？", answer: "静态二维码不会自己过期，但其中的链接、短链、文件权限或活动页面可能失效。" },
      { question: "二维码中间可以放 Logo 吗？", answer: "可以，但要控制大小、保持足够对比度，并提高容错率后实测。重要场景不要让 Logo 遮挡过多码点。" }
    ],
    relatedTools: ["/tools/qr-generator", "/tools/url-parser", "/tools/url-encode"]
  },
  {
    slug: "javascript-formatting-guide",
    title: "JavaScript 代码格式化指南：缩进、引号、分号与报错定位",
    description: "介绍 JavaScript 格式化的常用选项——缩进宽度、行宽、引号与分号风格——及其适用场景，说明如何借助解析器报错定位语法错误所在行，并给出格式化前后应检查的内容清单，帮助统一代码风格；配套在线 JS 格式化工具在浏览器本地完成排版。格式化建议与版本库提交前的统一配置配合使用，文章说明了哪些风格问题可以交给工具自动处理。",
    category: "development",
    article_type: "guide",
    publishedAt: "2026-07-27",
    updatedAt: "2026-07-27",
    readingMinutes: 6,
    summary: "JavaScript 格式化可以统一缩进、换行、引号和分号风格，降低阅读与评审成本，但不会替代语法检查、代码规范和自动化测试。",
    sections: [
      {
        id: "options",
        title: "先统一缩进、引号和分号规则",
        paragraphs: ["团队代码应优先遵循项目已有配置。临时片段可以选择 2 或 4 个空格、单引号或双引号，并决定是否保留分号。", "格式化只解决排版一致性，不会判断变量命名、业务逻辑或异步流程是否正确。"]
      },
      {
        id: "errors",
        title: "遇到语法错误先看行号和列号",
        paragraphs: ["缺少括号、字符串没有闭合、对象属性不完整等问题都会让解析器停止。根据提示定位对应行，再检查该行及上一行的成对符号。", "修复前应保留原始输入。格式化失败时不要用空结果覆盖代码，避免丢失仍需排查的上下文。"]
      },
      {
        id: "workflow",
        title: "把格式化放进稳定的开发流程",
        paragraphs: ["在线工具适合处理临时代码、日志片段或无法启动项目环境时的快速整理。正式项目仍建议在编辑器、提交钩子或 CI 中固定格式化版本。", "格式化后应继续运行类型检查、Lint 和测试。排版成功只说明代码可以被解析，不代表功能一定正确。"]
      }
    ],
    faqs: [
      { question: "格式化会运行 JavaScript 吗？", answer: "不会。工具只解析和重新排版文本，不执行其中的函数、网络请求或其他代码。" },
      { question: "单引号和双引号哪一种更好？", answer: "没有绝对优劣，优先遵循项目约定并保持一致。涉及转义时可选择更易读的形式。" }
    ],
    relatedTools: ["/tools/javascript-formatter", "/tools/json-format", "/tools/regex-tester", "/tools/jwt-parser"]
  },
  {
    slug: "css-formatting-guide",
    title: "CSS 格式化指南：选择器、声明、媒体查询与嵌套规则",
    description: "说明 CSS 代码如何通过统一缩进、选择器换行和声明分组提升可读性，介绍媒体查询、嵌套规则的排版方式，以及格式化后应检查的语法错误与样式语义变化，帮助团队统一样式表风格；配套在线 CSS 格式化工具可在浏览器本地完成排版。格式化建议与团队的 lint 规则配合使用，文章说明了哪些问题应交给工具、哪些需要在评审时人工确认。",
    category: "development",
    article_type: "guide",
    publishedAt: "2026-07-27",
    updatedAt: "2026-07-27",
    readingMinutes: 5,
    summary: "CSS 格式化重点整理选择器、声明块、媒体查询和现代嵌套结构，使样式更容易检查，同时保持原有语义。",
    sections: [
      {
        id: "structure",
        title: "清晰分隔选择器和声明块",
        paragraphs: ["统一的缩进能让属性归属、伪类和组合选择器更直观。复杂选择器换行后，也更容易发现优先级过高或重复规则。", "格式化通常不会改变属性值，但仍应检查自定义属性、calc 表达式和浏览器前缀是否完整。"]
      },
      {
        id: "at-rules",
        title: "媒体查询和嵌套规则要保持层级",
        paragraphs: ["@media、@supports、@layer 和 @keyframes 等规则包含多层结构，括号缺失时错误位置可能出现在后续行。", "定位报错时先检查提示行，再向上寻找最近的选择器或 at-rule 开始位置，确认花括号成对。"]
      },
      {
        id: "verify",
        title: "格式化后仍要做页面回归",
        paragraphs: ["CSS 可以在语法合法的情况下产生意外覆盖。格式化后应在关键断点检查布局、状态样式和交互组件。", "正式项目可配合 Stylelint 和视觉回归测试，在线格式化更适合临时片段和独立样式文件。"]
      }
    ],
    faqs: [
      { question: "CSS 格式化会改变页面效果吗？", answer: "正常情况下只改变排版。格式化后仍建议检查关键页面，因为层叠和优先级问题不属于格式化器的判断范围。" },
      { question: "可以格式化压缩后的 CSS 吗？", answer: "可以。格式化会展开声明和规则，便于阅读、排错和比较。" }
    ],
    relatedTools: ["/tools/css-formatter", "/tools/html-formatter", "/tools/javascript-formatter", "/tools/regex-tester"]
  },
  {
    slug: "html-formatting-guide",
    title: "HTML 格式化指南：标签层级、属性与内嵌代码",
    description: "介绍 HTML 标签嵌套、属性换行、script 与 style 内嵌代码的格式化方式，以及常见无效标记排查方法。格式化建议与团队的代码评审规则配合使用：排版调整后重点复查标签闭合、属性引号和内嵌脚本是否仍能正常执行；重要模板改动建议在浏览器中实际渲染一遍，确认结构清晰后再发布，可配合站内 HTML 格式化工具完成。",
    category: "development",
    article_type: "guide",
    publishedAt: "2026-07-27",
    updatedAt: "2026-07-27",
    readingMinutes: 6,
    summary: "HTML 格式化可以让文档结构、组件边界和内嵌资源更清晰，适合排查标签未闭合、层级混乱和长属性列表。",
    sections: [
      {
        id: "nesting",
        title: "用缩进识别标签层级",
        paragraphs: ["良好的缩进能快速看出 section、article、列表和表单控件的包含关系。标签层级异常时，格式化结果往往能暴露意外闭合位置。", "浏览器会尝试修复部分无效 HTML，因此页面能显示不代表标记正确。重要模板仍应使用 HTML 校验和可访问性检查。"]
      },
      {
        id: "attributes",
        title: "长属性和模板表达式要便于阅读",
        paragraphs: ["组件属性、ARIA 属性和 data 属性较多时，合理换行可以降低漏改风险。模板表达式内的引号必须与外层属性正确配对。", "格式化器可能根据行宽拆分属性，但不会判断 aria-label 是否准确，也不会检查事件处理逻辑。"]
      },
      {
        id: "embedded",
        title: "同时检查 script 和 style 内容",
        paragraphs: ["HTML 中的内嵌 JavaScript 和 CSS 可以一起整理。出现错误时，应根据提示判断问题来自标签本身，还是 script、style 内的代码。", "正式站点建议把大型脚本和样式拆成独立文件，以便缓存、测试和内容安全策略管理。"]
      }
    ],
    faqs: [
      { question: "格式化会自动补全缺失标签吗？", answer: "工具主要重新排版可解析的标记，不应把它当作自动修复器。缺失或错误标签应根据提示人工确认。" },
      { question: "模板语法是否都能支持？", answer: "标准 HTML 和常见内嵌代码支持较好，特定框架模板语法是否可解析取决于其与标准 HTML 的兼容程度。" }
    ],
    relatedTools: ["/tools/html-formatter", "/tools/css-formatter", "/tools/javascript-formatter", "/tools/json-format"]
  },
  {
    slug: "sql-formatting-guide",
    title: "SQL 格式化指南：数据库方言、关键字与复杂查询",
    description: "介绍 SQL 格式化时如何选择数据库方言、关键字大小写和缩进风格，说明复杂查询按子句分层排版的做法，以及格式化前后应核对的语义一致性要点，帮助让报表 SQL 更易读、更易审查；配套在线 SQL 格式化工具支持常见数据库方言。格式化后的 SQL 建议先在测试环境执行一遍，确认方言函数与目标数据库版本的行为一致。",
    category: "development",
    article_type: "guide",
    publishedAt: "2026-07-27",
    updatedAt: "2026-07-27",
    readingMinutes: 6,
    summary: "SQL 格式化通过拆分 SELECT、JOIN、WHERE、GROUP BY 等结构提升查询可读性，选择正确方言可以减少关键字和语法识别偏差。",
    sections: [
      {
        id: "dialect",
        title: "先选择与数据库一致的方言",
        paragraphs: ["MySQL、PostgreSQL、SQLite、SQL Server 和 BigQuery 在标识符、函数、分页和类型语法上存在差异。格式化前选择正确方言，能减少误判。", "格式化不会连接数据库，也不会验证表名、字段名或权限；这些仍需在目标环境中检查。"]
      },
      {
        id: "layout",
        title: "按查询结构阅读而不是按字符阅读",
        paragraphs: ["将字段、连接条件、过滤条件和排序规则分行，可以更快发现遗漏条件、笛卡尔积和重复表达式。", "大型 CTE 和子查询应保持稳定缩进。关键字使用大写或小写都可以，重点是团队内部一致。"]
      },
      {
        id: "safety",
        title: "格式化不能替代执行前审查",
        paragraphs: ["UPDATE、DELETE、DROP 等语句即使排版正确也可能造成数据损失。执行前必须确认环境、事务、过滤条件和备份策略。", "在线工具只适合整理文本。生产查询还应经过参数化、安全审查、执行计划和权限检查。"]
      }
    ],
    faqs: [
      { question: "SQL 格式化会执行查询吗？", answer: "不会。工具只在浏览器本地处理 SQL 文本，不连接任何数据库。" },
      { question: "关键字必须大写吗？", answer: "不是。大写和小写主要是风格选择，优先遵循团队或项目规范。" }
    ],
    relatedTools: ["/tools/sql-formatter", "/tools/json-format", "/tools/cron-parser", "/tools/regex-tester"]
  },
  {
    slug: "jwt-expired-or-invalid-token",
    title: "JWT 过期或无效怎么排查？exp、nbf、签名与时钟偏差检查",
    description: "从 JWT 的三段结构入手，说明 exp、nbf 时间字段、签名算法、密钥配置、aud 与 iss 校验以及服务器时钟偏差各自如何导致 Token 被判为过期或无效，并按顺序给出排查动作，帮助区分「真的过期」与「配置错误」；配套 JWT 解析器可本地解码查看声明。按顺序排查可快速区分两类原因。",
    category: "development",
    article_type: "troubleshooting",
    publishedAt: "2026-08-14",
    updatedAt: "2026-08-14",
    readingMinutes: 7,
    summary: "JWT 能被解码不代表有效。排查无效 Token 时，应先确认三段结构和时间字段，再检查签名算法、密钥、受众、签发方和服务端时钟。",
    sections: [
      {
        id: "symptoms",
        title: "先区分过期、未生效和签名失败",
        paragraphs: ["接口返回 401、invalid token、token expired 或 signature verification failed 时，先不要只看 Payload。JWT 的 Header、Payload 和 Signature 分别对应算法、声明和签名校验，错误来源可能完全不同。", "如果错误只在部分用户、部分服务器或某个时间段出现，还要记录请求时间、服务器时间、Token 签发时间和接口返回的错误码。"],
        bullets: ["expired：通常和 exp 字段或刷新逻辑有关", "not before：通常和 nbf 字段或时钟偏差有关", "signature failed：通常和算法、密钥或签名输入有关"]
      },
      {
        id: "quick-checks",
        title: "快速检查清单",
        paragraphs: ["先用 JWT 解析器读取 Header 和 Payload，确认是否为三段结构，alg 是否符合服务端允许列表，exp、nbf、iat 是否为秒级 Unix 时间戳。", "再用时间戳工具把 exp 和当前时间对齐。很多误判来自把毫秒当秒，或把 UTC 时间重复加上本地时区。"],
        bullets: ["检查 Token 是否完整复制，点号数量是否为两个", "确认 exp 是否早于当前服务端时间", "确认 nbf 是否晚于当前服务端时间", "确认 aud、iss 是否与当前接口配置一致"]
      },
      {
        id: "signature",
        title: "签名问题不要用解码结果代替验签",
        paragraphs: ["JWT 前两段只是 Base64URL 编码，任何人都可以构造看起来合理的 Header 和 Payload。真正判断 Token 是否可信，必须由服务端使用允许的算法和正确密钥验签。", "排查签名失败时，重点检查密钥版本、算法白名单、Header 中 alg 是否被拒绝、服务端是否使用了错误环境的密钥，以及网关是否替换或截断了 Authorization 头。"]
      },
      {
        id: "verify",
        title: "修复后如何验证",
        paragraphs: ["修复后应分别验证正常 Token、过期 Token、未生效 Token、签名被篡改 Token 和错误 aud/iss Token。只用一个成功样例无法覆盖真实接口中的失败路径。", "如果系统包含刷新令牌，还要验证刷新后旧 Token 的行为、并发刷新、退出登录后的失效策略和服务端缓存时间。"]
      }
    ],
    faqs: [
      { question: "JWT 能解析出来是否代表没有问题？", answer: "不能。解析只能读取内容，是否有效必须经过签名、时间、签发方和受众校验。" },
      { question: "exp 字段应该用秒还是毫秒？", answer: "JWT 标准声明中的 exp 通常使用秒级 Unix 时间戳。若误用毫秒，校验结果会明显偏离预期。" }
    ],
    relatedTools: ["/tools/jwt-parser", "/tools/timestamp", "/tools/base64", "/tools/json-format"]
  },
  {
    slug: "utm-builder-vs-analyzer",
    title: "UTM 链接生成器和参数提取器有什么区别？生成、检查与复盘场景对比",
    description: "对比 UTM 链接生成器与参数提取器的使用场景、输入输出和适合人群：生成器面向投放前按规范拼链接，提取器面向发布后批量核查与复盘命名一致性，说明两者在推广链接生命周期中的配合方式与常见误区；两个工具均在浏览器本地完成处理。投放前生成、发布后提取，形成完整闭环；文中还给出了两类工具的适合人群与配合用法。",
    category: "operation",
    article_type: "comparison",
    publishedAt: "2026-08-13",
    updatedAt: "2026-08-13",
    readingMinutes: 6,
    summary: "UTM 链接生成器适合在发布前生成规范链接，参数提取器适合在发布前后批量检查已有链接。一个负责创建，一个负责拆解和复核。",
    sections: [
      {
        id: "scope",
        title: "先明确对比对象",
        paragraphs: ["UTM 链接生成器的输入是落地页和参数字段，输出是一条编码后的推广链接。参数提取器的输入是一批已有 URL，输出是拆分后的 source、medium、campaign、term 和 content。", "两者不是谁替代谁，而是出现在推广链接生命周期的不同环节。"]
      },
      {
        id: "criteria",
        title: "按三个标准选择工具",
        paragraphs: ["如果你的任务是从零创建链接，优先使用 UTM 链接生成器；如果任务是检查别人发来的链接、短链还原后的链接或历史投放链接，优先使用参数提取器。", "如果团队多人协作，建议先用 UTM 链接生成器固定命名，再用参数提取器在发布前抽查，减少同一活动出现多个写法。"],
        bullets: ["生成新链接：使用 UTM 链接生成器", "检查已有链接：使用参数提取器", "复盘历史数据：先用参数提取器提取，再在表格中汇总"]
      },
      {
        id: "matrix",
        title: "核心差异表",
        paragraphs: ["以下是使用场景层面的对比，不代表具体统计平台的归因规则。正式归因仍以所使用的分析工具和广告平台规则为准。"],
        bullets: ["链接生成器：单条生成、字段规范、发布前使用", "参数提取器：批量拆解、发现缺失、发布前后都可使用", "两者都不会替代统计平台，只处理链接文本本身"]
      },
      {
        id: "recommendation",
        title: "推荐工作流",
        paragraphs: ["新活动开始时，先用 UTM 链接生成器生成首批链接，并把 source、medium、campaign 的命名规则记录下来。链接发布前，再把最终 URL 批量放入参数提取器，检查参数是否丢失、大小写是否一致、是否混入站内 UTM。", "投放结束后，可以用参数提取器提取历史链接字段，和统计后台中的维度名称对照，找出需要在下一轮活动中统一的命名。"]
      }
    ],
    faqs: [
      { question: "两个工具会访问目标网页吗？", answer: "不会。UTM 链接生成器和参数提取器都只处理 URL 文本，不会请求目标页面。" },
      { question: "UTM 参数是否越多越好？", answer: "不是。至少统一 source、medium、campaign；term 和 content 应按实际分析需求使用。" }
    ],
    relatedTools: ["/tools/utm-builder", "/tools/utm-analyzer", "/tools/url-parser", "/tools/url-encode"]
  },
  {
    slug: "sitemap-placeholder-case-study",
    title: "示例复盘：sitemap 中残留 SITE_ORIGIN 占位符时如何发现与修复",
    description: "以示例场景复盘 sitemap 中残留域名占位符的发现、排查、修复和验证全过程，说明 sitemap、robots.txt、canonical 标签与线上实际响应为什么要分开核对，以及如何用站长平台反馈加速重新收录，适合网站迁移或更换域名后参考。迁移或换域名的站点建议整篇阅读，避免占位符随模板带到新域名。",
    category: "operation",
    article_type: "case-study",
    publishedAt: "2026-08-12",
    updatedAt: "2026-08-12",
    readingMinutes: 7,
    summary: "这是一个示例场景复盘：sitemap 文件在仓库中使用占位符并不一定是错误，但线上响应必须替换为真实域名。排查时要同时看仓库模板、服务端渲染和线上返回内容。",
    sections: [
      {
        id: "context",
        title: "背景与目标",
        paragraphs: ["本文为示例场景，不代表 Google 官方反馈或真实客户案例。场景目标是检查站点提交前的 sitemap 是否输出真实域名，避免把模板占位符暴露给搜索引擎。", "仓库中的 sitemap 可以保留 {{SITE_ORIGIN}} 这类占位符，但服务端或部署流程需要在实际响应时替换为 https://toolsbar.cn。"]
      },
      {
        id: "symptom",
        title: "初始现象",
        paragraphs: ["检查时发现仓库文件中存在 SITE_ORIGIN，占位符本身不能直接判断为线上失败。真正需要确认的是访问 /sitemap.xml 时，响应内容中的 loc 是否已经变成真实 URL。", "如果 robots.txt 指向旧域名、测试域名或占位符，也会影响后续提交和排查。"]
      },
      {
        id: "process",
        title: "排查过程",
        paragraphs: ["第一步读取 public/sitemap.xml，确认它是模板还是最终产物。第二步请求线上 /sitemap.xml，看响应中是否仍有占位符。第三步请求 /robots.txt，确认 Sitemap 行是否指向同一个正式域名。", "如果线上仍是占位符，应检查服务端替换逻辑、环境变量 SITE_ORIGIN、部署缓存和静态文件发布顺序。"]
      },
      {
        id: "resolution",
        title: "修复与验证",
        paragraphs: ["修复动作通常不是手工把每个 URL 写死，而是保证生成或响应阶段统一替换域名。这样本地、测试和正式环境可以使用不同 origin，线上又能返回真实地址。", "验证时应记录状态码、响应中的首个 loc、是否存在占位符、robots.txt 中的 Sitemap 行，以及 sitemap URL 数量是否与公开路由一致。"]
      },
      {
        id: "lesson",
        title: "经验总结",
        paragraphs: ["技术基线检查要区分仓库模板状态和线上响应状态。仓库中出现占位符不一定错误，线上提交给搜索引擎的响应仍有占位符才是明确问题。", "类似检查也适用于 canonical、Open Graph URL 和结构化数据中的 mainEntityOfPage。"]
      }
    ],
    faqs: [
      { question: "仓库 sitemap 有占位符是否一定错误？", answer: "不一定。若服务端或部署流程会在响应时替换为真实域名，仓库模板保留占位符是可以接受的。" },
      { question: "sitemap 修好是否代表 AdSense 一定通过？", answer: "不能。sitemap 属于技术基础项，AdSense 内容价值仍取决于页面内容质量、原创性、可用性和整体站点信任度。" }
    ],
    relatedTools: ["/tools/url-parser", "/tools/http-headers", "/tools/dns-lookup", "/tools/domain-lookup"]
  },
  {
    slug: "base64url-decode-troubleshooting",
    title: "Base64URL 和普通 Base64 混用导致解码失败怎么排查？",
    description: "整理 Base64URL 与普通 Base64 在字符集上的差异，说明减号、下划线与加号、斜杠的对应关系以及等号填充规则，给出混用导致解码失败时的检查顺序和转换方法，帮助处理 JWT、URL 令牌等场景的编码问题；配套 Base64 工具支持解码验证。文中附 Base64 与 Base64URL 字符集对照表，替换前先核对填充符。",
    category: "development",
    article_type: "troubleshooting",
    publishedAt: "2026-08-11",
    updatedAt: "2026-08-11",
    readingMinutes: 6,
    summary: "Base64URL 常见于 JWT 和 URL 参数，它会把普通 Base64 中的 + 和 / 替换成 - 和 _，并可能省略末尾填充。解码失败时，应先确认使用的是哪种变体。",
    sections: [
      {
        id: "symptoms",
        title: "先看失败现象",
        paragraphs: ["如果同一段内容在某些工具中能解码，在另一些工具中提示非法字符、长度错误或 padding 错误，常见原因是 Base64URL 和普通 Base64 被混用了。", "JWT 的 Header 和 Payload 使用 Base64URL，不应直接假设它们一定能被严格普通 Base64 解码器接受。"],
        bullets: ["包含 - 或 _ 时优先考虑 Base64URL", "包含 + 或 / 时更像普通 Base64", "末尾缺少 = 不一定是错误，可能是省略填充"]
      },
      {
        id: "checks",
        title: "快速检查清单",
        paragraphs: ["先确认字符串来源：如果来自 JWT、URL 查询参数或 Web 安全场景，优先按 Base64URL 处理。然后检查是否被 URL 编码、复制截断或自动换行。", "再根据长度补齐填充。Base64 编码长度通常应为 4 的倍数，Base64URL 可能省略等号，但底层解码前仍可能需要补齐。"],
        bullets: ["把 - 转回 +", "把 _ 转回 /", "按长度补齐 = 填充", "确认没有混入空格、换行或引号"]
      },
      {
        id: "fix",
        title: "修复步骤",
        paragraphs: ["如果工具支持 Base64URL 模式，优先直接切换模式。若只能处理普通 Base64，可以先把字符替换回普通 Base64，再按长度补齐等号。", "如果解码后仍是乱码，问题可能已经从编码变体转向字符集，需要继续检查 UTF-8、GBK 或二进制数据的解释方式。"]
      },
      {
        id: "verify",
        title: "如何验证修复完成",
        paragraphs: ["对 JWT 场景，解码 Header 和 Payload 只能说明格式可读，不能说明 Token 有效。仍需服务端验签并检查 exp、aud、iss 等声明。", "对 URL 参数场景，修复后还应确认参数没有被二次编码，避免把 %2B、%2F 或 %3D 当成原始字符直接处理。"]
      }
    ],
    faqs: [
      { question: "Base64URL 可以直接放进 URL 吗？", answer: "通常更适合放进 URL，因为它避免了 + 和 / 这类在 URL 中容易产生歧义的字符。" },
      { question: "缺少等号一定是坏数据吗？", answer: "不一定。很多 Base64URL 实现会省略填充，解码前按长度补齐即可。" }
    ],
    relatedTools: ["/tools/base64", "/tools/jwt-parser", "/tools/url-encode", "/tools/url-parser"]
  },
  {
    slug: "base64-vs-url-encoding",
    title: "Base64 编码和 URL 编码有什么区别？适用场景对比",
    description: "对比 Base64 编码和 URL 编码的目的、输入输出、可读性和适用场景，说明两者分别解决「二进制转文本」与「特殊字符转义」的问题，列举 URL 参数、路径、令牌传输中的常见误区，帮助判断什么时候该用哪一种编码方式；配套在线工具可即时转换验证。简单判断：放进 URL 的内容用 URL 编码，二进制当文本携带时用 Base64。",
    category: "development",
    article_type: "comparison",
    publishedAt: "2026-08-10",
    updatedAt: "2026-08-10",
    readingMinutes: 6,
    summary: "Base64 主要用于把字节数据表示成可打印文本，URL 编码主要用于让字符安全地出现在 URL 中。两者都不是加密，目的和适用场景不同。",
    sections: [
      {
        id: "purpose",
        title: "两者解决的问题不同",
        paragraphs: ["Base64 把字节转换成一组可打印字符，常用于传输小段二进制数据、Token 片段或需要文本化保存的内容。URL 编码则把 URL 中有特殊含义或不安全的字符转换成百分号形式。", "如果目标是放进查询参数，应优先考虑 URL 编码；如果目标是把字节内容变成文本，再根据上下文决定是否还需要 URL 编码。"]
      },
      {
        id: "matrix",
        title: "核心差异",
        paragraphs: ["以下对比是通用使用边界，不代表某个框架或接口的全部规则。实际接口仍应以文档约定为准。"],
        bullets: ["Base64：处理字节到文本的表示", "URL 编码：处理字符在 URL 中的安全传递", "Base64 后的 +、/、= 放进 URL 时仍可能需要 URL 编码", "两者都不提供保密能力"]
      },
      {
        id: "examples",
        title: "常见组合场景",
        paragraphs: ["把中文文本 Base64 后再放进 URL 参数时，可能需要先 Base64，再对结果做 URL 编码，或者直接使用 Base64URL 变体。", "如果只是把搜索词、活动名称或中文页面标题放进 URL，通常只需要 URL 编码，不需要先 Base64。"]
      },
      {
        id: "recommendation",
        title: "如何选择",
        paragraphs: ["需要文本化表示字节数据时，用 Base64；需要把字符安全放进 URL 时，用 URL 编码；需要在 URL 中传输 Base64 风格数据时，优先使用 Base64URL 或再做 URL 编码。", "不要把编码当成加密。敏感信息不应因为做了 Base64 或 URL 编码就直接暴露在链接里。"]
      }
    ],
    faqs: [
      { question: "Base64 编码后还需要 URL 编码吗？", answer: "如果编码结果要放进 URL 查询参数，普通 Base64 中的 +、/、= 可能需要 URL 编码，或改用 Base64URL。" },
      { question: "URL 编码能隐藏内容吗？", answer: "不能。URL 编码是可逆表示，任何人都可以解码查看原始内容。" }
    ],
    relatedTools: ["/tools/base64", "/tools/url-encode", "/tools/url-parser", "/tools/jwt-parser"]
  },
  {
    slug: "utm-naming-inconsistent-case-study",
    title: "示例复盘：UTM 参数命名不一致导致报表拆散如何修正",
    description: "以示例场景复盘 UTM source、medium、campaign 命名不一致造成统计报表被拆散的问题，演示如何从报表异常发现问题、制定统一命名规则、批量修正历史链接并验证修复效果，给出可复用的命名维护建议；配套 UTM 提取器可批量核查现有链接。修复思路同样适用于其他统计参数的规范化。",
    category: "operation",
    article_type: "case-study",
    publishedAt: "2026-08-09",
    updatedAt: "2026-08-09",
    readingMinutes: 7,
    summary: "这是一个示例场景复盘：同一渠道如果混用 google、Google、google_ads 等写法，统计平台可能把数据拆成多个维度。修复重点是建立允许值清单，并在发布前批量检查。",
    sections: [
      {
        id: "context",
        title: "背景与初始现象",
        paragraphs: ["本文为示例场景，不代表真实客户数据或某个统计平台的官方判定。场景中，同一个活动投放后，报表里出现多个看起来相似的来源和媒介名称，导致汇总结果需要手工合并。", "常见表现包括 source 同时出现 google、Google、google_cpc，medium 同时出现 cpc、paid、paid_search，campaign 则混用日期、活动名和中文说明。"]
      },
      {
        id: "hypothesis",
        title: "初步假设",
        paragraphs: ["第一种可能是投放平台自动追加了参数；第二种可能是团队成员手工生成链接时命名规则不统一；第三种可能是短链、跳转或落地页脚本改写了 URL。", "排查前需要收集最终发布出去的 URL，而不是只看原始计划表。"]
      },
      {
        id: "process",
        title: "排查过程",
        paragraphs: ["先把历史链接批量放入 UTM 参数提取器，提取 source、medium、campaign、term、content。再按活动和渠道排序，找出大小写、分隔符和同义词差异。", "随后用 URL 解析器检查是否存在重复参数、编码异常或跳转后参数丢失。对仍未发布的链接，用 UTM 链接生成器重新生成统一版本。"]
      },
      {
        id: "resolution",
        title: "修正动作",
        paragraphs: ["修正的核心不是事后手工合并报表，而是在发布前建立允许值清单。例如 source 只允许 google、baidu、wechat，medium 只允许 cpc、email、social。", "已发布链接如果无法替换，应在复盘报表中保留映射表；新链接则全部按规则重新生成，并在发布前用参数提取器抽查。"]
      },
      {
        id: "lesson",
        title: "经验总结",
        paragraphs: ["UTM 质量问题通常不是工具生成失败，而是命名规则没有前置统一。UTM 链接生成器负责减少手工拼接错误，参数提取器负责发现已生成链接中的命名偏差。", "下次活动开始前，应先确定字段允许值、命名分隔符、大小写规则和检查人，再进入投放。"]
      }
    ],
    faqs: [
      { question: "历史 UTM 写错后能完全修复数据吗？", answer: "不一定。已进入统计平台的数据通常只能在报表层做映射或合并；新链接应按统一规则重新生成。" },
      { question: "UTM source 和 medium 谁更重要？", answer: "两者都重要。source 标记具体来源平台，medium 标记渠道类型，混乱任一字段都会影响后续归因分析。" }
    ],
    relatedTools: ["/tools/utm-analyzer", "/tools/utm-builder", "/tools/url-parser", "/tools/url-encode"]
  },
  {
    slug: "aaaa-record-ipv6-troubleshooting",
    title: "AAAA 记录存在但 IPv6 访问失败怎么排查？",
    description: "从 DNS AAAA 记录、客户端 IPv6 网络可用性、服务器监听配置、CDN IPv6 支持、HTTPS 证书和防火墙规则等角度，整理「AAAA 记录存在但 IPv6 访问失败」的排查顺序，说明每一步的判断依据，帮助区分解析问题与连通问题；配套 DNS 查询工具可核对 AAAA 记录。",
    category: "network",
    article_type: "troubleshooting",
    publishedAt: "2026-08-08",
    updatedAt: "2026-08-08",
    readingMinutes: 7,
    summary: "AAAA 记录能查到只说明域名返回了 IPv6 地址，不代表客户端、CDN、服务器和证书链都能正常支持 IPv6。排查时要把 DNS 结果和实际连接结果分开看。",
    sections: [
      {
        id: "symptoms",
        title: "先确认是不是 IPv6 路径问题",
        paragraphs: ["同一域名在部分网络能打开、部分网络打不开，或移动网络正常但办公网络异常时，可能与 IPv6 路径有关。尤其是同时配置 A 和 AAAA 记录的站点，浏览器可能优先尝试 IPv6。", "先记录访问网络、失败时间、浏览器提示、解析到的 AAAA 地址和同一时间的 IPv4 访问结果。不要只凭 DNS 查询成功判断站点一定可访问。"],
        bullets: ["IPv4 可以访问，IPv6 失败", "只有部分运营商或地区失败", "证书或连接超时只在 IPv6 出现"]
      },
      {
        id: "checks",
        title: "快速检查清单",
        paragraphs: ["先用 DNS 查询确认 AAAA 记录是否来自权威配置或 CDN。再确认本机是否真的具备可用 IPv6 出口，避免把本地网络问题误判为服务器问题。", "然后检查服务器或 CDN 是否监听 IPv6 地址、443 和 80 端口是否开放、证书是否覆盖当前域名，以及防火墙是否允许 IPv6 入站。"],
        bullets: ["查询 AAAA 记录是否为预期地址", "确认客户端网络支持 IPv6", "检查服务器是否监听 IPv6", "检查 CDN 和证书配置是否同步"]
      },
      {
        id: "fix",
        title: "修复顺序",
        paragraphs: ["如果服务端暂时不支持 IPv6，不建议保留无效 AAAA 记录。可以先移除 AAAA 或在 CDN 中关闭 IPv6，避免用户被引导到不可用路径。", "如果计划正式支持 IPv6，应从监听地址、防火墙、证书、反向代理和健康检查逐项补齐，并在多个网络环境验证。"]
      },
      {
        id: "verify",
        title: "如何验证",
        paragraphs: ["验证时要分别测试 DNS 查询、IPv6 直连、HTTPS 握手和 HTTP 响应。只看到 AAAA 记录存在不是完整验证。", "修复后等待 TTL 过期，并在本地网络、移动网络和至少一个外部检测环境中复查，确认不再只在某类网络失败。"]
      }
    ],
    faqs: [
      { question: "没有 IPv6 支持可以保留 AAAA 记录吗？", answer: "不建议。无效 AAAA 记录可能让支持 IPv6 的客户端优先走失败路径，导致访问变慢或打不开。" },
      { question: "IPv4 正常是否代表 IPv6 也正常？", answer: "不能。IPv4 和 IPv6 是两条不同连接路径，服务器监听、防火墙、CDN 和证书都需要分别确认。" }
    ],
    relatedTools: ["/tools/dns-lookup", "/tools/domain-lookup", "/tools/ip-lookup", "/tools/http-headers"]
  },
  {
    slug: "http-headers-vs-ssl-certificate",
    title: "HTTP Headers 检查和 SSL 证书检查有什么区别？",
    description: "对比 HTTP Headers 查看器和 SSL 证书检测工具的检查目标、输出结果和适用场景，说明响应头问题（缓存、跳转、安全配置）与证书问题（过期、域名不匹配、链不完整）的典型症状差异，帮助快速选择合适的排查工具；两个工具均可免费在线使用。两者可以串联使用：先看响应头定位协议层问题，再看证书核对加密层配置。",
    category: "network",
    article_type: "comparison",
    publishedAt: "2026-08-07",
    updatedAt: "2026-08-07",
    readingMinutes: 6,
    summary: "HTTP Headers 检查关注服务器返回了什么响应头，SSL 证书检查关注 HTTPS 握手和证书链是否可信。两者都常用于网站排查，但对应的问题层级不同。",
    sections: [
      {
        id: "scope",
        title: "检查层级不同",
        paragraphs: ["SSL 证书检查发生在 HTTPS 建立连接阶段，重点是证书域名、有效期、签发链和协议握手。HTTP Headers 检查发生在请求成功后，重点是状态码、缓存、安全响应头、跳转和内容类型。", "如果 HTTPS 连接都无法建立，通常应先看证书和 TLS；如果页面能访问但缓存、跳转或安全策略异常，再看响应头。"]
      },
      {
        id: "matrix",
        title: "常见差异",
        paragraphs: ["以下对比用于一般排查，不替代完整安全审计。正式安全配置还需要结合服务器、CDN、浏览器控制台和业务日志。"],
        bullets: ["SSL 证书检查：域名匹配、有效期、证书链、HTTPS 握手", "HTTP Headers 检查：状态码、跳转、缓存、安全头、内容类型", "证书正常不代表响应头合理", "响应头正常也不代表证书不会过期"]
      },
      {
        id: "workflow",
        title: "推荐排查顺序",
        paragraphs: ["网站打不开且浏览器提示证书错误时，先检查 SSL 证书。网站能打开但跳转异常、缓存不生效、CSP 或 HSTS 配置有疑问时，再检查 HTTP Headers。", "如果站点经过 CDN，应同时检查用户访问域名和源站域名，避免只看到 CDN 层配置而忽略源站问题。"]
      },
      {
        id: "limits",
        title: "限制与例外",
        paragraphs: ["在线检查工具只能看到一次请求或一次连接的结果，无法完整代表所有地区、所有 CDN 节点和所有浏览器版本。", "安全相关结论需要谨慎表述。看到某个响应头缺失，不一定代表存在可利用漏洞，但说明配置可能需要进一步核对。"]
      }
    ],
    faqs: [
      { question: "证书没过期是否代表 HTTPS 没问题？", answer: "不一定。还需要检查域名匹配、证书链、协议支持和客户端是否信任签发链。" },
      { question: "HTTP Headers 能看出证书问题吗？", answer: "通常不能。响应头是在 HTTPS 连接建立后返回的，证书问题应使用专门的 SSL 检查。" }
    ],
    relatedTools: ["/tools/http-headers", "/tools/ssl-certificate", "/tools/domain-lookup", "/tools/dns-lookup"]
  },
  {
    slug: "dns-to-https-failure-case-study",
    title: "示例复盘：DNS 解析正常但 HTTPS 证书域名不匹配如何定位",
    description: "以示例场景复盘域名 DNS 解析正常但 HTTPS 访问提示证书域名不匹配的问题，按 CNAME 指向、CDN 接入配置、源站证书部署和实际访问域名四步定位原因，说明每步的核对依据与修复方式，适合作为证书类故障的排查模板参考。整个定位过程只用在线工具即可完成，适合作为证书类故障的日常排查模板保存备用。",
    category: "network",
    article_type: "case-study",
    publishedAt: "2026-08-06",
    updatedAt: "2026-08-06",
    readingMinutes: 7,
    summary: "这是一个示例场景复盘：DNS 正常解析到 CDN 并不代表 HTTPS 证书一定覆盖当前域名。定位时要把解析链路、访问域名和证书 Subject/SAN 对齐。",
    sections: [
      {
        id: "context",
        title: "背景与初始现象",
        paragraphs: ["本文为示例场景，不代表真实客户案例或官方安全结论。场景中，域名可以解析，也能连到服务器，但浏览器提示证书名称不匹配。", "这类问题经常出现在新域名接入 CDN、临时切换 CNAME、源站证书复用或忘记给 www 与根域名分别签发证书时。"]
      },
      {
        id: "hypothesis",
        title: "初步假设",
        paragraphs: ["第一种假设是 DNS 指向了错误的 CDN 或源站。第二种假设是证书只覆盖了另一个域名。第三种假设是用户访问了带 www 或不带 www 的版本，但证书没有覆盖这个变体。", "排查时要记录完整访问 URL，而不是只写“域名打不开”。"]
      },
      {
        id: "process",
        title: "排查过程",
        paragraphs: ["先用 DNS 查询查看 A、AAAA、CNAME 记录，确认当前域名最终指向哪里。再用 SSL 证书检查查看证书的 Subject 和 SAN 列表，确认是否包含访问域名。", "随后用 HTTP Headers 查看器检查是否存在 HTTP 到 HTTPS、裸域到 www 或 www 到裸域的跳转，避免跳转后落到未配置证书的域名。"]
      },
      {
        id: "resolution",
        title: "修正动作",
        paragraphs: ["如果证书不覆盖当前访问域名，应重新签发或在 CDN 中绑定包含该域名的证书。如果 DNS 指向错误，应修正 CNAME 或 A 记录，并等待 TTL 生效。", "如果问题来自跳转链，应统一 canonical 域名，并确保跳转前后所有域名都具备有效证书。"]
      },
      {
        id: "lesson",
        title: "经验总结",
        paragraphs: ["DNS、HTTPS 和 HTTP 跳转是连续链路，但故障点不同。解析正确只说明域名能找到目标，不代表证书覆盖、跳转和应用响应都正确。", "上线前应把根域名、www、IPv6、CDN 域名和源站域名分别列入检查清单。"]
      }
    ],
    faqs: [
      { question: "CNAME 正确是否代表证书也正确？", answer: "不能。CNAME 只说明解析指向，证书是否覆盖访问域名需要单独检查 Subject 和 SAN。" },
      { question: "只给 www 域名签证书够吗？", answer: "取决于实际访问入口。如果用户也会访问根域名，证书和跳转配置都需要覆盖根域名。" }
    ],
    relatedTools: ["/tools/dns-lookup", "/tools/domain-lookup", "/tools/ssl-certificate", "/tools/http-headers"]
  },
  {
    slug: "text-dedupe-missing-lines-troubleshooting",
    title: "文本去重后少了内容怎么办？空格、大小写与空行规则排查",
    description: "整理文本去重后看起来少了内容的常见原因，说明首尾空格、大小写、全角半角、空行和排序规则如何影响去重的判定，给出保留原始行序、核对被删行和逐步放宽规则的排查方法，帮助安全地整理名单与关键词；配套去重工具支持组合选项。建议先用最严格的规则试一遍，再按文中顺序逐步放宽，既能清理干净也不容易误删。",
    category: "productivity",
    article_type: "troubleshooting",
    publishedAt: "2026-08-05",
    updatedAt: "2026-08-05",
    readingMinutes: 6,
    summary: "文本去重后少了内容，不一定是工具误删。常见原因是去重前后忽略了空格、大小写、空行或全角半角差异，需要先确认规则再判断结果。",
    sections: [
      {
        id: "symptoms",
        title: "先确认少的是哪类内容",
        paragraphs: ["如果处理后的行数明显减少，先不要直接覆盖原文件。应保留原文，记录启用的去重、排序、去空行、大小写规范化等选项，再对比前后差异。", "很多看起来不同的行，可能只差前后空格、连续空白、大小写或不可见字符。工具按规则处理后，这些行可能被视为重复。"],
        bullets: ["同一词条只保留了一行", "空白行被清理", "大小写不同的行被合并", "排序后原始顺序丢失"]
      },
      {
        id: "checks",
        title: "快速检查清单",
        paragraphs: ["先统计原文行数和非空行数，再检查是否开启了去空行或修剪首尾空格。然后抽取几条被认为丢失的内容，看它们是否和其他行只存在格式差异。", "如果内容来自表格、日志或导出文件，还要注意制表符、全角空格、不可见控制字符和不同换行符。"],
        bullets: ["确认是否保留原始备份", "确认是否区分大小写", "确认是否修剪空格", "确认排序是否改变了对比方式"]
      },
      {
        id: "fix",
        title: "如何避免误删",
        paragraphs: ["处理重要名单或关键词前，建议先复制一份样本测试规则。确认规则符合预期后，再处理完整列表。", "如果要保留原始顺序，不要同时启用排序；如果大小写代表不同含义，不要启用不区分大小写的去重方式。"]
      },
      {
        id: "verify",
        title: "修复后如何验证",
        paragraphs: ["验证时不要只看最终行数，还要抽查被合并的典型行。对于投放关键词、用户名单或配置片段，最好保留处理前后两个版本，便于回滚。", "如果需要严谨对账，可以把原文和结果分别导入表格，通过计数、筛选和差异检查确认哪些行被合并。"]
      }
    ],
    faqs: [
      { question: "去重前是否需要先排序？", answer: "不一定。排序便于查看结果，但会改变原始顺序；如果顺序有意义，应先只去重不排序。" },
      { question: "空格不同的两行算重复吗？", answer: "取决于工具规则。如果启用首尾空格修剪或规范化，空格差异可能会被忽略。" }
    ],
    relatedTools: ["/tools/text-dedupe-sort", "/tools/text-stats", "/tools/case-converter", "/tools/batch-replace"]
  },
  {
    slug: "text-stats-vs-character-limit",
    title: "文本字符统计和字符限制检查有什么区别？",
    description: "对比文本字符统计工具和字符限制检查器的使用场景、输入方式与输出结果：前者适合了解篇幅构成，后者适合发布前对照平台上限逐项核对，说明两者如何配合完成文案校对，帮助选择合适的文本效率工具；两个工具均免费且在浏览器本地运行。两者的界面入口都附在文中，可直接切换体验；建议发布前先用字符统计看篇幅，再对照平台上限。",
    category: "productivity",
    article_type: "comparison",
    publishedAt: "2026-08-04",
    updatedAt: "2026-08-04",
    readingMinutes: 6,
    summary: "文本字符统计适合了解一段文本的整体长度，字符限制检查更适合发布前核对标题、描述和摘要是否超过预设阈值。",
    sections: [
      {
        id: "scope",
        title: "两类工具关注点不同",
        paragraphs: ["文本字符统计关注整段文本的字符数、行数、英文单词数和中文字符数，适合写作、编辑和内容整理。字符限制检查则按字段分别检查标题、描述、摘要等内容是否接近或超过限制。", "如果只是想知道一段文字有多长，用字符统计更直接；如果准备发布广告、SEO 元信息或社交标题，用字符限制检查更贴近实际流程。"]
      },
      {
        id: "matrix",
        title: "核心差异",
        paragraphs: ["以下对比用于日常发布前检查，不代表所有平台的字数规则。正式发布仍应以目标平台、CMS 或广告后台的实际限制为准。"],
        bullets: ["文本字符统计：适合整段文本、日志、文稿和多行内容", "字符限制检查：适合标题、描述、摘要等固定字段", "字符统计更适合了解现状", "限制检查更适合判断是否需要改写"]
      },
      {
        id: "workflow",
        title: "推荐使用顺序",
        paragraphs: ["写作阶段可以先用文本字符统计估算整体篇幅。进入发布阶段后，再把标题、描述和摘要分别放入字符限制检查器，看是否需要压缩表达。", "如果团队有固定平台规则，可以把限制值作为内部发布规范，而不是每次依赖人工记忆。"]
      },
      {
        id: "limits",
        title: "注意限制",
        paragraphs: ["不同平台对中文、英文、表情、换行和链接的计算方式可能不同。本站工具适合快速参考，不能完全替代平台最终校验。", "遇到展示截断时，应优先在实际平台预览中确认，而不是只看本地统计结果。"]
      }
    ],
    faqs: [
      { question: "为什么工具统计和平台显示不完全一致？", answer: "平台可能按字节、字符、展示宽度或特殊规则计算，本站结果适合发布前快速参考。" },
      { question: "SEO 标题一定要卡在某个固定字数吗？", answer: "不一定。更重要的是关键信息靠前、表达清楚，并在实际搜索结果或页面中不过度截断。" }
    ],
    relatedTools: ["/tools/text-stats", "/tools/character-limit", "/tools/batch-replace", "/tools/case-converter"]
  },
  {
    slug: "keyword-list-cleanup-case-study",
    title: "示例复盘：关键词列表重复、大小写混乱时如何清理",
    description: "以示例场景复盘关键词列表中重复项、空行、大小写和分隔符混乱时的清理过程，演示如何组合文本去重、大小写转换和批量替换工具，把杂乱素材整理成可直接发布的词库，并给出发布前的核对要点；全部工具均在浏览器本地处理。清理完成的词库建议再用字符统计工具核对一遍长度与分隔符，确认无误后再进入投放或发布环节。",
    category: "productivity",
    article_type: "case-study",
    publishedAt: "2026-08-03",
    updatedAt: "2026-08-03",
    readingMinutes: 7,
    summary: "这是一个示例场景复盘：关键词列表混乱时，不应直接一次性替换和去重，而应先定义清理规则，再分步处理、抽样复核和保留原始备份。",
    sections: [
      {
        id: "context",
        title: "背景与初始现象",
        paragraphs: ["本文为示例场景，不代表真实客户数据。场景中，一份关键词列表来自表格、聊天记录和历史投放素材，混有重复行、空白行、大小写差异和不同分隔符。", "如果直接复制到广告后台或内容计划表，可能导致重复投放、分组混乱或后续报表难以汇总。"]
      },
      {
        id: "rules",
        title: "先定义清理规则",
        paragraphs: ["开始处理前，先决定是否统一大小写、是否保留原始顺序、是否删除空行、是否把中文逗号和英文逗号统一。没有规则就直接去重，容易把本应保留的差异误删。", "重要数据应先保存原始版本，并用少量样本验证清理规则。"]
      },
      {
        id: "process",
        title: "分步处理过程",
        paragraphs: ["第一步用批量替换统一分隔符和明显错误字符。第二步用大小写转换统一英文关键词风格。第三步用文本去重排序删除重复项和空白行。", "每一步完成后都记录行数变化，并抽查被合并的关键词。这样即使发现规则不合适，也能退回到上一阶段。"]
      },
      {
        id: "verification",
        title: "复核与交付",
        paragraphs: ["整理后的关键词列表应检查总行数、重复项、空行、异常符号和过短词。对于广告或 SEO 用途，还应确认分组逻辑是否仍然符合主题。", "最终交付时保留原始表、清理规则和处理后结果，比只交付一份最终列表更容易复盘。"]
      },
      {
        id: "lesson",
        title: "经验总结",
        paragraphs: ["文本清理的价值不只是删掉重复项，而是让后续使用者理解规则。规则越清楚，后续新增关键词时越不容易重新混乱。", "批量处理前的小样本验证，往往比事后人工找错更省时间。"]
      }
    ],
    faqs: [
      { question: "关键词去重后是否应该排序？", answer: "如果用于人工检查，排序有帮助；如果原始顺序代表优先级，则应保留顺序。" },
      { question: "大小写统一会不会改变含义？", answer: "部分品牌名、代码名或缩写可能区分大小写，统一前应先确认业务含义。" }
    ],
    relatedTools: ["/tools/text-dedupe-sort", "/tools/case-converter", "/tools/batch-replace", "/tools/text-stats"]
  },
  {
    slug: "site-check-report-reading-workflow",
    title: "网站综合诊断报告怎么看？从 DNS 到 SSL 的证据核对顺序",
    description: "以一次可复现的公开目标检测为例，说明网站综合诊断报告中的 DNS、IP、HTTP/HTTPS、SSL 和发现项应该如何按顺序阅读、逐项记录和交叉验证，帮助把一次检测变成可执行的排查清单；配套网站综合诊断工具可一键汇总多层证据。按文中给出的顺序逐块核对并截图留档，可以避免漏看关键证据，也便于事后复盘。",
    category: "network",
    article_type: "guide",
    publishedAt: "2026-08-28",
    updatedAt: "2026-08-28",
    readingMinutes: 8,
    summary: "网站综合诊断适合先建立全貌，但每个模块回答的问题不同。正确的阅读顺序是先记录检测时间和目标，再把 DNS 可达、HTTP 响应、证书状态和规则发现逐项对齐，不能只看最终的正常或异常标签。",
    sections: [
      {
        id: "record",
        title: "先保存一次可复核的检测记录",
        paragraphs: ["开始排查前，记录目标主机名、输入协议、检测时间、工具版本或报告版本，以及报告是否为 complete 还是 partial。相同域名在 CDN、DNS 缓存和证书续期后可能返回不同结果，没有时间点就无法比较前后变化。", "不要把报告里的 IP、证书指纹或响应头直接当成永久事实。它们是某个检测节点在某个时刻看到的公开结果，后续复查时应保留新的完整记录。"],
        bullets: ["目标域名和输入协议", "checkedAt、报告状态和耗时", "各模块状态与错误信息", "重点 finding 的证据原文"]
      },
      {
        id: "sequence",
        title: "按依赖关系阅读五个模块",
        paragraphs: ["先看 DNS 是否有 A 或 AAAA，再看 IP 是否为预期公开地址；DNS 没有结果时，后面的 HTTP 和 SSL 失败应作为后续影响理解。解析有结果后，再看 HTTP/HTTPS 是否返回状态码、是否发生过多跳转，最后核对 SSL 域名匹配、有效期和信任链。", "如果 HTTP 成功而 SSL 失败，说明不同检测路径可能使用了不同入口或结果已发生变化，应重新用同一域名和时间点复查，而不是简单合并两个结论。"],
        bullets: ["DNS：名称能否得到地址", "IP：地址范围和归属只是参考", "HTTP：请求是否得到响应", "SSL：HTTPS 握手和证书是否可信"]
      },
      {
        id: "findings",
        title: "如何处理规则发现",
        paragraphs: ["规则发现包含严重程度、证据、影响和建议。严重程度表示继续排查的优先级，不等于漏洞评级或业务损失金额。例如缺少 HSTS/CSP 通常是加固提醒，不能单凭缺失就断言存在可利用漏洞。", "先确认证据是否与目标和协议对应，再采取建议动作。对于 5xx、证书不匹配和解析无地址等问题，应优先保留原始响应、证书错误或 DNS 状态，方便交给运维复现。"],
        bullets: ["先核对证据，再看影响", "不要把 reminder 当成 confirmed vulnerability", "部分完成报告要区分失败模块", "建议动作完成后重新检测"]
      },
      {
        id: "verify",
        title: "用单项工具完成验证闭环",
        paragraphs: ["综合报告用于定位方向，单项工具用于补充细节：DNS 查询查看具体记录和 TTL，域名查询对照地址与 HTTP/SSL 摘要，HTTP Headers 查看完整跳转和响应头，SSL 证书检测查看 Subject、SAN 和证书链。", "修复后至少复查一次成功路径和原异常路径。例如修复证书后同时测试根域、www、IPv4/IPv6 或 CDN 入口，确认不是只修复了某一个节点。"],
        bullets: ["保留修复前报告", "使用对应单项工具核对细节", "修复后等待 TTL 或 CDN 缓存变化", "在原入口再次确认结果"]
      }
    ],
    faqs: [
      { question: "综合诊断显示 complete 就代表网站没有问题吗？", answer: "不代表。complete 只说明模块都返回了结果，仍需阅读 findings 和具体证据；正常结果也只覆盖本工具定义的检查范围。" },
      { question: "为什么同一个域名重复检测结果会变化？", answer: "DNS 缓存、CDN 节点、网络路径、服务器负载和证书部署都可能变化。应结合检测时间、目标入口和报告版本比较。" }
    ],
    relatedTools: ["/tools/site-check", "/tools/dns-lookup", "/tools/domain-lookup", "/tools/http-headers", "/tools/ssl-certificate"]
  },
  {
    slug: "dns-timeout-vs-no-data-troubleshooting",
    title: "DNS 查询超时和没有记录有什么区别？按状态与 TTL 排查",
    description: "区分 DNS 查询超时、域名没有记录、域名不存在和缓存未更新四类情况的成因与判断方法，给出使用批量 DNS 查询、核对 TTL、更换解析路径和多次复核的排障步骤，帮助判断问题出在解析配置还是查询链路；配套 DNS 查询工具可逐条核对记录。先按文中方法分清状态类型，再决定是修改解析配置还是排查网络链路，避免盲目等待或重复提交。",
    category: "network",
    article_type: "troubleshooting",
    publishedAt: "2026-08-28",
    updatedAt: "2026-08-28",
    readingMinutes: 7,
    summary: "DNS 查询超时不是没有记录的同义词。超时表示本次查询没有在限定时间内得到可用结果，而 no data 可能表示该记录类型确实没有记录。排查时必须保留状态、记录类型、查询时间和 TTL，而不能只看空列表。",
    sections: [
      {
        id: "states",
        title: "先区分四种结果状态",
        paragraphs: ["同一个域名查询 A、AAAA、TXT 或 MX 时，空结果可能来自不同原因。记录不存在通常只影响当前记录类型；域名不存在会影响多种类型；SERVFAIL 或超时则可能是解析器、权威服务器或网络路径暂时无法完成查询。", "工具显示空数组时，要同时查看 status、error、checkedAt 和是否 cached。没有记录和查询失败不能使用同一条修复建议。"],
        bullets: ["ok：返回了记录或明确的空结果", "no_data/empty：当前类型没有记录", "failed/error：查询过程失败", "timeout：超过本次查询时间限制"]
      },
      {
        id: "checks",
        title: "按记录类型和名称复核",
        paragraphs: ["先确认查询名称没有写错：网站地址通常先查 A、AAAA 或 CNAME，邮箱查 MX，验证和邮件策略查 TXT，DMARC 还要查 `_dmarc` 子域。查错类型时，空结果并不能说明 DNS 配置错误。", "批量查询可以同时看到多类记录，但不能替代对异常类型的单项复查。记录每次查询的类型、状态和返回值，避免把不同时间的结果混在一起。"],
        bullets: ["确认主域名与子域名", "确认记录类型和大小写无关的名称", "记录 status、error、checkedAt", "对异常类型单独重试"]
      },
      {
        id: "cache",
        title: "用 TTL 和多网络结果判断缓存",
        paragraphs: ["如果权威配置已经修改，但部分递归解析器仍返回旧值，通常要结合 TTL 和缓存时间判断。TTL 较短不保证所有客户端立即刷新，递归解析器、本地系统和浏览器仍可能有自己的缓存行为。", "如果多次查询都超时，或不同网络同时出现 SERVFAIL，应进一步检查权威 DNS、NS 委派和 DNSSEC，而不是只等待缓存。"],
        bullets: ["保存修改前后的 TTL", "至少在两个网络环境复查", "区分递归结果与权威结果", "持续失败时检查 NS/DNSSEC"]
      },
      {
        id: "verify",
        title: "修复后怎样确认恢复",
        paragraphs: ["修复记录或解析器问题后，先单项查询目标类型，再执行一次全部记录查询，确认 A/AAAA、CNAME、MX 或 TXT 的组合符合预期。网站问题还要继续用 HTTP 和 SSL 工具验证连接，不要以 DNS 恢复作为最终结论。", "如果目标是邮件或域名验证，还应在实际服务商后台完成验证，因为 TXT 能被查询到不代表策略语法或第三方校验一定通过。"],
        bullets: ["单项查询目标记录", "批量查询确认整体关系", "等待合理 TTL 后再次复核", "继续验证实际 HTTP/邮件业务"]
      }
    ],
    faqs: [
      { question: "DNS 查询为空一定表示没有记录吗？", answer: "不一定。还要看记录类型、域名是否存在、查询状态和错误信息；超时或服务失败不能等同于 no data。" },
      { question: "TTL 到期后为什么还看到旧记录？", answer: "递归解析器、本地网络和应用仍可能存在缓存，也可能是权威服务器或委派配置未按预期更新。" }
    ],
    relatedTools: ["/tools/dns-lookup", "/tools/domain-lookup", "/tools/site-check", "/tools/http-headers"]
  },
  {
    slug: "ssl-certificate-chain-untrusted-troubleshooting",
    title: "SSL 证书有效但证书链不受信任怎么办？",
    description: "解释证书有效期、域名匹配与证书链信任三者的区别，说明「证书没过期却提示不受信任」的常见成因，提供从授权错误信息、链完整性检查到 CDN 与源站部署位置的验证步骤；配套 SSL 证书检测工具可查看完整证书链与信任状态。文中步骤均可用在线 SSL 证书检测工具完成验证，核对新证书部署后是否生效。",
    category: "network",
    article_type: "troubleshooting",
    publishedAt: "2026-08-28",
    updatedAt: "2026-08-28",
    readingMinutes: 7,
    summary: "证书没有过期且覆盖当前域名，并不等于所有客户端都能建立信任。中间证书缺失、部署了错误链或不同入口使用不同证书，都可能导致证书链不受信任。",
    sections: [
      {
        id: "separate",
        title: "先把三个判断拆开",
        paragraphs: ["SSL 检查至少包含 validNow、domainMatches 和 authorized 三个不同判断。validNow 只看当前时间是否落在证书有效期内，domainMatches 看 CN/SAN 是否覆盖访问域名，authorized 则看 TLS 客户端能否验证信任链。", "三个结果中任何一个失败，都可能让浏览器或 API 客户端拒绝连接，但修复方向不同。不要只看到有效期正常就关闭证书告警。"],
        bullets: ["有效期：证书是否在时间范围内", "域名：证书是否覆盖访问名称", "信任链：客户端能否验证签发链", "入口：CDN、负载均衡和源站可能不同"]
      },
      {
        id: "evidence",
        title: "记录授权错误和证书链证据",
        paragraphs: ["复查时保留 hostname、issuer、validTo、authorizationError、chain 长度和检测时间。授权错误比“证书不可信”更有排查价值，可能指向 unable to verify、链不完整或服务端返回了错误中间证书。", "如果根域和 www、IPv4 和 IPv6 或不同 CDN 节点结果不同，应分别记录入口。单次检测只能代表本次握手看到的链，不能自动覆盖所有节点。"],
        bullets: ["复制 authorizationError", "记录证书 issuer 和有效期", "记录 chain 层数及每级颁发者", "区分访问入口和解析地址"]
      },
      {
        id: "fix",
        title: "按部署层级修复证书链",
        paragraphs: ["常见修复是把服务器配置从仅站点证书改为包含正确中间证书的完整链文件，并确认私钥与站点证书匹配。使用 CDN 或负载均衡时，还要在实际终止 TLS 的那一层更新证书，不能只更新源站。", "不要把任意下载的中间证书拼到链中。应从签发机构取得与当前证书对应的链，并核对证书主体、颁发者和环境配置。"],
        bullets: ["确认 TLS 终止位置", "部署与当前证书匹配的完整链", "检查根域和 www 入口", "避免混用旧证书和旧中间证书"]
      },
      {
        id: "verify",
        title: "用多客户端和单项工具验证",
        paragraphs: ["部署后先用 SSL 证书检测确认 authorized、domainMatches 和 chain，再用 HTTP Headers 检查 HTTPS 是否能返回响应。随后至少用浏览器和实际业务客户端测试，因为不同客户端的信任库和错误处理可能不同。", "验证通过后保留修复前后的 authorizationError、chain 长度和检测时间。证书续期或 CDN 切换后，应重复检查所有公开入口。"],
        bullets: ["重新检查 authorized", "确认域名匹配和链层级", "检查 HTTPS HTTP 响应", "用实际浏览器/API 客户端复测"]
      }
    ],
    faqs: [
      { question: "证书未过期为什么浏览器仍提示不安全？", answer: "可能是域名不匹配、证书链不完整、混合内容、客户端时间错误或不同入口部署了不同证书。" },
      { question: "更新源站证书后 CDN 仍报错怎么办？", answer: "先确认 CDN 是否在终止 TLS，以及它是否需要单独上传证书和完整中间链；用户看到的是实际终止 TLS 的入口。" }
    ],
    relatedTools: ["/tools/ssl-certificate", "/tools/http-headers", "/tools/domain-lookup", "/tools/dns-lookup"]
  },
  {
    slug: "website-unreachable-layered-diagnostic-workflow",
    title: "网站打不开怎么分层排查？从 DNS、端口到 HTTPS 响应",
    description: "提供一条可复现的网站不可访问排查流程，按 DNS 解析、IP 连通、HTTP/HTTPS 状态、SSL 证书和应用响应分层记录证据，说明每层的判断依据与常见结论，避免把不同层级的故障混在一起；配套综合诊断工具可按同样分层输出检查结果。每层都给出判断依据与对应的在线工具入口，按顺序执行即可收敛问题。",
    category: "network",
    article_type: "guide",
    publishedAt: "2026-08-28",
    updatedAt: "2026-08-28",
    readingMinutes: 8,
    summary: "网站打不开不是一个单一故障类型。应先确认 DNS 是否返回预期地址，再区分 TCP/TLS 连接失败、HTTP 状态错误、过多重定向和应用返回异常；每一步都有不同证据和修复责任人。",
    sections: [
      {
        id: "symptoms",
        title: "先记录现象而不是直接改配置",
        paragraphs: ["记录完整 URL、访问时间、浏览器错误、是否只有某个网络失败、根域与 www 是否一致，以及是否经过 CDN。‘打不开’可能对应 NXDOMAIN、连接超时、证书警告、403、5xx 或页面加载后接口失败。", "先保存现象和原始结果，再进行配置修改。否则修复后无法判断究竟是哪一层发生变化。"],
        bullets: ["完整 URL 和协议", "失败时间与网络环境", "浏览器或客户端错误文本", "根域、www、IPv4/IPv6 是否都受影响"]
      },
      {
        id: "layers",
        title: "按四层证据逐步缩小范围",
        paragraphs: ["第一层是 DNS：确认 A、AAAA 或 CNAME 是否有结果且指向预期。第二层是连接与 TLS：确认标准端口能建立 HTTPS，证书域名和信任链正常。第三层是 HTTP：查看状态码、重定向、最终 URL 和响应头。第四层是应用：如果 HTTP 返回 2xx，仍需检查页面脚本、接口、鉴权和业务日志。", "综合诊断可以快速给出模块结果，但每层异常应回到对应单项工具和服务器日志核对。"],
        bullets: ["DNS 地址结果", "TLS 握手和证书链", "HTTP 状态与跳转", "页面和应用自身响应"]
      },
      {
        id: "decision",
        title: "用结果组合判断下一步",
        paragraphs: ["没有 A/AAAA 时，优先查域名和 DNS；有地址但 HTTP 与 SSL 都失败时，检查端口、防火墙、监听和 CDN；SSL 失败而 HTTP 有响应时，检查 HTTPS 终止层和证书；HTTP 返回 4xx/5xx 时，转向 WAF、鉴权、反代和应用日志。", "不要因为某一层正常就跳过其他层。例如 DNS 正常不代表端口开放，证书有效也不代表应用返回 200。"],
        bullets: ["无地址 → DNS/委派", "有地址无连接 → 端口/防火墙", "TLS 失败 → 证书/终止层", "HTTP 错误 → 代理/WAF/应用"]
      },
      {
        id: "verify",
        title: "修复后按原现象回归",
        paragraphs: ["修复后使用同一个 URL、相近时间和原网络环境复测，再补充另一个网络环境或 IPv6/IPv4 路径。对跳转问题，记录每一次 location 和最终 URL；对证书问题，记录 SAN、授权状态和链；对 HTTP 问题，保存状态码和关键响应头。", "如果综合报告为 partial，不要把未完成模块当成正常。应先重试失败模块，再确认完整报告和单项结果是否一致。"],
        bullets: ["复用原始 URL 和环境", "保留修复前后证据", "验证根域和 www", "确认 partial 模块已补测"]
      }
    ],
    faqs: [
      { question: "DNS 正常但网站仍打不开，下一步查什么？", answer: "继续查 HTTP/HTTPS 连接、标准端口、SSL 证书、重定向、CDN/反向代理和应用响应；DNS 只证明名称解析有结果。" },
      { question: "HTTP 返回 200 就代表网站完全正常吗？", answer: "不代表。还要检查页面内容、脚本、接口、登录状态和业务日志；200 只说明本次请求得到了成功响应。" }
    ],
    relatedTools: ["/tools/site-check", "/tools/dns-lookup", "/tools/http-headers", "/tools/ssl-certificate", "/tools/domain-lookup"]
  }
];

// 定时发布：allArticles 含预排文章，用于构建全部详情页与校验内容；
// articles 只保留已到发布日期的文章，列表页、首页推荐、sitemap 与路由都以它为准。
const allArticles = [...authoredArticles, ...scheduledArticles, ...whoisArticles];

for (const article of allArticles) {
  article.sections.push(...(articleExpansions[article.slug] || []));
}

const SITE_TIME_ZONE = "Asia/Shanghai";

function getSiteToday(now = new Date()) {
  // en-CA 的日期格式是 YYYY-MM-DD，可直接与 publishedAt 做字符串比较。
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SITE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(now);
}

function isArticleLive(article, now = new Date()) {
  return Boolean(article.publishedAt) && article.publishedAt <= getSiteToday(now);
}

const articles = allArticles.filter((article) => isArticleLive(article));

function getArticleBySlug(slug) {
  return articles.find((article) => article.slug === slug) || null;
}

function getArticlesForTool(toolPath, limit = 3) {
  const preferredSlugs = toolArticleSelections[toolPath] || [];
  const preferred = preferredSlugs
    .map((slug) => getArticleBySlug(slug))
    .filter((article) => article?.relatedTools.includes(toolPath));
  const remaining = articles.filter((article) => article.relatedTools.includes(toolPath) && !preferredSlugs.includes(article.slug));
  return [...preferred, ...remaining].slice(0, limit);
}

function getCategoryById(categoryId) {
  return articleCategories.find((category) => category.id === categoryId) || null;
}

module.exports = {
  articleCategories,
  toolCatalog,
  toolArticleSelections,
  articleReviewLinks,
  articles,
  allArticles,
  isArticleLive,
  getSiteToday,
  getArticleBySlug,
  getArticlesForTool,
  getCategoryById
};
