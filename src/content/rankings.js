// 分类精选（排行页 /reviews/best）内容源。
// 契约（由 scripts/check-reviews.js 的 checkRankings 校验）：
//   slug          分类标识，小写字母/数字/连字符，全站唯一且不占用保留路径
//   label         分类名称
//   intro         分类导语（说明本类的比较范围与差异所在）
//   criteria      公开评选维度，至少 2 条（禁用「第一/最佳/最强」等广告法敏感词）
//   items         本类精选条目，2–3 条（2026-09-29 口径，见方案文档 §16.2 决策 1）：
//     productKey  必须命中 src/content/products.js 的产品 key，且同一分类内不重复
//     reason      入选项理由
//     priceNote   价格口径说明（页面另显价格核对时间）
//     linkKey     必须命中 src/config/affiliateLinks.js 的已登记返佣 key
//   updatedAt     本分类内容更新日期（YYYY-MM-DD）
//   priceCheckedAt 价格与条款核对日期（YYYY-MM-DD），超过 PRICE_FRESHNESS_DAYS 天门禁失败
//
// 内容口径（2026-09-29 录入首批内容时确立，沿用 §13.7 对比页口径）：
//   1. 不宣称实测、不给性能排名；所有事实须能追到官方文档或产品页。
//   2. 核对不到的金额不编造，直接写「以官方页面为准」。
//   3. 禁止出现返佣比例等敏感数字（门禁扫描「百分比 + 佣金/返利/封顶/关联周期」同行）。
//   4. reason 与 intro 不得出现绝对化用语；「第一年」必须写「首年」。
const rankings = [
  {
    slug: "lightweight-vps",
    label: "入门轻量服务器",
    intro: "只比较「按套餐包年、面向单机建站与个人项目」的入门云服务器。三款都能在不提交工单的前提下完成购买与上线，差异集中在首年价与续费口径、流量规则和后续升级路径。",
    criteria: ["首年价与续费价", "带宽与月流量", "升级与退出成本"],
    items: [
      {
        productKey: "aliyun_lighthouse",
        reason: "套餐把计算、存储与网络打包售卖，与同账号的对象存储、数据库互通；后续要接 CDN 或换到 ECS 时，官方文档的升级路径完整。",
        priceNote: "仅包年包月、不提供按量付费；官方计费文档给出的示例套餐为 34 元/月（杭州地域），实际档位与金额以购买页实时显示为准。",
        linkKey: "aliyun_lighthouse"
      },
      {
        productKey: "tencent-cn_lighthouse",
        reason: "产品页把入门档的规格与价格写得很具体，不登录购买页就能完成比价。",
        priceNote: "产品页标注入门型 45 元/月、459 元/年（2 核 2GB、40GB SSD、3Mbps、200GB/月流量），年付按产品页标注的折扣计价，续费金额以购买页为准。",
        linkKey: "tencent-cn_lighthouse"
      },
      {
        productKey: "aliyun_ecs",
        reason: "需要自定义配置、按量付费或弹性升降配时的下一步选择，与轻量套餐不是同一计费体系。",
        priceNote: "按量付费与包年包月并存，两种口径不可直接比价；只有包月价格能与其他入门档横向对照。",
        linkKey: "aliyun_ecs"
      }
    ],
    updatedAt: "2026-09-29",
    priceCheckedAt: "2026-09-29"
  },
  {
    slug: "object-storage",
    label: "对象存储",
    intro: "比较三款对象存储资源包：两款来自国内站（阿里云 OSS、腾讯云 COS），一款来自腾讯云国际站、面向海外与跨境业务。买包的关键不是单价，而是「你的计费项能不能被包覆盖」和「到期后怎么转按量」——这两点写在下方的维度里。",
    criteria: ["资源包覆盖的计费项", "到期与超量后的规则", "能否与同账号其他服务合并抵扣", "计价站点与币种"],
    items: [
      {
        productKey: "aliyun_oss",
        reason: "存储包按同城冗余与本地冗余分别出包，其中标准-本地冗余存储包还能同时抵扣 ECS 快照的存储费用，同账号费用可以合并归集。",
        priceNote: "资源包按类型、规格、时长与地域动态计价，我们未取得可复核的固定单价，具体以官方定价页为准；到期或额度抵扣完后自动转为按量付费。",
        linkKey: "aliyun_oss"
      },
      {
        productKey: "tencent-cn_cos",
        reason: "把请求包与加速类流量单独出包（含 CDN 回源、全球加速、跨地域复制），用量结构复杂时成本归集更细。",
        priceNote: "资源包仅适用于公有云地域，存储容量包不抵扣多 AZ 存储类型的用量；到期后自动转按量付费，折扣与规格、时长及生效地域有关，以官方定价页为准。",
        linkKey: "tencent-cn_cos"
      },
      {
        productKey: "tencent-intl_cosnew",
        reason: "面向海外或跨境业务的国际站选择：与站点主用户在境外时的账号体系一致，存储容量包按标准存储类型出包，结算走国际站、与国内站的资源包分开计价。",
        priceNote: "国际站按独立站点与币种结算，资源包按容量、时长与地域分档，我们未取得可复核的固定单价，具体以官方定价页为准；到期后同样自动转为按量付费。",
        linkKey: "tencent-intl_cosnew"
      }
    ],
    updatedAt: "2026-09-30",
    priceCheckedAt: "2026-09-30"
  },
  {
    slug: "site-building",
    label: "自助建站与页面生成",
    intro: "本类只比较「用对话或模板生成网站、不需要自己搭服务器」的服务。三款的交付形态并不相同：一款生成含前后端与数据库的完整网站项目，一款是能同时产出应用、H5 与小程序的应用创作平台，一款把 AI 建站与独立的云服务器打包交付。我们不把它们当作同质替代品，差异写在下方的维度里。",
    criteria: ["生成物形态与可维护性", "计价方式与赠送额度", "域名与 HTTPS 证书是否包含"],
    items: [
      {
        productKey: "aliyun_item6",
        reason: "生成的是包含前端代码、后端服务与数据库的完整网站项目，并集成域名管理，可自动完成自定义域名绑定、DNS 解析以及免费 HTTPS 证书的配置与续期。",
        priceNote: "版本订阅按年付费：体验版 180 元/年起、轻量版 360 元/年起、标准版 980 元/年起、高级版 1980 元/年起（中国内地节点部署需完成备案）；另有可选的灵感值资源包按次购买，1 灵感值 = 0.01 元。以官方产品页与计费文档为准。",
        linkKey: "aliyun_wanxiaozhi"
      },
      {
        productKey: "aliyun_item130",
        reason: "定位是 AI 应用创作平台，除网站外还能生成 H5 与小程序并一键部署，适合先把想法变成可访问的应用、后续再扩展形态的场景。",
        priceNote: "采用订阅套餐加积分的计费方式，各套餐的价格与积分额度随活动变化，未取得可复核的固定金额，以官方定价页为准。",
        linkKey: "aliyun_meoo"
      },
      {
        productKey: "tencent-cn_imageweb",
        reason: "把建站工具与运行环境打包交付：可选模板安装或 AI 对话生成网站，生成后支持可视化编辑与 AI 对话修改；站点运行在腾讯云独立云服务器上，内容可用微信端维护。",
        priceNote: "套餐按「AI 建站能力 + 资源配置 + 设计服务」组合售卖并含服务器，未取得可复核的固定金额，以官方页面为准；页面标注 AI 建站套餐含 300 万 Token 额度、500 个页面与各 10000 条产品/文章容量，服务器规格 2 核 2G 3M 起、可单独升配，可绑定 5 个域名。",
        linkKey: "tencent-cn_imageweb"
      }
    ],
    updatedAt: "2026-09-30",
    priceCheckedAt: "2026-09-30"
  }
];

module.exports = { rankings };