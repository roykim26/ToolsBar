// 场景推荐（/reviews/best 页「按场景推荐」区块）内容源。
//
// 与 rankings.js 并存、互不替代（2026-10-01 方案决策 2 方案 B）：
//   rankings  按「产品品类」组织，回答「这一类里选哪款」，条目带公开评选维度；
//   scenarios 按「读者要做的事」组织，回答「这件事该往哪个方向选」，条目只给方向与价格口径。
// 因此本文件不设 criteria：场景的价值在匹配度，不在打分，写评选维度会变成没有依据的排序。
//
// 契约（由 scripts/check-reviews.js 的 checkScenarios 校验）：
//   slug          场景标识，小写字母/数字/连字符，全站唯一且不占用保留路径
//   label         场景名称
//   description   场景导语（说明这个场景的取舍重点）
//   items         本场景推荐条目，2–3 条：
//     productKey  必须命中 src/content/products.js 的产品 key，且同一场景内不重复
//     reason      推荐理由
//     priceNote   价格口径说明（页面另显价格核对时间）
//     linkKey     必须命中 src/config/affiliateLinks.js 的已登记返佣 key
//   updatedAt     本场景内容更新日期（YYYY-MM-DD）
//   priceCheckedAt 价格与条款核对日期（YYYY-MM-DD），超过 PRICE_FRESHNESS_DAYS 天门禁失败
//
// 内容口径（2026-10-01 录入首场景时确立，沿用 rankings.js 口径）：
//   1. 不宣称实测、不给性能排名；所有事实须能追到官方文档或产品页。
//   2. 核对不到的金额不编造，直接写「以官方页面为准」。
//   3. 禁止出现返佣比例等敏感数字（门禁扫描「百分比 + 佣金/返利/封顶/关联周期」同行）。
//   4. description 与 reason 不得出现绝对化用语；「第一年」必须写「首年」。
const scenarios = [
  {
    slug: "personal-blog",
    label: "个人博客与内容站",
    description: "访问量不大、以单机承载为主，取舍重点是首年价与月流量口径，而不是弹性能力。",
    items: [
      {
        productKey: "aliyun_lighthouse",
        reason: "套餐把计算、存储与网络打包售卖，不需要分别核算计费项；活动档的带宽口径宽松，适合以图片与文章为主的内容站。",
        priceNote: "价格分两套口径：活动档 2 核 2G 低至 68 元/年（200M 峰值带宽、不限流量），常规包年档入门版 1 核 1G 约 597.60 元/年、通用型 2 核 2G 官网折扣价 459 元/年。以购买页为准。",
        linkKey: "aliyun_lighthouse"
      },
      {
        productKey: "tencent-cn_lighthouse",
        reason: "产品页把入门档规格与价格写得很具体，不登录购买页就能完成比价，适合先算清首年成本再下单。",
        priceNote: "产品页标注入门型 45 元/月、459 元/年（2 核 2GB、40GB SSD、3Mbps、200GB/月流量）；续费没有公开价目表，金额以购买页为准。",
        linkKey: "tencent-cn_lighthouse"
      }
    ],
    updatedAt: "2026-10-01",
    priceCheckedAt: "2026-10-01"
  },
  {
    slug: "business-site",
    label: "企业官网与展示站",
    description: "没有人专职运维、又需要域名与 HTTPS 能自己搞定，取舍重点是交付形态是否可维护、备案与证书怎么处理。",
    items: [
      {
        productKey: "aliyun_item6",
        reason: "生成的是包含前端代码、后端服务与数据库的完整网站项目，并集成域名管理，可自动完成自定义域名绑定、DNS 解析与免费 HTTPS 证书的配置与续期。",
        priceNote: "版本订阅按年付费：体验版 180 元/年起、轻量版 360 元/年起、标准版 980 元/年起、高级版 1980 元/年起（中国内地节点部署需完成备案）。以官方产品页与计费文档为准。",
        linkKey: "aliyun_wanxiaozhi"
      },
      {
        productKey: "tencent-cn_imageweb",
        reason: "建站工具与运行环境打包交付：站点运行在独立云服务器上，生成后支持可视化编辑与对话式修改，内容可用微信端维护，可绑定 5 个域名。",
        priceNote: "套餐按「AI 建站能力 + 资源配置 + 设计服务」组合售卖并含服务器，未取得可复核的固定金额，以官方页面为准。",
        linkKey: "tencent-cn_imageweb"
      }
    ],
    updatedAt: "2026-10-01",
    priceCheckedAt: "2026-10-01"
  },
  {
    slug: "ai-deploy",
    label: "AI 应用与模型服务部署",
    description: "负载会随调用量波动、可能需要调整规格，取舍重点是有没有按量付费与弹性升降配，而不是首年价最低。",
    items: [
      {
        productKey: "aliyun_ecs",
        reason: "按量付费与包年包月并存，可以按配置弹性升降配，适合调用量不稳定的服务；需要自定义私有网络，或与对象存储、数据库搭配时，也是轻量套餐之外的下一步选择。",
        priceNote: "按量付费与包年包月是两套口径，不可直接比价；只有包月价格能与其他入门档横向对照，具体金额以购买页为准。",
        linkKey: "aliyun_ecs"
      },
      {
        productKey: "aliyun_lighthouse",
        reason: "规格固定的套餐制方案，适合先做小规模验证：官方文档给出的升级路径完整，负载稳定后可以换到 ECS，或接入对象存储与数据库。",
        priceNote: "仅包年包月、不提供按量付费；活动档 2 核 2G 低至 68 元/年，常规档入门版 1 核 1G 约 597.60 元/年，以购买页实时显示为准。",
        linkKey: "aliyun_lighthouse"
      }
    ],
    updatedAt: "2026-10-01",
    priceCheckedAt: "2026-10-01"
  },
  {
    slug: "mini-program",
    label: "小程序与移动端入口",
    description: "站点之外还要一个移动端入口，取舍重点是生成物能不能覆盖小程序形态，以及后端跑在哪里。",
    items: [
      {
        productKey: "aliyun_item130",
        reason: "定位是 AI 应用创作平台，除网站外还能生成 H5 与小程序并一键部署，适合先把想法变成可访问的应用、后续再扩展形态的场景。",
        priceNote: "采用订阅套餐加积分的计费方式，各套餐价格与积分额度随活动变化，未取得可复核的固定金额，以官方定价页为准。",
        linkKey: "aliyun_meoo"
      },
      {
        productKey: "tencent-cn_lighthouse",
        reason: "小程序后端需要一个规格固定、开箱即用的运行环境时，轻量套餐把计算、存储与流量打包，不需要单独核算各计费项。",
        priceNote: "产品页标注入门型 45 元/月、459 元/年（2 核 2GB、40GB SSD、3Mbps、200GB/月流量）；续费金额以购买页为准。",
        linkKey: "tencent-cn_lighthouse"
      }
    ],
    updatedAt: "2026-10-01",
    priceCheckedAt: "2026-10-01"
  },
  {
    slug: "test-env",
    label: "测试与临时环境",
    description: "跑完就释放、或者只连续用几周，取舍重点是按量计费与月付的灵活度，而不是年付折扣。",
    items: [
      {
        productKey: "aliyun_ecs",
        reason: "支持按量付费，临时环境用完即可释放，不必为一个短周期测试买整年套餐；需要复现生产配置时也能按规格自定义。",
        priceNote: "按量付费与包年包月是两套口径，不可直接比价，具体金额以购买页为准。",
        linkKey: "aliyun_ecs"
      },
      {
        productKey: "tencent-cn_lighthouse",
        reason: "月付即可开通，规格固定、开箱即用，适合需要连续运行数周的功能验证与压测前的环境准备。",
        priceNote: "产品页标注入门型 45 元/月、459 元/年（2 核 2GB、40GB SSD、3Mbps、200GB/月流量）；续费金额以购买页为准。",
        linkKey: "tencent-cn_lighthouse"
      }
    ],
    updatedAt: "2026-10-01",
    priceCheckedAt: "2026-10-01"
  }
];

module.exports = { scenarios };
