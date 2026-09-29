/**
 * 选型测评内容源。
 *
 * 与 src/content/articles.js 的教学内容彻底分离：本文件只承载测评内容，
 * 商业字段不得写入 articles.js 的教程模型。
 *
 * 每篇测评的字段契约（全部由 scripts/check-reviews.js 校验）：
 *
 *   slug            必填，小写连字符，全局唯一，不得占用 reservedReviewSlugs
 *   title           必填，标题
 *   titleAccent     选填，标题末尾的高亮片段，必须是 title 的后缀，用于详情页双色标题
 *   description     必填，SEO 描述
 *   summary         必填，30 秒结论，须既能说清结论也要说清适用范围
 *   contentType     必填，取值见 reviewContentTypes
 *   scenarios       必填，至少一个，填用户意图 id，取值见 reviewScenarios
 *   intentTag       选填，细分标识（a–e），用于域名解析结果页的推荐匹配与列表分栏
 *   isRealTest      必填布尔值（门禁强制），true 为自购实例实测（P0），false 为基于公开资料整理（P1），
 *                   驱动详情页与列表页的分级标识及两套来源声明文案
 *   author          必填，作者或编辑署名
 *   publishedAt     必填，发布日期 YYYY-MM-DD
 *   updatedAt       必填，更新时间 YYYY-MM-DD
 *   testedAt        当 isRealTest 为 true 时必填、为 false 时禁止出现，测试日期 YYYY-MM-DD
 *   priceCheckedAt  含商业链接时必填，价格核对日期 YYYY-MM-DD
 *   disclosure      必填，取值见 reviewDisclosureStates
 *   outboundLinks   合作或购买链接，每条必填 key，key 必须命中 affiliateLinks；
 *                   渲染统一经 /go/{key}/，域名仍须命中 allowedOutboundHosts
 *   suitableFor     必填，「适合谁」
 *   notSuitableFor  必填，「可能不适合谁」
 *   testConditions  必填，测试条件与限制
 *   alternatives    必填，替代方案
 *   evidence        测试证据，逐条记录指标与来源（本站测得 / 官方宣称）
 *   sections        正文小节，至少三段
 *   faqs            常见问题，至少两条
 *   relatedTools    相关免费工具路由，必须真实存在
 *
 * 内容口径（2026-09-29 录入首篇时确立，与 compare.js / rankings.js 保持一致）：
 *   1. isRealTest 一律为 false——本站没有自购实例实测，不得宣称实测结论；因此
 *      contentType 不得使用 canClaimTested 为 true 的「单品实测 / 横向对比」。
 *   2. 只写能与官方产品页或帮助文档对上号的公开事实；核对不到的金额写「以服务商页面为准」，不编造。
 *   3. 证据表逐行标注来源：本站测得用 measured，官方宣称用 official，本批全部为 official。
 *   4. 禁止返佣比例等敏感数字（门禁扫描「百分比 + 佣金/返利/封顶/关联周期」同行）；
 *      「第一年」必须写「首年」（禁用词清单含「第一」）。
 */
const reviews = [
  {
    slug: "tencent-cloud-lighthouse",
    title: "腾讯云轻量应用服务器选型指南：45 元/月的入门档怎么买、续费价怎么看",
    titleAccent: "45 元/月的入门档怎么买、续费价怎么看",
    description: "整理腾讯云轻量应用服务器的计费方式、入门档公开规格与价格、带宽与月流量规则、升降级限制与建站配套，说明首年价与续费价的口径差异，并给出适用与不适用人群。",
    summary: "腾讯云轻量应用服务器按套餐打包售卖，产品页把入门档写得很具体：2 核 2GB、40GB SSD、3Mbps 带宽、200GB/月流量，45 元/月、459 元/年（年付按产品页标注的折扣计价）。它适合想一次性买齐计算、存储与流量、并能接受套餐制限制的个人项目与轻量站点；需要自定义私有网络、按量计费或弹性升降配时，应改用云服务器 CVM。续费没有公开的固定价目表，下单前务必在续费页核对真实金额。",
    contentType: "selection-guide",
    scenarios: ["config-check", "migration"],
    isRealTest: false,
    author: "实用工具吧编辑部",
    publishedAt: "2026-09-29",
    updatedAt: "2026-09-29",
    priceCheckedAt: "2026-09-29",
    disclosure: "affiliate",
    outboundLinks: [
      { key: "tencent-cn_lighthouse", label: "查看腾讯云轻量应用服务器" }
    ],
    suitableFor: [
      "个人开发者或小团队：想一次性买齐计算、存储与公网流量，不希望分别核算计费项。",
      "轻量站点：博客、官网、小工具或测试环境，单机即可承载。",
      "起步阶段：希望用低价域名与免费证书把建站首年成本压下来。",
      "需要与同账号其他资源互通：站点后续要接云数据库或对象存储。"
    ],
    notSuitableFor: [
      "需要自定义私有网络 VPC、弹性升降配或按量计费的场景：轻量套餐不支持这些能力。",
      "要求套餐降级来控制成本的场景：轻量只支持整体升级，不支持降级。",
      "对续费价敏感、要求长期价格透明的场景：官方没有公开固定的续费价目表。",
      "多机横向扩展的场景：轻量套餐以单机为单位，集群化应改用 CVM 或容器方案。"
    ],
    testConditions: [
      "本文基于腾讯云官方产品页与帮助文档整理，未购买实例做自购实测，证据分级为「基于公开资料整理」。",
      "价格与规格以中国内地地域产品页标注为准，其他地域、活动价与渠道价可能有差异。",
      "价格与条款核对时间为 2026-09-29，之后可能变动，请以服务商页面为准。"
    ],
    alternatives: [
      "阿里云轻量应用服务器：同样是套餐打包售卖，官方计费文档给出示例套餐价，配套数据库与对象存储的产品线更完整。",
      "云服务器 CVM：需要自定义私有网络、按量计费或弹性升降配时的下一步，与轻量套餐不属于同一计费体系。",
      "对象存储加静态托管：纯静态站点可以只买存储与流量包，不必开服务器。"
    ],
    evidence: [
      { dimension: "计费方式", value: "仅包年包月，不支持按量付费", source: "official", note: "套餐把计算、存储与公网流量打包售卖" },
      { dimension: "入门档公开价格", value: "45 元/月、459 元/年", source: "official", note: "产品页标注，年付按标注折扣计价" },
      { dimension: "入门档规格", value: "2 核 2GB、40GB SSD、3Mbps、200GB/月流量", source: "official", note: "产品页标注" },
      { dimension: "带宽与流量档位", value: "另有锐驰型：峰值 200Mbps、不限流量", source: "official", note: "适合带宽敏感或流量波动大的站点" },
      { dimension: "升降级", value: "支持套餐整体升级，不支持降级", source: "official", note: "网络由系统自动创建分配，不支持自定义 VPC" },
      { dimension: "内网互通", value: "支持内网互联，可与同 VPC 的 CVM、云数据库等互通", source: "official", note: "以官方文档的互通范围为准" },
      { dimension: "建站配套", value: "轻量域名 10 元起/首年；免费 SSL 证书（TrustAsia DV）0 元/年", source: "official", note: "免费证书需按期续期或换签" }
    ],
    sections: [
      {
        id: "reviewPricing",
        title: "计价方式与价格口径",
        paragraphs: [
          "轻量应用服务器只按套餐售卖，不提供按量付费：套餐把计算、存储与公网流量打包在一起，因此跑一两天就删的测试场景同样要付整个周期（月或年）的费用。",
          "产品页标注入门型为 45 元/月、459 元/年，规格是 2 核 2GB、40GB SSD、3Mbps 带宽、200GB/月流量；年付按产品页标注的折扣计价。",
          "续费是本栏目认定的核心决策字段：首年促销价与续费价常常不一致，而官方没有公开固定的续费价目表，续费金额按控制台当前套餐价目表计算。"
        ],
        bullets: [
          "比较年付是否划算，要拿「月付价 × 12」与年付价对照，而不是只看月单价。",
          "下单前先在实例续费页确认续费金额，再决定购买时长。"
        ]
      },
      {
        id: "reviewNetwork",
        title: "带宽与月流量：入门型够不够用",
        paragraphs: [
          "入门型含 3Mbps 峰值带宽与 200GB/月流量，超出部分按量计费；另有锐驰型提供峰值 200Mbps 与不限流量，适合带宽敏感或流量波动较大的站点。",
          "带宽是否够用取决于并发访问人数，流量消耗则取决于页面体积：图片与视频多的站点，流量会明显高于纯文字页面。"
        ],
        bullets: [
          "静态资源建议放到对象存储并走 CDN，避免服务器流量被图片吃掉。",
          "判断档位前先统计真实访问量与页面平均体积，再留出余量。"
        ]
      },
      {
        id: "reviewUpgrade",
        title: "套餐制的边界：升级、降级与网络",
        paragraphs: [
          "轻量应用服务器支持套餐整体升级，但不支持降级；网络由系统自动创建分配，不能自定义私有网络 VPC。",
          "如果后续需要弹性升降配、按量计费或自定义网络拓扑，只能迁移到云服务器 CVM，两套计费体系不能平滑互转。"
        ],
        bullets: [
          "支持内网互联：可与同账号的 CVM、云数据库等处于同一 VPC 的资源互通。",
          "支持快照与自定义镜像，可用镜像快速创建同配置实例；实例到期释放时请注意快照的保留策略。"
        ]
      },
      {
        id: "reviewEcosystem",
        title: "建站配套：域名与 HTTPS 证书",
        paragraphs: [
          "除服务器外，建站还需要域名与 HTTPS 证书。腾讯云提供轻量域名（10 元起/首年）与免费 SSL 证书（TrustAsia DV，0 元/年），可以把这部分成本压得很低。",
          "中国内地地域部署需要完成备案；如果不想备案，可以考虑中国香港或海外地域，但访问速度与合规要求不同。"
        ],
        bullets: [
          "域名、证书与服务器三项费用可以合并核算首年成本。",
          "免费证书通常有有效期，需按期续期或换签，避免证书过期导致站点告警。"
        ]
      }
    ],
    faqs: [
      {
        question: "这篇测评是实测吗？",
        answer: "不是。本文基于腾讯云官方产品页与帮助文档整理，没有自购实例实测，也不给出缺乏依据的性能排名。上方证据表的每一行都标注了「官方宣称」来源，价格与条款的核对时间为 2026-09-29。"
      },
      {
        question: "45 元/月、459 元/年 是长期价格吗？",
        answer: "不是。这两个数字是产品页标注的入门型月付价与年付价，属于首年口径；续费按控制台当前套餐价目表计算，官方没有公开固定的续费价目表，下单前请在续费页核对真实金额。"
      },
      {
        question: "轻量应用服务器和云服务器 CVM 该怎么选？",
        answer: "单机建站、个人项目与开发测试用轻量应用服务器更省事，套餐内已经包含带宽与流量；需要自定义私有网络、按量计费、弹性升降配或更高网络能力时，应改用云服务器 CVM。"
      }
    ],
    relatedTools: ["/tools/site-check", "/tools/dns-lookup", "/tools/ssl-certificate"]
  }
];

module.exports = { reviews };
