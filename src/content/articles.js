const { articleExpansions } = require("./articleExpansions");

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

const articles = [
  {
    slug: "json-format-error-guide",
    title: "JSON 格式化报错怎么办？常见原因与排查方法",
    description: "整理 JSON 格式化失败时最常见的引号、逗号、转义和数据类型问题，并给出逐步排查方法。",
    category: "development",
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
    description: "解释秒级与毫秒级 Unix 时间戳的区别、识别方法、换算规则以及常见时区误区。",
    category: "productivity",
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
    description: "说明 Base64 中文乱码与字符编码的关系，并提供 UTF-8、字节流和浏览器处理的排查思路。",
    category: "development",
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
    description: "介绍 JWT 三段结构、常见声明、解码与验签区别，以及调试 Token 时的安全注意事项。",
    category: "development",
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
    description: "梳理常见 DNS 记录的用途、查询方法和配置排查重点，帮助理解域名解析结果。",
    category: "network",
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
    description: "解释 utm_source、utm_medium、utm_campaign 等参数，并提供可持续维护的推广链接命名规则。",
    category: "operation",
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
    description: "通过常见示例解释五字段 Cron 表达式，并说明星期、月份和服务器时区等易错点。",
    category: "development",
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
    description: "介绍按行去重、空白清理、大小写处理和排序策略，适用于名单、关键词与日志片段。",
    category: "productivity",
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
  }
];

for (const article of articles) {
  article.sections.push(...(articleExpansions[article.slug] || []));
}

function getArticleBySlug(slug) {
  return articles.find((article) => article.slug === slug) || null;
}

function getArticlesForTool(toolPath, limit = 3) {
  return articles.filter((article) => article.relatedTools.includes(toolPath)).slice(0, limit);
}

function getCategoryById(categoryId) {
  return articleCategories.find((category) => category.id === categoryId) || null;
}

module.exports = {
  articleCategories,
  toolCatalog,
  articles,
  getArticleBySlug,
  getArticlesForTool,
  getCategoryById
};
