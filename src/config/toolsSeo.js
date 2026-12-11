const TOOL_CATEGORIES = [
  {
    slug: "network",
    label: "网络查询",
    title: "网络查询工具 - IP、DNS、HTTP、SSL 与 CIDR | {{SITE_NAME}}",
    description:
      "免费网络查询工具集合，集中提供 IP 归属地查询、域名解析、DNS 记录、HTTP 响应头、状态码、SSL 证书和 CIDR 子网计算等在线工具，并配套排查指南。无需注册即可核对网络地址、解析结果、HTTPS 配置与常见连接问题，适合网站运维、开发调试和日常网络排障。各工具页附使用说明与适用边界说明。",
    h1: "网络查询工具",
    summary:
      "集中查询公网 IP、域名、DNS、HTTP 响应、SSL 证书和 IPv4 子网信息，适合排查网络与站点配置。",
    icon: "NET",
  },
  {
    slug: "developer",
    label: "开发调试",
    title: "开发调试工具 - JSON、URL、JWT 与常用编码解析 | {{SITE_NAME}}",
    description:
      "免费开发调试工具集合，覆盖 JavaScript、CSS、HTML、SQL 代码格式化，以及 JSON、URL、Base64、时间戳、UUID、哈希、正则、JWT 和 Cron 等常用转换与解析工具，部分工具配套使用指南与常见报错排查方法，适合接口联调、编码转换和日常开发调试。工具均免费开放，多数处理在浏览器本地完成。",
    h1: "开发调试工具",
    summary: "快速格式化、解析、编码、解码和调试常见开发数据。",
    icon: "DEV",
  },
  {
    slug: "marketing",
    label: "营销工具",
    title: "营销工具 - UTM 链接、关键词分组与小红书封面 | {{SITE_NAME}}",
    description:
      "免费营销效率工具集合，支持 UTM 链接生成、UTM 参数批量提取、关键词分组、字符统计和小红书封面制作，配套 UTM 命名规范与链接核对指南，帮助投放前统一追踪参数、发布前核对文案字数，适合运营推广与数据分析场景。配套的 UTM 参数指南与示例复盘文章，说明了如何在团队内建立可持续维护的命名规则。",
    h1: "营销工具",
    summary: "发布或复盘前整理推广链接、跟踪参数和关键词词库。",
    icon: "MKT",
  },
  {
    slug: "text",
    label: "文本处理",
    title: "文本处理工具 - 字符统计、去重排序与批量替换 | {{SITE_NAME}}",
    description:
      "免费文本处理工具集合，支持字符统计、文本去重排序、字符限制检查、批量替换和大小写转换，配套空格清理、去重规则等使用指南，适合名单整理、关键词清洗、文案校对和发布前字数核对，所有处理在浏览器本地完成。各工具可组合使用：先批量替换统一格式，再去重排序，最后用字符统计或限制检查器做发布前核对，减少来回返工。",
    h1: "文本处理工具",
    summary: "清理、统计、转换和标准化文本，适合内容整理与数据准备。",
    icon: "TXT",
  },
  {
    slug: "converter",
    label: "转换工具",
    title: "转换工具 - 货币、时区、颜色与 URL 编码转换 | {{SITE_NAME}}",
    description:
      "免费格式转换工具集合，支持货币汇率换算、时区转换、颜色格式互转、URL 编码解码和二维码生成等常用转换场景，页面即开即用、无需注册，适合跨境比价、跨时区协作、前端取色和链接处理等日常任务，转换在浏览器本地完成。页面即开即用、支持手机浏览器，无需安装应用；换算类结果的适用范围会在对应工具页说明。",
    h1: "转换工具",
    summary: "快速换算常见数值和格式，结果清晰并可直接复制。",
    icon: "CVT",
  },
  {
    slug: "productivity",
    label: "效率工具",
    title: "效率工具 - 二维码、密码、MBTI 与跑步配速 | {{SITE_NAME}}",
    description:
      "免费效率工具集合，支持二维码生成、随机密码生成、MBTI 性格测试和跑步配速计算等日常实用工具，页面在浏览器本地运行、无需注册，适合分享物料制作、账号安全维护、自我观察参考和跑步训练规划等生活与工作场景。所有工具免费开放、无需注册；MBTI 结果、提词器草稿等个人数据仅保存在你自己的浏览器里，不随账号同步。",
    h1: "效率工具",
    summary: "生成实用结果，完成日常查询、小计算和轻量任务。",
    icon: "PRO",
  },
];

const TOOLS_INDEX_SEO = {
  slug: "",
  route: "/tools",
  label: "全部工具",
  title: "全部在线工具 - 免费网页工具集合 | {{SITE_NAME}}",
  description:
    "浏览实用工具吧全部免费在线工具：覆盖网络查询、网站诊断、开发调试、营销效率、文本处理、格式转换和生活效率场景，支持按分类浏览，配套使用指南与选型测评，页面即开即用、无需注册，多数工具在浏览器本地完成处理。工具页配有使用说明与相关文章指南，可按分类浏览；网站诊断类工具还挂有选型测评入口，方便延伸阅读。",
  h1: "全部在线工具",
  summary:
    "按任务分类整理完整的免费在线工具，支持浏览器本地处理和必要的服务器查询。",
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
  ip: [
    "ip-address-lookup-results-guide",
    "public-ip-vs-private-ip",
    "dns-record-types-guide",
  ],
  domain: [
    "domain-ip-lookup-troubleshooting-guide",
    "domain-resolves-but-site-unreachable",
    "dns-record-types-guide",
  ],
  utm: ["utm-parameters-guide"],
  cron: ["cron-expression-examples"],
  text: ["text-deduplicate-sort-guide"],
  regex: ["common-regex-examples-guide"],
  identifier: ["uuid-vs-hash-identifiers"],
  password: ["password-length-and-strength"],
  qr: ["qr-code-not-scanning"],
};

const TOOL_OVERRIDES = {
  "site-check": {
    page: "site-check.html",
    faq: [
      {
        question: "网站综合诊断会检查哪些内容？",
        answer:
          "它会并发检查 DNS、公开 IP、HTTP/HTTPS、重定向、SSL 证书、安全响应头以及常见邮件记录，并把结果按严重程度整理。",
      },
      {
        question: "为什么检测结果可能是部分完成？",
        answer:
          "网络模块彼此独立，某个 DNS、HTTP 或 SSL 请求超时不会丢弃已经完成的结果，报告会标记为部分完成并保留证据。",
      },
      {
        question: "没有 AAAA 记录算网站故障吗？",
        answer:
          "不一定。没有 IPv6 通常只是提醒，只有在业务明确要求 IPv6 时才需要继续配置和验证。",
      },
      {
        question: "为什么没有 DMARC 也不是严重故障？",
        answer:
          "DMARC 主要影响邮件域名的反欺诈策略，不直接决定网页能否访问，因此报告将其作为提醒。",
      },
      {
        question: "综合诊断会访问内网地址吗？",
        answer:
          "不会。输入和每次重定向都会复用公开目标校验，只允许标准 HTTP/HTTPS 端口，并拒绝本地、内网、保留和云元数据地址。",
      },
    ],
    features: [
      "DNS 与邮件记录汇总",
      "HTTP/HTTPS 和重定向检测",
      "SSL 证书与安全响应头",
      "分级发现与下一步建议",
    ],
  },
  "json-format": {
    faq: [
      {
        question: "JSON 格式化成功是否代表接口数据一定正确？",
        answer:
          "不是。格式化成功只说明文本符合 JSON 语法，字段是否缺失、类型是否符合接口约定，还需要对照接口文档或实际业务规则检查。",
      },
      {
        question: "为什么复制来的 JSON 会提示 Unexpected token？",
        answer:
          "常见原因是使用了单引号、尾随逗号、注释、未转义双引号，或从聊天和日志中复制时混入了代码块标记。",
      },
      {
        question: "可以用它处理包含中文的 JSON 吗？",
        answer:
          "可以。页面按文本处理 JSON 内容，中文字段和值可以正常格式化；如果原始内容已经乱码，需要先回到数据来源确认编码。",
      },
      {
        question: "大段 JSON 格式化前要注意什么？",
        answer:
          "建议先保留原文副本。格式化失败时不要用空结果覆盖原始数据，先根据错误位置缩小问题片段。",
      },
    ],
    features: ["格式化与压缩", "语法校验", "错误位置提示", "结果可复制"],
    pilotContent: {
      scenarios: [
        {
          title: "接口联调返回难以阅读",
          body: "把压缩 JSON 展开为多行结构，快速查看字段层级和数组内容。",
        },
        {
          title: "复制配置前先做语法检查",
          body: "在粘贴到配置文件、低代码平台或接口工具前，先确认括号、逗号和引号没有问题。",
        },
        {
          title: "定位日志里的 JSON 片段错误",
          body: "根据错误提示附近的字符，判断是尾随逗号、未闭合字符串还是多余注释。",
        },
        {
          title: "提交前压缩 JSON",
          body: "需要把示例、参数或配置压成单行时，可先确认格式化成功再压缩。",
        },
      ],
      example: {
        title: "接口返回示例",
        input:
          '{"code":0,"data":{"items":[{"id":1,"name":"ToolsBar"}],"page":1},"message":"ok"}',
        steps: [
          "粘贴示例 JSON。",
          "点击格式化查看 data.items 的层级。",
          "再尝试压缩，对比格式化和压缩输出。",
        ],
      },
      resultFields: [
        {
          title: "对象与数组层级",
          body: "花括号表示对象，方括号表示数组；缩进可以帮助看清字段归属。",
        },
        {
          title: "字符串和数字",
          body: "带双引号的是字符串，不带引号的数字、true、false、null 有不同类型含义。",
        },
        {
          title: "错误位置",
          body: "错误通常出现在提示位置附近，也可能由上一行缺少逗号或引号导致。",
        },
        {
          title: "压缩结果",
          body: "压缩只移除不必要空白，不应改变字段和值的语义。",
        },
      ],
      troubleshooting: [
        {
          title: "Unexpected end of JSON input",
          body: "优先检查右花括号、右方括号或字符串引号是否缺失。",
        },
        {
          title: "Unexpected token",
          body: "检查单引号、注释、全角标点、尾随逗号和未转义双引号。",
        },
        {
          title: "中文显示异常",
          body: "JSON 工具无法修复来源编码错误，需要回到接口、文件或数据库确认字符集。",
        },
        {
          title: "格式化后接口仍报错",
          body: "语法正确不等于业务正确，需要继续检查字段名、类型、必填项和枚举值。",
        },
      ],
      dataHandling: [
        {
          title: "浏览器本地处理",
          body: "JSON 文本在当前浏览器中格式化、压缩和校验。",
        },
        { title: "不需要登录", body: "正常使用无需账号，不依赖用户身份。" },
        {
          title: "敏感数据建议脱敏",
          body: "处理令牌、手机号、邮箱或业务数据前，建议先替换敏感字段。",
        },
      ],
    },
  },
  base64: {
    faq: [
      {
        question: "Base64 是加密吗？",
        answer:
          "不是。Base64 只是可逆编码，任何人拿到内容都可以尝试解码，不应当用它保存密码或密钥。",
      },
      {
        question: "为什么 Base64 解码后中文乱码？",
        answer:
          "通常是编码端和解码端使用的字符集不一致。中文文本建议按 UTF-8 编码和解码。",
      },
      {
        question: "Base64URL 和普通 Base64 有什么区别？",
        answer:
          "Base64URL 常把加号和斜杠替换为减号和下划线，并可能省略末尾等号，常见于 JWT 和 URL 参数。",
      },
      {
        question: "末尾缺少等号是否一定错误？",
        answer:
          "不一定。部分 Base64URL 会省略填充，但普通 Base64 场景可能需要补齐等号。",
      },
    ],
    features: ["文本编码", "文本解码", "支持 UTF-8", "识别常见 Base64URL"],
    pilotContent: {
      scenarios: [
        {
          title: "接口字段以 Base64 传输",
          body: "解码查看字段原文，确认是否为 JSON、文本或其他字节内容。",
        },
        {
          title: "排查中文乱码",
          body: "对比来源系统字符集，确认是否按 UTF-8 处理中文。",
        },
        {
          title: "检查 JWT 前两段",
          body: "JWT 的 Header 和 Payload 本质是 Base64URL 编码，可辅助理解结构。",
        },
        {
          title: "把短文本编码后放入配置",
          body: "适合临时转换文本，不适合作为安全加密手段。",
        },
      ],
      example: {
        title: "中文文本示例",
        input: "实用工具吧 ToolsBar",
        steps: [
          "选择编码得到 Base64 文本。",
          "再把结果切换为解码，确认能还原中文。",
          "如果结果乱码，优先检查来源编码。",
        ],
      },
      resultFields: [
        {
          title: "编码结果",
          body: "由字母、数字、加号、斜杠和等号等字符组成，适合在文本协议中传输字节。",
        },
        {
          title: "解码结果",
          body: "如果原文是文本，会显示为字符串；如果原文是二进制，直接按文本显示可能不可读。",
        },
        { title: "填充等号", body: "末尾等号用于补齐长度，不代表加密强度。" },
        {
          title: "URL Safe 字符",
          body: "减号和下划线常出现在 Base64URL 中，适合 URL 参数场景。",
        },
      ],
      troubleshooting: [
        {
          title: "Invalid character",
          body: "检查是否混入空格、换行、URL 编码字符或非 Base64 字符。",
        },
        {
          title: "中文乱码",
          body: "确认编码端是否使用 UTF-8，避免把字节按错误字符集解释。",
        },
        {
          title: "解码为空或不完整",
          body: "检查复制内容是否截断，必要时补齐末尾填充。",
        },
        {
          title: "误当作加密",
          body: "Base64 不提供保密能力，敏感内容应使用真正的加密或密钥管理方案。",
        },
      ],
      dataHandling: [
        {
          title: "浏览器本地转换",
          body: "普通文本编码和解码在当前浏览器完成。",
        },
        {
          title: "不保存输入内容",
          body: "工具页面不需要注册，也不提供历史记录保存能力。",
        },
        {
          title: "令牌内容需谨慎",
          body: "生产 JWT、密钥和隐私字段建议先脱敏再粘贴。",
        },
      ],
    },
  },
  "jwt-parser": {
    faq: [
      {
        question: "JWT 能解析就代表有效吗？",
        answer:
          "不能。解析只能读取 Header 和 Payload，是否有效还要由服务端验签，并检查过期时间、签发方和受众。",
      },
      {
        question: "可以把生产 Token 粘贴到页面里吗？",
        answer:
          "不建议。即使只是本地解析，生产 Token 也可能包含用户身份、权限或业务字段，排查时应先脱敏。",
      },
      {
        question: "exp、iat、nbf 通常是什么单位？",
        answer:
          "JWT 标准时间声明通常使用秒级 Unix 时间戳，和 JavaScript 常见的毫秒时间戳不同。",
      },
      {
        question: "为什么 Payload 能直接看到？",
        answer:
          "普通 JWT 只是签名而不是加密，Payload 可被持有 Token 的人读取，所以不应放密码或密钥。",
      },
    ],
    features: [
      "Header 解码",
      "Payload 解码",
      "时间声明辅助阅读",
      "本地结构检查",
    ],
    pilotContent: {
      scenarios: [
        {
          title: "认证接口返回 401",
          body: "先看 Token 是否过期、nbf 是否未生效，再排查服务端验签和权限。",
        },
        {
          title: "确认登录态里的用户声明",
          body: "检查 sub、iss、aud、scope、role 等字段是否符合预期。",
        },
        {
          title: "排查前端拿错 Token",
          body: "对比不同环境、不同用户或刷新前后的 Payload 差异。",
        },
        {
          title: "学习 JWT 结构",
          body: "拆开 Header、Payload、Signature 三段，理解解码和验签的区别。",
        },
      ],
      example: {
        title: "演示 Token 结构",
        input:
          "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTYiLCJuYW1lIjoiVG9vbHNCYXIiLCJpYXQiOjE3MjE2MDAwMDAsImV4cCI6MTcyMTYwMzYwMH0.demo-signature",
        steps: [
          "粘贴示例 Token。",
          "查看 Header 中的 alg 和 typ。",
          "查看 Payload 中的 sub、iat、exp，并注意这里只是演示签名。",
        ],
      },
      resultFields: [
        {
          title: "Header",
          body: "描述令牌类型和签名算法，常见字段包括 alg、typ、kid。",
        },
        {
          title: "Payload",
          body: "保存身份和业务声明，可以读取但不应存放敏感秘密。",
        },
        {
          title: "Signature",
          body: "签名用于服务端校验内容是否被篡改，单纯解码无法验证。",
        },
        {
          title: "时间声明",
          body: "exp 表示过期，iat 表示签发，nbf 表示在此时间前不可用。",
        },
      ],
      troubleshooting: [
        {
          title: "Token expired",
          body: "检查 exp 与当前时间，注意秒和毫秒单位不要混用。",
        },
        {
          title: "Invalid signature",
          body: "需要服务端用正确密钥、算法和 kid 验签，页面解码不能代替验签。",
        },
        {
          title: "aud 或 iss 不匹配",
          body: "Token 可能来自不同环境、应用或租户，需要对照服务端配置。",
        },
        {
          title: "Payload 乱码或解析失败",
          body: "检查是否缺少三段结构，或是否粘贴了 Bearer 前缀和多余空格。",
        },
      ],
      dataHandling: [
        {
          title: "浏览器本地解码",
          body: "Header 和 Payload 的读取在当前浏览器完成。",
        },
        {
          title: "不执行验签",
          body: "页面不宣称验证生产签名，验签必须在可信服务端完成。",
        },
        {
          title: "生产 Token 先脱敏",
          body: "建议替换 sub、email、scope 等身份字段后再用于排查展示。",
        },
      ],
    },
  },
  "dns-lookup": {
    faq: [
      {
        question: "DNS 查询结果为空是否代表域名没有配置？",
        answer:
          "不一定。可能是查询的记录类型不对、解析尚未传播、递归解析器缓存未更新，或域名本身不存在。",
      },
      {
        question: "A、AAAA、CNAME 应该先看哪个？",
        answer:
          "网站打不开时通常先看 A/AAAA 是否指向预期地址；如果存在 CNAME，再继续检查 CNAME 目标是否能解析。",
      },
      {
        question: "TXT 记录为什么常用于验证？",
        answer:
          "TXT 可以保存域名所有权验证、SPF、DKIM、DMARC 等文本信息，很多平台通过它确认你能管理该域名。",
      },
      {
        question: "DNS 修改后多久生效？",
        answer:
          "不同递归解析器和客户端缓存时间不同，通常受 TTL、运营商缓存和本地缓存影响。",
      },
      {
        question: "DNS 查询超时应该怎么判断？",
        answer:
          "先确认域名和记录类型，再稍后重试或更换网络；单次超时不等于记录不存在，也可能来自递归解析器或网络路径暂时不可用。",
      },
    ],
    features: [
      "多记录类型查询",
      "解析结果核对",
      "适合域名排障",
      "与相关网络工具联动",
    ],
    pilotContent: {
      scenarios: [
        {
          title: "域名刚改解析",
          body: "检查 A、AAAA、CNAME 是否已经返回新记录，对比预期主机或 CDN 地址。",
        },
        {
          title: "网站打不开",
          body: "先确认域名是否能解析，再继续检查端口、HTTP 响应和 SSL 证书。",
        },
        {
          title: "邮箱收发异常",
          body: "查询 MX 和 TXT，确认邮件服务器、SPF、DKIM、DMARC 配置是否存在。",
        },
        {
          title: "平台要求 TXT 验证",
          body: "查询 TXT 记录是否已被权威或递归解析器看到。",
        },
      ],
      example: {
        title: "域名解析检查示例",
        input: "example.com",
        steps: [
          "输入 example.com。",
          "分别查询 A、AAAA、MX、TXT 等记录。",
          "对照每类记录理解域名当前暴露的信息。",
        ],
      },
      resultFields: [
        {
          title: "A / AAAA",
          body: "分别指向 IPv4 和 IPv6 地址，是网站访问排查的基础。",
        },
        {
          title: "CNAME",
          body: "把当前名称指向另一个域名，常见于 CDN、对象存储和托管平台。",
        },
        { title: "MX", body: "指定邮件接收服务器，优先级数字越小通常越优先。" },
        { title: "TXT", body: "保存验证和邮件安全策略等文本内容。" },
      ],
      troubleshooting: [
        {
          title: "记录类型查错",
          body: "验证文本要查 TXT，网站地址通常查 A/AAAA 或 CNAME，邮箱要查 MX。",
        },
        {
          title: "结果新旧不一致",
          body: "可能是 TTL 或递归解析器缓存导致，可以换网络或稍后重试。",
        },
        {
          title: "CNAME 指向后仍打不开",
          body: "继续检查目标域名解析、HTTP 状态、SSL 证书和源站配置。",
        },
        {
          title: "IPv6 访问异常",
          body: "如果 AAAA 指向了不可用地址，部分网络可能优先走 IPv6 后访问失败。",
        },
      ],
      dataHandling: [
        {
          title: "需要服务器查询",
          body: "DNS 查询属于网络请求，页面需要向服务端发起查询并返回解析结果。",
        },
        { title: "不要求登录", body: "查询公开 DNS 信息无需账号。" },
        {
          title: "结果仅代表查询时刻",
          body: "DNS 会受缓存、TTL 和解析器影响，重要变更应多次复核。",
        },
      ],
    },
  },
  "utm-builder": {
    faq: [
      {
        question: "UTM 参数会影响页面打开吗？",
        answer:
          "通常不会影响页面主体内容，但如果站点对查询参数有特殊逻辑，发布前应实际打开生成后的链接检查。",
      },
      {
        question: "utm_source 和 utm_medium 怎么区分？",
        answer:
          "source 通常写平台或来源，例如 wechat、google；medium 写流量类型，例如 social、cpc、email。",
      },
      {
        question: "站内链接要不要加 UTM？",
        answer:
          "一般不建议。站内 UTM 可能覆盖真实来源，影响分析工具的会话归因。",
      },
      {
        question: "中文活动名能不能放进 UTM？",
        answer:
          "可以被 URL 编码，但长期统计更建议使用稳定的小写英文、数字和短横线命名。",
      },
    ],
    features: [
      "生成推广链接",
      "规范 UTM 字段",
      "预览最终 URL",
      "便于投放前检查",
    ],
    pilotContent: {
      scenarios: [
        {
          title: "社媒推广前生成链接",
          body: "统一 source、medium、campaign，避免同一渠道出现多个写法。",
        },
        {
          title: "广告素材 A/B 对比",
          body: "用 utm_content 区分按钮、海报、短视频或文案版本。",
        },
        {
          title: "邮件或社群活动追踪",
          body: "为 newsletter、社群公告或合作投放生成可识别链接。",
        },
        {
          title: "发布前检查参数",
          body: "确认原链接已有查询参数时不会被覆盖或拼接错误。",
        },
      ],
      example: {
        title: "活动链接示例",
        input:
          "https://toolsbar.cn/tools/json-format\nutm_source=wechat\nutm_medium=social\nutm_campaign=json-guide-2026\nutm_content=group-post",
        steps: [
          "输入落地页 URL。",
          "填写 source、medium、campaign 和 content。",
          "复制生成链接，并在新窗口打开确认能访问。",
        ],
      },
      resultFields: [
        {
          title: "utm_source",
          body: "流量来源或平台，例如 wechat、google、newsletter。",
        },
        {
          title: "utm_medium",
          body: "渠道类型，例如 social、cpc、email、referral。",
        },
        {
          title: "utm_campaign",
          body: "活动名称，建议稳定命名并包含项目或时间线索。",
        },
        {
          title: "utm_content / term",
          body: "用于区分素材、按钮、关键词或更细粒度版本。",
        },
      ],
      troubleshooting: [
        {
          title: "链接中出现两个问号",
          body: "原 URL 已有查询参数时，新参数应使用 & 继续拼接。",
        },
        {
          title: "统计里来源被拆散",
          body: "统一大小写和命名，避免 wechat、wx、WeChat 混用。",
        },
        {
          title: "中文显示成百分号编码",
          body: "这是 URL 编码后的正常表现，但统计命名建议尽量使用英文。",
        },
        {
          title: "站内来源被覆盖",
          body: "站内导航通常不要加 UTM，避免污染真实来源和会话归因。",
        },
      ],
      dataHandling: [
        {
          title: "浏览器本地生成",
          body: "UTM 参数拼接和预览在当前浏览器中完成。",
        },
        {
          title: "不验证第三方统计",
          body: "工具生成链接，不代表 GA、广告平台或短链服务已经正确记录。",
        },
        {
          title: "发布前实际打开",
          body: "带参数链接仍应手动访问一次，确认落地页、跳转和参数保留正常。",
        },
      ],
    },
  },
  "ip-lookup": {
    page: "ip.html",
  },
  "javascript-formatter": {
    page: "code-formatter.html",
    faq: [
      {
        question: "JavaScript 格式化会执行代码吗？",
        answer: "不会。工具只解析并重新排版代码，不会运行输入的 JavaScript。",
      },
      {
        question: "JavaScript 语法错误如何定位？",
        answer:
          "页面会显示解析器返回的行号、列号和原因，并选中对应输入行，原始代码不会被覆盖。",
      },
    ],
    formatter: {
      language: "javascript",
      label: "JavaScript",
      fileExtension: "js",
      sample:
        "const greet=(name)=>{console.log(`Hello, ${name}!`);return {name,active:true};};greet('ToolsBar');",
    },
  },
  "css-formatter": {
    page: "code-formatter.html",
    faq: [
      {
        question: "CSS 格式化会改变样式效果吗？",
        answer:
          "正常情况下只调整空格、缩进和换行，不会主动改变选择器或声明含义。",
      },
      {
        question: "CSS 格式化支持媒体查询和嵌套规则吗？",
        answer:
          "支持常见 CSS 语法、媒体查询和现代规则；语法不完整时会显示错误位置和原因。",
      },
    ],
    formatter: {
      language: "css",
      label: "CSS",
      fileExtension: "css",
      sample:
        ".tool-card{display:grid;grid-template-columns:1fr auto;padding:16px;color:#1f2937;background:#fff}.tool-card:hover{transform:translateY(-2px)}",
    },
  },
  "html-formatter": {
    page: "code-formatter.html",
    faq: [
      {
        question: "HTML 格式化会删除标签吗？",
        answer:
          "不会主动删除有效标签，主要整理标签层级、属性和内嵌代码的缩进与换行。",
      },
      {
        question: "HTML 中的 script 和 style 会一起格式化吗？",
        answer:
          "会。页面会加载相应解析插件，对常见内嵌 JavaScript 和 CSS 进行排版。",
      },
    ],
    formatter: {
      language: "html",
      label: "HTML",
      fileExtension: "html",
      sample:
        '<main><section class="tool-card"><h1>ToolsBar</h1><p>浏览器本地代码格式化</p><button type="button">开始</button></section></main>',
    },
  },
  "sql-formatter": {
    page: "code-formatter.html",
    faq: [
      {
        question: "SQL 格式化支持哪些数据库方言？",
        answer:
          "页面支持标准 SQL、MySQL、PostgreSQL、SQLite、SQL Server 和 BigQuery 等常见方言。",
      },
      {
        question: "SQL 格式化会连接数据库或执行查询吗？",
        answer:
          "不会。SQL 仅在浏览器本地重新排版，不连接数据库，也不会执行任何语句。",
      },
    ],
    formatter: {
      language: "sql",
      label: "SQL",
      fileExtension: "sql",
      sample:
        "select u.id,u.name,count(o.id) as order_count from users u left join orders o on o.user_id=u.id where u.active=1 group by u.id,u.name order by order_count desc;",
    },
  },
};

const COMMON_FAQS = [
  {
    question: (name) => `${name}是否免费？`,
    answer: (name) => `是的，${name}目前可以免费使用。`,
  },
  {
    question: (name) => `使用${name}需要注册账号吗？`,
    answer: () => "不需要。正常使用无需注册或登录账号。",
  },
  {
    question: (name) => `手机上可以使用${name}吗？`,
    answer: (name) =>
      `可以。${name}支持现代移动浏览器，大段内容通常在电脑上处理更方便。`,
  },
];

const CORE_NETWORK_TOOLS = new Set([
  "site-check",
  "ip-lookup",
  "domain-lookup",
  "dns-lookup",
  "http-headers",
  "ssl-certificate",
]);
const CORE_NETWORK_FEATURES = {
  "ip-lookup": [
    "IPv4 与 IPv6 地址识别",
    "公网/非公网范围说明",
    "国家、省市与运营商参考",
    "Reverse DNS 结果（如可用）",
  ],
  "domain-lookup": [
    "A、AAAA、CNAME 等记录汇总",
    "HTTP 与 SSL 摘要",
    "解析状态和 IP 类型说明",
    "进入 Site Check 继续诊断",
  ],
  "dns-lookup": [
    "A、AAAA、CNAME、NS、MX、TXT、SOA",
    "批量记录与单项查询",
    "TTL、缓存和超时状态说明",
    "SPF 与 DMARC 基础解释",
  ],
  "http-headers": [
    "状态码与最终 URL",
    "重定向次数和响应耗时",
    "HSTS、CSP 等安全响应头",
    "按证据给出分级建议",
  ],
  "ssl-certificate": [
    "证书有效期与剩余天数",
    "CN/SAN 域名匹配",
    "TLS 信任状态与授权错误",
    "证书链层级和指纹信息",
  ],
};

const TOOL_PILOT_FAQS = {
  "domain-lookup": [
    {
      question: "域名查询可以查什么？",
      answer:
        "可以查看 A、AAAA、CNAME 记录，以及解析 IP 的归属地、运营商参考；同时给出 HTTP 与 SSL 的基础摘要，但不能代替专项检测。",
    },
    {
      question: "为什么同一域名在不同网络查到不同 IP？",
      answer:
        "常见于 CDN 就近调度、智能 DNS 和递归解析器缓存。不同解析器拿到不同节点属于正常现象，对比时应固定一个解析器。",
    },
    {
      question: "域名解析到 IP 就代表网站能打开吗？",
      answer:
        "不代表。解析只覆盖 DNS 层，能否打开还要看端口、HTTP 状态、重定向、SSL 证书和服务端应用。",
    },
    {
      question: "CNAME 和 A 记录应该先看哪个？",
      answer:
        "有 CNAME 先确认别名目标是否正确，再看目标域名最终返回的 A 或 AAAA；没有 CNAME 时直接看地址记录。",
    },
    {
      question: "为什么显示无记录？",
      answer:
        "可能是域名或子域名拼写有误、记录类型不存在、记录刚添加还没同步，或别名链过长导致跟随失败。",
    },
    {
      question: "修改解析后多久生效？",
      answer:
        "没有统一时长。取决于原记录的 TTL、各级递归解析器的缓存和客户端缓存，旧值可能在不同网络中并存一段时间。",
    },
    {
      question: "查询结果能判断是否用了 CDN 吗？",
      answer:
        "只能做线索判断。命中常见 CNAME 后缀通常说明接入了 CDN 或托管平台；但普通代理模式可能只有 A/AAAA，没有 CNAME。",
    },
    {
      question: "IP 归属地准确吗？",
      answer:
        "通常到国家、省市和运营商级别，云服务器、CDN 节点、移动出口和代理场景容易偏差，不能用于精确定位或资产归属确认。",
    },
    {
      question: "支持 IPv6 吗？",
      answer:
        "支持查询 AAAA 记录。域名只发布 AAAA 时，没有 IPv6 出口的网络可能无法访问；A 与 AAAA 是两条独立记录。",
    },
    {
      question: "查询的域名会被保存吗？",
      answer:
        "不会持久化。结果只在服务端进程内短期缓存约三分钟以减少重复查询，不写入数据库和访问日志；页面统计不记录域名、IP 或状态码。",
    },
  ],
  "ip-lookup": [
    {
      question: "IP 归属地查询可以精确定位到个人吗？",
      answer:
        "不能。IP 归属地通常只能作为国家、省市、运营商或网络出口参考，不能用于精确定位个人或设备。",
    },
    {
      question: "为什么 IP 归属地和实际位置不同？",
      answer:
        "云服务器、代理、CDN、移动网络出口和运营商地址库更新都会导致归属地与实际使用位置不完全一致。",
    },
    {
      question: "打开页面显示的当前公网 IP 是什么？",
      answer:
        "它是当前网络访问本站时使用的公网出口 IP。切换 Wi-Fi、手机热点或代理后，这个地址可能会变化。",
    },
    {
      question: "内网 IP 可以查询归属地吗？",
      answer:
        "不能。内网 IP 只在局域网中使用，例如 10.x.x.x、192.168.x.x、172.16.x.x 到 172.31.x.x，不能代表真实互联网出口。",
    },
    {
      question: "Reverse DNS 反向解析结果代表什么？",
      answer:
        "它是 IP 地址对应的 PTR 主机名参考，可能为空、由服务商维护或与实际业务域名不同，不能单独证明资产归属。",
    },
  ],
  "http-headers": [
    {
      question: "HTTP Headers 检测返回 200 是否代表页面完全正常？",
      answer:
        "不一定。200 只代表请求得到成功响应，页面内容、脚本执行、登录态和业务数据仍需进一步检查。",
    },
    {
      question: "为什么检测到重定向？",
      answer:
        "常见原因包括 http 跳 https、www 跳根域、尾斜杠规范化、登录跳转或 CDN 规则。",
    },
    {
      question: "安全响应头缺失一定是高危漏洞吗？",
      answer:
        "不一定。它是安全加固信号，具体风险要结合页面类型、登录状态、是否嵌入第三方内容判断。",
    },
    {
      question: "可以检测内网地址吗？",
      answer:
        "不可以。工具应只检测公开 HTTP/HTTPS 地址，避免访问内网、回环或本机地址。",
    },
    {
      question: "响应时间可以代表网站性能吗？",
      answer:
        "不能。它只是本次服务端探测的耗时，受网络、重定向和目标负载影响，不能替代持续性能监控。",
    },
  ],
  "ssl-certificate": [
    {
      question: "证书未过期是否代表 HTTPS 一定正常？",
      answer:
        "不一定。还要检查域名是否匹配、证书链是否完整、浏览器是否信任以及服务器是否正确部署中间证书。",
    },
    {
      question: "为什么浏览器提示不安全但证书看起来有效？",
      answer:
        "可能是混合内容、证书链不完整、访问域名不匹配、旧协议或本地时间错误。",
    },
    {
      question: "剩余天数很少时应该怎么处理？",
      answer:
        "应尽快续期并验证新证书已部署到真实访问链路，尤其是 CDN、负载均衡和源站可能各有证书。",
    },
    {
      question: "通配符证书能覆盖所有层级吗？",
      answer:
        "不能。`*.example.com` 通常覆盖 `a.example.com`，不覆盖 `a.b.example.com`，也不覆盖根域本身。",
    },
    {
      question: "证书链不完整会有什么影响？",
      answer:
        "部分浏览器或客户端无法建立信任链，即使站点证书本身仍在有效期内，也可能出现连接失败或安全警告。",
    },
  ],
  "cron-parser": [
    {
      question: "Cron 表达式解析正确是否代表任务一定会执行？",
      answer:
        "不是。表达式正确只说明语法可读，实际执行还受任务平台、时区、权限、服务状态和调度器实现影响。",
    },
    {
      question: "五字段和六字段 Cron 有什么区别？",
      answer:
        "传统 Cron 常用五字段，部分框架在最左侧增加秒字段。复制表达式前必须确认目标平台规则。",
    },
    {
      question: "为什么任务时间差 8 小时？",
      answer:
        "常见原因是服务器或平台使用 UTC，而你按北京时间理解。应确认调度器时区配置。",
    },
    {
      question: "日期和星期同时写会怎样？",
      answer:
        "不同 Cron 实现规则可能不同，有的按或关系处理，有的限制更严格，关键任务必须在目标平台测试。",
    },
  ],
  "regex-tester": [
    {
      question: "正则测试通过是否代表生产校验安全？",
      answer:
        "不一定。在线测试只验证样本文本，生产校验还要考虑边界、性能、后端二次校验和恶意输入。",
    },
    {
      question: "为什么复制到代码里正则失效？",
      answer:
        "常见原因是字符串转义层级不同，例如反斜杠在代码字符串里可能需要再转义一次。",
    },
    {
      question: "为什么匹配到了不该匹配的内容？",
      answer:
        "通常是缺少 `^`、`$`、单词边界或使用了过宽的 `.*`，需要收紧匹配范围。",
    },
    {
      question: "能用一个正则完整校验 URL 吗？",
      answer:
        "可以写得很复杂，但维护成本高。重要场景更建议使用语言内置 URL 解析 API。",
    },
  ],
  timestamp: [
    {
      question: "10 位和 13 位时间戳怎么区分？",
      answer:
        "常见情况下 10 位是秒，13 位是毫秒。判断时也要结合接口文档和数值量级。",
    },
    {
      question: "为什么转换结果是 1970 年？",
      answer: "通常是把毫秒当秒、传入了过小数字，或字段为空时被默认解析为 0。",
    },
    {
      question: "时间戳本身有时区吗？",
      answer:
        "没有。时间戳表示绝对时刻，显示成本地时间、UTC 或北京时间是格式化阶段的选择。",
    },
    {
      question: "为什么显示时间差 8 小时？",
      answer: "通常是 UTC 和 Asia/Shanghai 显示混淆，或者重复做了时区换算。",
    },
  ],
  "javascript-formatter": [
    {
      question: "JavaScript 格式化会运行代码吗？",
      answer: "不会。工具只解析和重新排版文本，不执行函数、请求或脚本逻辑。",
    },
    {
      question: "格式化后代码是否一定正确？",
      answer:
        "不是。格式化只说明语法可解析，不代表类型、业务逻辑和运行结果正确。",
    },
    {
      question: "语法错误应该看哪一行？",
      answer:
        "先看提示行列，再检查该行和上一行的括号、引号、逗号和模板字符串是否闭合。",
    },
    {
      question: "压缩代码可以直接格式化吗？",
      answer:
        "可以。格式化会展开缩进和换行，便于阅读和排查，但不应覆盖原始代码副本。",
    },
  ],
  "html-formatter": [
    {
      question: "HTML 格式化会自动修复错误标签吗？",
      answer:
        "不会可靠修复。浏览器可能容错显示，但标签嵌套、闭合和属性错误仍需人工确认。",
    },
    {
      question: "script 和 style 里的内容会影响格式化吗？",
      answer: "会。内嵌脚本或样式如果语法异常，可能影响整体解析和错误提示。",
    },
    {
      question: "页面能显示是否代表 HTML 合法？",
      answer:
        "不代表。浏览器会自动修复部分无效标记，正式模板仍建议配合校验工具。",
    },
    {
      question: "模板语法都能格式化吗？",
      answer:
        "不一定。特定框架模板语法如果偏离标准 HTML，可能需要在项目工具链中格式化。",
    },
  ],
  "sql-formatter": [
    {
      question: "SQL 格式化会连接数据库吗？",
      answer: "不会。工具只处理 SQL 文本，不连接数据库，也不会执行查询。",
    },
    {
      question: "格式化后 SQL 是否一定能运行？",
      answer:
        "不是。表名、字段名、权限、方言差异和业务条件仍需在目标数据库验证。",
    },
    {
      question: "应该选择哪种数据库方言？",
      answer:
        "优先选择与你实际运行环境一致的方言，例如 MySQL、PostgreSQL、SQLite、SQL Server 或 BigQuery。",
    },
    {
      question: "危险 SQL 可以直接格式化吗？",
      answer:
        "可以整理文本，但 UPDATE、DELETE、DROP 等语句执行前必须确认环境、条件、备份和事务。",
    },
  ],
};

const TOOL_PILOT_CONTENT = {
  "ip-lookup": {
    scenarios: [
      {
        title: "判断访问来源",
        body: "查看公网 IP 的国家、省市和运营商参考信息。",
      },
      {
        title: "核对云服务器出口",
        body: "确认服务器、代理或 NAT 出口是否符合预期。",
      },
      {
        title: "区分公网和内网地址",
        body: "排查为什么局域网地址不能被公网直接访问。",
      },
      {
        title: "代理和 CDN 初步判断",
        body: "结合运营商和归属地判断是否可能经过中转。",
      },
    ],
    example: {
      title: "公共 DNS IP 示例",
      input: "8.8.8.8",
      steps: [
        "输入示例 IP。",
        "查看国家、城市、运营商等参考字段。",
        "理解归属地只是网络出口参考。",
      ],
    },
    resultFields: [
      {
        title: "国家/省市",
        body: "地址库中的归属地参考，不等于设备精确位置。",
      },
      { title: "运营商", body: "可能是电信运营商、云厂商或公共 DNS 服务。" },
      { title: "公网/内网", body: "内网地址不能直接从公网访问。" },
      { title: "参考位置", body: "适合排障和记录，不适合作为唯一风控证据。" },
    ],
    troubleshooting: [
      {
        title: "结果与实际城市不同",
        body: "运营商出口、代理和地址库更新都会造成差异。",
      },
      {
        title: "查不到内网 IP",
        body: "私有地址没有公网归属地，只能在局域网内解释。",
      },
      {
        title: "云厂商识别不准",
        body: "IP 段可能转让或地址库滞后，需结合 ASN/服务商后台确认。",
      },
      {
        title: "CDN 影响判断",
        body: "访问网站时看到的可能是 CDN 节点，不是源站 IP。",
      },
    ],
    dataHandling: [
      {
        title: "服务器查询地址库",
        body: "IP 归属地需要通过本地或服务端地址库返回参考结果。",
      },
      { title: "不采集精确定位", body: "工具不提供 GPS 或个人位置识别能力。" },
      { title: "结果仅供参考", body: "关键业务判断应结合多种信号。" },
    ],
  },
  "http-headers": {
    scenarios: [
      {
        title: "检查网站是否真实返回 200",
        body: "确认状态码、最终 URL 和响应时间。",
      },
      {
        title: "排查重定向链路",
        body: "查看 http 到 https、www 到根域等跳转是否符合预期。",
      },
      {
        title: "核对安全响应头",
        body: "检查 HSTS、CSP、X-Content-Type-Options 等加固信号。",
      },
      {
        title: "定位缓存或 CDN 问题",
        body: "观察 cache-control、server、via 等响应头线索。",
      },
    ],
    example: {
      title: "公开页面检测示例",
      input: "https://toolsbar.cn/",
      steps: [
        "输入完整 URL。",
        "查看状态码和最终 URL。",
        "检查重定向、安全头和分类响应头。",
      ],
    },
    resultFields: [
      {
        title: "Status Code",
        body: "HTTP 响应状态，200、301、404、502 代表不同处理方向。",
      },
      {
        title: "Final URL",
        body: "经过重定向后的最终地址，用于确认规范域名。",
      },
      {
        title: "Security Headers",
        body: "安全响应头缺失不一定失败，但会影响安全基线。",
      },
      {
        title: "Response Time",
        body: "可作为一次检测的耗时参考，不代表长期性能。",
      },
    ],
    troubleshooting: [
      {
        title: "连接超时",
        body: "检查目标是否公开可访问，或是否被防火墙和源站策略拦截。",
      },
      {
        title: "重定向过多",
        body: "检查 http/https、www、尾斜杠和登录跳转规则。",
      },
      {
        title: "安全头缺失",
        body: "根据页面类型逐项补充，不要机械复制不适配的 CSP。",
      },
      {
        title: "返回 403",
        body: "可能是 WAF、地区限制、User-Agent 或鉴权策略导致。",
      },
    ],
    dataHandling: [
      {
        title: "服务端请求目标 URL",
        body: "检测公开网页需要由服务端发起 HTTP/HTTPS 请求。",
      },
      {
        title: "限制内网目标",
        body: "工具应阻止内网、回环和本机地址，降低 SSRF 风险。",
      },
      { title: "不读取登录态", body: "检测不携带你的浏览器登录 Cookie。" },
    ],
  },
  "ssl-certificate": {
    scenarios: [
      { title: "上线前检查 HTTPS", body: "确认域名匹配、证书链和有效期。" },
      {
        title: "排查浏览器不安全提示",
        body: "定位过期、链不完整或域名不匹配问题。",
      },
      {
        title: "续期后验证部署",
        body: "确认新证书已经应用到 CDN、负载均衡或源站。",
      },
      { title: "多域名证书核对", body: "检查 SAN 列表是否覆盖访问域名。" },
    ],
    example: {
      title: "HTTPS 证书示例",
      input: "toolsbar.cn",
      steps: [
        "输入域名或 HTTPS 地址。",
        "查看颁发者、有效期和匹配状态。",
        "临近过期时安排续期并复查。",
      ],
    },
    resultFields: [
      { title: "颁发者", body: "证书由哪个 CA 签发，可辅助识别证书来源。" },
      { title: "有效期", body: "证书开始和结束时间，过期会导致浏览器拦截。" },
      { title: "域名匹配", body: "访问域名必须被证书 CN 或 SAN 覆盖。" },
      { title: "证书链", body: "中间证书缺失可能导致部分客户端不信任。" },
    ],
    troubleshooting: [
      { title: "证书过期", body: "续期后确认真实访问链路已经部署新证书。" },
      {
        title: "域名不匹配",
        body: "检查是否访问了未被证书覆盖的子域名或根域。",
      },
      { title: "链不完整", body: "在服务器或 CDN 配置中补齐中间证书。" },
      {
        title: "本地时间错误",
        body: "客户端时间异常也会导致证书有效期判断失败。",
      },
    ],
    dataHandling: [
      {
        title: "服务端建立 TLS 连接",
        body: "证书检测需要连接公开站点并读取证书信息。",
      },
      { title: "不需要账号", body: "公开 HTTPS 证书无需登录即可检查。" },
      {
        title: "结果代表当前连接",
        body: "CDN 多节点可能需要从多个网络继续复核。",
      },
    ],
  },
  "cron-parser": {
    scenarios: [
      {
        title: "上线前核对定时任务",
        body: "预览未来执行时间，避免频率或日期写错。",
      },
      {
        title: "排查任务没按时运行",
        body: "先确认表达式和时区，再看调度器日志。",
      },
      { title: "迁移不同平台", body: "比较五字段、六字段和平台扩展语法差异。" },
      { title: "解释复杂排期", body: "把月、周、步长和范围拆开阅读。" },
    ],
    example: {
      title: "工作日 9 点示例",
      input: "0 9 * * 1-5",
      steps: [
        "输入表达式。",
        "查看字段含义。",
        "确认下几次执行时间和目标时区。",
      ],
    },
    resultFields: [
      { title: "分钟/小时", body: "控制一天内的执行时刻。" },
      { title: "日期/月", body: "控制每月或特定月份的执行范围。" },
      { title: "星期", body: "控制一周中的执行日，不同平台编号可能不同。" },
      { title: "下次执行", body: "用于快速发现频率过高或时区偏差。" },
    ],
    troubleshooting: [
      { title: "时区偏差", body: "确认服务器、容器或平台是否使用 UTC。" },
      { title: "字段数量不对", body: "检查目标平台需要五字段还是六字段。" },
      { title: "任务重复执行", body: "日期和星期同时填写时需确认平台规则。" },
      { title: "表达式过于频繁", body: "高频任务应评估执行耗时、锁和幂等性。" },
    ],
    dataHandling: [
      {
        title: "浏览器本地解析",
        body: "表达式解释和预览不需要连接你的服务器。",
      },
      { title: "不读取任务配置", body: "工具只处理输入文本，不访问调度平台。" },
      { title: "以平台为准", body: "最终执行结果仍由目标 Cron 实现决定。" },
    ],
  },
  "regex-tester": {
    scenarios: [
      {
        title: "表单规则上线前测试",
        body: "用正反样本验证邮箱、URL、编号等格式。",
      },
      { title: "提取日志片段", body: "测试捕获组是否能稳定提取目标字段。" },
      { title: "排查匹配过宽", body: "观察贪婪匹配、边界和转义问题。" },
      { title: "教学和沟通", body: "用样本文本解释表达式每一段的效果。" },
    ],
    example: {
      title: "简单邮箱示例",
      input: "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$",
      steps: [
        "输入正则。",
        "准备正常邮箱和错误样本。",
        "查看匹配结果并调整边界。",
      ],
    },
    resultFields: [
      { title: "匹配结果", body: "显示表达式命中的文本片段。" },
      { title: "捕获组", body: "括号中的子表达式可用于提取字段。" },
      { title: "边界", body: "^、$ 和单词边界决定是否匹配整段。" },
      { title: "标志位", body: "全局、多行、忽略大小写会改变匹配行为。" },
    ],
    troubleshooting: [
      { title: "匹配太多", body: "收紧字符范围，减少 `.*`，补充边界。" },
      { title: "复制到代码失效", body: "检查字符串里的反斜杠转义。" },
      {
        title: "中文或换行异常",
        body: "确认字符范围、unicode 支持和多行模式。",
      },
      { title: "性能过慢", body: "避免复杂回溯，准备长文本样本测试。" },
    ],
    dataHandling: [
      { title: "浏览器本地测试", body: "正则和样本文本在当前浏览器中匹配。" },
      { title: "不替代后端校验", body: "生产输入仍需后端二次校验。" },
      { title: "样本可脱敏", body: "日志和用户数据建议先替换敏感字段。" },
    ],
  },
  timestamp: {
    scenarios: [
      { title: "接口联调时间字段", body: "确认字段是秒、毫秒还是日期字符串。" },
      { title: "排查 1970 年问题", body: "判断是否单位传错或空值被解析成 0。" },
      { title: "日志时间换算", body: "在本地时间和 UTC 之间快速对照。" },
      {
        title: "排期和过期时间确认",
        body: "检查 token、缓存或任务时间是否符合预期。",
      },
    ],
    example: {
      title: "秒级时间戳示例",
      input: "1721600000",
      steps: [
        "输入 10 位时间戳。",
        "查看本地时间和 UTC。",
        "再乘以 1000 对比毫秒单位。",
      ],
    },
    resultFields: [
      { title: "秒级", body: "常见 10 位，后端接口和 JWT 常用。" },
      { title: "毫秒级", body: "常见 13 位，JavaScript Date 常用。" },
      { title: "本地时间", body: "按当前浏览器或选择时区显示。" },
      { title: "UTC", body: "跨系统对齐时常用的标准时间。" },
    ],
    troubleshooting: [
      { title: "1970 年", body: "检查是否把毫秒当秒或传入空值。" },
      { title: "差 8 小时", body: "区分 UTC 和北京时间显示，不要重复换算。" },
      { title: "过期判断错误", body: "确认 exp 等字段单位通常是秒。" },
      { title: "日期字符串歧义", body: "带时区偏移的 ISO 字符串更稳定。" },
    ],
    dataHandling: [
      { title: "浏览器本地换算", body: "时间戳转换不需要上传到服务器。" },
      { title: "不修改系统时间", body: "工具只做显示和计算。" },
      { title: "以接口文档为准", body: "字段单位最终应由系统约定确认。" },
    ],
  },
  "javascript-formatter": {
    scenarios: [
      {
        title: "阅读压缩代码片段",
        body: "展开缩进和换行，便于定位函数与对象结构。",
      },
      {
        title: "提交前统一风格",
        body: "临时代码片段可按缩进、引号和分号规则整理。",
      },
      {
        title: "定位语法错误",
        body: "根据解析错误行列检查括号、引号和模板字符串。",
      },
      { title: "分享示例代码", body: "把一行示例整理为更容易阅读的格式。" },
    ],
    example: {
      title: "压缩 JS 示例",
      input: "const add=(a,b)=>{return a+b};console.log(add(1,2));",
      steps: [
        "粘贴示例代码。",
        "选择缩进和引号规则。",
        "格式化后检查函数结构。",
      ],
    },
    resultFields: [
      { title: "缩进", body: "显示代码块层级，帮助阅读作用域。" },
      { title: "换行", body: "让对象、数组和函数调用更清晰。" },
      { title: "语法错误", body: "提示位置通常在错误点或其后一行。" },
      { title: "格式化结果", body: "只改变排版，不改变业务逻辑。" },
    ],
    troubleshooting: [
      { title: "字符串未闭合", body: "检查单双引号和模板字符串反引号。" },
      { title: "括号缺失", body: "从提示行向上找最近的函数、对象或数组。" },
      { title: "格式化失败", body: "保留原文，先修语法再格式化。" },
      { title: "结果风格不一致", body: "按项目 ESLint/Prettier 配置为准。" },
    ],
    dataHandling: [
      { title: "浏览器本地格式化", body: "代码文本在当前浏览器中处理。" },
      { title: "不会执行代码", body: "工具不运行输入脚本。" },
      {
        title: "敏感代码先脱敏",
        body: "内部变量、接口和密钥建议替换后再粘贴。",
      },
    ],
  },
  "html-formatter": {
    scenarios: [
      { title: "整理压缩 HTML", body: "展开标签层级，快速看清结构。" },
      {
        title: "排查标签闭合",
        body: "检查 div、section、table 等嵌套是否异常。",
      },
      { title: "查看长属性", body: "让 class、data、aria 属性更容易校对。" },
      { title: "整理内嵌代码", body: "辅助阅读 script 和 style 片段。" },
    ],
    example: {
      title: "HTML 片段示例",
      input: "<main><section><h1>ToolsBar</h1><p>在线工具</p></section></main>",
      steps: [
        "粘贴 HTML。",
        "执行格式化。",
        "检查 main、section、标题和段落层级。",
      ],
    },
    resultFields: [
      { title: "标签层级", body: "缩进反映元素包含关系。" },
      { title: "属性", body: "长属性整理后更容易发现遗漏或拼写错误。" },
      { title: "内嵌脚本", body: "script 中错误可能影响整体格式化。" },
      { title: "无效标记", body: "浏览器能显示不代表 HTML 合法。" },
    ],
    troubleshooting: [
      { title: "标签错位", body: "检查最近的未闭合标签。" },
      { title: "模板语法报错", body: "框架语法可能需要项目专用格式化器。" },
      { title: "属性引号冲突", body: "检查属性值内部引号是否转义。" },
      { title: "script/style 失败", body: "单独检查内嵌 JS 或 CSS 语法。" },
    ],
    dataHandling: [
      { title: "浏览器本地格式化", body: "HTML 文本在当前浏览器中处理。" },
      {
        title: "不加载外部资源",
        body: "格式化文本不会请求其中引用的图片或脚本。",
      },
      { title: "保留原文副本", body: "修复无效标记前建议先保存原始片段。" },
    ],
  },
  "sql-formatter": {
    scenarios: [
      { title: "阅读复杂查询", body: "拆分 SELECT、JOIN、WHERE 和 ORDER BY。" },
      { title: "评审 SQL 变更", body: "让条件、排序和聚合字段更容易检查。" },
      {
        title: "切换数据库方言",
        body: "按 MySQL、PostgreSQL 等环境选择格式化规则。",
      },
      {
        title: "上线前检查危险语句",
        body: "更清楚地查看 UPDATE/DELETE 条件。",
      },
    ],
    example: {
      title: "查询格式化示例",
      input:
        "select u.id,u.name,count(o.id) from users u left join orders o on o.user_id=u.id where u.active=1 group by u.id,u.name;",
      steps: [
        "粘贴 SQL。",
        "选择数据库方言。",
        "格式化后检查 JOIN、WHERE 和 GROUP BY。",
      ],
    },
    resultFields: [
      { title: "SELECT 字段", body: "查看返回列和别名是否符合预期。" },
      { title: "JOIN 条件", body: "检查是否遗漏关联条件导致笛卡尔积。" },
      { title: "WHERE 条件", body: "危险更新和删除最需要确认过滤条件。" },
      { title: "方言", body: "不同数据库的函数、分页和引用符可能不同。" },
    ],
    troubleshooting: [
      { title: "方言错误", body: "切换到实际数据库类型后重试。" },
      { title: "语法不完整", body: "检查括号、字符串和子查询是否闭合。" },
      {
        title: "格式化后不能执行",
        body: "字段、权限和业务逻辑仍需数据库验证。",
      },
      { title: "危险语句", body: "执行前确认事务、备份和环境。" },
    ],
    dataHandling: [
      { title: "浏览器本地格式化", body: "SQL 文本不连接数据库。" },
      { title: "不会执行查询", body: "工具只整理文本，不读取或修改数据。" },
      {
        title: "敏感信息先脱敏",
        body: "库名、表名、字段和条件中的隐私值建议替换。",
      },
    ],
  },
};

const LOCALIZED_TOOL_COPY = {
  "ip-lookup": {
    name: "IP 归属地查询",
    title: "IP地址查询 - 打开即看我的公网IP与归属地 | {{SITE_NAME}}",
    h1: "IP地址查询",
    description:
      "打开页面即可查看当前公网 IP、网络归属地区与运营商，也可查询任意 IPv4/IPv6 地址的归属地、IP 类型和网络范围。查询结果反映网络出口或资源归属，仅供参考。",
    keywords: [
      "IP 地址查询",
      "IP 归属地查询",
      "我的 IP",
      "IPv4 查询",
      "IPv6 查询",
      "运营商查询",
    ],
    howTo: [
      "直接查看页面识别的当前公网 IP，或输入指定 IPv4/IPv6 地址。",
      "点击查询并查看地址类型、网络范围、地区、运营商和 Reverse DNS。",
      "结合数据来源与更新时间判断结果是否适合当前排查场景。",
    ],
  },
  "domain-lookup": {
    name: "域名查询",
    title: "域名查询工具 - 查解析 IP、归属地与是否走 CDN | {{SITE_NAME}}",
    h1: "域名查询工具",
    description:
      "输入域名即可查询 DNS 解析记录（A、AAAA、CNAME）、解析出的 IP 归属地与常见 CDN 识别结果，并附 www 与非 www 的解析对照；同时汇总 HTTP 响应与 SSL 证书状态摘要。免费、无需登录，适合排查解析未生效、更换主机或 CDN 后的访问异常，结果仅供参考，以服务商控制台实际配置为准。",
    keywords: ["域名查询", "域名解析", "域名查询 IP", "CNAME 查询", "IP 解析"],
    howTo: [
      "输入需要查询的域名。",
      "查看解析得到的 IPv4、IPv6 和 CNAME 记录。",
      "对照结果检查 DNS、主机和访问配置。",
    ],
  },
  "whois-lookup": {
    name: "域名注册信息查询",
    title:
      "域名注册信息查询（Whois）- 查注册商、到期时间与域名状态 | {{SITE_NAME}}",
    h1: "域名注册信息查询（Whois）",
    description:
      "输入域名即可查询注册局 RDAP 记录，查看注册商、注册与到期时间、域名状态、DNS 服务器与 DNSSEC 状态，用于核对域名归属与到期续费风险；未被 RDAP 覆盖的后缀（如 .cn/.de/.jp 等 ccTLD）会自动改用注册局 WHOIS 查询。结果来自公开数据，仅供参考，请以注册商后台为准。",
    keywords: ["whois查询", "域名注册信息", "域名到期查询", "域名注册商"],
    howTo: [
      "输入需要查询的域名。",
      "查看注册商、注册与到期时间、域名状态和 DNS 服务器。",
      "后缀未被 RDAP 覆盖时，按提示改用注册局 WHOIS 查询。",
    ],
  },
  "dns-lookup": {
    name: "DNS 查询",
    h1: "DNS 查询工具",
    description: "查询 A、AAAA、CNAME、MX、TXT、NS 和 SOA 等常见 DNS 记录。",
    keywords: ["DNS 查询", "DNS 记录", "MX 查询", "TXT 查询"],
    howTo: [
      "输入域名。",
      "选择需要查询的 DNS 记录类型。",
      "查看返回记录，并在解析未生效时稍后重试。",
    ],
  },
  "postcode-lookup": {
    name: "邮政编码查询",
    title: "邮政编码查询 - 按邮编或省市区查常用邮编 | {{SITE_NAME}}",
    h1: "邮政编码查询：邮编与地区双向查询",
    description:
      "邮政编码查询支持按完整 6 位邮编或邮编前缀查地区候选，也可按省、市、区县名称查常用邮编。结果来自公开资料整理，非官方实时库，不支持街道门牌解析；寄递前请按完整地址向当地邮政服务核对。",
    keywords: ["邮政编码查询", "邮编查询", "地区邮编", "邮编参考"],
    howTo: [
      "输入完整 6 位邮编、邮编前缀，或省、市、区县名称。",
      "查看候选地区、常用邮编和原始匹配类型。",
      "遇到同名地区或多个候选时结合完整行政区判断，寄递前再向当地邮政服务核对。",
    ],
  },
  "json-format": {
    name: "JSON 格式化",
    h1: "JSON 格式化工具",
    description: "格式化、压缩并校验 JSON 文本，适合接口调试和数据清理。",
    keywords: ["JSON 格式化", "JSON 校验", "JSON 压缩", "接口调试"],
    howTo: [
      "粘贴 JSON 文本。",
      "选择格式化、压缩或校验。",
      "复制处理后的结果，或根据错误提示定位问题。",
    ],
  },
  "json-to-csv": {
    name: "JSON 转 CSV",
    h1: "JSON 转 CSV 工具",
    description:
      "把 JSON 对象数组转换成 CSV 表格文本，方便粘贴到表格或报表中。",
    keywords: ["JSON 转 CSV", "CSV 转换", "表格转换", "数据整理"],
    howTo: [
      "粘贴 JSON 对象数组。",
      "点击转换生成 CSV。",
      "复制表格文本到电子表格或文件中。",
    ],
  },
  "url-parser": {
    name: "URL 解析器",
    h1: "URL 解析器",
    description: "拆解 URL 的协议、域名、路径、查询参数和锚点片段。",
    keywords: ["URL 解析", "链接解析", "查询参数", "网址结构"],
    howTo: [
      "粘贴完整 URL。",
      "点击解析并查看各组成部分。",
      "复制需要的查询参数或链接结构信息。",
    ],
  },
  base64: {
    name: "Base64 编码解码",
    h1: "Base64 编码解码工具",
    description:
      "编码和解码 Base64 文本，支持 UTF-8 内容和常见 Base64URL 数据。",
    keywords: ["Base64 编码", "Base64 解码", "文本编码", "Base64 转换"],
    howTo: [
      "粘贴文本或 Base64 数据。",
      "选择编码或解码。",
      "复制转换后的结果。",
    ],
  },
  timestamp: {
    name: "时间戳转换",
    h1: "时间戳转换工具",
    description: "在 Unix 时间戳、可读日期、本地时间和 UTC 时间之间快速互转。",
    keywords: ["时间戳转换", "Unix 时间", "UTC 转换", "日期转换"],
    howTo: [
      "输入时间戳或日期。",
      "在秒、毫秒、本地时间和 UTC 之间转换。",
      "复制日志、接口或排期需要的标准化时间。",
    ],
  },
  "uuid-generator": {
    name: "UUID 生成器",
    h1: "UUID 生成器",
    description: "批量生成 UUID，并可按需要切换大小写和连字符格式。",
    keywords: ["UUID 生成", "GUID 生成", "唯一标识符", "批量 UUID"],
    howTo: [
      "选择需要生成的数量。",
      "设置大小写和连字符选项。",
      "复制生成的 UUID 用于测试数据或配置。",
    ],
  },
  "hash-generator": {
    name: "哈希生成",
    h1: "哈希生成工具",
    description: "为文本生成 MD5、SHA 等常见哈希摘要，便于快速对比和记录。",
    keywords: ["哈希生成", "MD5", "SHA256", "摘要计算"],
    howTo: [
      "粘贴源文本。",
      "选择或查看需要的哈希算法结果。",
      "复制摘要用于对比、校验或文档记录。",
    ],
  },
  "regex-tester": {
    name: "正则测试器",
    h1: "正则表达式测试器",
    description: "用样本文本测试正则表达式，查看匹配结果、位置和捕获组。",
    keywords: ["正则测试", "正则表达式", "匹配测试", "捕获组"],
    howTo: [
      "输入正则表达式。",
      "粘贴样本文本。",
      "运行匹配并查看命中内容和捕获组。",
    ],
  },
  "jwt-parser": {
    name: "JWT 解析器",
    h1: "JWT 解析器",
    description: "本地解码 JWT Header 和 Payload，辅助认证调试和声明检查。",
    keywords: ["JWT 解析", "Token 解码", "认证调试", "Payload 查看"],
    howTo: [
      "粘贴 JWT Token。",
      "解码 Header 和 Payload。",
      "检查声明、过期时间和调试所需字段。",
    ],
  },
  "cron-parser": {
    name: "Cron 解析器",
    h1: "Cron 表达式解析器",
    description: "解析 Cron 表达式并预览接下来的执行时间。",
    keywords: ["Cron 解析", "定时任务", "Crontab", "执行时间"],
    howTo: [
      "输入 Cron 表达式。",
      "解析各字段含义。",
      "查看后续执行时间，用于核对排期。",
    ],
  },
  "utm-builder": {
    name: "UTM 链接生成器",
    h1: "UTM 链接生成器",
    description: "生成包含来源、媒介、活动、内容和关键词参数的推广链接。",
    keywords: ["UTM 生成", "推广链接", "Campaign URL", "广告追踪"],
    howTo: [
      "输入落地页 URL。",
      "填写 UTM 来源、媒介和活动等字段。",
      "生成并复制推广链接。",
    ],
  },
  "utm-analyzer": {
    name: "UTM 参数提取",
    h1: "UTM 参数提取器",
    description: "从一个或多个推广链接中提取并对比 UTM 参数。",
    keywords: ["UTM 参数", "UTM 提取", "推广链接检查", "广告链接分析"],
    howTo: [
      "粘贴推广链接列表。",
      "提取各链接的 UTM 字段。",
      "检查缺失或命名不一致的参数。",
    ],
  },
  "keyword-grouper": {
    name: "关键词分组",
    h1: "关键词分组工具",
    description: "按规则整理关键词列表，适合 SEO、广告和内容规划。",
    keywords: ["关键词分组", "词库整理", "SEO 关键词", "广告词"],
    howTo: [
      "粘贴关键词列表。",
      "设置分组规则或分隔方式。",
      "复制整理后的关键词分组结果。",
    ],
  },
  "xiaohongshu-cover": {
    name: "小红书封面生成器",
    h1: "小红书封面生成器",
    description:
      "在线制作 3:4 小红书图文封面，支持选择模板、编辑标题标签、调整颜色字号、上传背景图片并导出高清 PNG。所有内容均在浏览器本地处理。",
    keywords: [
      "小红书封面生成器",
      "小红书封面制作",
      "小红书图文封面",
      "3:4 封面",
      "小红书模板",
    ],
    howTo: [
      "选择一个适合笔记风格的封面模板。",
      "填写主标题、副标题和顶部标签，并调整颜色与字号。",
      "按需上传背景图片，预览后下载 PNG 封面。",
    ],
  },
  "text-stats": {
    name: "文本字符统计",
    h1: "文本字符统计工具",
    description: "统计字符数、字数、行数等文本长度指标。",
    keywords: ["字符统计", "字数统计", "文本统计", "行数统计"],
    howTo: [
      "粘贴文本。",
      "查看字符数、字数和行数。",
      "将统计结果用于编辑、发布或篇幅检查。",
    ],
  },
  "text-dedupe-sort": {
    name: "文本去重排序",
    h1: "文本去重排序工具",
    description: "按行去重、清理空行并排序文本列表。",
    keywords: ["文本去重", "去重排序", "删除重复行", "文本清理"],
    howTo: [
      "粘贴按行排列的文本。",
      "选择去重、清理和排序选项。",
      "复制处理后的文本结果。",
    ],
  },
  "character-limit": {
    name: "字符限制检查",
    h1: "字符限制检查器",
    description: "检查标题、描述和正文是否符合常见字符长度限制。",
    keywords: ["字符限制", "标题字数", "描述字数", "篇幅检查"],
    howTo: [
      "输入标题、描述或正文。",
      "运行字符限制检查。",
      "根据剩余或超限提示调整文案。",
    ],
  },
  "batch-replace": {
    name: "文本批量替换",
    h1: "文本批量替换工具",
    description: "用多条查找替换规则批量清理文案、链接和结构化文本。",
    keywords: ["批量替换", "查找替换", "文本清理", "文案替换"],
    howTo: [
      "粘贴原始文本。",
      "添加多条替换规则。",
      "执行替换并复制清理后的结果。",
    ],
  },
  "case-converter": {
    name: "大小写转换",
    h1: "大小写转换工具",
    description:
      "在 camelCase、PascalCase、snake_case、kebab-case、大小写等格式之间转换。",
    keywords: ["大小写转换", "驼峰命名", "下划线命名", "短横线命名"],
    howTo: ["粘贴单词或标识符。", "选择目标命名格式。", "复制转换后的结果。"],
  },
  "currency-converter": {
    name: "货币换算",
    h1: "货币换算工具",
    description: "在常见币种之间快速换算，提供清晰的金额换算参考。",
    keywords: ["货币换算", "汇率换算", "币种转换", "金额换算"],
    howTo: ["输入金额。", "选择来源币种和目标币种。", "计算并查看换算结果。"],
  },
  "timezone-converter": {
    name: "时区换算器",
    h1: "时区换算器",
    description: "在常见时区之间转换日期和时间，适合排期、会议和日志核对。",
    keywords: ["时区换算", "世界时间", "UTC 转换", "时差计算"],
    howTo: [
      "输入日期和时间。",
      "选择来源时区和目标时区。",
      "复制换算后的时间用于排期或沟通。",
    ],
  },
  "color-converter": {
    name: "颜色转换",
    h1: "颜色转换工具",
    description: "在 HEX、RGB 和 HSL 等常见颜色格式之间转换。",
    keywords: ["颜色转换", "HEX 转 RGB", "HSL 转换", "CSS 颜色"],
    howTo: [
      "输入 HEX、RGB 或 HSL 颜色值。",
      "转换为其他常见格式。",
      "复制 CSS 或设计标注需要的颜色值。",
    ],
  },
  "url-encode": {
    name: "URL 编码解码",
    h1: "URL 编码解码工具",
    description: "编码和解码 URL 组件、查询字符串和链接片段。",
    keywords: ["URL 编码", "URL 解码", "百分号编码", "链接编码"],
    howTo: ["粘贴文本或 URL 片段。", "选择编码或解码。", "复制转换后的结果。"],
  },
  "qr-generator": {
    name: "二维码生成器",
    h1: "二维码生成器",
    description: "把文本或 URL 生成二维码，方便分享和快速访问。",
    keywords: ["二维码生成", "QR Code", "链接二维码", "文本二维码"],
    howTo: ["输入 URL 或文本。", "生成二维码。", "下载或复制结果用于分享。"],
  },
  "password-generator": {
    name: "随机密码生成器",
    h1: "随机密码生成器",
    description: "按长度和字符选项生成随机密码，适合临时凭据和账号安全。",
    keywords: ["密码生成", "随机密码", "强密码", "临时密码"],
    howTo: [
      "选择长度和字符类型。",
      "生成随机密码。",
      "复制合适的密码用于临时或账号场景。",
    ],
  },
  "mbti-test": {
    name: "MBTI 性格类型测试",
    h1: "MBTI 性格类型测试",
    description:
      "免费在线 MBTI 性格类型测试，通过 44 道原创情境题了解 E/I、S/N、T/F、J/P 四个维度的偏好，完成后查看类型说明、维度得分与倾向强弱。答题和计分均在浏览器本地完成，无需注册；测试结果用于自我观察和交流参考，不替代专业心理评估。",
    keywords: ["MBTI 测试", "性格测试", "16 型人格", "人格类型"],
    howTo: ["完成全部题目。", "提交测试。", "查看类型摘要和维度得分。"],
  },
  "running-pace-calculator": {
    name: "跑步配速计算器",
    h1: "跑步配速计算器",
    description: "计算配速、速度、用时和距离，适合常见跑步训练与比赛场景。",
    keywords: ["跑步配速", "配速计算", "马拉松配速", "速度换算"],
    howTo: [
      "输入距离、用时、配速或速度。",
      "选择计算模式。",
      "复制估算的配速、速度和分段时间。",
    ],
  },
};

// 工具上线月份。首页「近期新增与优化」据此自动派生「新增工具」条目，
// 新增工具时必须在这里登记，否则不会出现在首页更新卡片里。
// 允许写 YYYY-MM（只知道到月份时）；当前取值来源是站点自己发布过的 2026-07 更新说明，
// 不是回推的猜测值，未在更新说明中出现过的旧工具一律留空。
const TOOL_ADDED_DATES = {
  "whois-lookup": "2026-12-10",
  "running-pace-calculator": "2026-07",
  "utm-analyzer": "2026-07",
  "keyword-grouper": "2026-07",
  "character-limit": "2026-07",
};

const ALL_TOOL_DEFINITIONS = [
  tool(
    "site-check",
    "Website Site Check",
    "网站综合诊断",
    "network",
    "输入域名或首页地址，汇总检查 DNS、IP、HTTP/HTTPS、重定向、SSL 证书、安全响应头和邮件记录，并按证据给出分级建议。",
    ["网站综合诊断", "网站检测", "域名健康检查", "HTTPS 检测"],
    [
      "输入域名或完整的 HTTP/HTTPS 首页地址。",
      "等待 DNS、IP、HTTP/HTTPS 和 SSL 模块完成。",
      "根据重点发现和下一步入口排查网站配置。",
    ],
    ["domain-lookup", "dns-lookup", "http-headers", "ssl-certificate"],
  ),
  tool(
    "ip-lookup",
    "IP Lookup",
    "IP 归属地查询",
    "network",
    "Find the region, city, ISP, and reference location for a public IP address.",
    ["ip lookup", "ip address lookup", "ip location", "IP 查询"],
    [
      "Enter an IPv4 or IPv6 address.",
      "Run the lookup and review the returned region and ISP.",
      "Copy or compare the result for troubleshooting.",
    ],
    ["domain-lookup", "dns-lookup", "cidr-calculator", "ssl-certificate"],
    ARTICLE_BY_TOPIC.ip,
  ),
  tool(
    "domain-lookup",
    "Domain Lookup",
    "域名查询",
    "network",
    "Resolve a domain name to IPv4, IPv6, CNAME, and related IP location details.",
    ["domain lookup", "domain resolver", "CNAME lookup", "域名查询"],
    [
      "Enter a domain name.",
      "Check resolved IPv4, IPv6, and CNAME records.",
      "Use the result to compare DNS and hosting behavior.",
    ],
    ["dns-lookup", "http-headers", "ssl-certificate", "ip-lookup"],
    ARTICLE_BY_TOPIC.domain,
  ),
  tool(
    "whois-lookup",
    "Whois Lookup",
    "域名注册信息查询",
    "network",
    "查询域名的注册商、注册与到期时间、域名状态、DNS 服务器和 DNSSEC 状态，数据来自注册局 RDAP 服务，覆盖已支持 RDAP 的通用后缀。",
    ["whois查询", "域名注册信息", "域名到期查询", "whois lookup"],
    [
      "输入要查询的域名，例如 example.com。",
      "查看注册商、注册与到期时间、域名状态和 DNS 服务器。",
      "需要判断解析是否生效时，继续使用域名查询或 DNS 查询。",
    ],
    ["domain-lookup", "dns-lookup", "ssl-certificate", "ip-lookup"],
    ARTICLE_BY_TOPIC.domain,
  ),
  tool(
    "dns-lookup",
    "DNS Lookup",
    "DNS 查询",
    "network",
    "Query common DNS record types including A, AAAA, CNAME, MX, TXT, NS, and SOA.",
    ["dns lookup", "DNS records", "MX lookup", "TXT lookup"],
    [
      "Enter a domain name.",
      "Choose the DNS record type.",
      "Review returned records and retry after DNS propagation if needed.",
    ],
    ["domain-lookup", "http-headers", "ssl-certificate", "ip-lookup"],
    ARTICLE_BY_TOPIC.dns,
  ),
  tool(
    "postcode-lookup",
    "Postcode Lookup",
    "邮政编码查询",
    "network",
    "Search common postcode and area references by code or location keyword.",
    ["postcode lookup", "zip lookup", "postal code", "邮编查询"],
    [
      "Enter a postcode or area keyword.",
      "Review matching locations.",
      "Use the result as a quick reference before shipping or forms.",
    ],
    ["timezone-converter", "currency-converter", "running-pace-calculator"],
  ),
  tool(
    "http-headers",
    "HTTP Headers 查看器",
    "HTTP Headers 查看器",
    "network",
    "检测公开网页的状态码、最终 URL、重定向、响应时间和分类响应头，并检查常见安全响应头。",
    ["HTTP Headers", "响应头检测", "安全响应头", "网站状态检测"],
    [
      "输入完整的公开 HTTP 或 HTTPS URL。",
      "开始检测并查看状态、重定向、安全检查和分类响应头。",
      "按需复制 JSON 或纯文本结果用于排查。",
    ],
    [
      "ssl-certificate",
      "http-status-code",
      "dns-lookup",
      "domain-lookup",
      "ip-lookup",
    ],
  ),
  tool(
    "http-status-code",
    "HTTP 状态码查询",
    "HTTP 状态码查询",
    "network",
    "本地查询常见 HTTP 状态码的含义、常见原因和处理建议，覆盖重定向、客户端错误和服务器错误。",
    ["HTTP 状态码", "404 查询", "502 错误", "HTTP status code"],
    [
      "输入三位 HTTP 状态码或点击重点状态码。",
      "查看标准名称、含义和常见触发原因。",
      "按照处理建议排查客户端、网关或服务器问题。",
    ],
    ["http-headers", "domain-lookup", "dns-lookup", "cron-parser"],
  ),
  tool(
    "ssl-certificate",
    "SSL Certificate Checker",
    "SSL证书检测",
    "network",
    "检测公开网站 SSL 证书的颁发者、有效期、剩余天数、域名匹配、信任状态和证书链信息。",
    ["SSL证书检测", "HTTPS证书查询", "证书过期", "证书链"],
    [
      "输入公开网站域名或 HTTPS 地址。",
      "检测证书并查看有效期、域名匹配和信任状态。",
      "检查证书链并在临近过期时安排续期。",
    ],
    ["http-headers", "dns-lookup", "domain-lookup", "ip-lookup"],
  ),
  tool(
    "cidr-calculator",
    "CIDR Calculator",
    "CIDR/子网计算器",
    "network",
    "在浏览器本地计算 IPv4 CIDR 的网络地址、广播地址、可用范围、地址数量、子网掩码和通配符掩码。",
    ["CIDR计算器", "子网计算器", "IPv4掩码", "广播地址"],
    [
      "输入 IPv4 地址与 CIDR 前缀。",
      "计算网络边界、可用范围和地址数量。",
      "查看二进制结果并复制用于网络配置。",
    ],
    ["ip-lookup", "dns-lookup", "domain-lookup", "ssl-certificate"],
  ),
  tool(
    "json-format",
    "JSON Formatter",
    "JSON 格式化工具",
    "developer",
    "Format, minify, and validate JSON text for API debugging and data cleanup.",
    ["json formatter", "json beautifier", "json validator", "JSON 格式化"],
    [
      "Paste JSON text.",
      "Format, compress, or validate it.",
      "Copy the cleaned output or inspect the error position.",
    ],
    ["javascript-formatter", "sql-formatter", "jwt-parser", "json-to-csv"],
    ARTICLE_BY_TOPIC.json,
  ),
  tool(
    "json-to-csv",
    "JSON to CSV",
    "JSON 转 CSV 工具",
    "developer",
    "Convert an array of JSON objects into CSV text for spreadsheets and reports.",
    ["json to csv", "csv converter", "JSON 转 CSV"],
    [
      "Paste a JSON object array.",
      "Convert it to CSV.",
      "Copy the table text into a spreadsheet or file.",
    ],
    ["json-format", "text-stats", "batch-replace"],
    ARTICLE_BY_TOPIC.json,
  ),
  tool(
    "url-parser",
    "URL Parser",
    "URL 解析器",
    "developer",
    "Break a URL into protocol, host, path, query parameters, and hash fragments.",
    ["url parser", "query parser", "link analyzer", "URL 解析"],
    [
      "Paste a full URL.",
      "Parse each URL component.",
      "Copy query parameters or inspect tracking fields.",
    ],
    ["url-encode", "utm-analyzer", "dns-lookup"],
    ARTICLE_BY_TOPIC.utm,
  ),
  tool(
    "base64",
    "Base64 Encoder Decoder",
    "Base64 编码解码工具",
    "developer",
    "Encode and decode Base64 text, including UTF-8 content and Base64URL-style data.",
    ["base64 encode", "base64 decode", "Base64 转换"],
    [
      "Paste text or Base64 data.",
      "Choose encode or decode.",
      "Copy the converted result.",
    ],
    ["json-format", "url-encode", "jwt-parser"],
    ARTICLE_BY_TOPIC.base64,
  ),
  tool(
    "timestamp",
    "Timestamp Converter",
    "时间戳转换工具",
    "developer",
    "Convert Unix timestamps and readable dates across local time and UTC views.",
    ["timestamp converter", "unix time", "时间戳转换"],
    [
      "Enter a timestamp or date.",
      "Convert between seconds, milliseconds, local time, and UTC.",
      "Copy the normalized value for logs or APIs.",
    ],
    ["timezone-converter", "cron-parser", "uuid-generator"],
    ARTICLE_BY_TOPIC.timestamp,
  ),
  tool(
    "uuid-generator",
    "UUID Generator",
    "UUID 生成器",
    "developer",
    "Generate batches of UUID values with optional case and hyphen formatting.",
    ["uuid generator", "guid generator", "UUID 生成"],
    [
      "Choose the number of UUIDs.",
      "Generate the list.",
      "Copy the identifiers into test data or configs.",
    ],
    ["hash-generator", "password-generator", "json-format"],
    ARTICLE_BY_TOPIC.identifier,
  ),
  tool(
    "hash-generator",
    "Hash Generator",
    "哈希生成工具",
    "developer",
    "Generate MD5 and SHA-family hashes for text snippets and quick comparisons.",
    ["hash generator", "md5", "sha256", "哈希生成"],
    [
      "Paste the source text.",
      "Generate the selected hash values.",
      "Copy the digest for comparison or documentation.",
    ],
    ["jwt-parser", "base64", "password-generator"],
    ARTICLE_BY_TOPIC.identifier,
  ),
  tool(
    "regex-tester",
    "Regex Tester",
    "正则表达式测试器",
    "developer",
    "Test regular expressions against sample text and inspect matches, groups, and positions.",
    ["regex tester", "regular expression", "正则测试"],
    [
      "Enter a regular expression.",
      "Paste sample text.",
      "Run matching and review captured groups.",
    ],
    ["javascript-formatter", "html-formatter", "json-format", "batch-replace"],
    ARTICLE_BY_TOPIC.regex,
  ),
  tool(
    "jwt-parser",
    "JWT Parser",
    "JWT 解析器",
    "developer",
    "Decode JWT headers and payloads for inspection during authentication debugging.",
    ["jwt parser", "jwt decoder", "token parser", "JWT 解析"],
    [
      "Paste a JWT token.",
      "Decode the header and payload.",
      "Inspect claims and expiration fields.",
    ],
    ["javascript-formatter", "json-format", "base64", "hash-generator"],
    ARTICLE_BY_TOPIC.jwt,
  ),
  tool(
    "cron-parser",
    "Cron Parser",
    "Cron 表达式解析器",
    "developer",
    "Parse Cron expressions and preview upcoming execution times.",
    ["cron parser", "cron expression", "crontab", "Cron 解析"],
    [
      "Enter a Cron expression.",
      "Parse the fields.",
      "Review upcoming run times for schedule checks.",
    ],
    [
      "sql-formatter",
      "javascript-formatter",
      "timestamp",
      "timezone-converter",
    ],
    ARTICLE_BY_TOPIC.cron,
  ),
  tool(
    "javascript-formatter",
    "JavaScript 格式化",
    "JavaScript 格式化工具",
    "developer",
    "在浏览器本地格式化 JavaScript 代码，统一缩进、换行、引号和分号风格，支持调整缩进宽度、行宽与编辑器布局，语法错误时按行号定位提示，格式化结果可复制或下载；工具只解析排版不执行代码，适合脚本整理与代码审查前的风格统一。与 HTML、CSS、SQL 格式化工具界面一致，可按语言切换使用，适合统一团队提交前的代码风格。",
    ["JavaScript 格式化", "JS 美化", "JS formatter", "代码格式化"],
    [
      "粘贴、拖入或导入 JavaScript 代码。",
      "调整缩进、行宽、引号、分号和编辑器布局。",
      "执行格式化后复制或下载结果；语法错误可按行号定位。",
    ],
    [
      "html-formatter",
      "css-formatter",
      "json-format",
      "regex-tester",
      "jwt-parser",
    ],
    ARTICLE_BY_TOPIC.javascriptFormatter,
  ),
  tool(
    "css-formatter",
    "CSS 格式化",
    "CSS 格式化工具",
    "developer",
    "在浏览器本地格式化 CSS 样式代码，整理选择器、属性缩进和换行层级，支持媒体查询与常见现代语法，可调整缩进宽度、行宽和编辑器布局，格式化后一键复制或下载；只调整排版不改变样式含义，适合样式表统一风格与代码审查。与 JavaScript、HTML、SQL 格式化工具界面一致，可按语言切换使用，适合组件样式整理与设计走查前的统一排版。",
    ["CSS 格式化", "CSS 美化", "CSS formatter", "样式格式化"],
    [
      "粘贴、拖入或导入 CSS 代码。",
      "选择缩进、行宽和编辑器布局。",
      "执行格式化后复制或下载结果；错误时根据行号修正语法。",
    ],
    ["html-formatter", "javascript-formatter", "regex-tester", "json-format"],
    ARTICLE_BY_TOPIC.cssFormatter,
  ),
  tool(
    "html-formatter",
    "HTML 格式化",
    "HTML 格式化工具",
    "developer",
    "在浏览器本地格式化 HTML 标记，整理标签嵌套、属性换行和内嵌 script、style 代码的缩进层级，加载对应解析插件处理常见内嵌代码，格式化结果可复制或下载并按提示定位无效标记；不主动删除有效标签，适合网页模板整理与结构检查。与 JavaScript、CSS、SQL 格式化工具界面一致，适合网页模板整理与邮件模板排版。",
    ["HTML 格式化", "HTML 美化", "HTML formatter", "网页代码格式化"],
    [
      "粘贴、拖入或导入 HTML 代码。",
      "调整缩进、行宽和编辑器布局。",
      "执行格式化后复制或下载结果，并按提示定位无效标记。",
    ],
    ["css-formatter", "javascript-formatter", "regex-tester", "json-format"],
    ARTICLE_BY_TOPIC.htmlFormatter,
  ),
  tool(
    "sql-formatter",
    "SQL 格式化",
    "SQL 格式化工具",
    "developer",
    "在浏览器本地格式化 SQL 查询，支持 MySQL、PostgreSQL、SQLite、SQL Server、BigQuery 等常见数据库方言，可设置关键字大小写、缩进与行宽，复杂查询按子句分层排版；仅在浏览器内重新排版，不连接数据库也不执行语句，适合报表 SQL 阅读与审查。方言差异说明见页面内提示。",
    ["SQL 格式化", "SQL 美化", "SQL formatter", "MySQL 格式化"],
    [
      "粘贴、拖入或导入 SQL 查询。",
      "选择数据库方言、缩进、关键字大小写和编辑器布局。",
      "执行格式化后复制或下载结果。",
    ],
    ["json-format", "cron-parser", "regex-tester", "javascript-formatter"],
    ARTICLE_BY_TOPIC.sqlFormatter,
  ),
  tool(
    "utm-builder",
    "UTM Builder",
    "UTM 链接生成器",
    "marketing",
    "Build campaign URLs with consistent UTM source, medium, campaign, content, and term parameters.",
    ["utm builder", "campaign url", "tracking link", "UTM 生成"],
    [
      "Enter the landing page URL.",
      "Fill in UTM campaign fields.",
      "Generate and copy the campaign link.",
    ],
    ["utm-analyzer", "url-parser", "keyword-grouper", "url-encode"],
    ARTICLE_BY_TOPIC.utm,
  ),
  tool(
    "utm-analyzer",
    "UTM Analyzer",
    "UTM 参数提取器",
    "marketing",
    "Extract and compare UTM parameters from one or more campaign URLs.",
    ["utm analyzer", "utm checker", "campaign tracking", "UTM 参数"],
    [
      "Paste campaign links.",
      "Extract UTM fields.",
      "Review missing or inconsistent parameters.",
    ],
    ["utm-builder", "url-parser", "keyword-grouper"],
    ARTICLE_BY_TOPIC.utm,
  ),
  tool(
    "keyword-grouper",
    "Keyword Grouper",
    "关键词分组工具",
    "marketing",
    "Group keyword lists by rules for SEO planning, ads, and content organization.",
    ["keyword grouper", "keyword clustering", "SEO keywords", "关键词分组"],
    [
      "Paste a keyword list.",
      "Set grouping rules or separators.",
      "Copy grouped keywords for planning.",
    ],
    ["utm-builder", "utm-analyzer", "text-dedupe-sort"],
    ARTICLE_BY_TOPIC.utm,
  ),
  tool(
    "xiaohongshu-cover",
    "小红书封面生成器",
    "小红书封面生成器",
    "marketing",
    "在线制作适合小红书图文笔记的 3:4 封面，支持模板、文字编辑、配色调整和高清 PNG 导出。",
    ["小红书封面生成器", "小红书封面制作", "小红书图文封面", "3:4封面"],
    [
      "选择封面模板。",
      "编辑标题、副标题和标签，并调整视觉样式。",
      "预览后下载 1242 × 1660 px PNG 图片。",
    ],
    ["character-limit", "keyword-grouper", "utm-builder", "color-converter"],
  ),
  tool(
    "text-stats",
    "Text Statistics",
    "文本字符统计工具",
    "text",
    "Count characters, words, lines, and other text length indicators.",
    ["text statistics", "character count", "word count", "字数统计"],
    [
      "Paste text.",
      "Review character, word, and line counts.",
      "Use the numbers for editing or publishing checks.",
    ],
    ["character-limit", "text-dedupe-sort", "case-converter"],
    ARTICLE_BY_TOPIC.text,
  ),
  tool(
    "text-dedupe-sort",
    "Text Dedupe and Sort",
    "文本去重排序工具",
    "text",
    "Remove duplicate lines, clean blank lines, and sort text lists.",
    ["text dedupe", "remove duplicate lines", "sort lines", "文本去重"],
    [
      "Paste line-based text.",
      "Choose cleanup and sorting options.",
      "Copy the deduplicated result.",
    ],
    ["text-stats", "case-converter", "batch-replace"],
    ARTICLE_BY_TOPIC.text,
  ),
  tool(
    "character-limit",
    "Character Limit Checker",
    "字符限制检查器",
    "text",
    "Check titles, descriptions, and content against practical character limits.",
    ["character limit", "title length", "description length", "字符限制"],
    [
      "Enter title, description, or body text.",
      "Run the limit check.",
      "Adjust copy based on the returned counts.",
    ],
    ["text-stats", "batch-replace", "case-converter"],
    ARTICLE_BY_TOPIC.text,
  ),
  tool(
    "batch-replace",
    "Batch Replace",
    "文本批量替换工具",
    "text",
    "Apply multiple find-and-replace rules to clean copy, links, and structured text.",
    ["batch replace", "find replace", "text cleanup", "批量替换"],
    [
      "Paste source text.",
      "Add replacement rules.",
      "Run the replacement and copy the cleaned result.",
    ],
    ["text-dedupe-sort", "text-stats", "regex-tester"],
    ARTICLE_BY_TOPIC.text,
  ),
  tool(
    "case-converter",
    "Case Converter",
    "大小写转换工具",
    "text",
    "Convert words and identifiers between camelCase, PascalCase, snake_case, kebab-case, upper, and lower case.",
    ["case converter", "camelcase", "snake case", "大小写转换"],
    [
      "Paste words or identifiers.",
      "Choose the target case style.",
      "Copy the converted output.",
    ],
    ["text-stats", "text-dedupe-sort", "batch-replace"],
    ARTICLE_BY_TOPIC.text,
  ),
  tool(
    "currency-converter",
    "Currency Converter",
    "货币换算工具",
    "converter",
    "Convert between common currencies with a quick reference exchange-rate workflow.",
    ["currency converter", "exchange rate", "货币换算"],
    [
      "Enter an amount.",
      "Choose source and target currencies.",
      "Calculate and review the converted value.",
    ],
    ["timezone-converter", "postcode-lookup", "running-pace-calculator"],
  ),
  tool(
    "timezone-converter",
    "Timezone Converter",
    "时区换算器",
    "converter",
    "Convert dates and times across common time zones for scheduling and logs.",
    ["timezone converter", "world time", "UTC converter", "时区换算"],
    [
      "Enter a date and time.",
      "Choose source and target time zones.",
      "Copy the converted time for scheduling.",
    ],
    ["timestamp", "cron-parser", "currency-converter"],
    ARTICLE_BY_TOPIC.timestamp,
  ),
  tool(
    "color-converter",
    "Color Converter",
    "颜色转换工具",
    "converter",
    "Convert color values between HEX, RGB, and HSL for design and front-end work.",
    ["color converter", "hex to rgb", "hsl converter", "颜色转换"],
    [
      "Enter a HEX, RGB, or HSL color.",
      "Convert to the other formats.",
      "Copy the value needed for CSS or design notes.",
    ],
    ["json-format", "case-converter", "url-encode"],
  ),
  tool(
    "url-encode",
    "URL Encoder Decoder",
    "URL 编码解码工具",
    "converter",
    "Encode and decode URL components, query strings, and copied link fragments.",
    ["url encode", "url decode", "percent encoding", "URL 编码"],
    [
      "Paste text or a URL fragment.",
      "Choose encode or decode.",
      "Copy the converted result.",
    ],
    ["url-parser", "base64", "utm-builder"],
    ARTICLE_BY_TOPIC.utm,
  ),
  tool(
    "qr-generator",
    "QR Code Generator",
    "二维码生成器",
    "productivity",
    "Generate a QR code from text or a URL for sharing and quick access.",
    ["qr generator", "qr code", "二维码生成"],
    [
      "Enter a URL or text.",
      "Generate the QR code.",
      "Download or copy the result for sharing.",
    ],
    ["url-encode", "password-generator", "utm-builder"],
    ARTICLE_BY_TOPIC.qr,
  ),
  tool(
    "password-generator",
    "Password Generator",
    "随机密码生成器",
    "productivity",
    "Generate random passwords with configurable length and character options.",
    ["password generator", "random password", "secure password", "密码生成"],
    [
      "Choose length and character options.",
      "Generate passwords.",
      "Copy a suitable password for temporary or account use.",
    ],
    ["uuid-generator", "hash-generator", "qr-generator"],
    ARTICLE_BY_TOPIC.password,
  ),
  tool(
    "mbti-test",
    "MBTI Test",
    "MBTI 性格类型测试",
    "productivity",
    "Answer a 44-question MBTI-style test to review four personality preference dimensions.",
    ["mbti test", "personality test", "16 types", "MBTI 测试"],
    [
      "Answer all questions.",
      "Submit the test.",
      "Review the type summary and dimension scores.",
    ],
    ["running-pace-calculator", "qr-generator", "text-stats"],
  ),
  tool(
    "running-pace-calculator",
    "Running Pace Calculator",
    "跑步配速计算器",
    "productivity",
    "Calculate pace, speed, time, and distance for common running scenarios.",
    ["running pace calculator", "pace converter", "marathon pace", "配速计算"],
    [
      "Enter distance and time, pace, or speed.",
      "Choose the calculation mode.",
      "Copy the estimated pace, speed, and split times.",
    ],
    ["timezone-converter", "currency-converter", "mbti-test"],
  ),
  tool(
    "teleprompter",
    "在线提词器",
    "在线提词器",
    "productivity",
    "在浏览器本地编辑或导入文稿，使用自动滚动、暂停继续、速度与排版调节、镜像和全屏模式辅助口播。",
    ["在线提词器", "提词器网页版", "自动滚动提词器", "镜像提词器"],
    [
      "输入文稿或导入 TXT 文件。",
      "调整速度、字号、行距、宽度和颜色。",
      "开始播放，并用键盘或触摸手势控制滚动。",
    ],
    [
      "text-stats",
      "character-limit",
      "running-pace-calculator",
      "qr-generator",
    ],
  ),
];

const TOOL_DEFINITIONS = ALL_TOOL_DEFINITIONS.filter((item) => item.enabled);
const toolsBySlug = new Map(TOOL_DEFINITIONS.map((item) => [item.slug, item]));
const categoriesBySlug = new Map(
  TOOL_CATEGORIES.map((category) => [
    category.slug,
    {
      ...category,
      route: `/tools/${category.slug}`,
    },
  ]),
);
const toolDirectoryPages = [
  TOOLS_INDEX_SEO,
  ...Array.from(categoriesBySlug.values()).map((category) => ({
    slug: category.slug,
    route: category.route,
    label: category.label,
    title: category.title,
    description: category.description,
    h1: category.h1,
    summary: category.summary,
  })),
];

validateSeoCatalog();

function tool(
  slug,
  name,
  h1,
  category,
  description,
  keywords,
  howTo,
  relatedTools,
  relatedArticles = [],
) {
  const override = TOOL_OVERRIDES[slug] || {};
  const isCoreNetwork = CORE_NETWORK_TOOLS.has(slug);
  const localized = LOCALIZED_TOOL_COPY[slug] || {};
  const displayName = localized.name || name;
  const seoH1 = localized.h1 || h1;
  const intro = localized.description || description;
  const toolKeywords = localized.keywords || keywords;
  const steps = localized.howTo || howTo;
  const title =
    localized.title || `${displayName} - 免费在线工具 | {{SITE_NAME}}`;
  const customFaq = override.faq ||
    TOOL_PILOT_FAQS[slug] || [
      {
        question: `${displayName}可以用来做什么？`,
        answer: intro,
      },
      {
        question: `什么时候适合使用${displayName}？`,
        answer: `当你需要快速完成相关查询、转换或整理任务时，可以直接使用${displayName}。`,
      },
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
      h1: seoH1,
    },
    keywords: toolKeywords,
    intro,
    howTo: steps,
    features: override.features || CORE_NETWORK_FEATURES[slug] || [],
    faq: isCoreNetwork
      ? customFaq
      : [
          ...customFaq,
          ...COMMON_FAQS.map((faq) => ({
            question: faq.question(displayName),
            answer: faq.answer(displayName),
          })),
        ],
    relatedTools,
    relatedArticles,
    pilotContent: override.pilotContent || TOOL_PILOT_CONTENT[slug] || null,
  };
}

function getToolBySlug(slug) {
  return toolsBySlug.get(slug) || null;
}

function getToolByRoute(route) {
  return route && route.startsWith("/tools/")
    ? getToolBySlug(route.slice("/tools/".length))
    : null;
}

function getCategoryBySlug(slug) {
  return categoriesBySlug.get(slug) || null;
}

function getCategoryByRoute(route) {
  return route && route.startsWith("/tools/")
    ? getCategoryBySlug(route.slice("/tools/".length))
    : null;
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
      keywords: item.keywords,
    })),
  }));
}

function validateSeoCatalog() {
  const categorySlugs = new Set(
    TOOL_CATEGORIES.map((category) => category.slug),
  );
  const activeSlugs = new Set(TOOL_DEFINITIONS.map((item) => item.slug));
  const seenSlugs = new Set();
  const seenRoutes = new Set();
  const errors = [];

  if (TOOL_DEFINITIONS.length === 0) {
    errors.push("At least one enabled tool is required.");
  }

  for (const item of ALL_TOOL_DEFINITIONS) {
    if (seenSlugs.has(item.slug))
      errors.push(`Duplicate tool slug: ${item.slug}.`);
    if (seenRoutes.has(item.route))
      errors.push(`Duplicate tool route: ${item.route}.`);
    seenSlugs.add(item.slug);
    seenRoutes.add(item.route);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug))
      errors.push(`Invalid tool slug: ${item.slug}.`);
    if (categorySlugs.has(item.slug) || item.slug === "tools")
      errors.push(`Reserved tool slug: ${item.slug}.`);
    if (item.route !== `/tools/${item.slug}`)
      errors.push(`Invalid route for ${item.slug}: ${item.route}.`);
    if (!/^[a-z0-9-]+\.html$/.test(item.page))
      errors.push(`Invalid page for ${item.slug}: ${item.page}.`);
    if (typeof item.enabled !== "boolean")
      errors.push(`Invalid enabled flag for ${item.slug}.`);
    if (!categorySlugs.has(item.category))
      errors.push(`Invalid category for ${item.slug}: ${item.category}.`);
    if (!item.seo.title || !item.seo.description || !item.seo.h1)
      errors.push(`Incomplete SEO fields for ${item.slug}.`);
    if (!Array.isArray(item.keywords) || item.keywords.length === 0)
      errors.push(`Missing keywords for ${item.slug}.`);
    if (!Array.isArray(item.howTo) || item.howTo.length < 3)
      errors.push(`Missing how-to steps for ${item.slug}.`);
    if (
      !Array.isArray(item.faq) ||
      item.faq.length < 5 ||
      item.faq.some((faq) => !faq.question || !faq.answer)
    )
      errors.push(`Invalid FAQ list for ${item.slug}.`);
    if (
      !Array.isArray(item.relatedTools) ||
      item.relatedTools.length < 3 ||
      item.relatedTools.length > 5
    )
      errors.push(`Invalid related tools count for ${item.slug}.`);
    for (const relatedSlug of item.relatedTools || []) {
      if (relatedSlug === item.slug)
        errors.push(`Self-related tool found for ${item.slug}.`);
      if (item.enabled && !activeSlugs.has(relatedSlug))
        errors.push(
          `Unknown or disabled related tool ${relatedSlug} for ${item.slug}.`,
        );
    }
    if (!Array.isArray(item.relatedArticles))
      errors.push(`Invalid related articles for ${item.slug}.`);
  }

  for (const category of TOOL_CATEGORIES) {
    if (getToolsByCategory(category.slug).length === 0) {
      errors.push(`Empty category: ${category.slug}.`);
    }
  }

  // 登记错 slug 会让工具静默地从首页「近期新增与优化」里消失，因此在这里拦住。
  for (const [slug, addedAt] of Object.entries(TOOL_ADDED_DATES)) {
    if (!activeSlugs.has(slug))
      errors.push(
        `Tool added date references an unknown or disabled tool: ${slug}.`,
      );
    if (!/^\d{4}-\d{2}(?:-\d{2})?$/.test(addedAt))
      errors.push(`Invalid tool added date for ${slug}: ${addedAt}.`);
  }

  if (errors.length > 0) {
    throw new Error(
      `Tools SEO catalog validation failed:\n- ${errors.join("\n- ")}`,
    );
  }
}

module.exports = {
  toolCategories: Array.from(categoriesBySlug.values()),
  toolsIndexSeo: TOOLS_INDEX_SEO,
  toolsSeo: TOOL_DEFINITIONS,
  allToolsSeo: ALL_TOOL_DEFINITIONS,
  toolAddedDates: TOOL_ADDED_DATES,
  toolDirectoryPages,
  getToolBySlug,
  getToolByRoute,
  getCategoryBySlug,
  getCategoryByRoute,
  getToolsByCategory,
  getToolsIndexPage,
  getToolDirectoryPageByRoute,
  getToolCatalogForClient,
};
