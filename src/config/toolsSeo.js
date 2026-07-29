const TOOL_CATEGORIES = [
  {
    slug: "network",
    label: "网络查询",
    title: "网络查询工具 - IP、DNS、HTTP、SSL 与 CIDR | {{SITE_NAME}}",
    description: "免费网络查询工具集合，集中提供 IP 归属地、域名解析、DNS 记录、HTTP 响应头、状态码、SSL 证书和 CIDR 子网计算。无需注册即可核对网络地址、解析结果、HTTPS 配置与常见连接问题，适合网站运维、开发调试和日常网络排障。",
    h1: "网络查询工具",
    summary: "集中查询公网 IP、域名、DNS、HTTP 响应、SSL 证书和 IPv4 子网信息，适合排查网络与站点配置。",
    icon: "NET"
  },
  {
    slug: "developer",
    label: "开发调试",
    title: "开发调试工具 - JSON、URL、JWT 与常用编码解析 | {{SITE_NAME}}",
    description: "免费开发调试工具集合，覆盖代码格式化、JSON、URL、Base64、时间戳、UUID、哈希、正则、JWT 和 Cron。",
    h1: "开发调试工具",
    summary: "快速格式化、解析、编码、解码和调试常见开发数据。",
    icon: "DEV"
  },
  {
    slug: "marketing",
    label: "营销工具",
    title: "营销工具 - UTM 链接、关键词分组与小红书封面 | {{SITE_NAME}}",
    description: "免费营销效率工具集合，支持 UTM 链接生成、UTM 参数提取、关键词分组和小红书封面制作。",
    h1: "营销工具",
    summary: "发布或复盘前整理推广链接、跟踪参数和关键词词库。",
    icon: "MKT"
  },
  {
    slug: "text",
    label: "文本处理",
    title: "文本处理工具 - 字符统计、去重排序与批量替换 | {{SITE_NAME}}",
    description: "免费文本处理工具集合，支持字符统计、文本去重排序、字符限制检查、批量替换和大小写转换。",
    h1: "文本处理工具",
    summary: "清理、统计、转换和标准化文本，适合内容整理与数据准备。",
    icon: "TXT"
  },
  {
    slug: "converter",
    label: "转换工具",
    title: "转换工具 - 货币、时区、颜色与 URL 编码转换 | {{SITE_NAME}}",
    description: "免费转换工具集合，支持货币、时区、颜色和 URL 编码解码等常用格式换算。",
    h1: "转换工具",
    summary: "快速换算常见数值和格式，结果清晰并可直接复制。",
    icon: "CVT"
  },
  {
    slug: "productivity",
    label: "效率工具",
    title: "效率工具 - 二维码、密码、MBTI 与跑步配速 | {{SITE_NAME}}",
    description: "免费效率工具集合，支持二维码生成、随机密码生成、MBTI 测试和跑步配速计算。",
    h1: "效率工具",
    summary: "生成实用结果，完成日常查询、小计算和轻量任务。",
    icon: "PRO"
  }
];

const TOOLS_INDEX_SEO = {
  slug: "",
  route: "/tools",
  label: "全部工具",
  title: "全部在线工具 - 免费网页工具集合 | {{SITE_NAME}}",
  description: "浏览免费的在线工具集合，覆盖网络查询、开发调试、营销效率、文本处理、格式转换和日常实用任务。",
  h1: "全部在线工具",
  summary: "按任务分类整理完整的免费在线工具，支持浏览器本地处理和必要的服务器查询。"
};

const ARTICLE_BY_TOPIC = {
  javascriptFormatter: ["javascript-formatting-guide"],
  cssFormatter: ["css-formatting-guide"],
  htmlFormatter: ["html-formatting-guide"],
  sqlFormatter: ["sql-formatting-guide"],
  json: ["json-format-error-guide"],
  timestamp: ["unix-timestamp-10-vs-13"],
  base64: ["base64-chinese-garbled-text"],
  jwt: ["jwt-three-parts-explained"],
  dns: ["dns-record-types-guide"],
  ip: ["ip-address-lookup-results-guide", "public-ip-vs-private-ip", "dns-record-types-guide"],
  domain: ["domain-ip-lookup-troubleshooting-guide", "domain-resolves-but-site-unreachable", "dns-record-types-guide"],
  utm: ["utm-parameters-guide"],
  cron: ["cron-expression-examples"],
  text: ["text-deduplicate-sort-guide"],
  regex: ["common-regex-examples-guide"],
  identifier: ["uuid-vs-hash-identifiers"],
  password: ["password-length-and-strength"],
  qr: ["qr-code-not-scanning"]
};

const TOOL_OVERRIDES = {
  "ip-lookup": {
    page: "ip.html"
  },
  "javascript-formatter": {
    page: "code-formatter.html",
    faq: [
      { question: "JavaScript 格式化会执行代码吗？", answer: "不会。工具只解析并重新排版代码，不会运行输入的 JavaScript。" },
      { question: "JavaScript 语法错误如何定位？", answer: "页面会显示解析器返回的行号、列号和原因，并选中对应输入行，原始代码不会被覆盖。" }
    ],
    formatter: {
      language: "javascript",
      label: "JavaScript",
      fileExtension: "js",
      sample: "const greet=(name)=>{console.log(`Hello, ${name}!`);return {name,active:true};};greet('ToolsBar');"
    }
  },
  "css-formatter": {
    page: "code-formatter.html",
    faq: [
      { question: "CSS 格式化会改变样式效果吗？", answer: "正常情况下只调整空格、缩进和换行，不会主动改变选择器或声明含义。" },
      { question: "CSS 格式化支持媒体查询和嵌套规则吗？", answer: "支持常见 CSS 语法、媒体查询和现代规则；语法不完整时会显示错误位置和原因。" }
    ],
    formatter: {
      language: "css",
      label: "CSS",
      fileExtension: "css",
      sample: ".tool-card{display:grid;grid-template-columns:1fr auto;padding:16px;color:#1f2937;background:#fff}.tool-card:hover{transform:translateY(-2px)}"
    }
  },
  "html-formatter": {
    page: "code-formatter.html",
    faq: [
      { question: "HTML 格式化会删除标签吗？", answer: "不会主动删除有效标签，主要整理标签层级、属性和内嵌代码的缩进与换行。" },
      { question: "HTML 中的 script 和 style 会一起格式化吗？", answer: "会。页面会加载相应解析插件，对常见内嵌 JavaScript 和 CSS 进行排版。" }
    ],
    formatter: {
      language: "html",
      label: "HTML",
      fileExtension: "html",
      sample: "<main><section class=\"tool-card\"><h1>ToolsBar</h1><p>浏览器本地代码格式化</p><button type=\"button\">开始</button></section></main>"
    }
  },
  "sql-formatter": {
    page: "code-formatter.html",
    faq: [
      { question: "SQL 格式化支持哪些数据库方言？", answer: "页面支持标准 SQL、MySQL、PostgreSQL、SQLite、SQL Server 和 BigQuery 等常见方言。" },
      { question: "SQL 格式化会连接数据库或执行查询吗？", answer: "不会。SQL 仅在浏览器本地重新排版，不连接数据库，也不会执行任何语句。" }
    ],
    formatter: {
      language: "sql",
      label: "SQL",
      fileExtension: "sql",
      sample: "select u.id,u.name,count(o.id) as order_count from users u left join orders o on o.user_id=u.id where u.active=1 group by u.id,u.name order by order_count desc;"
    }
  }
};

const COMMON_FAQS = [
  {
    question: (name) => `${name}是否免费？`,
    answer: (name) => `是的，${name}目前可以免费使用。`
  },
  {
    question: (name) => `使用${name}需要注册账号吗？`,
    answer: () => "不需要。正常使用无需注册或登录账号。"
  },
  {
    question: (name) => `手机上可以使用${name}吗？`,
    answer: (name) => `可以。${name}支持现代移动浏览器，大段内容通常在电脑上处理更方便。`
  }
];

const LOCALIZED_TOOL_COPY = {
  "ip-lookup": {
    name: "IP 归属地查询",
    h1: "IP 归属地查询",
    description: "免费 IP 归属地查询工具，支持 IPv4 和 IPv6 格式识别，可查询公网 IP 对应的国家、省份、城市、区县、运营商与参考位置，并查看当前公网 IP。适合网络故障排查、访问来源判断和代理线路核对；归属地结果仅供参考，不能用于精确定位。",
    keywords: ["IP 查询", "IP 归属地", "公网 IP", "运营商查询"],
    howTo: ["输入 IPv4 或 IPv6 地址。", "点击查询并查看返回的地区、城市和运营商。", "复制结果用于排查网络或记录参考信息。"]
  },
  "domain-lookup": {
    name: "域名查询",
    h1: "域名查询工具",
    description: "免费域名查询工具，可解析域名的 IPv4、IPv6 与 CNAME 记录，并展示相关 IP 的归属地和运营商参考信息。适合检查 DNS 是否生效、域名是否指向预期服务器，以及排查更换主机、CDN 或解析配置后出现的网站访问问题。",
    keywords: ["域名查询", "域名解析", "CNAME 查询", "IP 解析"],
    howTo: ["输入需要查询的域名。", "查看解析得到的 IPv4、IPv6 和 CNAME 记录。", "对照结果检查 DNS、主机和访问配置。"]
  },
  "dns-lookup": {
    name: "DNS 查询",
    h1: "DNS 查询工具",
    description: "查询 A、AAAA、CNAME、MX、TXT、NS 和 SOA 等常见 DNS 记录。",
    keywords: ["DNS 查询", "DNS 记录", "MX 查询", "TXT 查询"],
    howTo: ["输入域名。", "选择需要查询的 DNS 记录类型。", "查看返回记录，并在解析未生效时稍后重试。"]
  },
  "postcode-lookup": {
    name: "邮政编码查询",
    h1: "邮政编码查询工具",
    description: "免费邮政编码查询工具，支持输入 6 位邮编反查对应省、市、区县，也可按省市区县关键词查找常用邮编。结果适合填写地址、快递和资料表单前快速核对；行政区划及邮编可能调整，重要寄递信息请再以当地邮政机构公布内容为准。",
    keywords: ["邮政编码查询", "邮编查询", "地区邮编", "邮编参考"],
    howTo: ["输入邮政编码或地区关键词。", "查看匹配的地区和邮编信息。", "将结果作为填写地址、表单或配送资料的参考。"]
  },
  "json-format": {
    name: "JSON 格式化",
    h1: "JSON 格式化工具",
    description: "格式化、压缩并校验 JSON 文本，适合接口调试和数据清理。",
    keywords: ["JSON 格式化", "JSON 校验", "JSON 压缩", "接口调试"],
    howTo: ["粘贴 JSON 文本。", "选择格式化、压缩或校验。", "复制处理后的结果，或根据错误提示定位问题。"]
  },
  "json-to-csv": {
    name: "JSON 转 CSV",
    h1: "JSON 转 CSV 工具",
    description: "把 JSON 对象数组转换成 CSV 表格文本，方便粘贴到表格或报表中。",
    keywords: ["JSON 转 CSV", "CSV 转换", "表格转换", "数据整理"],
    howTo: ["粘贴 JSON 对象数组。", "点击转换生成 CSV。", "复制表格文本到电子表格或文件中。"]
  },
  "url-parser": {
    name: "URL 解析器",
    h1: "URL 解析器",
    description: "拆解 URL 的协议、域名、路径、查询参数和锚点片段。",
    keywords: ["URL 解析", "链接解析", "查询参数", "网址结构"],
    howTo: ["粘贴完整 URL。", "点击解析并查看各组成部分。", "复制需要的查询参数或链接结构信息。"]
  },
  "base64": {
    name: "Base64 编码解码",
    h1: "Base64 编码解码工具",
    description: "编码和解码 Base64 文本，支持 UTF-8 内容和常见 Base64URL 数据。",
    keywords: ["Base64 编码", "Base64 解码", "文本编码", "Base64 转换"],
    howTo: ["粘贴文本或 Base64 数据。", "选择编码或解码。", "复制转换后的结果。"]
  },
  "timestamp": {
    name: "时间戳转换",
    h1: "时间戳转换工具",
    description: "在 Unix 时间戳、可读日期、本地时间和 UTC 时间之间快速互转。",
    keywords: ["时间戳转换", "Unix 时间", "UTC 转换", "日期转换"],
    howTo: ["输入时间戳或日期。", "在秒、毫秒、本地时间和 UTC 之间转换。", "复制日志、接口或排期需要的标准化时间。"]
  },
  "uuid-generator": {
    name: "UUID 生成器",
    h1: "UUID 生成器",
    description: "批量生成 UUID，并可按需要切换大小写和连字符格式。",
    keywords: ["UUID 生成", "GUID 生成", "唯一标识符", "批量 UUID"],
    howTo: ["选择需要生成的数量。", "设置大小写和连字符选项。", "复制生成的 UUID 用于测试数据或配置。"]
  },
  "hash-generator": {
    name: "哈希生成",
    h1: "哈希生成工具",
    description: "为文本生成 MD5、SHA 等常见哈希摘要，便于快速对比和记录。",
    keywords: ["哈希生成", "MD5", "SHA256", "摘要计算"],
    howTo: ["粘贴源文本。", "选择或查看需要的哈希算法结果。", "复制摘要用于对比、校验或文档记录。"]
  },
  "regex-tester": {
    name: "正则测试器",
    h1: "正则表达式测试器",
    description: "用样本文本测试正则表达式，查看匹配结果、位置和捕获组。",
    keywords: ["正则测试", "正则表达式", "匹配测试", "捕获组"],
    howTo: ["输入正则表达式。", "粘贴样本文本。", "运行匹配并查看命中内容和捕获组。"]
  },
  "jwt-parser": {
    name: "JWT 解析器",
    h1: "JWT 解析器",
    description: "本地解码 JWT Header 和 Payload，辅助认证调试和声明检查。",
    keywords: ["JWT 解析", "Token 解码", "认证调试", "Payload 查看"],
    howTo: ["粘贴 JWT Token。", "解码 Header 和 Payload。", "检查声明、过期时间和调试所需字段。"]
  },
  "cron-parser": {
    name: "Cron 解析器",
    h1: "Cron 表达式解析器",
    description: "解析 Cron 表达式并预览接下来的执行时间。",
    keywords: ["Cron 解析", "定时任务", "Crontab", "执行时间"],
    howTo: ["输入 Cron 表达式。", "解析各字段含义。", "查看后续执行时间，用于核对排期。"]
  },
  "utm-builder": {
    name: "UTM 链接生成器",
    h1: "UTM 链接生成器",
    description: "生成包含来源、媒介、活动、内容和关键词参数的推广链接。",
    keywords: ["UTM 生成", "推广链接", "Campaign URL", "广告追踪"],
    howTo: ["输入落地页 URL。", "填写 UTM 来源、媒介和活动等字段。", "生成并复制推广链接。"]
  },
  "utm-analyzer": {
    name: "UTM 参数提取",
    h1: "UTM 参数提取器",
    description: "从一个或多个推广链接中提取并对比 UTM 参数。",
    keywords: ["UTM 参数", "UTM 提取", "推广链接检查", "广告链接分析"],
    howTo: ["粘贴推广链接列表。", "提取各链接的 UTM 字段。", "检查缺失或命名不一致的参数。"]
  },
  "keyword-grouper": {
    name: "关键词分组",
    h1: "关键词分组工具",
    description: "按规则整理关键词列表，适合 SEO、广告和内容规划。",
    keywords: ["关键词分组", "词库整理", "SEO 关键词", "广告词"],
    howTo: ["粘贴关键词列表。", "设置分组规则或分隔方式。", "复制整理后的关键词分组结果。"]
  },
  "xiaohongshu-cover": {
    name: "小红书封面生成器",
    h1: "小红书封面生成器",
    description: "在线制作 3:4 小红书图文封面，支持选择模板、编辑标题标签、调整颜色字号、上传背景图片并导出高清 PNG。所有内容均在浏览器本地处理。",
    keywords: ["小红书封面生成器", "小红书封面制作", "小红书图文封面", "3:4 封面", "小红书模板"],
    howTo: ["选择一个适合笔记风格的封面模板。", "填写主标题、副标题和顶部标签，并调整颜色与字号。", "按需上传背景图片，预览后下载 PNG 封面。"]
  },
  "text-stats": {
    name: "文本字符统计",
    h1: "文本字符统计工具",
    description: "统计字符数、字数、行数等文本长度指标。",
    keywords: ["字符统计", "字数统计", "文本统计", "行数统计"],
    howTo: ["粘贴文本。", "查看字符数、字数和行数。", "将统计结果用于编辑、发布或篇幅检查。"]
  },
  "text-dedupe-sort": {
    name: "文本去重排序",
    h1: "文本去重排序工具",
    description: "按行去重、清理空行并排序文本列表。",
    keywords: ["文本去重", "去重排序", "删除重复行", "文本清理"],
    howTo: ["粘贴按行排列的文本。", "选择去重、清理和排序选项。", "复制处理后的文本结果。"]
  },
  "character-limit": {
    name: "字符限制检查",
    h1: "字符限制检查器",
    description: "检查标题、描述和正文是否符合常见字符长度限制。",
    keywords: ["字符限制", "标题字数", "描述字数", "篇幅检查"],
    howTo: ["输入标题、描述或正文。", "运行字符限制检查。", "根据剩余或超限提示调整文案。"]
  },
  "batch-replace": {
    name: "文本批量替换",
    h1: "文本批量替换工具",
    description: "用多条查找替换规则批量清理文案、链接和结构化文本。",
    keywords: ["批量替换", "查找替换", "文本清理", "文案替换"],
    howTo: ["粘贴原始文本。", "添加多条替换规则。", "执行替换并复制清理后的结果。"]
  },
  "case-converter": {
    name: "大小写转换",
    h1: "大小写转换工具",
    description: "在 camelCase、PascalCase、snake_case、kebab-case、大小写等格式之间转换。",
    keywords: ["大小写转换", "驼峰命名", "下划线命名", "短横线命名"],
    howTo: ["粘贴单词或标识符。", "选择目标命名格式。", "复制转换后的结果。"]
  },
  "currency-converter": {
    name: "货币换算",
    h1: "货币换算工具",
    description: "在常见币种之间快速换算，提供清晰的金额换算参考。",
    keywords: ["货币换算", "汇率换算", "币种转换", "金额换算"],
    howTo: ["输入金额。", "选择来源币种和目标币种。", "计算并查看换算结果。"]
  },
  "timezone-converter": {
    name: "时区换算器",
    h1: "时区换算器",
    description: "在常见时区之间转换日期和时间，适合排期、会议和日志核对。",
    keywords: ["时区换算", "世界时间", "UTC 转换", "时差计算"],
    howTo: ["输入日期和时间。", "选择来源时区和目标时区。", "复制换算后的时间用于排期或沟通。"]
  },
  "color-converter": {
    name: "颜色转换",
    h1: "颜色转换工具",
    description: "在 HEX、RGB 和 HSL 等常见颜色格式之间转换。",
    keywords: ["颜色转换", "HEX 转 RGB", "HSL 转换", "CSS 颜色"],
    howTo: ["输入 HEX、RGB 或 HSL 颜色值。", "转换为其他常见格式。", "复制 CSS 或设计标注需要的颜色值。"]
  },
  "url-encode": {
    name: "URL 编码解码",
    h1: "URL 编码解码工具",
    description: "编码和解码 URL 组件、查询字符串和链接片段。",
    keywords: ["URL 编码", "URL 解码", "百分号编码", "链接编码"],
    howTo: ["粘贴文本或 URL 片段。", "选择编码或解码。", "复制转换后的结果。"]
  },
  "qr-generator": {
    name: "二维码生成器",
    h1: "二维码生成器",
    description: "把文本或 URL 生成二维码，方便分享和快速访问。",
    keywords: ["二维码生成", "QR Code", "链接二维码", "文本二维码"],
    howTo: ["输入 URL 或文本。", "生成二维码。", "下载或复制结果用于分享。"]
  },
  "password-generator": {
    name: "随机密码生成器",
    h1: "随机密码生成器",
    description: "按长度和字符选项生成随机密码，适合临时凭据和账号安全。",
    keywords: ["密码生成", "随机密码", "强密码", "临时密码"],
    howTo: ["选择长度和字符类型。", "生成随机密码。", "复制合适的密码用于临时或账号场景。"]
  },
  "mbti-test": {
    name: "MBTI 性格类型测试",
    h1: "MBTI 性格类型测试",
    description: "免费在线 MBTI 性格类型测试，通过 44 道原创情境题了解 E/I、S/N、T/F、J/P 四个维度的偏好，完成后查看类型说明、维度得分与倾向强弱。答题和计分均在浏览器本地完成，无需注册；测试结果用于自我观察和交流参考，不替代专业心理评估。",
    keywords: ["MBTI 测试", "性格测试", "16 型人格", "人格类型"],
    howTo: ["完成全部题目。", "提交测试。", "查看类型摘要和维度得分。"]
  },
  "running-pace-calculator": {
    name: "跑步配速计算器",
    h1: "跑步配速计算器",
    description: "计算配速、速度、用时和距离，适合常见跑步训练与比赛场景。",
    keywords: ["跑步配速", "配速计算", "马拉松配速", "速度换算"],
    howTo: ["输入距离、用时、配速或速度。", "选择计算模式。", "复制估算的配速、速度和分段时间。"]
  }
};

const ALL_TOOL_DEFINITIONS = [
  tool("ip-lookup", "IP Lookup", "IP 归属地查询", "network", "Find the region, city, ISP, and reference location for a public IP address.", ["ip lookup", "ip address lookup", "ip location", "IP 查询"], ["Enter an IPv4 or IPv6 address.", "Run the lookup and review the returned region and ISP.", "Copy or compare the result for troubleshooting."], ["domain-lookup", "dns-lookup", "cidr-calculator", "ssl-certificate"], ARTICLE_BY_TOPIC.ip),
  tool("domain-lookup", "Domain Lookup", "域名查询", "network", "Resolve a domain name to IPv4, IPv6, CNAME, and related IP location details.", ["domain lookup", "domain resolver", "CNAME lookup", "域名查询"], ["Enter a domain name.", "Check resolved IPv4, IPv6, and CNAME records.", "Use the result to compare DNS and hosting behavior."], ["dns-lookup", "http-headers", "ssl-certificate", "ip-lookup"], ARTICLE_BY_TOPIC.domain),
  tool("dns-lookup", "DNS Lookup", "DNS 查询", "network", "Query common DNS record types including A, AAAA, CNAME, MX, TXT, NS, and SOA.", ["dns lookup", "DNS records", "MX lookup", "TXT lookup"], ["Enter a domain name.", "Choose the DNS record type.", "Review returned records and retry after DNS propagation if needed."], ["domain-lookup", "http-headers", "ssl-certificate", "ip-lookup"], ARTICLE_BY_TOPIC.dns),
  tool("postcode-lookup", "Postcode Lookup", "邮政编码查询", "network", "Search common postcode and area references by code or location keyword.", ["postcode lookup", "zip lookup", "postal code", "邮编查询"], ["Enter a postcode or area keyword.", "Review matching locations.", "Use the result as a quick reference before shipping or forms."], ["timezone-converter", "currency-converter", "running-pace-calculator"]),
  tool("http-headers", "HTTP Headers 查看器", "HTTP Headers 查看器", "network", "检测公开网页的状态码、最终 URL、重定向、响应时间和分类响应头，并检查常见安全响应头。", ["HTTP Headers", "响应头检测", "安全响应头", "网站状态检测"], ["输入完整的公开 HTTP 或 HTTPS URL。", "开始检测并查看状态、重定向、安全检查和分类响应头。", "按需复制 JSON 或纯文本结果用于排查。"], ["ssl-certificate", "http-status-code", "dns-lookup", "domain-lookup", "ip-lookup"]),
  tool("http-status-code", "HTTP 状态码查询", "HTTP 状态码查询", "network", "本地查询常见 HTTP 状态码的含义、常见原因和处理建议，覆盖重定向、客户端错误和服务器错误。", ["HTTP 状态码", "404 查询", "502 错误", "HTTP status code"], ["输入三位 HTTP 状态码或点击重点状态码。", "查看标准名称、含义和常见触发原因。", "按照处理建议排查客户端、网关或服务器问题。"], ["http-headers", "domain-lookup", "dns-lookup", "cron-parser"]),
  tool("ssl-certificate", "SSL Certificate Checker", "SSL证书检测", "network", "检测公开网站 SSL 证书的颁发者、有效期、剩余天数、域名匹配、信任状态和证书链信息。", ["SSL证书检测", "HTTPS证书查询", "证书过期", "证书链"], ["输入公开网站域名或 HTTPS 地址。", "检测证书并查看有效期、域名匹配和信任状态。", "检查证书链并在临近过期时安排续期。"], ["http-headers", "dns-lookup", "domain-lookup", "ip-lookup"]),
  tool("cidr-calculator", "CIDR Calculator", "CIDR/子网计算器", "network", "在浏览器本地计算 IPv4 CIDR 的网络地址、广播地址、可用范围、地址数量、子网掩码和通配符掩码。", ["CIDR计算器", "子网计算器", "IPv4掩码", "广播地址"], ["输入 IPv4 地址与 CIDR 前缀。", "计算网络边界、可用范围和地址数量。", "查看二进制结果并复制用于网络配置。"], ["ip-lookup", "dns-lookup", "domain-lookup", "ssl-certificate"]),
  tool("json-format", "JSON Formatter", "JSON 格式化工具", "developer", "Format, minify, and validate JSON text for API debugging and data cleanup.", ["json formatter", "json beautifier", "json validator", "JSON 格式化"], ["Paste JSON text.", "Format, compress, or validate it.", "Copy the cleaned output or inspect the error position."], ["javascript-formatter", "sql-formatter", "jwt-parser", "json-to-csv"], ARTICLE_BY_TOPIC.json),
  tool("json-to-csv", "JSON to CSV", "JSON 转 CSV 工具", "developer", "Convert an array of JSON objects into CSV text for spreadsheets and reports.", ["json to csv", "csv converter", "JSON 转 CSV"], ["Paste a JSON object array.", "Convert it to CSV.", "Copy the table text into a spreadsheet or file."], ["json-format", "text-stats", "batch-replace"], ARTICLE_BY_TOPIC.json),
  tool("url-parser", "URL Parser", "URL 解析器", "developer", "Break a URL into protocol, host, path, query parameters, and hash fragments.", ["url parser", "query parser", "link analyzer", "URL 解析"], ["Paste a full URL.", "Parse each URL component.", "Copy query parameters or inspect tracking fields."], ["url-encode", "utm-analyzer", "dns-lookup"], ARTICLE_BY_TOPIC.utm),
  tool("base64", "Base64 Encoder Decoder", "Base64 编码解码工具", "developer", "Encode and decode Base64 text, including UTF-8 content and Base64URL-style data.", ["base64 encode", "base64 decode", "Base64 转换"], ["Paste text or Base64 data.", "Choose encode or decode.", "Copy the converted result."], ["json-format", "url-encode", "jwt-parser"], ARTICLE_BY_TOPIC.base64),
  tool("timestamp", "Timestamp Converter", "时间戳转换工具", "developer", "Convert Unix timestamps and readable dates across local time and UTC views.", ["timestamp converter", "unix time", "时间戳转换"], ["Enter a timestamp or date.", "Convert between seconds, milliseconds, local time, and UTC.", "Copy the normalized value for logs or APIs."], ["timezone-converter", "cron-parser", "uuid-generator"], ARTICLE_BY_TOPIC.timestamp),
  tool("uuid-generator", "UUID Generator", "UUID 生成器", "developer", "Generate batches of UUID values with optional case and hyphen formatting.", ["uuid generator", "guid generator", "UUID 生成"], ["Choose the number of UUIDs.", "Generate the list.", "Copy the identifiers into test data or configs."], ["hash-generator", "password-generator", "json-format"], ARTICLE_BY_TOPIC.identifier),
  tool("hash-generator", "Hash Generator", "哈希生成工具", "developer", "Generate MD5 and SHA-family hashes for text snippets and quick comparisons.", ["hash generator", "md5", "sha256", "哈希生成"], ["Paste the source text.", "Generate the selected hash values.", "Copy the digest for comparison or documentation."], ["jwt-parser", "base64", "password-generator"], ARTICLE_BY_TOPIC.identifier),
  tool("regex-tester", "Regex Tester", "正则表达式测试器", "developer", "Test regular expressions against sample text and inspect matches, groups, and positions.", ["regex tester", "regular expression", "正则测试"], ["Enter a regular expression.", "Paste sample text.", "Run matching and review captured groups."], ["javascript-formatter", "html-formatter", "json-format", "batch-replace"], ARTICLE_BY_TOPIC.regex),
  tool("jwt-parser", "JWT Parser", "JWT 解析器", "developer", "Decode JWT headers and payloads for inspection during authentication debugging.", ["jwt parser", "jwt decoder", "token parser", "JWT 解析"], ["Paste a JWT token.", "Decode the header and payload.", "Inspect claims and expiration fields."], ["javascript-formatter", "json-format", "base64", "hash-generator"], ARTICLE_BY_TOPIC.jwt),
  tool("cron-parser", "Cron Parser", "Cron 表达式解析器", "developer", "Parse Cron expressions and preview upcoming execution times.", ["cron parser", "cron expression", "crontab", "Cron 解析"], ["Enter a Cron expression.", "Parse the fields.", "Review upcoming run times for schedule checks."], ["sql-formatter", "javascript-formatter", "timestamp", "timezone-converter"], ARTICLE_BY_TOPIC.cron),
  tool("javascript-formatter", "JavaScript 格式化", "JavaScript 格式化工具", "developer", "在浏览器本地格式化 JavaScript 代码，统一缩进、换行、引号和分号风格。", ["JavaScript 格式化", "JS 美化", "JS formatter", "代码格式化"], ["粘贴、拖入或导入 JavaScript 代码。", "调整缩进、行宽、引号、分号和编辑器布局。", "执行格式化后复制或下载结果；语法错误可按行号定位。"], ["html-formatter", "css-formatter", "json-format", "regex-tester", "jwt-parser"], ARTICLE_BY_TOPIC.javascriptFormatter),
  tool("css-formatter", "CSS 格式化", "CSS 格式化工具", "developer", "在浏览器本地格式化 CSS 样式代码，整理选择器、属性缩进和换行。", ["CSS 格式化", "CSS 美化", "CSS formatter", "样式格式化"], ["粘贴、拖入或导入 CSS 代码。", "选择缩进、行宽和编辑器布局。", "执行格式化后复制或下载结果；错误时根据行号修正语法。"], ["html-formatter", "javascript-formatter", "regex-tester", "json-format"], ARTICLE_BY_TOPIC.cssFormatter),
  tool("html-formatter", "HTML 格式化", "HTML 格式化工具", "developer", "在浏览器本地格式化 HTML 标记，整理标签嵌套、属性和内嵌代码。", ["HTML 格式化", "HTML 美化", "HTML formatter", "网页代码格式化"], ["粘贴、拖入或导入 HTML 代码。", "调整缩进、行宽和编辑器布局。", "执行格式化后复制或下载结果，并按提示定位无效标记。"], ["css-formatter", "javascript-formatter", "regex-tester", "json-format"], ARTICLE_BY_TOPIC.htmlFormatter),
  tool("sql-formatter", "SQL 格式化", "SQL 格式化工具", "developer", "在浏览器本地格式化 SQL 查询，支持常用数据库方言和关键字大小写设置。", ["SQL 格式化", "SQL 美化", "SQL formatter", "MySQL 格式化"], ["粘贴、拖入或导入 SQL 查询。", "选择数据库方言、缩进、关键字大小写和编辑器布局。", "执行格式化后复制或下载结果。"], ["json-format", "cron-parser", "regex-tester", "javascript-formatter"], ARTICLE_BY_TOPIC.sqlFormatter),
  tool("utm-builder", "UTM Builder", "UTM 链接生成器", "marketing", "Build campaign URLs with consistent UTM source, medium, campaign, content, and term parameters.", ["utm builder", "campaign url", "tracking link", "UTM 生成"], ["Enter the landing page URL.", "Fill in UTM campaign fields.", "Generate and copy the campaign link."], ["utm-analyzer", "url-parser", "keyword-grouper", "url-encode"], ARTICLE_BY_TOPIC.utm),
  tool("utm-analyzer", "UTM Analyzer", "UTM 参数提取器", "marketing", "Extract and compare UTM parameters from one or more campaign URLs.", ["utm analyzer", "utm checker", "campaign tracking", "UTM 参数"], ["Paste campaign links.", "Extract UTM fields.", "Review missing or inconsistent parameters."], ["utm-builder", "url-parser", "keyword-grouper"], ARTICLE_BY_TOPIC.utm),
  tool("keyword-grouper", "Keyword Grouper", "关键词分组工具", "marketing", "Group keyword lists by rules for SEO planning, ads, and content organization.", ["keyword grouper", "keyword clustering", "SEO keywords", "关键词分组"], ["Paste a keyword list.", "Set grouping rules or separators.", "Copy grouped keywords for planning."], ["utm-builder", "utm-analyzer", "text-dedupe-sort"], ARTICLE_BY_TOPIC.utm),
  tool("xiaohongshu-cover", "小红书封面生成器", "小红书封面生成器", "marketing", "在线制作适合小红书图文笔记的 3:4 封面，支持模板、文字编辑、配色调整和高清 PNG 导出。", ["小红书封面生成器", "小红书封面制作", "小红书图文封面", "3:4封面"], ["选择封面模板。", "编辑标题、副标题和标签，并调整视觉样式。", "预览后下载 1242 × 1660 px PNG 图片。"], ["character-limit", "keyword-grouper", "utm-builder", "color-converter"]),
  tool("text-stats", "Text Statistics", "文本字符统计工具", "text", "Count characters, words, lines, and other text length indicators.", ["text statistics", "character count", "word count", "字数统计"], ["Paste text.", "Review character, word, and line counts.", "Use the numbers for editing or publishing checks."], ["character-limit", "text-dedupe-sort", "case-converter"], ARTICLE_BY_TOPIC.text),
  tool("text-dedupe-sort", "Text Dedupe and Sort", "文本去重排序工具", "text", "Remove duplicate lines, clean blank lines, and sort text lists.", ["text dedupe", "remove duplicate lines", "sort lines", "文本去重"], ["Paste line-based text.", "Choose cleanup and sorting options.", "Copy the deduplicated result."], ["text-stats", "case-converter", "batch-replace"], ARTICLE_BY_TOPIC.text),
  tool("character-limit", "Character Limit Checker", "字符限制检查器", "text", "Check titles, descriptions, and content against practical character limits.", ["character limit", "title length", "description length", "字符限制"], ["Enter title, description, or body text.", "Run the limit check.", "Adjust copy based on the returned counts."], ["text-stats", "batch-replace", "case-converter"], ARTICLE_BY_TOPIC.text),
  tool("batch-replace", "Batch Replace", "文本批量替换工具", "text", "Apply multiple find-and-replace rules to clean copy, links, and structured text.", ["batch replace", "find replace", "text cleanup", "批量替换"], ["Paste source text.", "Add replacement rules.", "Run the replacement and copy the cleaned result."], ["text-dedupe-sort", "text-stats", "regex-tester"], ARTICLE_BY_TOPIC.text),
  tool("case-converter", "Case Converter", "大小写转换工具", "text", "Convert words and identifiers between camelCase, PascalCase, snake_case, kebab-case, upper, and lower case.", ["case converter", "camelcase", "snake case", "大小写转换"], ["Paste words or identifiers.", "Choose the target case style.", "Copy the converted output."], ["text-stats", "text-dedupe-sort", "batch-replace"], ARTICLE_BY_TOPIC.text),
  tool("currency-converter", "Currency Converter", "货币换算工具", "converter", "Convert between common currencies with a quick reference exchange-rate workflow.", ["currency converter", "exchange rate", "货币换算"], ["Enter an amount.", "Choose source and target currencies.", "Calculate and review the converted value."], ["timezone-converter", "postcode-lookup", "running-pace-calculator"]),
  tool("timezone-converter", "Timezone Converter", "时区换算器", "converter", "Convert dates and times across common time zones for scheduling and logs.", ["timezone converter", "world time", "UTC converter", "时区换算"], ["Enter a date and time.", "Choose source and target time zones.", "Copy the converted time for scheduling."], ["timestamp", "cron-parser", "currency-converter"], ARTICLE_BY_TOPIC.timestamp),
  tool("color-converter", "Color Converter", "颜色转换工具", "converter", "Convert color values between HEX, RGB, and HSL for design and front-end work.", ["color converter", "hex to rgb", "hsl converter", "颜色转换"], ["Enter a HEX, RGB, or HSL color.", "Convert to the other formats.", "Copy the value needed for CSS or design notes."], ["json-format", "case-converter", "url-encode"]),
  tool("url-encode", "URL Encoder Decoder", "URL 编码解码工具", "converter", "Encode and decode URL components, query strings, and copied link fragments.", ["url encode", "url decode", "percent encoding", "URL 编码"], ["Paste text or a URL fragment.", "Choose encode or decode.", "Copy the converted result."], ["url-parser", "base64", "utm-builder"], ARTICLE_BY_TOPIC.utm),
  tool("qr-generator", "QR Code Generator", "二维码生成器", "productivity", "Generate a QR code from text or a URL for sharing and quick access.", ["qr generator", "qr code", "二维码生成"], ["Enter a URL or text.", "Generate the QR code.", "Download or copy the result for sharing."], ["url-encode", "password-generator", "utm-builder"], ARTICLE_BY_TOPIC.qr),
  tool("password-generator", "Password Generator", "随机密码生成器", "productivity", "Generate random passwords with configurable length and character options.", ["password generator", "random password", "secure password", "密码生成"], ["Choose length and character options.", "Generate passwords.", "Copy a suitable password for temporary or account use."], ["uuid-generator", "hash-generator", "qr-generator"], ARTICLE_BY_TOPIC.password),
  tool("mbti-test", "MBTI Test", "MBTI 性格类型测试", "productivity", "Answer a 44-question MBTI-style test to review four personality preference dimensions.", ["mbti test", "personality test", "16 types", "MBTI 测试"], ["Answer all questions.", "Submit the test.", "Review the type summary and dimension scores."], ["running-pace-calculator", "qr-generator", "text-stats"]),
  tool("running-pace-calculator", "Running Pace Calculator", "跑步配速计算器", "productivity", "Calculate pace, speed, time, and distance for common running scenarios.", ["running pace calculator", "pace converter", "marathon pace", "配速计算"], ["Enter distance and time, pace, or speed.", "Choose the calculation mode.", "Copy the estimated pace, speed, and split times."], ["timezone-converter", "currency-converter", "mbti-test"]),
  tool("teleprompter", "在线提词器", "在线提词器", "productivity", "在浏览器本地编辑或导入文稿，使用自动滚动、暂停继续、速度与排版调节、镜像和全屏模式辅助口播。", ["在线提词器", "提词器网页版", "自动滚动提词器", "镜像提词器"], ["输入文稿或导入 TXT 文件。", "调整速度、字号、行距、宽度和颜色。", "开始播放，并用键盘或触摸手势控制滚动。"], ["text-stats", "character-limit", "running-pace-calculator", "qr-generator"])
];

const TOOL_DEFINITIONS = ALL_TOOL_DEFINITIONS.filter((item) => item.enabled);
const toolsBySlug = new Map(TOOL_DEFINITIONS.map((item) => [item.slug, item]));
const categoriesBySlug = new Map(TOOL_CATEGORIES.map((category) => [category.slug, {
  ...category,
  route: `/tools/${category.slug}`
}]));
const toolDirectoryPages = [
  TOOLS_INDEX_SEO,
  ...Array.from(categoriesBySlug.values()).map((category) => ({
    slug: category.slug,
    route: category.route,
    label: category.label,
    title: category.title,
    description: category.description,
    h1: category.h1,
    summary: category.summary
  }))
];

validateSeoCatalog();

function tool(slug, name, h1, category, description, keywords, howTo, relatedTools, relatedArticles = []) {
  const override = TOOL_OVERRIDES[slug] || {};
  const localized = LOCALIZED_TOOL_COPY[slug] || {};
  const displayName = localized.name || name;
  const seoH1 = localized.h1 || h1;
  const intro = localized.description || description;
  const toolKeywords = localized.keywords || keywords;
  const steps = localized.howTo || howTo;
  const title = `${displayName} - 免费在线工具 | {{SITE_NAME}}`;
  const customFaq = override.faq || [
    {
      question: `${displayName}可以用来做什么？`,
      answer: intro
    },
    {
      question: `什么时候适合使用${displayName}？`,
      answer: `当你需要快速完成相关查询、转换或整理任务时，可以直接使用${displayName}。`
    }
  ];
  return {
    slug,
    name: displayName,
    category,
    route: `/tools/${slug}`,
    page: override.page || `${slug}.html`,
    enabled: true,
    formatter: override.formatter || null,
    seo: {
      title,
      description: intro,
      h1: seoH1
    },
    keywords: toolKeywords,
    intro,
    howTo: steps,
    features: ["免费使用", "无需注册", "支持现代浏览器", "流程清晰，结果可复制"],
    faq: [
      ...customFaq,
      ...COMMON_FAQS.map((faq) => ({
        question: faq.question(displayName),
        answer: faq.answer(displayName)
      }))
    ],
    relatedTools,
    relatedArticles
  };
}

function getToolBySlug(slug) {
  return toolsBySlug.get(slug) || null;
}

function getToolByRoute(route) {
  return route && route.startsWith("/tools/") ? getToolBySlug(route.slice("/tools/".length)) : null;
}

function getCategoryBySlug(slug) {
  return categoriesBySlug.get(slug) || null;
}

function getCategoryByRoute(route) {
  return route && route.startsWith("/tools/") ? getCategoryBySlug(route.slice("/tools/".length)) : null;
}

function getToolsByCategory(categorySlug) {
  return TOOL_DEFINITIONS.filter((item) => item.category === categorySlug);
}

function getToolsIndexPage() {
  return TOOLS_INDEX_SEO;
}

function getToolDirectoryPageByRoute(route) {
  return toolDirectoryPages.find((page) => page.route === route) || null;
}

function getToolCatalogForClient() {
  return Array.from(categoriesBySlug.values()).map((category) => ({
    id: category.slug,
    title: category.label,
    href: category.route,
    items: getToolsByCategory(category.slug).map((item) => ({
      label: item.seo.h1,
      href: item.route,
      keywords: item.keywords
    }))
  }));
}

function validateSeoCatalog() {
  const categorySlugs = new Set(TOOL_CATEGORIES.map((category) => category.slug));
  const activeSlugs = new Set(TOOL_DEFINITIONS.map((item) => item.slug));
  const seenSlugs = new Set();
  const seenRoutes = new Set();
  const errors = [];

  if (TOOL_DEFINITIONS.length === 0) {
    errors.push("At least one enabled tool is required.");
  }

  for (const item of ALL_TOOL_DEFINITIONS) {
    if (seenSlugs.has(item.slug)) errors.push(`Duplicate tool slug: ${item.slug}.`);
    if (seenRoutes.has(item.route)) errors.push(`Duplicate tool route: ${item.route}.`);
    seenSlugs.add(item.slug);
    seenRoutes.add(item.route);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) errors.push(`Invalid tool slug: ${item.slug}.`);
    if (categorySlugs.has(item.slug) || item.slug === "tools") errors.push(`Reserved tool slug: ${item.slug}.`);
    if (item.route !== `/tools/${item.slug}`) errors.push(`Invalid route for ${item.slug}: ${item.route}.`);
    if (!/^[a-z0-9-]+\.html$/.test(item.page)) errors.push(`Invalid page for ${item.slug}: ${item.page}.`);
    if (typeof item.enabled !== "boolean") errors.push(`Invalid enabled flag for ${item.slug}.`);
    if (!categorySlugs.has(item.category)) errors.push(`Invalid category for ${item.slug}: ${item.category}.`);
    if (!item.seo.title || !item.seo.description || !item.seo.h1) errors.push(`Incomplete SEO fields for ${item.slug}.`);
    if (!Array.isArray(item.keywords) || item.keywords.length === 0) errors.push(`Missing keywords for ${item.slug}.`);
    if (!Array.isArray(item.howTo) || item.howTo.length < 3) errors.push(`Missing how-to steps for ${item.slug}.`);
    if (!Array.isArray(item.faq) || item.faq.length < 5 || item.faq.some((faq) => !faq.question || !faq.answer)) errors.push(`Invalid FAQ list for ${item.slug}.`);
    if (!Array.isArray(item.relatedTools) || item.relatedTools.length < 3 || item.relatedTools.length > 5) errors.push(`Invalid related tools count for ${item.slug}.`);
    for (const relatedSlug of item.relatedTools || []) {
      if (relatedSlug === item.slug) errors.push(`Self-related tool found for ${item.slug}.`);
      if (item.enabled && !activeSlugs.has(relatedSlug)) errors.push(`Unknown or disabled related tool ${relatedSlug} for ${item.slug}.`);
    }
    if (!Array.isArray(item.relatedArticles)) errors.push(`Invalid related articles for ${item.slug}.`);
  }

  for (const category of TOOL_CATEGORIES) {
    if (getToolsByCategory(category.slug).length === 0) {
      errors.push(`Empty category: ${category.slug}.`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Tools SEO catalog validation failed:\n- ${errors.join("\n- ")}`);
  }
}

module.exports = {
  toolCategories: Array.from(categoriesBySlug.values()),
  toolsIndexSeo: TOOLS_INDEX_SEO,
  toolsSeo: TOOL_DEFINITIONS,
  allToolsSeo: ALL_TOOL_DEFINITIONS,
  toolDirectoryPages,
  getToolBySlug,
  getToolByRoute,
  getCategoryBySlug,
  getCategoryByRoute,
  getToolsByCategory,
  getToolsIndexPage,
  getToolDirectoryPageByRoute,
  getToolCatalogForClient
};
