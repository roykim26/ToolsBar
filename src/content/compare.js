/**
 * 横向对比页内容源。
 *
 * 与 src/content/reviews.js 分离：本文件只承载「两个厂商同类产品」的对比页，
 * 单品测评、选型指南仍写在 reviews.js。
 *
 * 每个对比对的字段契约（全部由 scripts/check-reviews.js 的 checkCompares 校验）：
 *
 *   pair            必填，小写连字符，全局唯一，公开路由为 /reviews/compare/{pair}
 *   title           必填，标题
 *   titleAccent     选填，标题末尾的高亮片段，必须是 title 的后缀，用于双色标题
 *   description     必填，SEO 描述
 *   summary         必填，30 秒结论
 *   isRealTest      必填布尔值，复用第 2 批证据分级（true 自购实测 / false 资料整理），
 *                   为 true 时必填 testedAt，为 false 时禁止出现 testedAt
 *   author          必填，作者或编辑署名
 *   publishedAt     必填，发布日期 YYYY-MM-DD
 *   updatedAt       必填，更新时间 YYYY-MM-DD
 *   testedAt        测试日期 YYYY-MM-DD，取值规则同上
 *   priceCheckedAt  含商业链接时必填，价格核对日期 YYYY-MM-DD
 *   homePriority    选填，列表页与首页精选的编辑排序权重，取值见 homePriorityValues；
 *                   越小越靠前，缺省按 defaultHomePriority 处理（云服务器=1 / 对象存储·CDN=2 / AI 建站=3）
 *   vendors         必填，恰好两个 { key, name }，顺序即对比表列顺序
 *   rows            必填，对比表行 { dimension, values: [左, 右], audiences: [人群 id], note }
 *                   其中必须存在包含「续费价」的维度——续费价是本栏目认定的核心决策字段
 *   audienceGroups  必填，恰好三组 { id, label, description }，id 供 rows 与 recommendations 引用
 *   recommendations 必填，分人群建议 { audience, vendorKey, reason }，两个字段都必须命中上面的定义
 *   category        必填（ART-02），取值见 reviewCategories，口径与 reviews.js 一致
 *   relatedReviews  选填（ART-02），同品类测评的 slug 或对比页 pair 数组，渲染在页面末尾「相关内容」区；
 *                   每个标识必须真实存在、与本文 category 一致、不含本文自身，且至少 2 篇
 *   outboundLinks   选填，每项 { key, label, vendorKey }，key 必须命中 affiliateLinks，渲染统一经 /go/{key}/；
 *                   vendorKey 选填但建议填，必须命中 vendors[].key，「分人群建议」按它逐条挂对应厂商链接
 *                   （ART-01），不填则该条建议不渲染链接
 *   disclosure      必填，取值见 reviewDisclosureStates
 *   faqs            必填，常见问题，至少两条
 *
 * 内容口径（2026-09-29 录入首批两组对比时确立）：
 *   1. isRealTest 一律为 false——本站没有对这两组产品做过自购实测，不得宣称实测结论。
 *   2. 只写能与官方文档/产品页对上号的公开事实，并在 note 里标明口径与差异；
 *      没有核对到的数字（尤其资源包单价）不编造，直接说明「以官方页面为准」。
 *   3. rows 的 values 顺序必须与 vendors 顺序一致（左=阿里云，右=腾讯云）。
 *   4. 禁止出现返佣比例等敏感数字（门禁会扫描「百分比 + 佣金/返利」同行）。
 */
const compares = [
  {
    pair: "aliyun-swas-vs-tencent-lighthouse",
    category: "cloud-infrastructure",
    relatedReviews: ["aliyun-swas", "tencent-cloud-lighthouse", "aliyun-oss-vs-tencent-cos"],
    title: "阿里云轻量应用服务器与腾讯云轻量应用服务器：首年价与续费价怎么算",
    titleAccent: "首年价与续费价怎么算",
    description: "对比阿里云轻量应用服务器与腾讯云轻量应用服务器的计费方式、入门档公开价格、峰值带宽与月流量规则、升降级限制与迁移成本，说明两者首年活动价与续费价的口径差异及各自适合的建站场景，并给出按流量需求与备案要求选择的前提条件，方便逐项核对后再决定。文末按建站场景、流量规模与运维能力给出了并排的选择建议。",
    summary: "两家都只按套餐打包售卖、都不能按量付费：腾讯云在产品页把入门档价格与规格写死（2 核 2GB、45 元/月、459 元/年），阿里云只在计费文档里给出示例套餐价、实际档位以购买页为准。因此个人开发者更容易拿腾讯云直接比价；而需要和对象存储、数据库搭配时，阿里云侧的配套产品线更完整。两组价格的续费口径都不透明，下单前务必在购买页确认续费金额。",
    isRealTest: false,
    author: "实用工具吧编辑部",
    publishedAt: "2026-09-29",
    updatedAt: "2026-11-14",
    priceCheckedAt: "2026-09-29",
    homePriority: 1,
    vendors: [
      { key: "aliyun", name: "阿里云轻量应用服务器" },
      { key: "tencent-cn", name: "腾讯云轻量应用服务器" }
    ],
    audienceGroups: [
      { id: "solo", label: "个人开发者", description: "自费开一台机器，跑博客、小工具或测试环境，对首年价敏感。" },
      { id: "team", label: "小团队", description: "要接对象存储、数据库或 CDN，关心内网互通与后续迁移路径。" },
      { id: "newbie", label: "建站新手", description: "希望一次买齐域名、证书和主机，尽量少碰网络配置。" }
    ],
    rows: [
      {
        dimension: "计费方式与购买周期",
        values: [
          "仅包年包月，不提供按量付费；套餐把计算、存储与网络资源打包售卖",
          "以套餐形式售卖，支持月付与年付，年付按产品页标注的 85 折计价"
        ],
        audiences: ["solo", "newbie"],
        note: "两家都不能按小时计费，跑一两天就删的测试场景同样要付整月费用。"
      },
      {
        dimension: "入门档公开价格（首年）",
        values: [
          "官方计费文档给出的示例套餐为 34 元/月（杭州地域），具体档位与金额以购买页实时显示为准",
          "产品页标注入门型为 45 元/月、459 元/年：2 核 2GB、40GB SSD、3Mbps、200GB/月流量"
        ],
        audiences: ["solo", "newbie"],
        note: "阿里云侧我们没有取得公开的固定档位价，只引用官方文档示例；腾讯云侧为产品页标注价。两者都以官方页面为准。"
      },
      {
        dimension: "第二年续费价",
        values: [
          "没有公开的固定续费折扣，续费按控制台当前套餐价目表计算，需在实例续费页确认金额",
          "产品页标注年付 459 元/年（85 折），续费按同套餐价目表计算"
        ],
        audiences: ["solo", "team"],
        note: "续费价是本栏目认定的核心决策字段：首年促销价与续费价常常不一致，务必在续费页核对真实金额。"
      },
      {
        dimension: "公网带宽与月流量",
        values: [
          "套餐默认包含公网 IP；含固定流量的套餐超出后按量计费，中国内地 0.8 元/GB、中国香港 1 元/GB；标注「无固定流量」的套餐不产生超额费用",
          "套餐含固定月流量包，入门型 200GB/月；另有锐驰型提供峰值 200Mbps 带宽与不限流量"
        ],
        audiences: ["solo", "team"],
        note: "两家的超额流量规则不同：先估算月流量，再决定选固定流量档还是不限量档。"
      },
      {
        dimension: "升降级与网络限制",
        values: [
          "以套餐为单位整体购买；跨地域创建新实例相当于新购，不支持免费跨地域迁移",
          "支持套餐整体升级，不支持降级；不支持自定义私有网络 VPC，网络由系统自动创建分配"
        ],
        audiences: ["team"],
        note: "两家都是套餐制，网络与配置的灵活性都低于云服务器 ECS / CVM。"
      },
      {
        dimension: "内网互通能力",
        values: [
          "轻量应用服务器之间可配置内网互通，也可通过内网访问同账号下的对象存储等资源",
          "支持内网互联，可与云服务器 CVM、云数据库等处于同一 VPC 的资源互通"
        ],
        audiences: ["team"],
        note: "要和数据库、对象存储搭配时，先确认你的目标资源类型是否在互通范围内。"
      },
      {
        dimension: "快照与镜像备份",
        values: [
          "支持快照与自定义镜像；实例到期被释放时，快照与自定义镜像会一并释放且不可恢复",
          "支持快照备份与自定义镜像，可用自定义镜像快速创建同配置实例"
        ],
        audiences: ["newbie", "team"],
        note: "到期释放策略直接关系数据可恢复性，建议开启自动续费并定期导出重要数据。"
      },
      {
        dimension: "迁移与退出成本",
        values: [
          "未到期的实例不能自主释放，需提交工单处理；用镜像跨地域新建实例按新购计费",
          "提供退款与套餐升级费用说明，退费需符合官方规则，具体以官方文档为准"
        ],
        audiences: ["team"],
        note: "换服务商前先把数据落到对象存储，避免被实例释放策略卡住。"
      },
      {
        dimension: "配套资源与建站生态",
        values: [
          "可搭配域名、云解析 DNS 与数字证书管理服务，数字证书提供免费试用 DV 证书",
          "提供轻量域名（10 元起/首年）与免费 SSL 证书（TrustAsia DV，0 元/年），另有轻量数据库、轻量对象存储"
        ],
        audiences: ["newbie"],
        note: "域名与证书是建站的固定成本，可以和服务器的费用一起核算。"
      }
    ],
    recommendations: [
      { audience: "solo", vendorKey: "tencent-cn", reason: "腾讯云在产品页把入门档的规格与价格写得很具体，个人开发者不需要登录购买页就能完成比价。" },
      { audience: "team", vendorKey: "aliyun", reason: "团队通常要接数据库、对象存储与 CDN，阿里云这条产品线的配套更齐全，后续升级到 ECS 的文档路径也更完整。" },
      { audience: "newbie", vendorKey: "tencent-cn", reason: "免费 SSL 证书与低价轻量域名让起步成本更低，套餐式购买也不必理解私有网络等概念。" }
    ],
    outboundLinks: [
      { key: "aliyun_lighthouse", label: "查看阿里云轻量应用服务器价格", vendorKey: "aliyun" },
      { key: "tencent-cn_lighthouse", label: "查看腾讯云轻量应用服务器价格", vendorKey: "tencent-cn" }
    ],
    disclosure: "affiliate",
    faqs: [
      {
        question: "这组对比的依据是什么？",
        answer: "依据是对比表与逐行说明：两侧产品的规格、计费与限制条款分别对应各自官方文档，核对日期为 2026-09-29。本文未做实例性能压测，因此不给性能排名，也不对官方未公开的指标做推断。"
      },
      {
        question: "为什么不直接写出两家的续费价数字？",
        answer: "轻量应用服务器的价格随套餐、地域与活动变化，两家都没有公开的固定续费价目表。我们只写能核对到的官方数字，核对不到的明确标注以官方页面为准，不编造金额。"
      },
      {
        question: "轻量应用服务器和云服务器 ECS / CVM 该怎么选？",
        answer: "轻量应用服务器是套餐打包售卖，适合单机建站、个人项目与开发测试。需要自定义私有网络、弹性升降配、按量计费或更高网络能力时，应改用 ECS 或 CVM。"
      }
    ]
  },
  {
    pair: "aliyun-oss-vs-tencent-cos",
    category: "cloud-infrastructure",
    relatedReviews: ["aliyun-swas", "tencent-cloud-lighthouse", "aliyun-swas-vs-tencent-lighthouse"],
    title: "阿里云 OSS 与腾讯云 COS 资源包对比：折扣怎么算、续费价怎么看",
    titleAccent: "折扣怎么算、续费价怎么看",
    description: "对比阿里云 OSS 与腾讯云 COS 资源包的类型覆盖、冗余细分方式、折扣影响因素、适用地域范围与到期转按量规则，说明两家资源包在续费、超量和跨产品抵扣场景下的计费口径差异，并给出按存储量与下行流量选包的前提条件，方便购买前逐项核对。文末附资源包选型与用量换算示例，可直接对照官方价格页复核。",
    summary: "两家的资源包逻辑一致：预付费包抵扣存储、请求与流量费用，折扣与规格、时长、地域挂钩；不同点在覆盖范围——OSS 按同城冗余与本地冗余分别出包且可抵扣 ECS 快照存储费，COS 额外提供智能分层与深度归档包、以及全球加速与跨地域复制流量包，但存储容量包不抵扣多 AZ 存储类型。两家的到期与超量都自动转按量付费，没有「续费同价」承诺。",
    isRealTest: false,
    author: "实用工具吧编辑部",
    publishedAt: "2026-09-29",
    updatedAt: "2026-11-14",
    priceCheckedAt: "2026-09-29",
    homePriority: 2,
    vendors: [
      { key: "aliyun", name: "阿里云 OSS 资源包" },
      { key: "tencent-cn", name: "腾讯云 COS 资源包" }
    ],
    audienceGroups: [
      { id: "solo", label: "个人开发者", description: "放图片、备份和静态站资源，用量小，主要在意起购门槛与免费额度。" },
      { id: "team", label: "小团队", description: "图片视频量大或走 CDN，需要按存储类型和流量分别买包做成本控制。" },
      { id: "newbie", label: "建站新手", description: "只想先把静态资源放上云，不希望被计费项绕晕。" }
    ],
    rows: [
      {
        dimension: "资源包类型覆盖",
        values: [
          "存储包、标准/低频/归档的同城冗余与本地冗余存储包、冷归档存储包；另有流量包、下行流量包、回源流量包与传输加速包",
          "标准/低频/智能分层/归档/深度归档存储容量包、标准与低频请求包、外网下行流量包、CDN 回源流量包、全球加速流量包、跨地域复制流量包"
        ],
        audiences: ["team"],
        note: "COS 把请求与加速类流量单独出包；OSS 的存储包按冗余类型细分。选包前先确认自己的计费项落在哪种包里。"
      },
      {
        dimension: "冗余与存储类型细分",
        values: [
          "标准、低频、归档均按同城冗余与本地冗余分别出包，另设冷归档-本地冗余存储包",
          "按标准、低频、智能分层、归档、深度归档划分存储容量包；存储容量包不抵扣多 AZ 存储类型的用量"
        ],
        audiences: ["team"],
        note: "开了多 AZ 存储的场景，COS 侧的资源包无法覆盖，只能走按量计费。"
      },
      {
        dimension: "资源包续费价（到期与超量）",
        values: [
          "资源包到期或额度抵扣完后自动转为按量付费，按量单价见官方定价页与账单明细",
          "资源包到期后自动转为按量付费，超出规格的部分按量计费"
        ],
        audiences: ["solo", "team"],
        note: "两家都没有自动续费的优惠价，所谓续费等价于重新评估规格后再买一包；本节不列具体金额，因为官方定价页是动态计价，我们未取得可复核的固定单价。"
      },
      {
        dimension: "折扣影响因素",
        values: [
          "折扣与资源包类型、规格、购买时长及地域有关，具体折扣见资源包定价页",
          "折扣与资源包规格、有效时长及生效地域（中国大陆通用、中国香港和海外通用）有关"
        ],
        audiences: ["team"],
        note: "买长时长通常单价更低，但会锁死用量；用量不稳定时建议先买短周期包。"
      },
      {
        dimension: "免费额度与试用",
        values: [
          "提供部分功能的免费试用资源包，可在免费试用入口领取",
          "设有免费额度，具体口径见计费概述"
        ],
        audiences: ["solo", "newbie"],
        note: "个人项目可以先领试用包验证用量模型，再决定买多大规格。"
      },
      {
        dimension: "适用地域限制",
        values: [
          "已购买某地域预留空间后，不再支持购买中国内地通用或同地域的标准-本地冗余存储包",
          "资源包仅适用于公有云地域，不适用于金融云地域"
        ],
        audiences: ["team"],
        note: "多地域部署时要分别核对资源包的生效范围，避免买了包却抵扣不到。"
      },
      {
        dimension: "与计算及加速服务的抵扣联动",
        values: [
          "标准-本地冗余存储包可同时抵扣 OSS 文件与 ECS 快照的存储费用",
          "可单独购买 CDN 回源流量包与全球加速流量包，对应 CDN 回源与全球加速的按量费用"
        ],
        audiences: ["team"],
        note: "如果同时用 ECS 快照或 CDN，先算清哪部分用量能被资源包抵扣，再决定买存储包还是流量包。"
      }
    ],
    recommendations: [
      { audience: "solo", vendorKey: "aliyun", reason: "个人用量小，先领 OSS 的免费试用资源包验证用量模型，再决定是否购买正式包，试错成本更低。" },
      { audience: "team", vendorKey: "tencent-cn", reason: "团队若已在使用 CDN 或需要跨地域复制，COS 把回源流量、全球加速与跨地域复制单独出包，成本归集更细。" },
      { audience: "newbie", vendorKey: "aliyun", reason: "建站新手通常只需要放静态资源，OSS 的存储包与流量包划分直观，也方便和同账号的 ECS 快照费用合并抵扣。" }
    ],
    outboundLinks: [
      { key: "aliyun_oss", label: "查看阿里云 OSS 资源包价格", vendorKey: "aliyun" },
      { key: "tencent-cn_cos", label: "查看腾讯云 COS 资源包价格", vendorKey: "tencent-cn" }
    ],
    disclosure: "affiliate",
    faqs: [
      {
        question: "资源包到期后会自动续费吗？",
        answer: "两家的资源包到期后都是自动转为按量付费，不会以原折扣自动续期。需要在到期前重新评估规格并再次购买，否则超出的用量会按按量单价结算。"
      },
      {
        question: "为什么这篇对比没有列出资源包单价？",
        answer: "两家的资源包定价页都是按规格、时长与地域动态计价的表格，我们无法取得可复核的固定单价。与其给出可能已经失效的数字，不如明确指向官方定价页，并标注核对时间为 2026-09-29。"
      },
      {
        question: "只买存储包够用吗？",
        answer: "取决于你的访问方式。用户直接通过公网访问对象存储会产生外网下行流量，走 CDN 则产生回源流量，这两部分通常不在存储包里。建议先看账单里的费用构成，再决定补充哪种流量包。"
      }
    ]
  },
  {
    pair: "aliyun-ecs-vs-tencent-cvm",
    category: "cloud-infrastructure",
    relatedReviews: ["aliyun-swas", "tencent-cloud-lighthouse", "aliyun-swas-vs-tencent-lighthouse"],
    title: "阿里云 ECS 与腾讯云 CVM 入门档对比：计费方式与续费价怎么算",
    titleAccent: "计费方式与续费价怎么算",
    description: "对比阿里云 ECS 与腾讯云 CVM 的计费方式、入门档价格口径、续费折扣、升降配限制、公网带宽计费、快照与自定义镜像收费以及退款与到期释放规则，说明两家在包年包月场景下的成本与退出路径差异，并给出按使用时长与迁移需求选择的前提条件，方便逐项核对后再下单。两侧的适用人群与迁移注意事项文末有并排结论。",
    summary: "两家都没有可以长期复述的固定入门价——正式价格由官方价格计算器按地域、规格与购买时长实时算，页面上的数字只是参考。真正的差异在续费与变动成本：腾讯云把购买与续费的时长折扣写进了官方价格总览，续费支出更容易事先估算；阿里云侧只能通过续费页或 DescribeRenewalPrice 接口逐次核算，官方没有「续费沿用原价」的承诺。变配方面，腾讯云对包年包月的降配设了 5 次上限，阿里云未见同类次数限制，但两家变配都需要重启生效。退款与到期释放规则比较接近：都有每个产品一次的五天无理由全额退还，实例到期后停机保留 15 天再释放。",
    isRealTest: false,
    author: "实用工具吧编辑部",
    publishedAt: "2026-10-01",
    updatedAt: "2026-11-14",
    priceCheckedAt: "2026-10-01",
    homePriority: 1,
    vendors: [
      { key: "aliyun", name: "阿里云 ECS" },
      { key: "tencent-cn", name: "腾讯云 CVM" }
    ],
    audienceGroups: [
      { id: "solo", label: "个人开发者", description: "自费开一台机器跑博客、小工具或测试环境，既要看首购价，也在意明年的续费价。" },
      { id: "team", label: "小团队", description: "要把云数据库、对象存储与负载均衡组进同一个私有网络，关心变配空间与后续迁移路径。" },
      { id: "newbie", label: "建站新手", description: "从零起步搭站，希望入门配置够用，少被计费项与网络名词绕晕。" }
    ],
    rows: [
      {
        dimension: "计费方式",
        values: [
          "包年包月、按量付费与抢占式实例三种，另有节省计划与预留实例券用于抵扣按量与包年包月费用",
          "包年包月、按量计费、竞价实例（波动型与计划型）与包销计费，官方计费文档共列出五种模式"
        ],
        audiences: ["solo", "team"],
        note: "计费方式是选型起点：长期在线的业务看包年包月，跑完就删的任务看按量或竞价。"
      },
      {
        dimension: "入门档公开价格（首年）",
        values: [
          "官方定价页只提供参考价并引导到定价页实时计算，我们未取得可复述的固定入门价",
          "官方价格总览要求通过 CVM 价格计算器获取具体价格，同样没有长期固定的标价"
        ],
        audiences: ["solo", "newbie"],
        note: "两家都把价格收进计算器按配置实时算，因此本节不列金额；下单前请在官方购买页确认当前档位与活动。"
      },
      {
        dimension: "第二年续费价",
        values: [
          "续费按续费时长与统一到期日重新计价，可用 DescribeRenewalPrice 接口预先查询；官方未见「续费沿用原价」或固定续费折扣的承诺",
          "官方价格总览写明购买与续费同样享受特惠时长折扣，例如标准型 S5 一年 64 折，部分机型五年 3 折"
        ],
        audiences: ["solo", "team"],
        note: "续费价是本栏目认定的核心决策字段。腾讯云把折扣写在了公开价格页，阿里云侧只能在续费页或账单里逐次核对，两家的促销档位也都会随时间调整。"
      },
      {
        dimension: "升降配限制",
        values: [
          "包年包月与按量付费均支持升配与降配，需要重启实例生效，可调整的规格范围以变配页为准",
          "包年包月可随时升降配：升配不限次数，降配上限 5 次；按量计费不限次数；竞价与包销实例不可调整"
        ],
        audiences: ["team"],
        note: "降配次数是硬约束，配置买高之后的补救空间有限，按可预期的峰值选规格更稳妥。"
      },
      {
        dimension: "公网带宽计费",
        values: [
          "支持自定义专有网络与弹性公网 IP，公网带宽可选按固定带宽或按使用流量两种计费方式",
          "支持自定义私有网络与子网，公网带宽同样提供按带宽与按流量两种计费方式，私有网络、子网与安全组不额外收费"
        ],
        audiences: ["solo", "team"],
        note: "按固定带宽适合流量平稳的站点，按流量适合峰谷明显或长期低访问量的项目，两种口径的成本曲线差别很大。"
      },
      {
        dimension: "快照与自定义镜像计费",
        values: [
          "快照按容量计费，不属于免费项；自定义镜像是否单独计费在官方计费概述中没有明确表述，以控制台账单为准",
          "快照在中国内地地域有 80GB 免费额度，超出部分按量计费；自定义镜像的创建、导入与跨地域复制官方标注暂不收费，但保留镜像产生的关联快照仍会计费"
        ],
        audiences: ["team"],
        note: "做备份方案时要把快照容量算进成本，镜像本身免费不代表它占用的底层快照免费。"
      },
      {
        dimension: "退款与到期释放",
        values: [
          "包年包月支持退订：五天无理由全额退订为每个产品每个自然年限 1 台，另有非全额退订与续费订单退订；实例到期停机保留 15 天后释放",
          "包年包月支持退还：每个主体每个产品 1 次五天无理由全额退还，普通自助退还按订单剩余价值计算；到期后约 48 小时内停服并进入回收站，保留 15 天"
        ],
        audiences: ["solo", "team"],
        note: "被释放策略卡住可能造成数据无法恢复，重要数据不要只留在实例的系统盘上。"
      },
      {
        dimension: "入门档典型规格",
        values: [
          "经济型 e 实例起售，2 vCPU 起、内存 0.5–8 GiB，仅支持 ESSD Entry、ESSD 与 AutoPL 云盘，且仅支持专有网络",
          "官方入门教程以标准型 SA3（2 核 4GB）为例，默认公网带宽 1Mbps；默认系统盘容量在官方页面未明确，以购买页为准"
        ],
        audiences: ["solo", "newbie"],
        note: "入门档的云盘类型与网络形态常有额外限制，先确认这些限制能不能接受，再比较价格。"
      }
    ],
    recommendations: [
      { audience: "solo", vendorKey: "tencent-cn", reason: "腾讯云把购买与续费的时长折扣写在公开的价格总览里，个人开发者不用登录后台也能大致估出第二年的支出。" },
      { audience: "team", vendorKey: "aliyun", reason: "团队做长期规划时，阿里云侧还提供节省计划与预留实例券来抵扣按量费用，配合同账号内网互通的云数据库与对象存储，扩容路径更成体系。" },
      { audience: "newbie", vendorKey: "tencent-cn", reason: "腾讯云的新手教程直接给出标准型 SA3 与 1Mbps 带宽的示例配置，快照另有 80GB 免费额度，照着入门档下单不容易踩到计费项。" }
    ],
    outboundLinks: [
      { key: "aliyun_ecs", label: "查看阿里云 ECS 价格", vendorKey: "aliyun" },
      { key: "tencent-cn_cvm", label: "查看腾讯云 CVM 价格", vendorKey: "tencent-cn" }
    ],
    disclosure: "affiliate",
    faqs: [
      {
        question: "这组对比的依据是什么？",
        answer: "依据是对比表与逐行说明：两侧产品的规格、计费与限制条款分别对应各自官方文档，核对日期为 2026-10-01。本文未做实例性能压测，因此不给性能排名，也不对官方未公开的指标做推断。"
      },
      {
        question: "为什么不直接写出两家的入门档价格？",
        answer: "两家的正式价格都由官方价格计算器按地域、规格与购买时长实时计算，不存在可以长期复述的固定标价。与其给出可能已经失效的数字，不如明确指向官方购买页。"
      },
      {
        question: "续费价为什么值得单独拿出来看？",
        answer: "两家的首购与后续年度往往按不同折扣计价，而且时长折扣只覆盖部分机型。下单前建议在价格计算器或续费页上把第二年、第三年的金额一起算出来，再与首购价对比。"
      }
    ]
  }
];

module.exports = { compares };