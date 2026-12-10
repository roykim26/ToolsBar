/**
 * 2026-12 新增文章：承接 whois 类泛词（whois 查询、域名到期时间、域名状态）。
 * 单独成文件，避免在 articles.js 那个两千行数组里做大段插入。
 */
const whoisArticles = [
  {
    slug: "whois-lookup-results-guide",
    title: "Whois 查询结果怎么看懂？注册商、到期时间与域名状态",
    description:
      "说明 Whois 与 RDAP 查询结果里注册商、注册与到期时间、域名状态、DNS 服务器和隐私保护信息该怎么读，解释 .cn、.io 等后缀为什么查不到、clientHold 与 redemptionPeriod 等状态码代表什么，以及域名临近到期或被挂起时的处理顺序；配套域名注册信息查询工具可直接查 gTLD 与多数 ccTLD。",
    category: "network",
    article_type: "guide",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readingMinutes: 7,
    summary:
      "Whois 结果里最有用的四行是注册商、创建时间、到期时间和域名状态；状态码比日期更能说明域名当前能不能用。.cn、.io 这类后缀不提供 RDAP，需要去对应注册局查询。",
    sections: [
      {
        id: "what-whois-shows",
        title: "Whois 回答的是「归谁管」，不是「网站是什么」",
        paragraphs: [
          "Whois 是一种按域名查询注册信息的公开协议。它回答的不是网站内容，而是这个域名在谁名下注册、由哪个服务商管理、什么时候到期、解析交给谁。",
          "多数通用顶级域名已经改用 RDAP（Registration Data Access Protocol）提供结构化数据，结果以 JSON 返回，比早期纯文本 Whois 更稳定，也更容易逐字段解释。本站的域名注册信息查询工具走的就是 RDAP。",
        ],
        bullets: [
          "注册商：续费、转移、赎回的操作入口",
          "创建、更新、到期时间",
          "域名状态：一组英文短语，说明当前是否被锁或暂停",
          "DNS 服务器：解析由谁托管",
          "注册人信息：通常被隐私保护服务隐藏",
        ],
      },
      {
        id: "rdap-and-missing-tlds",
        title: ".cn、.io 为什么查不到：RDAP 的覆盖范围",
        paragraphs: [
          "RDAP 由各注册局自行提供，覆盖范围并不统一。通用顶级域名基本都有服务，多数国家顶级域名也有，但 .cn 与 .io 目前没有公开的 RDAP 端点，查询时会返回「没有可用的注册记录」。",
          "这不是工具故障，也不代表域名不存在。这类后缀只能回到注册局自己的页面查询，例如 .cn 去 CNNIC、.io 去 NIC.IO；也可以用注册商后台的域名详情页，那里通常能看到完整注册信息。",
        ],
        bullets: [
          "gTLD（.com、.net、.org 等）：通常有 RDAP",
          ".cn：CNNIC 提供网页 Whois，无 RDAP",
          ".io：NIC.IO 提供网页 Whois，无 RDAP",
          "查不到不等于域名未注册",
        ],
      },
      {
        id: "read-fields",
        title: "四个关键字段怎么读",
        paragraphs: [
          "注册商是域名当前的登记服务商，不是主机服务商。域名做过转移的话，这里显示的是最近一次转移后的那一家，续费和转出都要通过它操作。",
          "创建时间与到期时间用于判断域名年龄和续费紧迫度。注册时间很早通常意味着域名被长期持有；到期时间在一个月内，就该确认自动续费是否开启、提醒邮箱是否还能收信。",
          "DNS 服务器一行说明解析由谁托管。如果它显示注册商的默认 DNS，而网站实际用第三方 CDN，很可能是域名被指向了默认解析，网站会跟着出问题。",
        ],
        bullets: [
          "注册商：决定续费、转移、赎回走哪个后台",
          "创建时间：域名年龄，越早通常越难抢",
          "到期时间：临近时先确认自动续费",
          "NS：与网站实际使用的解析服务是否一致",
        ],
      },
      {
        id: "status-codes",
        title: "状态码比日期更能说明现状",
        paragraphs: [
          "域名状态是一组英文短语，直接反映当前能不能解析、能不能转出。查到域名打不开时，先看状态码，往往比翻 DNS 记录更快定位问题。",
          "例如看到 clientHold 不要先怀疑解析：这是注册层面的暂停，改 DNS 没有用，需要登录注册商后台按提示处理，常见原因包括未完成邮箱验证、欠费或投诉。解除之后解析会自动恢复，不需要重新配置。",
        ],
        bullets: [
          "clientTransferProhibited：禁止转移，转出前要先解锁",
          "clientHold / serverHold：暂停解析，域名通常无法访问",
          "clientUpdateProhibited：禁止修改，常见于刚注册或刚转移后",
          "redemptionPeriod：已过期但原持有人仍可高价赎回",
          "pendingDelete：待删除，赎回期结束后进入，通常几天内释放",
        ],
      },
      {
        id: "expiry-and-rescue",
        title: "临近到期或被挂起时的处理顺序",
        paragraphs: [
          "域名过期后一般经过三个阶段：宽限期可正常续费；赎回期仍可赎回，但费用明显高于正常续费；待删除阶段结束后域名被释放，可能被他人注册。各后缀时长不同，.com 的赎回期约 30 天，其他后缀以注册局规则为准。",
          "处理顺序建议是先看状态码、再看到期时间：被锁就先解锁，欠费就先续费，需要转移时先拿授权码，并在转移完成前不要同时改 NS，否则很容易把解析改坏。",
        ],
        bullets: [
          "先看状态码，再看到期时间",
          "赎回期费用通常远高于正常续费",
          "转移前解锁并确认注册邮箱可收信",
          "重要域名开启自动续费与到期提醒",
        ],
      },
    ],
    faqs: [
      {
        question: ".cn 域名为什么在 Whois 工具里查不到？",
        answer:
          ".cn 由 CNNIC 管理，目前不提供公开的 RDAP 接口，所以结构化查询会返回没有记录。需要到 CNNIC 的 Whois 页面或注册商后台查询注册信息。",
      },
      {
        question: "Whois 里的注册人信息为什么显示已隐藏？",
        answer:
          "多数注册局允许隐私保护服务，用代理信息替代真实姓名、电话和邮箱。隐藏的只是公开查询结果，域名所有权仍在原持有人手里，可通过注册商联系。",
      },
      {
        question: "域名状态显示 clientHold 怎么办？",
        answer:
          "clientHold 表示注册商暂停了域名解析，常见原因是未完成邮箱验证、欠费或投诉。改 DNS 无效，需要登录注册商后台按提示处理，解除后解析自动恢复。",
      },
    ],
    relatedTools: [
      "/tools/whois-lookup",
      "/tools/dns-lookup",
      "/tools/domain-lookup",
    ],
  },
];

module.exports = { whoisArticles };
