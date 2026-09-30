// 由 scripts/build-products.js 生成，请勿手工编辑。
//
// 数据来源：飞书电子表格《云厂商推广产品信息汇总表》（返利规则总览 + 阿里云·云大使返利产品 + 腾讯云 CPS·国内站/国际站返佣产品）
// https://my.feishu.cn/sheets/EsOWsLLm3hhxcntO12zcso25nSf
//
// 字段说明：
//   key / vendor / name / category / officialUrl 为可渲染字段；
//   internal 为仅内部选品使用，绝不渲染到任何页面。
//   internal.rebateRate 为归一化百分数（10 表示 10%），无法归一化为单一比例时为 null；
//   internal.rebateRaw 保留原始单元格文本。
// 可复现：相同输入两次运行输出字节级一致（不写入生成时间）。

const products = [
  {
    "key": "aliyun_item1",
    "vendor": "aliyun",
    "name": "百炼大模型推理",
    "category": "爆款产品推荐",
    "officialUrl": "https://www.aliyun.com/product/bailian",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_tokenplan",
    "vendor": "aliyun",
    "name": "Token Plan 团队版",
    "category": "爆款产品推荐",
    "officialUrl": "https://www.aliyun.com/benefit/scene/tokenplan",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai",
    "vendor": "aliyun",
    "name": "入门型AI通用节省计划",
    "category": "爆款产品推荐",
    "officialUrl": "https://www.aliyun.com/benefit",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_happyhorse",
    "vendor": "aliyun",
    "name": "HappyHorse",
    "category": "爆款产品推荐",
    "officialUrl": "https://www.aliyun.com/benefit/scene/happyhorse",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mulerun",
    "vendor": "aliyun",
    "name": "MuleRun",
    "category": "爆款产品推荐",
    "officialUrl": "https://www.aliyun.com/product/mulerun",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item6",
    "vendor": "aliyun",
    "name": "万小智",
    "category": "爆款产品推荐",
    "officialUrl": "https://wanwang.aliyun.com/website/xiaozhi",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qodercn",
    "vendor": "aliyun",
    "name": "Qoder CN",
    "category": "爆款产品推荐",
    "officialUrl": "https://www.aliyun.com/product/lingma",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item8",
    "vendor": "aliyun",
    "name": "无影个人版月套包",
    "category": "爆款产品推荐",
    "officialUrl": "https://www.aliyun.com/product/wuying/gws/personal_edition",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ecs",
    "vendor": "aliyun",
    "name": "云服务器ECS(包月)",
    "category": "爆款产品推荐",
    "officialUrl": "https://www.aliyun.com/product/ecs",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_lighthouse",
    "vendor": "aliyun",
    "name": "轻量应用服务器",
    "category": "爆款产品推荐",
    "officialUrl": "https://www.aliyun.com/product/swas",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_oss",
    "vendor": "aliyun",
    "name": "对象存储OSS资源包",
    "category": "爆款产品推荐",
    "officialUrl": "https://www.aliyun.com/product/oss",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rds",
    "vendor": "aliyun",
    "name": "关系型数据库RDS(包月)",
    "category": "爆款产品推荐",
    "officialUrl": "https://www.aliyun.com/product/rds",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item13",
    "vendor": "aliyun",
    "name": "云服务器(按量付费)",
    "category": "爆款产品推荐",
    "officialUrl": "https://www.aliyun.com/product/ecs",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "按所属类别",
      "rebateType": "爆款推荐",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item14",
    "vendor": "aliyun",
    "name": "通用模型调用资源包",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qwenimage",
    "vendor": "aliyun",
    "name": "通义千问图像生成模型资源包qwen-image",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/tongyi",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qwenimageplus",
    "vendor": "aliyun",
    "name": "通义千问图像生成模型资源包qwen-image-plus",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/tongyi",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item17",
    "vendor": "aliyun",
    "name": "全妙大模型视频理解与分析节省计划",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian/quanmiao",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item18",
    "vendor": "aliyun",
    "name": "全妙大模型视频理解与分析",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian/quanmiao",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item19",
    "vendor": "aliyun",
    "name": "通义万相模型节省计划",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/benefit/scene/wan",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item20",
    "vendor": "aliyun",
    "name": "通义百聆-通义语音模型节省计划",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=sfm_VoiceModel_spn_cn",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_apitoken",
    "vendor": "aliyun",
    "name": "全妙API节省计划（token类）",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian/quanmiao",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item22",
    "vendor": "aliyun",
    "name": "向量及排序模型服务节省计划",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=sfm_embeddingrerank_spn_cn",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agentasr",
    "vendor": "aliyun",
    "name": "听悟Agent特价ASR资源包",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=sfm_TingwuDiscountASR_dp_cn",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item24",
    "vendor": "aliyun",
    "name": "多模态交互开发套件设备授权",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian/multi-modal-app",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qwenmax",
    "vendor": "aliyun",
    "name": "大语言模型推理资源包qwen-max",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/activity/superproducts/discount",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item26",
    "vendor": "aliyun",
    "name": "大语言模型推理资源包",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/activity/superproducts/discount",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-2",
    "vendor": "aliyun",
    "name": "入门型AI通用节省计划",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/benefit",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-3",
    "vendor": "aliyun",
    "name": "AI通用型节省计划",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/savings-plan-and-resource-package",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_codingplan",
    "vendor": "aliyun",
    "name": "百炼Coding Plan",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/benefit/scene/codingplan",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item30",
    "vendor": "aliyun",
    "name": "大模型服务平台百炼--万相模型",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/tongyi",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item31",
    "vendor": "aliyun",
    "name": "大模型服务平台百炼-千问全模态模型",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/tongyi",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_api",
    "vendor": "aliyun",
    "name": "万相营造API服务-图生视频",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/exp/wan",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item33",
    "vendor": "aliyun",
    "name": "万相营造商业版",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/exp/wan",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item34",
    "vendor": "aliyun",
    "name": "模型专属定制",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://bailian.console.aliyun.com/cn-beijing",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item35",
    "vendor": "aliyun",
    "name": "模型订阅服务",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://bailian.console.aliyun.com/cn-beijing",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qwenturbo",
    "vendor": "aliyun",
    "name": "大语言模型推理资源包qwen-turbo",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://bailian.console.aliyun.com/cn-beijing",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item37",
    "vendor": "aliyun",
    "name": "通义法睿_预付费包年包月",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://tongyi.aliyun.com/farui/chat?showPrice=1",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rag",
    "vendor": "aliyun",
    "name": "百炼知识库（RAG）-旗舰版资源包",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=sfm_ragserviceenterprise_dp_cn",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rag-2",
    "vendor": "aliyun",
    "name": "百炼知识库（RAG）-标准版资源包",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=sfm_ragservicestandard_dp_cn",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item40",
    "vendor": "aliyun",
    "name": "百炼预置吞吐（包天）",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/model-deployment-introduction",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item41",
    "vendor": "aliyun",
    "name": "通义法睿_预付费按次售卖",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=sfm_faruiprepaid_public_cn",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item42",
    "vendor": "aliyun",
    "name": "百炼模型单元（包年包月）",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/model-deployment-api",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item43",
    "vendor": "aliyun",
    "name": "大模型服务平台",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://bailian.console.aliyun.com/cn-beijing",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item44",
    "vendor": "aliyun",
    "name": "数据飞轮资源包",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/qwen-dianjin-announcements",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_apitokenapi",
    "vendor": "aliyun",
    "name": "全妙智能检索生成应用后付费API资源包（Token类API）",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian/quanmiao",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item46",
    "vendor": "aliyun",
    "name": "预置吞吐单元容量包",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/model-deployment-introduction",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item47",
    "vendor": "aliyun",
    "name": "政务公文写作配套工具",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/government-document-tool-billing",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ppt",
    "vendor": "aliyun",
    "name": "PPT生成",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian/quanmiao",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item49",
    "vendor": "aliyun",
    "name": "智能人才匹配引擎",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/open-search/retrieval-engine-edition/recall-operation-guide",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item50",
    "vendor": "aliyun",
    "name": "多模态交互后付费免费试用",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://bailian.console.aliyun.com/cn-beijing",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item51",
    "vendor": "aliyun",
    "name": "多模态交互实训平台",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian/multi-modal-app",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_tokenplan-2",
    "vendor": "aliyun",
    "name": "Token Plan 团队版",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/benefit/scene/tokenplan",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_tokenplan-3",
    "vendor": "aliyun",
    "name": "TokenPlan个人版",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://common-buy.aliyun.com/token-plan/personal",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_tokenplan-4",
    "vendor": "aliyun",
    "name": "TokenPlan个人版-用量包",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://common-buy.aliyun.com/token-plan/personal",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-4",
    "vendor": "aliyun",
    "name": "AI创作助手",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian/quanmiao",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item56",
    "vendor": "aliyun",
    "name": "多模态交互开发套件按量后付费节省计划",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://bailian.console.aliyun.com/cn-beijing",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item57",
    "vendor": "aliyun",
    "name": "多模态交互开发套件按量后付费",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://bailian.console.aliyun.com/cn-beijing",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_happy",
    "vendor": "aliyun",
    "name": "百炼大模型Happy系列",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/benefit/scene/happyhorse",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item59",
    "vendor": "aliyun",
    "name": "大模型训练商品",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item60",
    "vendor": "aliyun",
    "name": "大模型服务平台百炼--向量模型",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/tongyi",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item61",
    "vendor": "aliyun",
    "name": "大模型服务平台百炼--垂类模型",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/tongyi",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item62",
    "vendor": "aliyun",
    "name": "大模型服务平台百炼--千问语音模型",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/tongyi",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item63",
    "vendor": "aliyun",
    "name": "阿里云百炼插件服务-联网搜索",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/web-search",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rag-3",
    "vendor": "aliyun",
    "name": "百炼知识库（RAG）-后付费",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/using-the-knowledge-base",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item65",
    "vendor": "aliyun",
    "name": "通义播客音频生成",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/brief-introduction-of-ai-podcast",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item66",
    "vendor": "aliyun",
    "name": "通义深度搜索应用",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/deepsearch-guide",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item67",
    "vendor": "aliyun",
    "name": "新闻榜单订阅",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/car-machine-network-hot-information-interactive-question-and-answer-billing",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item68",
    "vendor": "aliyun",
    "name": "百炼模型单元（按量付费）",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item69",
    "vendor": "aliyun",
    "name": "通义多模态翻译",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/official-application-tongyi-translate-overview",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item70",
    "vendor": "aliyun",
    "name": "通义法睿",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://tongyi.aliyun.com/farui/home",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item71",
    "vendor": "aliyun",
    "name": "通义点金_金融大模型应用",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://dianjin.biz.aliyun.com/home/apps",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item72",
    "vendor": "aliyun",
    "name": "大模型推理商品",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/activity/superproducts/discount",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent",
    "vendor": "aliyun",
    "name": "通义晓蜜对话Agent",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/beebot",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_contactcenterai",
    "vendor": "aliyun",
    "name": "通义晓蜜Contact Center AI",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/ccc",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-2",
    "vendor": "aliyun",
    "name": "通义听悟Agent服务",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/tingwu/",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item76",
    "vendor": "aliyun",
    "name": "百炼大模型-百聆语音模型",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://bailian.console.aliyun.com/cn-beijing/",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item77",
    "vendor": "aliyun",
    "name": "百炼大模型部署",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/model-deployment-api",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_api-2",
    "vendor": "aliyun",
    "name": "全妙智能检索生成应用后付费API",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian/quanmiao",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item79",
    "vendor": "aliyun",
    "name": "通义拍照解题辅导（公测）",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/product/bailian",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item80",
    "vendor": "aliyun",
    "name": "内部结算卡时商品",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://help.aliyun.com/zh/dms/support/faq-about-orders",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_tokenplan-5",
    "vendor": "aliyun",
    "name": "Token Plan 按量付费",
    "category": "大模型服务平台百炼产品",
    "officialUrl": "https://www.aliyun.com/benefit/scene/tokenplan",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_gbi",
    "vendor": "aliyun",
    "name": "析言GBI",
    "category": "模型平台与服务",
    "officialUrl": "https://www.aliyun.com/product/bailian/xiyan",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item83",
    "vendor": "aliyun",
    "name": "大语言模型推理节省计划",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/benefit/scene/ai-discount",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item84",
    "vendor": "aliyun",
    "name": "智能对话机器人（通义版）",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/beebot",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item85",
    "vendor": "aliyun",
    "name": "魔笔订阅服务",
    "category": "多端低代码开发平台魔笔",
    "officialUrl": "https://www.aliyun.com/product/miniappdev",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item86",
    "vendor": "aliyun",
    "name": "智能对话分析资源包",
    "category": "智能对话分析",
    "officialUrl": "https://www.aliyun.com/product/sca",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item87",
    "vendor": "aliyun",
    "name": "智能对话分析服务",
    "category": "智能对话分析",
    "officialUrl": "https://www.aliyun.com/product/sca",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item88",
    "vendor": "aliyun",
    "name": "智能外呼机器人-并发包月模式",
    "category": "智能外呼机器人",
    "officialUrl": "https://www.aliyun.com/product/outboundbot",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item89",
    "vendor": "aliyun",
    "name": "智能外呼机器人-按外呼量",
    "category": "智能外呼机器人",
    "officialUrl": "https://www.aliyun.com/product/outboundbot",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item90",
    "vendor": "aliyun",
    "name": "智能外呼-按量付费",
    "category": "智能外呼机器人",
    "officialUrl": "https://www.aliyun.com/product/outboundbot",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item91",
    "vendor": "aliyun",
    "name": "云联络中心",
    "category": "云联络中心",
    "officialUrl": "https://www.aliyun.com/product/ccc",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item92",
    "vendor": "aliyun",
    "name": "云联络中心",
    "category": "云联络中心",
    "officialUrl": "https://www.aliyun.com/product/ccc",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item93",
    "vendor": "aliyun",
    "name": "云联络中心-智能工作台",
    "category": "云联络中心",
    "officialUrl": "https://www.aliyun.com/product/ccc",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item94",
    "vendor": "aliyun",
    "name": "云呼叫中心-数字员工",
    "category": "智能客服",
    "officialUrl": "https://www.aliyun.com/product/ccc",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "大模型产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item95",
    "vendor": "aliyun",
    "name": "智能消除资源包",
    "category": "MaaS",
    "officialUrl": "https://common-buy.aliyun.com/subscription/addon?productUnitCode=imoa&subscriptionCode=imoa_Removal_annual_pack",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "大模型其他产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item96",
    "vendor": "aliyun",
    "name": "智能抠图资源包",
    "category": "MaaS",
    "officialUrl": "https://common-buy.aliyun.com/subscription/addon?productUnitCode=imoa&subscriptionCode=imoa_Cutout_annual_pack",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "大模型其他产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item97",
    "vendor": "aliyun",
    "name": "文本翻译资源包",
    "category": "MaaS",
    "officialUrl": "https://www.aliyun.com/product/ai/base_alimt",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "大模型其他产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_10",
    "vendor": "aliyun",
    "name": "智能消除_10万张资源年包",
    "category": "MaaS",
    "officialUrl": "https://common-buy.aliyun.com/subscription/addon?productUnitCode=imoa&subscriptionCode=imoa_imoa_pp_erase_pack_pack",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "大模型其他产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item99",
    "vendor": "aliyun",
    "name": "视频翻译资源包",
    "category": "MaaS",
    "officialUrl": "https://common-buy.aliyun.com/subscription/addon?productUnitCode=aio&subscriptionCode=aio_VideoTranslation_annual_pack",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "大模型其他产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item100",
    "vendor": "aliyun",
    "name": "元素识别资源包",
    "category": "MaaS",
    "officialUrl": "https://common-buy.aliyun.com/subscription/addon?productUnitCode=imoa&subscriptionCode=imoa_Detection_annual_pack",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "大模型其他产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item101",
    "vendor": "aliyun",
    "name": "图片翻译标准版资源包",
    "category": "MaaS",
    "officialUrl": "https://www.aliyun.com/product/aidge",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "大模型其他产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_pro",
    "vendor": "aliyun",
    "name": "图片翻译Pro版资源包",
    "category": "MaaS",
    "officialUrl": "https://common-buy.aliyun.com/subscription/addon?productUnitCode=aio&subscriptionCode=aio_ImageTranslationPro_annual_pack",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "大模型其他产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item103",
    "vendor": "aliyun",
    "name": "电商视频生成",
    "category": "MaaS",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=cvc_PayAsYouGo_cn",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "大模型其他产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item104",
    "vendor": "aliyun",
    "name": "商品素材优化",
    "category": "MaaS",
    "officialUrl": "https://ecoa.console.aliyun.com/translate?category=assetOptimize&apiType=Cutout",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "大模型其他产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item105",
    "vendor": "aliyun",
    "name": "全模态翻译",
    "category": "MaaS",
    "officialUrl": "https://ecoa.console.aliyun.com/translate?category=translate&apiType=TextTranslation",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "大模型其他产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item106",
    "vendor": "aliyun",
    "name": "智能巡检",
    "category": "MaaS",
    "officialUrl": "https://ecoa.console.aliyun.com/inspect/capabilities",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "大模型其他产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qoderqoderwork",
    "vendor": "aliyun",
    "name": "Qoder/QoderWork - 共享资源包 - 国际版",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00073967",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qoderteams",
    "vendor": "aliyun",
    "name": "Qoder-Teams-席位包年",
    "category": "云市场",
    "officialUrl": "https://www.aliyun.com/product/qoder",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qoderteams-2",
    "vendor": "aliyun",
    "name": "Qoder-Teams版本",
    "category": "云市场",
    "officialUrl": "https://www.aliyun.com/product/qoder",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qoderteamscredits",
    "vendor": "aliyun",
    "name": "Qoder-Teams-Credits共享资源包",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00072998",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mulerunenterprisecredits",
    "vendor": "aliyun",
    "name": "骡子快跑（MuleRun）Enterprise版Credits",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00073851.html",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mulerunteam",
    "vendor": "aliyun",
    "name": "骡子快跑（MuleRun）Team版",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00073770.html",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mulerunteamcredits",
    "vendor": "aliyun",
    "name": "骡子快跑（MuleRun）Team版Credits",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00073850.html",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item114",
    "vendor": "aliyun",
    "name": "堆友-团队算力加油包",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074694",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item115",
    "vendor": "aliyun",
    "name": "堆友-团队会员",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074693",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item116",
    "vendor": "aliyun",
    "name": "堆友-个人算力加油包",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074690",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item117",
    "vendor": "aliyun",
    "name": "堆友-个人尊享版会员卡",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074689",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item118",
    "vendor": "aliyun",
    "name": "堆友-个人旗舰版会员卡",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074687",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item119",
    "vendor": "aliyun",
    "name": "堆友-个人专业版会员卡",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074158",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agentbay",
    "vendor": "aliyun",
    "name": "无影AgentBay积分包",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/activity/Wuying/wuyingProductsConsole",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item121",
    "vendor": "aliyun",
    "name": "无影终端",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/activity/Wuying/wuyingProductsConsole",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item122",
    "vendor": "aliyun",
    "name": "无影工作站",
    "category": "无影",
    "officialUrl": "https://help.aliyun.com/zh/wuying-workspace/product-overview/graphics-workstation",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item123",
    "vendor": "aliyun",
    "name": "无影个人版核时套餐",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/activity/wuying/dj",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item124",
    "vendor": "aliyun",
    "name": "无影个人版套餐包",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/activity/wuying/dj",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item125",
    "vendor": "aliyun",
    "name": "无影个人版核时包",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/activity/wuying/dj",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item126",
    "vendor": "aliyun",
    "name": "无影个人版月套包",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/activity/wuying/dj",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qodercnpro",
    "vendor": "aliyun",
    "name": "QoderCN个人版订阅计划-pro",
    "category": "开发工具",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=lingma_CNpersonalPro_public_cn",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qodercnaddonpack",
    "vendor": "aliyun",
    "name": "QoderCN个人版资源包（Add-On Pack）",
    "category": "开发工具",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=lingma_CNaddOnPackPro_public_cn",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qodercnteams",
    "vendor": "aliyun",
    "name": "QoderCN企业版订阅计划-teams团队版",
    "category": "开发工具",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=lingma_CNteams_public_cn",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item130",
    "vendor": "aliyun",
    "name": "秒悟",
    "category": "秒悟",
    "officialUrl": "https://www.aliyun.com/benefit/scene/meoo",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_meoo",
    "vendor": "aliyun",
    "name": "秒悟Meoo积分充值包",
    "category": "秒悟",
    "officialUrl": "https://www.aliyun.com/benefit/scene/meoo",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item132",
    "vendor": "aliyun",
    "name": "千问办公企业版席位",
    "category": "千问",
    "officialUrl": "https://common-buy.aliyun.com/subscription/total-package?ProductUnitCode=qwenwork&SubscriptionCode=qwenwork_enterprise_stan_totalpack",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item133",
    "vendor": "aliyun",
    "name": "千问办公企业版积分包",
    "category": "千问",
    "officialUrl": "https://common-buy.aliyun.com/subscription/addon?productUnitCode=qwenwork&subscriptionCode=qwenwork_enterprise_pack",
    "internal": {
      "rebateRate": 10,
      "rebateRaw": "10%",
      "rebateType": "Agent-A类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_jvsclaw",
    "vendor": "aliyun",
    "name": "JVS Claw积分包",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/activity/wuying/wuyingjvs",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_jvsclaw-2",
    "vendor": "aliyun",
    "name": "JVS Claw套餐",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/activity/wuying/wuyingjvs",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_jvsclaw-3",
    "vendor": "aliyun",
    "name": "企业版_JVS Claw_中国站",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/activity/wuying/wuyingjvs",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_jvscrew",
    "vendor": "aliyun",
    "name": "JVS Crew按量后付费",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/activity/wuying/wuyingjvs",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_jvscopilot",
    "vendor": "aliyun",
    "name": "企业版_JVS Copilot_中国站",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/activity/wuying/wuyingjvs",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mobileagent",
    "vendor": "aliyun",
    "name": "Mobile Agent套餐",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/product/cloud-phone",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-5",
    "vendor": "aliyun",
    "name": "AI云手机积分包",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/product/cloud-phone",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_jvscrew-2",
    "vendor": "aliyun",
    "name": "JVS Crew积分包",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/product/jvs",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item142",
    "vendor": "aliyun",
    "name": "企业版_共享积分包_中国站",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/activity/wuying/wuyingjvs",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qoderqoderworkteams",
    "vendor": "aliyun",
    "name": "Qoder/QoderWork - 年付Teams版（席位月分期返还）",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074250",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qoderqoderworkteams-2",
    "vendor": "aliyun",
    "name": "Qoder/QoderWork - Teams国际版",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00073966",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_quickbiaipro",
    "vendor": "aliyun",
    "name": "Quick BI AI Pro版",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/quick-bi",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_quickbiaicredit",
    "vendor": "aliyun",
    "name": "Quick BI AI版_Credit加油包",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/quick-bi",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item147",
    "vendor": "aliyun",
    "name": "会员计划",
    "category": "万镜一刻",
    "officialUrl": "https://www.aliyun.com/product/news/28925",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item148",
    "vendor": "aliyun",
    "name": "积分加油包",
    "category": "万镜一刻",
    "officialUrl": "https://www.aliyun.com/product/news/28925",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item149",
    "vendor": "aliyun",
    "name": "通义星尘大模型服务",
    "category": "媒体服务",
    "officialUrl": "https://bailian.console.aliyun.com/cn-beijing",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_scu",
    "vendor": "aliyun",
    "name": "存储容量单位包SCU",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/storage/scu",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_sls",
    "vendor": "aliyun",
    "name": "日志服务SLS",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/sls",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ebs",
    "vendor": "aliyun",
    "name": "块存储EBS",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/ebs",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-3",
    "vendor": "aliyun",
    "name": "体验洞察Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/activity/daily/agentone/voc",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-4",
    "vendor": "aliyun",
    "name": "灵感生图Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://help.aliyun.com/zh/document_detail/3021110.html",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-5",
    "vendor": "aliyun",
    "name": "电商运营Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/agentone",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item156",
    "vendor": "aliyun",
    "name": "直播画面巡检时长包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=agentone_livepackage_public_cn",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item157",
    "vendor": "aliyun",
    "name": "直播画面巡检试用包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=agentone_livepackage_public_cn",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item158",
    "vendor": "aliyun",
    "name": "直播话术巡检时长包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=agentone_livepackage_public_cn",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item159",
    "vendor": "aliyun",
    "name": "直播话术巡检试用包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=agentone_livepackage_public_cn",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-6",
    "vendor": "aliyun",
    "name": "店小蜜大客版Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://fuwu.taobao.com/ser/detail.htm?service_code=FW_GOODS-1001288902",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_jst",
    "vendor": "aliyun",
    "name": "JST智能应用开发平台",
    "category": "人工智能与机器学习",
    "officialUrl": "https://help.aliyun.com/zh/pai/use-cases/langstudio-x-qwen3-rag-network-search-ai-intelligent-question-and-answer-application",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-7",
    "vendor": "aliyun",
    "name": "直播巡检Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://agentone.console.aliyun.com/ui/agent_store/trial/ui_AgentOneGuide",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-8",
    "vendor": "aliyun",
    "name": "线索评级Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://agentone.console.aliyun.com/ui/agent_store/trial/ui_AgentOneGuide",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-6",
    "vendor": "aliyun",
    "name": "AI增值包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://help.aliyun.com/zh/document_detail/3014333.html",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-9",
    "vendor": "aliyun",
    "name": "数据分析Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/solution/tech-solution/hologres-mcp",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-10",
    "vendor": "aliyun",
    "name": "智能外呼Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/agentone",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-11",
    "vendor": "aliyun",
    "name": "智能呼入Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/agentone",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-12",
    "vendor": "aliyun",
    "name": "文本机器人Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/agentone",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-13",
    "vendor": "aliyun",
    "name": "智能在线客服Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/agentone",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-14",
    "vendor": "aliyun",
    "name": "智能热线客服Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/agentone",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-15",
    "vendor": "aliyun",
    "name": "智能质检Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/agentone",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-16",
    "vendor": "aliyun",
    "name": "智能工单Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/agentone",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_winnexoagent",
    "vendor": "aliyun",
    "name": "WinNexO销售运营增长Agent",
    "category": "人工智能与机器学习",
    "officialUrl": "https://help.aliyun.com/zh/document_detail/3027343.html",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agentonecredit",
    "vendor": "aliyun",
    "name": "AgentOne Credit增值包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/agentone",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_starops",
    "vendor": "aliyun",
    "name": "STAROps资源包",
    "category": "全域智能运维平台STAROps",
    "officialUrl": "https://starops.console.aliyun.com/next/open",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_starops-2",
    "vendor": "aliyun",
    "name": "STAROps按量付费",
    "category": "全域智能运维平台STAROps",
    "officialUrl": "https://starops.console.aliyun.com/next/open",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "Agent-B类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mulerunenterprise",
    "vendor": "aliyun",
    "name": "骡子快跑（MuleRun）Enterprise版",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00073771",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": "Agent-C类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item178",
    "vendor": "aliyun",
    "name": "骡子快跑企业版",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00073785",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": "Agent-C类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai20",
    "vendor": "aliyun",
    "name": "AI建站万小智2.0",
    "category": "域名与网站",
    "officialUrl": "https://wanwang.aliyun.com/website/xiaozhi",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": "Agent-C类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item180",
    "vendor": "aliyun",
    "name": "万小智资源包",
    "category": "域名与网站",
    "officialUrl": "https://wanwang.aliyun.com/website/xiaozhi",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": "Agent-C类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qoderqoderworkenterprise",
    "vendor": "aliyun",
    "name": "Qoder/QoderWork - Enterprise国际版",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074168",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": "Agent-C类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qodercn-2",
    "vendor": "aliyun",
    "name": "Qoder CN企业标准版订阅",
    "category": "开发工具",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=lingma_CNenterprise_public_cn",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": "Agent-C类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item183",
    "vendor": "aliyun",
    "name": "秒悟团队版",
    "category": "大模型服务平台百炼",
    "officialUrl": "https://meoo.com/pricing?tab=subscription&view=enterprise",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": "Agent-C类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ifstudioai",
    "vendor": "aliyun",
    "name": "if Studio-AI智能创作-视频专家-兑换码",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074134",
    "internal": {
      "rebateRate": 5,
      "rebateRaw": "5%",
      "rebateType": "Agent-D类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ifstudioai-2",
    "vendor": "aliyun",
    "name": "if Studio-AI智能创作-设计专家-兑换码",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074132",
    "internal": {
      "rebateRate": 5,
      "rebateRaw": "5%",
      "rebateType": "Agent-D类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ifstudioai-3",
    "vendor": "aliyun",
    "name": "if Studio-AI智能创作-设计专家",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074131",
    "internal": {
      "rebateRate": 5,
      "rebateRaw": "5%",
      "rebateType": "Agent-D类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ifstudioai-4",
    "vendor": "aliyun",
    "name": "if Studio-AI智能创作-视频专家",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074129",
    "internal": {
      "rebateRate": 5,
      "rebateRaw": "5%",
      "rebateType": "Agent-D类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item188",
    "vendor": "aliyun",
    "name": "服饰美化-标准版",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmapi00074284",
    "internal": {
      "rebateRate": 5,
      "rebateRaw": "5%",
      "rebateType": "Agent-D类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item189",
    "vendor": "aliyun",
    "name": "海报扩图-高清增强版",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmapi00074283",
    "internal": {
      "rebateRate": 5,
      "rebateRaw": "5%",
      "rebateType": "Agent-D类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item190",
    "vendor": "aliyun",
    "name": "海报扩图-标准版",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmapi00074279",
    "internal": {
      "rebateRate": 5,
      "rebateRaw": "5%",
      "rebateType": "Agent-D类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item191",
    "vendor": "aliyun",
    "name": "服饰美化-高清增强版",
    "category": "云市场",
    "officialUrl": "https://market.aliyun.com/detail/cmapi00074285",
    "internal": {
      "rebateRate": 5,
      "rebateRaw": "5%",
      "rebateType": "Agent-D类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qodercnteamscredits",
    "vendor": "aliyun",
    "name": "Qoder CN Teams credits共享额度包",
    "category": "开发工具",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=lingma_CNaddOnPackTeams_public_cn",
    "internal": {
      "rebateRate": 20,
      "rebateRaw": "20%",
      "rebateType": "Agent-E类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qodercnvpccredits",
    "vendor": "aliyun",
    "name": "Qoder CN企业VPC credits共享额度包",
    "category": "开发工具",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=lingma_CNaddOnEnterprise_public_cn",
    "internal": {
      "rebateRate": 20,
      "rebateRaw": "20%",
      "rebateType": "Agent-E类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_qodercnvpc",
    "vendor": "aliyun",
    "name": "Qoder CN企业VPC订阅",
    "category": "开发工具",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=lingma_CNenterpriseVPC_public_cn",
    "internal": {
      "rebateRate": 35,
      "rebateRaw": "35%",
      "rebateType": "Agent-F类",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_adbai",
    "vendor": "aliyun",
    "name": "ADB_AI应用",
    "category": "数据库",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=ads_copilotpre_public_cn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardbxai",
    "vendor": "aliyun",
    "name": "中国PolarDB-X AI助手包月",
    "category": "数据库",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=drds_copilotpre_public_cn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rdsai",
    "vendor": "aliyun",
    "name": "RDS AI助手(国内)",
    "category": "数据库",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=rds_copilotpre_public_cn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-17",
    "vendor": "aliyun",
    "name": "Agent上下文服务-国内",
    "category": "数据库",
    "officialUrl": "https://gpdbnext.console.aliyun.com/gpdb/cn-beijing/context-service",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardbai",
    "vendor": "aliyun",
    "name": "PolarDB AI模型",
    "category": "数据库",
    "officialUrl": "https://polardb-buy.aliyun.com/aiBuy/Prepaid",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_selectdb",
    "vendor": "aliyun",
    "name": "云数据库SelectDB版（包年包月）",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/selectdb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rds-2",
    "vendor": "aliyun",
    "name": "RDS只读",
    "category": "数据库",
    "officialUrl": "https://help.aliyun.com/zh/rds/apsaradb-rds-for-sql-server/create-a-read-only-apsaradb-rds-for-sql-server-instance",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardbxmysql",
    "vendor": "aliyun",
    "name": "云原生分布式数据库PolarDB-X(兼容MySQL)",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/activity/database/polardbx-v2-yunparter",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mongodb",
    "vendor": "aliyun",
    "name": "云MongoDB计算资源包",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/mongodb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mongodb-2",
    "vendor": "aliyun",
    "name": "云MongoDB存储资源包",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/mongodb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_redis",
    "vendor": "aliyun",
    "name": "Redis资源包",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/tair",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardbserverless",
    "vendor": "aliyun",
    "name": "PolarDB Serverless资源包",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/polardb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardb",
    "vendor": "aliyun",
    "name": "PolarDB计算包",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/polardb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rds-3",
    "vendor": "aliyun",
    "name": "RDS存储包",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/rds",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rds-4",
    "vendor": "aliyun",
    "name": "RDS计算包",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/rds",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item210",
    "vendor": "aliyun",
    "name": "数据库节省计划",
    "category": "数据库",
    "officialUrl": "https://help.aliyun.com/zh/rds/product-overview/purchase-savings-plans",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_lindorm",
    "vendor": "aliyun",
    "name": "云原生多模数据库Lindorm(包年包月)",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/apsaradb/lindorm",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_dts",
    "vendor": "aliyun",
    "name": "数据传输服务DTS",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/apsaradb/dts",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_lindormaigc",
    "vendor": "aliyun",
    "name": "Lindorm AIGC体验服务",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/apsaradb/lindorm",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_clickhouse",
    "vendor": "aliyun",
    "name": "ClickHouse包年包月",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/apsaradb/clickhouse",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_postgresql",
    "vendor": "aliyun",
    "name": "云原生数据仓库PostgreSQL版（包年包月）",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/analyticdb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_analyticdbmysql",
    "vendor": "aliyun",
    "name": "云原生数据仓库AnalyticDB MySQL版（包年包月）",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/ApsaraDB/ads",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mongodb-3",
    "vendor": "aliyun",
    "name": "云数据库MongoDB版分片集群(包年包月)",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/mongodb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardbx20",
    "vendor": "aliyun",
    "name": "PolarDB-X 2.0(包年包月)",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/apsaradb/polardbx",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item219",
    "vendor": "aliyun",
    "name": "数据管理-新版（包年包月）",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/dms",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_das",
    "vendor": "aliyun",
    "name": "DAS专业版",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/hdm",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_tair",
    "vendor": "aliyun",
    "name": "Tair包年包月",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/apsaradb/kvstore/tair",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_dbs",
    "vendor": "aliyun",
    "name": "数据库备份DBS",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/dbs",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardb-2",
    "vendor": "aliyun",
    "name": "PolarDB存储包",
    "category": "数据库",
    "officialUrl": "https://help.aliyun.com/zh/polardb/polardb-for-mysql/storage-package",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_redis-2",
    "vendor": "aliyun",
    "name": "云数据库Redis包年包月（云原生）",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/redis",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mongodb-4",
    "vendor": "aliyun",
    "name": "云数据库MongoDB版副本集(包年包月)",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/mongodb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_kvstore",
    "vendor": "aliyun",
    "name": "云数据库KVStore版（包月）",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/redis",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardb-3",
    "vendor": "aliyun",
    "name": "云数据库PolarDB-包年包月",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/polardb/mysql",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rds-5",
    "vendor": "aliyun",
    "name": "关系型数据库RDS(包月)",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/rds/mysql",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rdsai-2",
    "vendor": "aliyun",
    "name": "RDS AI助手(国内)后付费",
    "category": "数据库",
    "officialUrl": "https://rdsnext.console.aliyun.com/rdsList/cn-hangzhou",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agent-18",
    "vendor": "aliyun",
    "name": "Agent上下文服务-国内(后付费)",
    "category": "数据库",
    "officialUrl": "https://gpdbnext.console.aliyun.com/gpdb/cn-beijing/context-service",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_das-2",
    "vendor": "aliyun",
    "name": "数据库自治服务DAS",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/hdm",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_das-3",
    "vendor": "aliyun",
    "name": "DAS安全审计",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/cloudconfig",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item233",
    "vendor": "aliyun",
    "name": "数据管理-新版",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/dbs",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_dbs-2",
    "vendor": "aliyun",
    "name": "数据库备份DBS",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/dbs",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_dts-2",
    "vendor": "aliyun",
    "name": "数据传输服务DTS容灾",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/dts",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item236",
    "vendor": "aliyun",
    "name": "数据传输服务",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/dts",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_selectdb-2",
    "vendor": "aliyun",
    "name": "云数据库SelectDB版",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/selectdb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_clickhouse-2",
    "vendor": "aliyun",
    "name": "ClickHouse",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/clickhouse",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_analyticdbmysql-2",
    "vendor": "aliyun",
    "name": "云原生数据仓库AnalyticDB MySQL版",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/gpdb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_postgresql-2",
    "vendor": "aliyun",
    "name": "云原生数据仓库PostgreSQL版",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/gpdb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_lindorm-2",
    "vendor": "aliyun",
    "name": "云原生多模数据库Lindorm",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/apsaradb/lindorm",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mongodb-5",
    "vendor": "aliyun",
    "name": "云数据库MongoDB版分片集群",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/mongodb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mongodb-6",
    "vendor": "aliyun",
    "name": "云数据库MongoDB版副本集",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/mongodb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_tairserverlesskv",
    "vendor": "aliyun",
    "name": "Tair Serverless KV",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/tair",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_tair-2",
    "vendor": "aliyun",
    "name": "Tair",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/tair",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_redis-3",
    "vendor": "aliyun",
    "name": "云数据库Redis-云盘版",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/tair",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_kvstore-2",
    "vendor": "aliyun",
    "name": "云数据库KVStore版",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/tair",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardbx20-2",
    "vendor": "aliyun",
    "name": "PolarDB-X 2.0",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/polardb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardbx",
    "vendor": "aliyun",
    "name": "PolarDB-X模型服务",
    "category": "数据库",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=drds_aisvcpost_public_cn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardbserverless-2",
    "vendor": "aliyun",
    "name": "云数据库PolarDB-Serverless",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/polardb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardb-4",
    "vendor": "aliyun",
    "name": "云数据库PolarDB",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/polardb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rdsserverless",
    "vendor": "aliyun",
    "name": "RDS Serverless",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/polardb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item253",
    "vendor": "aliyun",
    "name": "关系型数据库",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/polardb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_lindormai",
    "vendor": "aliyun",
    "name": "LindormAI算子",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/lindorm",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_tairai",
    "vendor": "aliyun",
    "name": "Tair AI模型算子",
    "category": "数据库",
    "officialUrl": "https://www.aliyun.com/product/lindorm",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item256",
    "vendor": "aliyun",
    "name": "无影专业工作站_国内站",
    "category": "无影",
    "officialUrl": "https://help.aliyun.com/zh/wuying-workspace/product-overview/graphics-workstation",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agentbay-2",
    "vendor": "aliyun",
    "name": "无影AgentBay权益包",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/product/agentbay",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item258",
    "vendor": "aliyun",
    "name": "无影云手机",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/product/cloud-phone",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item259",
    "vendor": "aliyun",
    "name": "无影云电脑按月付费时长包",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/product/ecs/gws",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item260",
    "vendor": "aliyun",
    "name": "无影云手机",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/product/cloud-phone",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item261",
    "vendor": "aliyun",
    "name": "无影精品带宽按固定带宽按量付费",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/product/ecs/wuying",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item262",
    "vendor": "aliyun",
    "name": "无影云电脑",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/product/ecs/gws",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item263",
    "vendor": "aliyun",
    "name": "任务调度普通实例（包年包月）",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/aliware/mse",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_api-3",
    "vendor": "aliyun",
    "name": "云原生API网关（实例包年包月）",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/apigateway",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item265",
    "vendor": "aliyun",
    "name": "存储容量单位包",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/storage/scu",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_cu",
    "vendor": "aliyun",
    "name": "函数计算CU资源包",
    "category": "云原生",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=fc_cu_dp_cn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item267",
    "vendor": "aliyun",
    "name": "网络分析与监控资源包",
    "category": "云原生",
    "officialUrl": "https://help.aliyun.com/zh/cms/product-overview/resource-plan",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_sls-2",
    "vendor": "aliyun",
    "name": "日志服务SLS",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/sls",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_sae",
    "vendor": "aliyun",
    "name": "SAE内存资源包",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/aliware/sae",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_saecpu",
    "vendor": "aliyun",
    "name": "SAE CPU资源包",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/aliware/sae",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_prometheus",
    "vendor": "aliyun",
    "name": "可观测监控Prometheus版（包年包月）",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/developerservices/prometheus",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ackpro",
    "vendor": "aliyun",
    "name": "容器服务ACK pro资源包（小包）",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/ack",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item273",
    "vendor": "aliyun",
    "name": "云原生网关（包年包月）",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/solution/cloudnative/slcloudnativegateway",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item274",
    "vendor": "aliyun",
    "name": "微服务引擎",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/mse",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item275",
    "vendor": "aliyun",
    "name": "容器镜像服务企业版",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/acr",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_pts",
    "vendor": "aliyun",
    "name": "性能测试PTS",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/pts",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_grafana",
    "vendor": "aliyun",
    "name": "可观测可视化Grafana版-预付费包年包月",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/aliware/grafana",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_arms",
    "vendor": "aliyun",
    "name": "ARMS-前端监控资源包",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/activity/middleware/web_monitoring",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_arms-2",
    "vendor": "aliyun",
    "name": "ARMS-应用监控资源包",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/activity/middleware/Application_monitoring",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_kafka",
    "vendor": "aliyun",
    "name": "云消息队列Kafka（包年包月）",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/kafka",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rocketmq50",
    "vendor": "aliyun",
    "name": "云消息队列RocketMQ 5.0版（包年包月）",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/rocketmq",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rocketmq40",
    "vendor": "aliyun",
    "name": "RocketMQ 4.0标准版专用资源包（包年包月）",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/rocketmq",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mqtt",
    "vendor": "aliyun",
    "name": "微消息队列MQTT版（包年包月）",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/mq4iot",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item284",
    "vendor": "aliyun",
    "name": "消息服务资源包(包月)",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/mns",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rabbitmq",
    "vendor": "aliyun",
    "name": "消息队列RabbitMQ版包年包月",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/amqp",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_fc",
    "vendor": "aliyun",
    "name": "函数计算FC",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/fc",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_serverlesssae",
    "vendor": "aliyun",
    "name": "Serverless应用引擎SAE",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/aliware/sae",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_eventbridge",
    "vendor": "aliyun",
    "name": "事件总线EventBridge",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/aliware/eventbridge",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rocketmq5xserverless",
    "vendor": "aliyun",
    "name": "云消息队列RocketMQ版5.x Serverless系列",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/amqp",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rocketmq50-2",
    "vendor": "aliyun",
    "name": "RocketMQ 5.0版",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/amqp",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rabbitmqserverless",
    "vendor": "aliyun",
    "name": "云消息队列RabbitMQ版Serverless系列",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/amqp",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_rabbitmq-2",
    "vendor": "aliyun",
    "name": "消息队列RabbitMQ版",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/amqp",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mns",
    "vendor": "aliyun",
    "name": "消息服务MNS",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/smq",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_kafkaserverless",
    "vendor": "aliyun",
    "name": "消息队列Kafka（Serverless版）",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/kafka",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_kafka-2",
    "vendor": "aliyun",
    "name": "消息队列Kafka",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/kafka",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_mqtt-2",
    "vendor": "aliyun",
    "name": "微消息队列MQTT版",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/mq4iot",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item297",
    "vendor": "aliyun",
    "name": "日志服务",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/sls",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item298",
    "vendor": "aliyun",
    "name": "快照服务",
    "category": "云原生",
    "officialUrl": "https://www.aliyun.com/product/snapshot",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_sase",
    "vendor": "aliyun",
    "name": "办公安全平台SASE",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/security/csas",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item300",
    "vendor": "aliyun",
    "name": "企业身份识别流量包",
    "category": "安全",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=cloudauth_ekyb_dp_cn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item301",
    "vendor": "aliyun",
    "name": "身份二要素标准版流量包",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/id-verification",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item302",
    "vendor": "aliyun",
    "name": "金融级实人认证流量包",
    "category": "安全",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=cloudauth_fin_bag#/buy",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_web30",
    "vendor": "aliyun",
    "name": "Web应用防火墙3.0（包年包月）",
    "category": "安全",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=waf_v3prepaid_public_cn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item304",
    "vendor": "aliyun",
    "name": "验证码资源包",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/security/captcha",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_20",
    "vendor": "aliyun",
    "name": "验证码2.0",
    "category": "安全",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=waf_captchav2prepay_public_cn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item306",
    "vendor": "aliyun",
    "name": "内容审核增强版抵扣资源包",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/lvwang",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item307",
    "vendor": "aliyun",
    "name": "风险识别-通用资源包",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/security/saf",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item308",
    "vendor": "aliyun",
    "name": "云身份服务",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/security/idaas",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ddos20",
    "vendor": "aliyun",
    "name": "DDoS原生防护2.0（包年包月）",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/security/ddos",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ddos",
    "vendor": "aliyun",
    "name": "DDoS高防（非中国内地）",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/security/ddos",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ddos-2",
    "vendor": "aliyun",
    "name": "DDoS高防（中国内地）",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/security/ddos",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item312",
    "vendor": "aliyun",
    "name": "实人认证",
    "category": "安全",
    "officialUrl": "https://help.aliyun.com/zh/id-verification/",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ssl",
    "vendor": "aliyun",
    "name": "数字证书管理服务",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/ssl-certificate",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item314",
    "vendor": "aliyun",
    "name": "特权访问管理中心",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/bastionhost",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_kms",
    "vendor": "aliyun",
    "name": "密钥管理服务（KMS）",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/kms",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item316",
    "vendor": "aliyun",
    "name": "云盾证书服务",
    "category": "安全",
    "officialUrl": "https://yundunnext.console.aliyun.com/?p=cas#/overview/cn-hangzhou",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_https",
    "vendor": "aliyun",
    "name": "https加速网关",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/security/cas/https_gateway",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item318",
    "vendor": "aliyun",
    "name": "运维安全中心（堡垒机）",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/bastionhost",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item319",
    "vendor": "aliyun",
    "name": "数据库审计",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/dbaudit",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_web20",
    "vendor": "aliyun",
    "name": "Web应用防火墙2.0(包年包月)",
    "category": "安全",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=waf_v2_public_cn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item321",
    "vendor": "aliyun",
    "name": "云防火墙",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/cfw",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item322",
    "vendor": "aliyun",
    "name": "云安全中心",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/sas",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item323",
    "vendor": "aliyun",
    "name": "数据安全中心",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/sddp",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item324",
    "vendor": "aliyun",
    "name": "云防火墙",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/cloud-firewall",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item325",
    "vendor": "aliyun",
    "name": "云安全中心",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/security-center",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_20-2",
    "vendor": "aliyun",
    "name": "申请反欺诈2.0按量付费",
    "category": "安全",
    "officialUrl": "https://help.aliyun.com/zh/fraud-detection/product-overview/billing-description-of-anti-fraud-risk-models-v2-0",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-7",
    "vendor": "aliyun",
    "name": "AI安全护栏",
    "category": "安全",
    "officialUrl": "https://www.aliyun.com/product/lvwang",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item328",
    "vendor": "aliyun",
    "name": "云备份资源包",
    "category": "存储",
    "officialUrl": "https://help.aliyun.com/zh/cloud-backup/product-overview/purchase-resource-plans",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_oss-2",
    "vendor": "aliyun",
    "name": "对象存储OSS预留空间",
    "category": "存储",
    "officialUrl": "https://www.aliyun.com/product/oss",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ecs-2",
    "vendor": "aliyun",
    "name": "云备份ECS备份基础版",
    "category": "存储",
    "officialUrl": "https://hbr.console.aliyun.com/#/overview?_k=60fbpz",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_cde",
    "vendor": "aliyun",
    "name": "阿里云盘企业版CDE",
    "category": "存储",
    "officialUrl": "https://www.aliyun.com/product/storage/pds/cde",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_nas",
    "vendor": "aliyun",
    "name": "文件存储NAS",
    "category": "存储",
    "officialUrl": "https://www.aliyun.com/product/nas",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_oss-3",
    "vendor": "aliyun",
    "name": "对象存储OSS资源包",
    "category": "存储",
    "officialUrl": "https://www.aliyun.com/product/oss",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item334",
    "vendor": "aliyun",
    "name": "网盘与相册服务",
    "category": "存储",
    "officialUrl": "https://www.aliyun.com/product/storage/pds",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item335",
    "vendor": "aliyun",
    "name": "云备份",
    "category": "存储",
    "officialUrl": "https://www.aliyun.com/product/cloud-backup",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item336",
    "vendor": "aliyun",
    "name": "应用型负载均衡",
    "category": "存储",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=slb_ealb_public_cn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item337",
    "vendor": "aliyun",
    "name": "表格存储",
    "category": "存储",
    "officialUrl": "https://ots.console.aliyun.com/cn-hangzhou/list?productName=otsnext",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item338",
    "vendor": "aliyun",
    "name": "文件存储",
    "category": "存储",
    "officialUrl": "https://www.aliyun.com/product/nas",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_oss-4",
    "vendor": "aliyun",
    "name": "对象存储OSS",
    "category": "存储",
    "officialUrl": "https://www.aliyun.com/product/oss",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item340",
    "vendor": "aliyun",
    "name": "阿里云盘",
    "category": "存储",
    "officialUrl": "https://ecs-buy.aliyun.com/diskNext#/cloudDisk/cn-hangzhou",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_esa",
    "vendor": "aliyun",
    "name": "ESA流量包",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/esa",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_nat",
    "vendor": "aliyun",
    "name": "NAT网关资源包",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/nat-gateway",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_nlb",
    "vendor": "aliyun",
    "name": "NLB网管资源包",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/slb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item344",
    "vendor": "aliyun",
    "name": "负载均衡",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/slb",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item345",
    "vendor": "aliyun",
    "name": "共享流量包",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/flowbag",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item346",
    "vendor": "aliyun",
    "name": "云企业网-跨境带宽",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/cbn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item347",
    "vendor": "aliyun",
    "name": "云企业网-非跨境带宽",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/cbn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_vpn",
    "vendor": "aliyun",
    "name": "VPN网关",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/vpn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item349",
    "vendor": "aliyun",
    "name": "全球加速",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/ga",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item350",
    "vendor": "aliyun",
    "name": "全球加速_基础带宽包（包年包月）",
    "category": "网络",
    "officialUrl": "https://help.aliyun.com/zh/ga/product-overview/purchase-and-manage-basic-bandwidth-plans",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item351",
    "vendor": "aliyun",
    "name": "全球加速-基础带宽包",
    "category": "网络",
    "officialUrl": "https://help.aliyun.com/zh/ga/product-overview/purchase-and-manage-basic-bandwidth-plans",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_alb",
    "vendor": "aliyun",
    "name": "ALB资源包",
    "category": "网络",
    "officialUrl": "https://help.aliyun.com/zh/slb/application-load-balancer/product-overview/introduction-to-alb-resource-plans",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ip",
    "vendor": "aliyun",
    "name": "弹性公网IP-普通带宽",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/eip",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_clb",
    "vendor": "aliyun",
    "name": "CLB资源包|负载均衡",
    "category": "网络",
    "officialUrl": "https://help.aliyun.com/zh/slb/classic-load-balancer/product-overview/clb-resource-package-introduction",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_esa-2",
    "vendor": "aliyun",
    "name": "边缘安全加速(ESA)",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/esa",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ip-2",
    "vendor": "aliyun",
    "name": "弹性公网IP",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/eip",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item357",
    "vendor": "aliyun",
    "name": "全站加速",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/network/ga",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item358",
    "vendor": "aliyun",
    "name": "云数据传输-公网",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/network/cdt",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_privatezone",
    "vendor": "aliyun",
    "name": "云解析PrivateZone",
    "category": "网络",
    "officialUrl": "https://www.aliyun.com/product/privatezone",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item360",
    "vendor": "aliyun",
    "name": "服务器节省计划",
    "category": "弹性计算",
    "officialUrl": "https://help.aliyun.com/zh/ecs/savings-plans",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item361",
    "vendor": "aliyun",
    "name": "增量带宽",
    "category": "弹性计算",
    "officialUrl": "https://ga.console.aliyun.com/list",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item362",
    "vendor": "aliyun",
    "name": "无影云电脑时长包",
    "category": "弹性计算",
    "officialUrl": "https://www.aliyun.com/product/ecs/gws",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item363",
    "vendor": "aliyun",
    "name": "无影云桌面",
    "category": "弹性计算",
    "officialUrl": "https://www.aliyun.com/activity/wuying/gwsfree",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_lighthouse-2",
    "vendor": "aliyun",
    "name": "轻量应用服务器",
    "category": "弹性计算",
    "officialUrl": "https://www.aliyun.com/product/swas",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ecs-3",
    "vendor": "aliyun",
    "name": "云服务器ECS",
    "category": "弹性计算",
    "officialUrl": "https://www.aliyun.com/product/ecs",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item366",
    "vendor": "aliyun",
    "name": "块存储",
    "category": "弹性计算",
    "officialUrl": "https://www.aliyun.com/product/ebs",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item367",
    "vendor": "aliyun",
    "name": "云服务器",
    "category": "弹性计算",
    "officialUrl": "https://www.aliyun.com/product/ecs",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_milvus",
    "vendor": "aliyun",
    "name": "向量检索服务Milvus版",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/milvus",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_maxcompute",
    "vendor": "aliyun",
    "name": "MaxCompute存储抵扣包",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/maxcompute",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_elasticsearch",
    "vendor": "aliyun",
    "name": "阿里云Elasticsearch(包月)",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/bigdata/elasticsearch",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_dataworksserverless",
    "vendor": "aliyun",
    "name": "DataWorks Serverless资源组（包年包月混合计费）",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/bigdata/ide",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_flink",
    "vendor": "aliyun",
    "name": "Flink资源抵扣包",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/bigdata/sc",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_hologres",
    "vendor": "aliyun",
    "name": "实时数仓Hologres计算抵扣包",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/hologres",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_maxcompute-2",
    "vendor": "aliyun",
    "name": "MaxCompute计算抵扣包",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/maxcompute",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_eas",
    "vendor": "aliyun",
    "name": "EAS专属机器预付费",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/bigdata/learn/eas",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_flink-2",
    "vendor": "aliyun",
    "name": "Flink全托管",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/bigdata/sc",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item377",
    "vendor": "aliyun",
    "name": "开放搜索资源包",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/opensearch",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item378",
    "vendor": "aliyun",
    "name": "开放搜索包年包月",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/opensearch",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_maxcompute-3",
    "vendor": "aliyun",
    "name": "大数据计算服务MaxCompute（包月）",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/odps",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_hologres-2",
    "vendor": "aliyun",
    "name": "实时数仓Hologres独享实例（包年包月）",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/hologres",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_emapreduce",
    "vendor": "aliyun",
    "name": "E-mapreduce",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/emapreduce",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_emrstarrocksserverless",
    "vendor": "aliyun",
    "name": "EMR StarRocks Serverless包年包月",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/emapreduce",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_es",
    "vendor": "aliyun",
    "name": "ES资源包",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/bigdata/elasticsearch",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_dataworks",
    "vendor": "aliyun",
    "name": "DataWorks独享资源（包年包月）",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/bigdata/ide",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_dataworks-2",
    "vendor": "aliyun",
    "name": "DataWorks增值版本（包年包月）",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/bigdata/ide",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_dataworks-3",
    "vendor": "aliyun",
    "name": "DataWorks通用资源组抵扣包",
    "category": "大数据计算",
    "officialUrl": "https://www.aliyun.com/product/dide",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_nat-2",
    "vendor": "aliyun",
    "name": "NAT网关",
    "category": "大数据计算",
    "officialUrl": "https://help.aliyun.com/zh/nat-gateway/nat-gateway-billing",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_paidsw",
    "vendor": "aliyun",
    "name": "PAI-DSW",
    "category": "大数据计算",
    "officialUrl": "https://help.aliyun.com/zh/pai/product-overview/dsw-billing-description",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item389",
    "vendor": "aliyun",
    "name": "基础服务资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/addresspurification/addrp",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item390",
    "vendor": "aliyun",
    "name": "业务相关服务资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/addresspurification/addrp",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item391",
    "vendor": "aliyun",
    "name": "语种识别资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/ai/nls/analysis",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item392",
    "vendor": "aliyun",
    "name": "文本翻译资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/ai/base_alimt",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item393",
    "vendor": "aliyun",
    "name": "文档格式转换",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/ai/docmind",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item394",
    "vendor": "aliyun",
    "name": "文档理解",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/ai/docmind",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_nlp20",
    "vendor": "aliyun",
    "name": "NLP基础服务2.0_基础版_资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/nlp",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_nlp",
    "vendor": "aliyun",
    "name": "NLP自学习平台模型调用资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/nlp/nlpautoml",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item397",
    "vendor": "aliyun",
    "name": "文字识别-票证核验",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/ocr",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item398",
    "vendor": "aliyun",
    "name": "共享资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/flowbag",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item399",
    "vendor": "aliyun",
    "name": "小语种识别资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/ai/ocr/language",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item400",
    "vendor": "aliyun",
    "name": "教育场景识别资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/ocr/edu",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item401",
    "vendor": "aliyun",
    "name": "票据凭证识别资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/ocr/invoice",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item402",
    "vendor": "aliyun",
    "name": "车辆物流识别资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/ocr/vehicle",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item403",
    "vendor": "aliyun",
    "name": "企业资质识别资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/ocr/certification",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item404",
    "vendor": "aliyun",
    "name": "个人证照识别资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/ocr/card",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item405",
    "vendor": "aliyun",
    "name": "通用文字识别资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/ocr/general",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item406",
    "vendor": "aliyun",
    "name": "说话人识别资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/nls/trans",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item407",
    "vendor": "aliyun",
    "name": "长文本语音合成资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/nls/tts",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item408",
    "vendor": "aliyun",
    "name": "语音合成资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/nls/tts",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item409",
    "vendor": "aliyun",
    "name": "一句话识别资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/nls",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item410",
    "vendor": "aliyun",
    "name": "实时语音识别资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/nls/trans",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item411",
    "vendor": "aliyun",
    "name": "录音文件识别·闲时版资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/nls/filetrans",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item412",
    "vendor": "aliyun",
    "name": "录音文件识别·极速版资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/nls/filetrans",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item413",
    "vendor": "aliyun",
    "name": "录音文件识别资源包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://ai.aliyun.com/nls/filetrans",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_paidsw-2",
    "vendor": "aliyun",
    "name": "PAI-DSW资源抵扣包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://help.aliyun.com/zh/pai/user-guide/ai-computing-resource-managemen",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_paidlc",
    "vendor": "aliyun",
    "name": "PAI-DLC资源抵扣包",
    "category": "人工智能与机器学习",
    "officialUrl": "https://help.aliyun.com/zh/pai/user-guide/ai-computing-resource-managemen",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_paieas",
    "vendor": "aliyun",
    "name": "模型在线服务PAI-EAS",
    "category": "人工智能与机器学习",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=learn_EasDedicatedPrepay_public_cn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item417",
    "vendor": "aliyun",
    "name": "虚拟数字人视频合成资源包",
    "category": "通义实验室",
    "officialUrl": "https://www.aliyun.com/product/ai/avatar",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ailicense",
    "vendor": "aliyun",
    "name": "AI实时互动License个数",
    "category": "智能媒体服务",
    "officialUrl": "https://help.aliyun.com/zh/model-studio/product-billing",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-8",
    "vendor": "aliyun",
    "name": "智能AI",
    "category": "智能媒体服务",
    "officialUrl": "https://www.aliyun.com/solution/tech-solution/build-ai-applications-based-on-alibaba-cloud-model-studio",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-9",
    "vendor": "aliyun",
    "name": "AI实时互动中国站",
    "category": "智能媒体服务",
    "officialUrl": "https://help.aliyun.com/zh/ims/user-guide/real-time-conversational-ai-overview",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_betteryeahaiagent",
    "vendor": "aliyun",
    "name": "BetterYeah AI Agent开发平台企业版",
    "category": "云市场-数据智能",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00071729",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_betteryeahaiagent-2",
    "vendor": "aliyun",
    "name": "BetterYeah AI Agent开发平台团队版",
    "category": "云市场-数据智能",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00071877",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_betteryeahaiagent-3",
    "vendor": "aliyun",
    "name": "BetterYeah AI Agent开发平台私有化版",
    "category": "云市场-数据智能",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00072450",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_betteryeahai",
    "vendor": "aliyun",
    "name": "BetterYeah AI智能客服专业版",
    "category": "云市场-数据智能",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00072467",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_betteryeahainovaagent",
    "vendor": "aliyun",
    "name": "BetterYeah AI Nova Agent团队版",
    "category": "云市场-数据智能",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00072568",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_betteryeahai-2",
    "vendor": "aliyun",
    "name": "BetterYeah AI多模态知识库",
    "category": "云市场-数据智能",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00072641",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-10",
    "vendor": "aliyun",
    "name": "刻象-AI内容运营专家",
    "category": "云市场-数据智能",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00074519",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item428",
    "vendor": "aliyun",
    "name": "轻量网站搭建",
    "category": "域名与网站",
    "officialUrl": "https://wanwang.aliyun.com/website/xiaozhi",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_10-2",
    "vendor": "aliyun",
    "name": "智能建站系统万小智1.0",
    "category": "域名与网站",
    "officialUrl": "https://wanwang.aliyun.com/website/xiaozhi",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_20-3",
    "vendor": "aliyun",
    "name": "智能建站系统万小智2.0",
    "category": "域名与网站",
    "officialUrl": "https://wanwang.aliyun.com/website/xiaozhi",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item431",
    "vendor": "aliyun",
    "name": "万小智灵感值充值包",
    "category": "域名与网站",
    "officialUrl": "https://wanwang.aliyun.com/website/xiaozhi",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "25%",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_polardbmysqlmybase",
    "vendor": "aliyun",
    "name": "PolarDB MySQL版Mybase",
    "category": "数据库",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=polardb_mybase_public_cn",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item433",
    "vendor": "aliyun",
    "name": "数据库上下文服务",
    "category": "数据库",
    "officialUrl": "https://common-buy.aliyun.com/?commodityCode=drds_contextpre_public_cn",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item434",
    "vendor": "aliyun",
    "name": "信息查询服务-通用搜索（节省计划）",
    "category": "企业云服务通信",
    "officialUrl": "https://www.aliyun.com/product/iqs",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item435",
    "vendor": "aliyun",
    "name": "信息查询服务-通用搜索",
    "category": "企业云服务通信",
    "officialUrl": "https://www.aliyun.com/product/iqs",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item436",
    "vendor": "aliyun",
    "name": "堆友-个人专业版会员卡",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00072556",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-11",
    "vendor": "aliyun",
    "name": "钉钉AI表格",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00073043",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-12",
    "vendor": "aliyun",
    "name": "钉钉AI表格行数增购包",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00073045",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-13",
    "vendor": "aliyun",
    "name": "玄瞳AI_通用翻拍识别",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmapi00071928",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-14",
    "vendor": "aliyun",
    "name": "玄瞳AI_超级模型",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmapi00071964",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-15",
    "vendor": "aliyun",
    "name": "玄瞳AI_店头场景识别",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmapi00071965",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-16",
    "vendor": "aliyun",
    "name": "玄瞳AI_陈列场景检测",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmapi00071969",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_aisku",
    "vendor": "aliyun",
    "name": "玄瞳AI_sku识别",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmapi00071973",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_eai",
    "vendor": "aliyun",
    "name": "e签宝AI电子合同",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00072595",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_eai-2",
    "vendor": "aliyun",
    "name": "e签宝AI电子合同增量包",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00072597",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_chatexcel",
    "vendor": "aliyun",
    "name": "ChatExcel",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00071214",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_ai-17",
    "vendor": "aliyun",
    "name": "一知智能AI直播数字人",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00072914",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item448",
    "vendor": "aliyun",
    "name": "绘蛙企业套餐",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmgj00072967",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_api-4",
    "vendor": "aliyun",
    "name": "绘蛙图片API",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmapi00073653",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_api-5",
    "vendor": "aliyun",
    "name": "绘蛙视频API",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmapi00073655",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_api-6",
    "vendor": "aliyun",
    "name": "蛙图片API-服饰",
    "category": "产品生态发展",
    "officialUrl": "https://market.aliyun.com/detail/cmapi00074421",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_agentbay-3",
    "vendor": "aliyun",
    "name": "AgentBay按量付费",
    "category": "无影",
    "officialUrl": "https://www.aliyun.com/product/agentbay",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_item453",
    "vendor": "aliyun",
    "name": "教育内容生成算法",
    "category": "人工智能与机器学习",
    "officialUrl": "https://www.aliyun.com/product/ssecp",
    "internal": {
      "rebateRate": 15,
      "rebateRaw": "15%",
      "rebateType": "云资源其它产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_cdn",
    "vendor": "aliyun",
    "name": "内容分发网络 CDN",
    "category": "",
    "officialUrl": "https://www.aliyun.com/product/cdn",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "aliyun_sms",
    "vendor": "aliyun",
    "name": "短信服务",
    "category": "",
    "officialUrl": "https://www.aliyun.com/product/sms",
    "internal": {
      "rebateRate": 25,
      "rebateRaw": "",
      "rebateType": "云资源产品",
      "condition": null,
      "sourceSheet": "阿里云·云大使返利产品"
    }
  },
  {
    "key": "tencent-cn_cvm",
    "vendor": "tencent-cn",
    "name": "云服务器CVM",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/cvm",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "3.8折及以上返佣；买赠专区CVM、GPU服务器、云服务器3年/5年机特惠专区不受折扣限制",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_lighthouse",
    "vendor": "tencent-cn",
    "name": "轻量应用服务器Lighthouse",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/lighthouse",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "1.2折以上才返佣，锐驰机型不参与返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item3",
    "vendor": "tencent-cn",
    "name": "云硬盘",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/cbs",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_mysqlredissqlservermongodbpostgresqlcynosdbmariadbtdsql",
    "vendor": "tencent-cn",
    "name": "数据库（MySQL、Redis、SQL Server、MongoDB、PostgreSQL、CynosDB、MariaDB、TDSQL）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/cdb",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_cos",
    "vendor": "tencent-cn",
    "name": "COS资源包",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/cos",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_kafka",
    "vendor": "tencent-cn",
    "name": "消息队列Kafka",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/ckafka",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_waf",
    "vendor": "tencent-cn",
    "name": "网站管家WAF",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/waf",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_bgpip",
    "vendor": "tencent-cn",
    "name": "大禹BGP高防（高防包及高防IP）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/ddos",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item9",
    "vendor": "tencent-cn",
    "name": "云解析",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/cns",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_ssl",
    "vendor": "tencent-cn",
    "name": "SSL证书",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/ssl",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_mtp",
    "vendor": "tencent-cn",
    "name": "手游加固MTP",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/mtp",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_mtp-2",
    "vendor": "tencent-cn",
    "name": "手游安全MTP反外挂",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/ms",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item13",
    "vendor": "tencent-cn",
    "name": "应用加固（企业版）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/ms",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item14",
    "vendor": "tencent-cn",
    "name": "腾讯云图",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/tcvs",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item15",
    "vendor": "tencent-cn",
    "name": "云直播（直播预付费资源、转码包、移动直播连麦包）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/css",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item16",
    "vendor": "tencent-cn",
    "name": "云点播（新手包、新版套餐包）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/vod",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_trtc",
    "vendor": "tencent-cn",
    "name": "实时音视频TRTC时长套餐包",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/trtc",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_im",
    "vendor": "tencent-cn",
    "name": "即时通信IM（专业版、旗舰版）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/im",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_eselasticsearch",
    "vendor": "tencent-cn",
    "name": "ES（ElasticSearch）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/es",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_cloudbase",
    "vendor": "tencent-cn",
    "name": "云开发CloudBase（标准版、集成版、企业版、企业高级版）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/tcb",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_asrqps",
    "vendor": "tencent-cn",
    "name": "语音识别ASR（录音文件识别-不含极速版、实时语音识别-不含增值服务及QPS/并发叠加包、一句话识别）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/asr",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_tts",
    "vendor": "tencent-cn",
    "name": "语音合成TTS（标准语音合成-基础音色预付费）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/tts",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_nlp",
    "vendor": "tencent-cn",
    "name": "自然语言处理NLP",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/nlp",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_tpns",
    "vendor": "tencent-cn",
    "name": "移动推送TPNS",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/tpns",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_iotexplorer",
    "vendor": "tencent-cn",
    "name": "物联网开发平台IoT Explorer",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/iotexplorer",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_saas",
    "vendor": "tencent-cn",
    "name": "企微营销-SaaS版本",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/wedoc",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item27",
    "vendor": "tencent-cn",
    "name": "新零售药店小程序",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/retail",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_vpn",
    "vendor": "tencent-cn",
    "name": "VPN网关",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/vpn",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item29",
    "vendor": "tencent-cn",
    "name": "共享流量包（全时流量包、闲时流量包）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/tbp",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_clb",
    "vendor": "tencent-cn",
    "name": "负载均衡CLB（负载均衡、负载均衡性能保障型实例-物理独占型）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/clb",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_tsecddos",
    "vendor": "tencent-cn",
    "name": "T-Sec DDoS防护",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/ddos",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item32",
    "vendor": "tencent-cn",
    "name": "慧眼人脸核身",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/faceid",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_tsec",
    "vendor": "tencent-cn",
    "name": "T-Sec主机安全",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/cwp",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item34",
    "vendor": "tencent-cn",
    "name": "网站建设（企业官网、电商网站）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/wdc",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_cloudpages",
    "vendor": "tencent-cn",
    "name": "建站CloudPages",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/act/pro/cps_3",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item36",
    "vendor": "tencent-cn",
    "name": "轻量数据库",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/lighthouse",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_ocr",
    "vendor": "tencent-cn",
    "name": "OCR文字识别",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/ocr",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item38",
    "vendor": "tencent-cn",
    "name": "人脸融合-图片人脸融合",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/facefusion",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item39",
    "vendor": "tencent-cn",
    "name": "人脸识别（人脸检测、人脸比对、人脸验证、五官定位）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/faceid",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item40",
    "vendor": "tencent-cn",
    "name": "人脸试妆（人脸美颜、试唇色）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/facemakeup",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item41",
    "vendor": "tencent-cn",
    "name": "人像变换（人脸年龄变化、人脸性别转换、人像动漫化、人像渐变）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/facechange",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_ai",
    "vendor": "tencent-cn",
    "name": "AI绘画（智能文生图、智能图生图、腾讯云智能图像创作平台-会员套餐）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/aiart",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item43",
    "vendor": "tencent-cn",
    "name": "腾讯云智能数智人",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/avatar",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_hai",
    "vendor": "tencent-cn",
    "name": "高性能应用服务HAI",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/hai",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_item45",
    "vendor": "tencent-cn",
    "name": "轻量优选流量包",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/lighthouse",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_workbuddy",
    "vendor": "tencent-cn",
    "name": "腾讯云代码助手WorkBuddy（旗舰版、专享版）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/act/pro/workbuddy",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_adp",
    "vendor": "tencent-cn",
    "name": "智能体开发平台ADP（专业版、企业版）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/adp",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-cn_imageweb",
    "vendor": "tencent-cn",
    "name": "云官网AI建站",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/act/pro/imageweb",
    "internal": {
      "rebateRate": null,
      "rebateRaw": "新客20%-35%（含星级奖励）",
      "rebateType": null,
      "condition": "客户首购/沉睡客户新购返佣",
      "sourceSheet": "腾讯云CPS·国内站返佣产品"
    }
  },
  {
    "key": "tencent-intl_linux",
    "vendor": "tencent-intl",
    "name": "轻量应用服务器-入门型（境外Linux）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/lighthouse",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": null,
      "condition": "客户首购返佣",
      "sourceSheet": "腾讯云CPS·国际站返佣产品"
    }
  },
  {
    "key": "tencent-intl_linux-2",
    "vendor": "tencent-intl",
    "name": "轻量应用服务器-通用型（境外Linux）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/lighthouse",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": null,
      "condition": "客户首购返佣",
      "sourceSheet": "腾讯云CPS·国际站返佣产品"
    }
  },
  {
    "key": "tencent-intl_linux-3",
    "vendor": "tencent-intl",
    "name": "轻量应用服务器-中国香港入门型（中国香港Linux）",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/lighthouse",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": null,
      "condition": "客户首购返佣",
      "sourceSheet": "腾讯云CPS·国际站返佣产品"
    }
  },
  {
    "key": "tencent-intl_cvmsa5",
    "vendor": "tencent-intl",
    "name": "云服务器CVM-标准型SA5",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/cvm",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": null,
      "condition": "客户首购返佣",
      "sourceSheet": "腾讯云CPS·国际站返佣产品"
    }
  },
  {
    "key": "tencent-intl_cvmsa9",
    "vendor": "tencent-intl",
    "name": "云服务器CVM-标准型SA9",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/cvm",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": null,
      "condition": "客户首购返佣",
      "sourceSheet": "腾讯云CPS·国际站返佣产品"
    }
  },
  {
    "key": "tencent-intl_cosnew",
    "vendor": "tencent-intl",
    "name": "COS标准存储容量包new",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/cos",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": null,
      "condition": "客户首购返佣",
      "sourceSheet": "腾讯云CPS·国际站返佣产品"
    }
  },
  {
    "key": "tencent-intl_cosnew-2",
    "vendor": "tencent-intl",
    "name": "COS外网下行流量包new",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/cos",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": null,
      "condition": "客户首购返佣",
      "sourceSheet": "腾讯云CPS·国际站返佣产品"
    }
  },
  {
    "key": "tencent-intl_cos",
    "vendor": "tencent-intl",
    "name": "COS标准存储请求包",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/cos",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": null,
      "condition": "客户首购返佣",
      "sourceSheet": "腾讯云CPS·国际站返佣产品"
    }
  },
  {
    "key": "tencent-intl_item9",
    "vendor": "tencent-intl",
    "name": "边缘安全加速套餐",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/edgeone",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": null,
      "condition": "客户首购返佣",
      "sourceSheet": "腾讯云CPS·国际站返佣产品"
    }
  },
  {
    "key": "tencent-intl_ddos",
    "vendor": "tencent-intl",
    "name": "DDoS高防服务",
    "category": "未分类",
    "officialUrl": "https://cloud.tencent.com/product/ddos",
    "internal": {
      "rebateRate": 30,
      "rebateRaw": "30%",
      "rebateType": null,
      "condition": "客户首购返佣",
      "sourceSheet": "腾讯云CPS·国际站返佣产品"
    }
  }
];

module.exports = { products };
