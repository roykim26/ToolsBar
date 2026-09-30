# 云厂商可推广产品清单（腾讯云 CPS · 阿里云云大使）

> 整理日期：2026-09-28
> 数据源：飞书电子表格《云厂商推广产品信息汇总表》（返利规则总览 + 阿里云·云大使返利产品 + 腾讯云 CPS·国内站/国际站返佣产品）
> https://my.feishu.cn/sheets/EsOWsLLm3hhxcntO12zcso25nSf
> 本文件由 src/content/products.js（513 条）派生，仅作选品与申请链接的索引使用。
> 2026-09-30 更新：源表新增腾讯云国内站「云官网AI建站」、阿里云补充行「内容分发网络 CDN」「短信服务」共 3 条，总数由 510 条增至 513 条（详见 [产品评审模块方案 §20](./product-review-module-plan.md)）。同日已给阿里云补充行补入序号；其返利类别经核验不可得、已回退留空（§20.6），库内 `rebateRate` 仍为 null。

## 口径说明

- 下表的「链接」是产品库 officialUrl，即厂商官方产品页，**不含返佣参数**。
- 真实推广链接需在对应后台（腾讯云 CPS 后台 / 阿里云云大使后台）生成后填入 affiliateLinks.js，逐条实测可达并置 status: active 才会上线。
- 域名白名单见 reviews.js 的 allowedOutboundHosts。腾讯云 58 条链接域名全部是 cloud.tencent.com（已在白名单）；阿里云主要落在 www.aliyun.com / wanwang.aliyun.com（已在白名单）。
- 若后台给出的是短链（如 url.cn）或独立推广域，会因不在白名单而被门禁拦下，需先给 allowedOutboundHosts 增加域名。

## 一、腾讯云 CPS 可推广产品（58 条）

### 1.1 国内站（48 条）

返佣：新客 20%–35%（含星级奖励）。

| # | 产品 | 官方链接 | 返佣条件 |
| --- | --- | --- | --- |
| 1 | 云服务器CVM | https://cloud.tencent.com/product/cvm | 3.8折及以上返佣；买赠专区CVM、GPU服务器、云服务器3年/5年机特惠专区不受折扣限制 |
| 2 | 轻量应用服务器Lighthouse | https://cloud.tencent.com/product/lighthouse | 1.2折以上才返佣，锐驰机型不参与返佣 |
| 3 | 云硬盘 | https://cloud.tencent.com/product/cbs | 客户首购/沉睡客户新购返佣 |
| 4 | 数据库（MySQL、Redis、SQL Server、MongoDB、PostgreSQL、CynosDB、MariaDB、TDSQL） | https://cloud.tencent.com/product/cdb | 客户首购/沉睡客户新购返佣 |
| 5 | COS资源包 | https://cloud.tencent.com/product/cos | 客户首购/沉睡客户新购返佣 |
| 6 | 消息队列Kafka | https://cloud.tencent.com/product/ckafka | 客户首购/沉睡客户新购返佣 |
| 7 | 网站管家WAF | https://cloud.tencent.com/product/waf | 客户首购/沉睡客户新购返佣 |
| 8 | 大禹BGP高防（高防包及高防IP） | https://cloud.tencent.com/product/ddos | 客户首购/沉睡客户新购返佣 |
| 9 | 云解析 | https://cloud.tencent.com/product/cns | 客户首购/沉睡客户新购返佣 |
| 10 | SSL证书 | https://cloud.tencent.com/product/ssl | 客户首购/沉睡客户新购返佣 |
| 11 | 手游加固MTP | https://cloud.tencent.com/product/mtp | 客户首购/沉睡客户新购返佣 |
| 12 | 手游安全MTP反外挂 | https://cloud.tencent.com/product/ms | 客户首购/沉睡客户新购返佣 |
| 13 | 应用加固（企业版） | https://cloud.tencent.com/product/ms | 客户首购/沉睡客户新购返佣 |
| 14 | 腾讯云图 | https://cloud.tencent.com/product/tcvs | 客户首购/沉睡客户新购返佣 |
| 15 | 云直播（直播预付费资源、转码包、移动直播连麦包） | https://cloud.tencent.com/product/css | 客户首购/沉睡客户新购返佣 |
| 16 | 云点播（新手包、新版套餐包） | https://cloud.tencent.com/product/vod | 客户首购/沉睡客户新购返佣 |
| 17 | 实时音视频TRTC时长套餐包 | https://cloud.tencent.com/product/trtc | 客户首购/沉睡客户新购返佣 |
| 18 | 即时通信IM（专业版、旗舰版） | https://cloud.tencent.com/product/im | 客户首购/沉睡客户新购返佣 |
| 19 | ES（ElasticSearch） | https://cloud.tencent.com/product/es | 客户首购/沉睡客户新购返佣 |
| 20 | 云开发CloudBase（标准版、集成版、企业版、企业高级版） | https://cloud.tencent.com/product/tcb | 客户首购/沉睡客户新购返佣 |
| 21 | 语音识别ASR（录音文件识别-不含极速版、实时语音识别-不含增值服务及QPS/并发叠加包、一句话识别） | https://cloud.tencent.com/product/asr | 客户首购/沉睡客户新购返佣 |
| 22 | 语音合成TTS（标准语音合成-基础音色预付费） | https://cloud.tencent.com/product/tts | 客户首购/沉睡客户新购返佣 |
| 23 | 自然语言处理NLP | https://cloud.tencent.com/product/nlp | 客户首购/沉睡客户新购返佣 |
| 24 | 移动推送TPNS | https://cloud.tencent.com/product/tpns | 客户首购/沉睡客户新购返佣 |
| 25 | 物联网开发平台IoT Explorer | https://cloud.tencent.com/product/iotexplorer | 客户首购/沉睡客户新购返佣 |
| 26 | 企微营销-SaaS版本 | https://cloud.tencent.com/product/wedoc | 客户首购/沉睡客户新购返佣 |
| 27 | 新零售药店小程序 | https://cloud.tencent.com/product/retail | 客户首购/沉睡客户新购返佣 |
| 28 | VPN网关 | https://cloud.tencent.com/product/vpn | 客户首购/沉睡客户新购返佣 |
| 29 | 共享流量包（全时流量包、闲时流量包） | https://cloud.tencent.com/product/tbp | 客户首购/沉睡客户新购返佣 |
| 30 | 负载均衡CLB（负载均衡、负载均衡性能保障型实例-物理独占型） | https://cloud.tencent.com/product/clb | 客户首购/沉睡客户新购返佣 |
| 31 | T-Sec DDoS防护 | https://cloud.tencent.com/product/ddos | 客户首购/沉睡客户新购返佣 |
| 32 | 慧眼人脸核身 | https://cloud.tencent.com/product/faceid | 客户首购/沉睡客户新购返佣 |
| 33 | T-Sec主机安全 | https://cloud.tencent.com/product/cwp | 客户首购/沉睡客户新购返佣 |
| 34 | 网站建设（企业官网、电商网站） | https://cloud.tencent.com/product/wdc | 客户首购/沉睡客户新购返佣 |
| 35 | 建站CloudPages | https://cloud.tencent.com/act/pro/cps_3 | 客户首购/沉睡客户新购返佣 |
| 36 | 轻量数据库 | https://cloud.tencent.com/product/lighthouse | 客户首购/沉睡客户新购返佣 |
| 37 | OCR文字识别 | https://cloud.tencent.com/product/ocr | 客户首购/沉睡客户新购返佣 |
| 38 | 人脸融合-图片人脸融合 | https://cloud.tencent.com/product/facefusion | 客户首购/沉睡客户新购返佣 |
| 39 | 人脸识别（人脸检测、人脸比对、人脸验证、五官定位） | https://cloud.tencent.com/product/faceid | 客户首购/沉睡客户新购返佣 |
| 40 | 人脸试妆（人脸美颜、试唇色） | https://cloud.tencent.com/product/facemakeup | 客户首购/沉睡客户新购返佣 |
| 41 | 人像变换（人脸年龄变化、人脸性别转换、人像动漫化、人像渐变） | https://cloud.tencent.com/product/facechange | 客户首购/沉睡客户新购返佣 |
| 42 | AI绘画（智能文生图、智能图生图、腾讯云智能图像创作平台-会员套餐） | https://cloud.tencent.com/product/aiart | 客户首购/沉睡客户新购返佣 |
| 43 | 腾讯云智能数智人 | https://cloud.tencent.com/product/avatar | 客户首购/沉睡客户新购返佣 |
| 44 | 高性能应用服务HAI | https://cloud.tencent.com/product/hai | 客户首购/沉睡客户新购返佣 |
| 45 | 轻量优选流量包 | https://cloud.tencent.com/product/lighthouse | 客户首购/沉睡客户新购返佣 |
| 46 | 腾讯云代码助手WorkBuddy（旗舰版、专享版） | https://cloud.tencent.com/act/pro/workbuddy | 客户首购/沉睡客户新购返佣 |
| 47 | 智能体开发平台ADP（专业版、企业版） | https://cloud.tencent.com/product/adp | 客户首购/沉睡客户新购返佣 |
| 48 | 云官网AI建站 | https://cloud.tencent.com/act/pro/imageweb | 客户首购/沉睡客户新购返佣 |

### 1.2 国际站（10 条）

返佣：30%，客户首购返佣。

| # | 产品 | 官方链接 | 返佣条件 |
| --- | --- | --- | --- |
| 1 | 轻量应用服务器-入门型（境外Linux） | https://cloud.tencent.com/product/lighthouse | 客户首购返佣 |
| 2 | 轻量应用服务器-通用型（境外Linux） | https://cloud.tencent.com/product/lighthouse | 客户首购返佣 |
| 3 | 轻量应用服务器-中国香港入门型（中国香港Linux） | https://cloud.tencent.com/product/lighthouse | 客户首购返佣 |
| 4 | 云服务器CVM-标准型SA5 | https://cloud.tencent.com/product/cvm | 客户首购返佣 |
| 5 | 云服务器CVM-标准型SA9 | https://cloud.tencent.com/product/cvm | 客户首购返佣 |
| 6 | COS标准存储容量包new | https://cloud.tencent.com/product/cos | 客户首购返佣 |
| 7 | COS外网下行流量包new | https://cloud.tencent.com/product/cos | 客户首购返佣 |
| 8 | COS标准存储请求包 | https://cloud.tencent.com/product/cos | 客户首购返佣 |
| 9 | 边缘安全加速套餐 | https://cloud.tencent.com/product/edgeone | 客户首购返佣 |
| 10 | DDoS高防服务 | https://cloud.tencent.com/product/ddos | 客户首购返佣 |

### 1.3 首发对比页建议目标（4 条，key 已是语义 key，无需覆盖配置）

| key | 产品 | 官方链接 | 可配对的阿里云侧 | 两侧推广链接 |
| --- | --- | --- | --- | --- |
| tencent-cn_lighthouse | 轻量应用服务器Lighthouse | https://cloud.tencent.com/product/lighthouse | aliyun_lighthouse | ✅ 两侧齐备（见 §2.4 / §2.5） |
| tencent-cn_cvm | 云服务器CVM | https://cloud.tencent.com/product/cvm | aliyun_ecs | 腾讯云侧未申请 |
| tencent-cn_cos | COS资源包 | https://cloud.tencent.com/product/cos | aliyun_oss | ✅ 两侧齐备（见 §2.4 / §2.5） |
| tencent-cn_ssl | SSL证书 | https://cloud.tencent.com/product/ssl | aliyun_ssl | 腾讯云侧未申请 |

> 腾讯云实际申请的 4 条 CPS 链接是**轻量应用服务器、COS、云直播、网站建设**——CVM 与 SSL 未申请，可配对的对比对因此只有「轻量应用服务器」和「对象存储」两组。

可选扩展（若腾讯云侧同步申请了 CDN / 短信 / 云数据库，可各自再配一组对比对）：

| 品类 | 腾讯云库内条目 | 官方链接 |
| --- | --- | --- |
| CDN | 国际站「边缘安全加速套餐」（EdgeOne） | https://cloud.tencent.com/product/edgeone |
| 短信 | 库内无独立条目 | — |
| 云数据库 | 数据库（MySQL、Redis、SQL Server、MongoDB、PostgreSQL、CynosDB、MariaDB、TDSQL） | https://cloud.tencent.com/product/cdb |
| 轻量数据库 | 轻量数据库（复用 Lighthouse 链接） | https://cloud.tencent.com/product/lighthouse |

## 二、阿里云云大使可推广产品（455 条）

### 2.1 返利规则总览

| 返利类别 | 返利比例 | 条数 |
| --- | --- | --- |
| 云资源产品 | 25% | 237 |
| 大模型产品 | 10% | 81 |
| Agent-B类 | 15% | 43 |
| Agent-A类 | 10% | 27 |
| 云资源其它产品 | 15% | 22 |
| 爆款推荐 | 按所属类别 | 13 |
| 大模型其他产品 | 35% | 12 |
| Agent-D类 | 5% | 8 |
| Agent-C类 | 30% | 7 |
| Agent-E类 | 20% | 2 |
| Agent-F类 | 35% | 1 |

### 2.2 爆款产品推荐（13 条，比例按所属类别）

| # | 产品 | 产品分类 | 官方链接 |
| --- | --- | --- | --- |
| 1 | 百炼大模型推理 | 爆款产品推荐 | https://www.aliyun.com/product/bailian |
| 2 | Token Plan 团队版 | 爆款产品推荐 | https://www.aliyun.com/benefit/scene/tokenplan |
| 3 | 入门型AI通用节省计划 | 爆款产品推荐 | https://www.aliyun.com/benefit |
| 4 | HappyHorse | 爆款产品推荐 | https://www.aliyun.com/benefit/scene/happyhorse |
| 5 | MuleRun | 爆款产品推荐 | https://www.aliyun.com/product/mulerun |
| 6 | 万小智 | 爆款产品推荐 | https://wanwang.aliyun.com/website/xiaozhi |
| 7 | Qoder CN | 爆款产品推荐 | https://www.aliyun.com/product/lingma |
| 8 | 无影个人版月套包 | 爆款产品推荐 | https://www.aliyun.com/product/wuying/gws/personal_edition |
| 9 | 云服务器ECS(包月) | 爆款产品推荐 | https://www.aliyun.com/product/ecs |
| 10 | 轻量应用服务器 | 爆款产品推荐 | https://www.aliyun.com/product/swas |
| 11 | 对象存储OSS资源包 | 爆款产品推荐 | https://www.aliyun.com/product/oss |
| 12 | 关系型数据库RDS(包月) | 爆款产品推荐 | https://www.aliyun.com/product/rds |
| 13 | 云服务器(按量付费) | 爆款产品推荐 | https://www.aliyun.com/product/ecs |

### 2.3 全部条目（按返利类别分组）

#### 云资源产品（25%，237 条）

| # | 产品 | 产品分类 | 官方链接 |
| --- | --- | --- | --- |
| 1 | ADB_AI应用 | 数据库 | https://common-buy.aliyun.com/?commodityCode=ads_copilotpre_public_cn |
| 2 | 中国PolarDB-X AI助手包月 | 数据库 | https://common-buy.aliyun.com/?commodityCode=drds_copilotpre_public_cn |
| 3 | RDS AI助手(国内) | 数据库 | https://common-buy.aliyun.com/?commodityCode=rds_copilotpre_public_cn |
| 4 | Agent上下文服务-国内 | 数据库 | https://gpdbnext.console.aliyun.com/gpdb/cn-beijing/context-service |
| 5 | PolarDB AI模型 | 数据库 | https://polardb-buy.aliyun.com/aiBuy/Prepaid |
| 6 | 云数据库SelectDB版（包年包月） | 数据库 | https://www.aliyun.com/product/selectdb |
| 7 | RDS只读 | 数据库 | https://help.aliyun.com/zh/rds/apsaradb-rds-for-sql-server/create-a-read-only-apsaradb-rds-for-sql-server-instance |
| 8 | 云原生分布式数据库PolarDB-X(兼容MySQL) | 数据库 | https://www.aliyun.com/activity/database/polardbx-v2-yunparter |
| 9 | 云MongoDB计算资源包 | 数据库 | https://www.aliyun.com/product/mongodb |
| 10 | 云MongoDB存储资源包 | 数据库 | https://www.aliyun.com/product/mongodb |
| 11 | Redis资源包 | 数据库 | https://www.aliyun.com/product/tair |
| 12 | PolarDB Serverless资源包 | 数据库 | https://www.aliyun.com/product/polardb |
| 13 | PolarDB计算包 | 数据库 | https://www.aliyun.com/product/polardb |
| 14 | RDS存储包 | 数据库 | https://www.aliyun.com/product/rds |
| 15 | RDS计算包 | 数据库 | https://www.aliyun.com/product/rds |
| 16 | 数据库节省计划 | 数据库 | https://help.aliyun.com/zh/rds/product-overview/purchase-savings-plans |
| 17 | 云原生多模数据库Lindorm(包年包月) | 数据库 | https://www.aliyun.com/product/apsaradb/lindorm |
| 18 | 数据传输服务DTS | 数据库 | https://www.aliyun.com/product/apsaradb/dts |
| 19 | Lindorm AIGC体验服务 | 数据库 | https://www.aliyun.com/product/apsaradb/lindorm |
| 20 | ClickHouse包年包月 | 数据库 | https://www.aliyun.com/product/apsaradb/clickhouse |
| 21 | 云原生数据仓库PostgreSQL版（包年包月） | 数据库 | https://www.aliyun.com/product/analyticdb |
| 22 | 云原生数据仓库AnalyticDB MySQL版（包年包月） | 数据库 | https://www.aliyun.com/product/ApsaraDB/ads |
| 23 | 云数据库MongoDB版分片集群(包年包月) | 数据库 | https://www.aliyun.com/product/mongodb |
| 24 | PolarDB-X 2.0(包年包月) | 数据库 | https://www.aliyun.com/product/apsaradb/polardbx |
| 25 | 数据管理-新版（包年包月） | 数据库 | https://www.aliyun.com/product/dms |
| 26 | DAS专业版 | 数据库 | https://www.aliyun.com/product/hdm |
| 27 | Tair包年包月 | 数据库 | https://www.aliyun.com/product/apsaradb/kvstore/tair |
| 28 | 数据库备份DBS | 数据库 | https://www.aliyun.com/product/dbs |
| 29 | PolarDB存储包 | 数据库 | https://help.aliyun.com/zh/polardb/polardb-for-mysql/storage-package |
| 30 | 云数据库Redis包年包月（云原生） | 数据库 | https://www.aliyun.com/product/redis |
| 31 | 云数据库MongoDB版副本集(包年包月) | 数据库 | https://www.aliyun.com/product/mongodb |
| 32 | 云数据库KVStore版（包月） | 数据库 | https://www.aliyun.com/product/redis |
| 33 | 云数据库PolarDB-包年包月 | 数据库 | https://www.aliyun.com/product/polardb/mysql |
| 34 | 关系型数据库RDS(包月) | 数据库 | https://www.aliyun.com/product/rds/mysql |
| 35 | RDS AI助手(国内)后付费 | 数据库 | https://rdsnext.console.aliyun.com/rdsList/cn-hangzhou |
| 36 | Agent上下文服务-国内(后付费) | 数据库 | https://gpdbnext.console.aliyun.com/gpdb/cn-beijing/context-service |
| 37 | 数据库自治服务DAS | 数据库 | https://www.aliyun.com/product/hdm |
| 38 | DAS安全审计 | 数据库 | https://www.aliyun.com/product/cloudconfig |
| 39 | 数据管理-新版 | 数据库 | https://www.aliyun.com/product/dbs |
| 40 | 数据库备份DBS | 数据库 | https://www.aliyun.com/product/dbs |
| 41 | 数据传输服务DTS容灾 | 数据库 | https://www.aliyun.com/product/dts |
| 42 | 数据传输服务 | 数据库 | https://www.aliyun.com/product/dts |
| 43 | 云数据库SelectDB版 | 数据库 | https://www.aliyun.com/product/selectdb |
| 44 | ClickHouse | 数据库 | https://www.aliyun.com/product/clickhouse |
| 45 | 云原生数据仓库AnalyticDB MySQL版 | 数据库 | https://www.aliyun.com/product/gpdb |
| 46 | 云原生数据仓库PostgreSQL版 | 数据库 | https://www.aliyun.com/product/gpdb |
| 47 | 云原生多模数据库Lindorm | 数据库 | https://www.aliyun.com/product/apsaradb/lindorm |
| 48 | 云数据库MongoDB版分片集群 | 数据库 | https://www.aliyun.com/product/mongodb |
| 49 | 云数据库MongoDB版副本集 | 数据库 | https://www.aliyun.com/product/mongodb |
| 50 | Tair Serverless KV | 数据库 | https://www.aliyun.com/product/tair |
| 51 | Tair | 数据库 | https://www.aliyun.com/product/tair |
| 52 | 云数据库Redis-云盘版 | 数据库 | https://www.aliyun.com/product/tair |
| 53 | 云数据库KVStore版 | 数据库 | https://www.aliyun.com/product/tair |
| 54 | PolarDB-X 2.0 | 数据库 | https://www.aliyun.com/product/polardb |
| 55 | PolarDB-X模型服务 | 数据库 | https://common-buy.aliyun.com/?commodityCode=drds_aisvcpost_public_cn |
| 56 | 云数据库PolarDB-Serverless | 数据库 | https://www.aliyun.com/product/polardb |
| 57 | 云数据库PolarDB | 数据库 | https://www.aliyun.com/product/polardb |
| 58 | RDS Serverless | 数据库 | https://www.aliyun.com/product/polardb |
| 59 | 关系型数据库 | 数据库 | https://www.aliyun.com/product/polardb |
| 60 | LindormAI算子 | 数据库 | https://www.aliyun.com/product/lindorm |
| 61 | Tair AI模型算子 | 数据库 | https://www.aliyun.com/product/lindorm |
| 62 | 无影专业工作站_国内站 | 无影 | https://help.aliyun.com/zh/wuying-workspace/product-overview/graphics-workstation |
| 63 | 无影AgentBay权益包 | 无影 | https://www.aliyun.com/product/agentbay |
| 64 | 无影云手机 | 无影 | https://www.aliyun.com/product/cloud-phone |
| 65 | 无影云电脑按月付费时长包 | 无影 | https://www.aliyun.com/product/ecs/gws |
| 66 | 无影云手机 | 无影 | https://www.aliyun.com/product/cloud-phone |
| 67 | 无影精品带宽按固定带宽按量付费 | 无影 | https://www.aliyun.com/product/ecs/wuying |
| 68 | 无影云电脑 | 无影 | https://www.aliyun.com/product/ecs/gws |
| 69 | 任务调度普通实例（包年包月） | 云原生 | https://www.aliyun.com/product/aliware/mse |
| 70 | 云原生API网关（实例包年包月） | 云原生 | https://www.aliyun.com/product/apigateway |
| 71 | 存储容量单位包 | 云原生 | https://www.aliyun.com/product/storage/scu |
| 72 | 函数计算CU资源包 | 云原生 | https://common-buy.aliyun.com/?commodityCode=fc_cu_dp_cn |
| 73 | 网络分析与监控资源包 | 云原生 | https://help.aliyun.com/zh/cms/product-overview/resource-plan |
| 74 | 日志服务SLS | 云原生 | https://www.aliyun.com/product/sls |
| 75 | SAE内存资源包 | 云原生 | https://www.aliyun.com/product/aliware/sae |
| 76 | SAE CPU资源包 | 云原生 | https://www.aliyun.com/product/aliware/sae |
| 77 | 可观测监控Prometheus版（包年包月） | 云原生 | https://www.aliyun.com/product/developerservices/prometheus |
| 78 | 容器服务ACK pro资源包（小包） | 云原生 | https://www.aliyun.com/product/ack |
| 79 | 云原生网关（包年包月） | 云原生 | https://www.aliyun.com/solution/cloudnative/slcloudnativegateway |
| 80 | 微服务引擎 | 云原生 | https://www.aliyun.com/product/mse |
| 81 | 容器镜像服务企业版 | 云原生 | https://www.aliyun.com/product/acr |
| 82 | 性能测试PTS | 云原生 | https://www.aliyun.com/product/pts |
| 83 | 可观测可视化Grafana版-预付费包年包月 | 云原生 | https://www.aliyun.com/product/aliware/grafana |
| 84 | ARMS-前端监控资源包 | 云原生 | https://www.aliyun.com/activity/middleware/web_monitoring |
| 85 | ARMS-应用监控资源包 | 云原生 | https://www.aliyun.com/activity/middleware/Application_monitoring |
| 86 | 云消息队列Kafka（包年包月） | 云原生 | https://www.aliyun.com/product/kafka |
| 87 | 云消息队列RocketMQ 5.0版（包年包月） | 云原生 | https://www.aliyun.com/product/rocketmq |
| 88 | RocketMQ 4.0标准版专用资源包（包年包月） | 云原生 | https://www.aliyun.com/product/rocketmq |
| 89 | 微消息队列MQTT版（包年包月） | 云原生 | https://www.aliyun.com/product/mq4iot |
| 90 | 消息服务资源包(包月) | 云原生 | https://www.aliyun.com/product/mns |
| 91 | 消息队列RabbitMQ版包年包月 | 云原生 | https://www.aliyun.com/product/amqp |
| 92 | 函数计算FC | 云原生 | https://www.aliyun.com/product/fc |
| 93 | Serverless应用引擎SAE | 云原生 | https://www.aliyun.com/product/aliware/sae |
| 94 | 事件总线EventBridge | 云原生 | https://www.aliyun.com/product/aliware/eventbridge |
| 95 | 云消息队列RocketMQ版5.x Serverless系列 | 云原生 | https://www.aliyun.com/product/amqp |
| 96 | RocketMQ 5.0版 | 云原生 | https://www.aliyun.com/product/amqp |
| 97 | 云消息队列RabbitMQ版Serverless系列 | 云原生 | https://www.aliyun.com/product/amqp |
| 98 | 消息队列RabbitMQ版 | 云原生 | https://www.aliyun.com/product/amqp |
| 99 | 消息服务MNS | 云原生 | https://www.aliyun.com/product/smq |
| 100 | 消息队列Kafka（Serverless版） | 云原生 | https://www.aliyun.com/product/kafka |
| 101 | 消息队列Kafka | 云原生 | https://www.aliyun.com/product/kafka |
| 102 | 微消息队列MQTT版 | 云原生 | https://www.aliyun.com/product/mq4iot |
| 103 | 日志服务 | 云原生 | https://www.aliyun.com/product/sls |
| 104 | 快照服务 | 云原生 | https://www.aliyun.com/product/snapshot |
| 105 | 办公安全平台SASE | 安全 | https://www.aliyun.com/product/security/csas |
| 106 | 企业身份识别流量包 | 安全 | https://common-buy.aliyun.com/?commodityCode=cloudauth_ekyb_dp_cn |
| 107 | 身份二要素标准版流量包 | 安全 | https://www.aliyun.com/product/id-verification |
| 108 | 金融级实人认证流量包 | 安全 | https://common-buy.aliyun.com/?commodityCode=cloudauth_fin_bag#/buy |
| 109 | Web应用防火墙3.0（包年包月） | 安全 | https://common-buy.aliyun.com/?commodityCode=waf_v3prepaid_public_cn |
| 110 | 验证码资源包 | 安全 | https://www.aliyun.com/product/security/captcha |
| 111 | 验证码2.0 | 安全 | https://common-buy.aliyun.com/?commodityCode=waf_captchav2prepay_public_cn |
| 112 | 内容审核增强版抵扣资源包 | 安全 | https://www.aliyun.com/product/lvwang |
| 113 | 风险识别-通用资源包 | 安全 | https://www.aliyun.com/product/security/saf |
| 114 | 云身份服务 | 安全 | https://www.aliyun.com/product/security/idaas |
| 115 | DDoS原生防护2.0（包年包月） | 安全 | https://www.aliyun.com/product/security/ddos |
| 116 | DDoS高防（非中国内地） | 安全 | https://www.aliyun.com/product/security/ddos |
| 117 | DDoS高防（中国内地） | 安全 | https://www.aliyun.com/product/security/ddos |
| 118 | 实人认证 | 安全 | https://help.aliyun.com/zh/id-verification/ |
| 119 | 数字证书管理服务 | 安全 | https://yundun.console.aliyun.com/?p=cas_buy&microFrontVersionName=newInstance#/buy/cn-hangzhou |
| 120 | 特权访问管理中心 | 安全 | https://www.aliyun.com/product/bastionhost |
| 121 | 密钥管理服务（KMS） | 安全 | https://www.aliyun.com/product/kms |
| 122 | 云盾证书服务 | 安全 | https://yundunnext.console.aliyun.com/?p=cas#/overview/cn-hangzhou |
| 123 | https加速网关 | 安全 | https://www.aliyun.com/product/security/cas/https_gateway |
| 124 | 运维安全中心（堡垒机） | 安全 | https://www.aliyun.com/product/bastionhost |
| 125 | 数据库审计 | 安全 | https://www.aliyun.com/product/dbaudit |
| 126 | Web应用防火墙2.0(包年包月) | 安全 | https://common-buy.aliyun.com/?commodityCode=waf_v2_public_cn |
| 127 | 云防火墙 | 安全 | https://www.aliyun.com/product/cfw |
| 128 | 云安全中心 | 安全 | https://www.aliyun.com/product/sas |
| 129 | 数据安全中心 | 安全 | https://www.aliyun.com/product/sddp |
| 130 | 云防火墙 | 安全 | https://www.aliyun.com/product/cloud-firewall |
| 131 | 云安全中心 | 安全 | https://www.aliyun.com/product/security-center |
| 132 | 申请反欺诈2.0按量付费 | 安全 | https://help.aliyun.com/zh/fraud-detection/product-overview/billing-description-of-anti-fraud-risk-models-v2-0 |
| 133 | AI安全护栏 | 安全 | https://www.aliyun.com/product/lvwang |
| 134 | 云备份资源包 | 存储 | https://help.aliyun.com/zh/cloud-backup/product-overview/purchase-resource-plans |
| 135 | 对象存储OSS预留空间 | 存储 | https://www.aliyun.com/product/oss |
| 136 | 云备份ECS备份基础版 | 存储 | https://hbr.console.aliyun.com/#/overview?_k=60fbpz |
| 137 | 阿里云盘企业版CDE | 存储 | https://www.aliyun.com/product/storage/pds/cde |
| 138 | 文件存储NAS | 存储 | https://www.aliyun.com/product/nas |
| 139 | 对象存储OSS资源包 | 存储 | https://www.aliyun.com/product/oss |
| 140 | 网盘与相册服务 | 存储 | https://www.aliyun.com/product/storage/pds |
| 141 | 云备份 | 存储 | https://www.aliyun.com/product/cloud-backup |
| 142 | 应用型负载均衡 | 存储 | https://common-buy.aliyun.com/?commodityCode=slb_ealb_public_cn |
| 143 | 表格存储 | 存储 | https://ots.console.aliyun.com/cn-hangzhou/list?productName=otsnext |
| 144 | 文件存储 | 存储 | https://www.aliyun.com/product/nas |
| 145 | 对象存储OSS | 存储 | https://www.aliyun.com/product/oss |
| 146 | 阿里云盘 | 存储 | https://ecs-buy.aliyun.com/diskNext#/cloudDisk/cn-hangzhou |
| 147 | ESA流量包 | 网络 | https://www.aliyun.com/product/esa |
| 148 | NAT网关资源包 | 网络 | https://www.aliyun.com/product/nat-gateway |
| 149 | NLB网管资源包 | 网络 | https://www.aliyun.com/product/slb |
| 150 | 负载均衡 | 网络 | https://www.aliyun.com/product/slb |
| 151 | 共享流量包 | 网络 | https://www.aliyun.com/product/flowbag |
| 152 | 云企业网-跨境带宽 | 网络 | https://www.aliyun.com/product/cbn |
| 153 | 云企业网-非跨境带宽 | 网络 | https://www.aliyun.com/product/cbn |
| 154 | VPN网关 | 网络 | https://www.aliyun.com/product/vpn |
| 155 | 全球加速 | 网络 | https://www.aliyun.com/product/ga |
| 156 | 全球加速_基础带宽包（包年包月） | 网络 | https://help.aliyun.com/zh/ga/product-overview/purchase-and-manage-basic-bandwidth-plans |
| 157 | 全球加速-基础带宽包 | 网络 | https://help.aliyun.com/zh/ga/product-overview/purchase-and-manage-basic-bandwidth-plans |
| 158 | ALB资源包 | 网络 | https://help.aliyun.com/zh/slb/application-load-balancer/product-overview/introduction-to-alb-resource-plans |
| 159 | 弹性公网IP-普通带宽 | 网络 | https://www.aliyun.com/product/eip |
| 160 | CLB资源包|负载均衡 | 网络 | https://help.aliyun.com/zh/slb/classic-load-balancer/product-overview/clb-resource-package-introduction |
| 161 | 边缘安全加速(ESA) | 网络 | https://www.aliyun.com/product/esa |
| 162 | 弹性公网IP | 网络 | https://www.aliyun.com/product/eip |
| 163 | 全站加速 | 网络 | https://www.aliyun.com/product/network/ga |
| 164 | 云数据传输-公网 | 网络 | https://www.aliyun.com/product/network/cdt |
| 165 | 云解析PrivateZone | 网络 | https://www.aliyun.com/product/privatezone |
| 166 | 服务器节省计划 | 弹性计算 | https://help.aliyun.com/zh/ecs/savings-plans |
| 167 | 增量带宽 | 弹性计算 | https://ga.console.aliyun.com/list |
| 168 | 无影云电脑时长包 | 弹性计算 | https://www.aliyun.com/product/ecs/gws |
| 169 | 无影云桌面 | 弹性计算 | https://www.aliyun.com/activity/wuying/gwsfree |
| 170 | 轻量应用服务器 | 弹性计算 | https://www.aliyun.com/product/swas |
| 171 | 云服务器ECS | 弹性计算 | https://www.aliyun.com/product/ecs |
| 172 | 块存储 | 弹性计算 | https://www.aliyun.com/product/ebs |
| 173 | 云服务器 | 弹性计算 | https://www.aliyun.com/product/ecs |
| 174 | 向量检索服务Milvus版 | 大数据计算 | https://www.aliyun.com/product/milvus |
| 175 | MaxCompute存储抵扣包 | 大数据计算 | https://www.aliyun.com/product/maxcompute |
| 176 | 阿里云Elasticsearch(包月) | 大数据计算 | https://www.aliyun.com/product/bigdata/elasticsearch |
| 177 | DataWorks Serverless资源组（包年包月混合计费） | 大数据计算 | https://www.aliyun.com/product/bigdata/ide |
| 178 | Flink资源抵扣包 | 大数据计算 | https://www.aliyun.com/product/bigdata/sc |
| 179 | 实时数仓Hologres计算抵扣包 | 大数据计算 | https://www.aliyun.com/product/hologres |
| 180 | MaxCompute计算抵扣包 | 大数据计算 | https://www.aliyun.com/product/maxcompute |
| 181 | EAS专属机器预付费 | 大数据计算 | https://www.aliyun.com/product/bigdata/learn/eas |
| 182 | Flink全托管 | 大数据计算 | https://www.aliyun.com/product/bigdata/sc |
| 183 | 开放搜索资源包 | 大数据计算 | https://www.aliyun.com/product/opensearch |
| 184 | 开放搜索包年包月 | 大数据计算 | https://www.aliyun.com/product/opensearch |
| 185 | 大数据计算服务MaxCompute（包月） | 大数据计算 | https://www.aliyun.com/product/odps |
| 186 | 实时数仓Hologres独享实例（包年包月） | 大数据计算 | https://www.aliyun.com/product/hologres |
| 187 | E-mapreduce | 大数据计算 | https://www.aliyun.com/product/emapreduce |
| 188 | EMR StarRocks Serverless包年包月 | 大数据计算 | https://www.aliyun.com/product/emapreduce |
| 189 | ES资源包 | 大数据计算 | https://www.aliyun.com/product/bigdata/elasticsearch |
| 190 | DataWorks独享资源（包年包月） | 大数据计算 | https://www.aliyun.com/product/bigdata/ide |
| 191 | DataWorks增值版本（包年包月） | 大数据计算 | https://www.aliyun.com/product/bigdata/ide |
| 192 | DataWorks通用资源组抵扣包 | 大数据计算 | https://www.aliyun.com/product/dide |
| 193 | NAT网关 | 大数据计算 | https://help.aliyun.com/zh/nat-gateway/nat-gateway-billing |
| 194 | PAI-DSW | 大数据计算 | https://help.aliyun.com/zh/pai/product-overview/dsw-billing-description |
| 195 | 基础服务资源包 | 人工智能与机器学习 | https://www.aliyun.com/product/addresspurification/addrp |
| 196 | 业务相关服务资源包 | 人工智能与机器学习 | https://www.aliyun.com/product/addresspurification/addrp |
| 197 | 语种识别资源包 | 人工智能与机器学习 | https://www.aliyun.com/product/ai/nls/analysis |
| 198 | 文本翻译资源包 | 人工智能与机器学习 | https://www.aliyun.com/product/ai/base_alimt |
| 199 | 文档格式转换 | 人工智能与机器学习 | https://www.aliyun.com/product/ai/docmind |
| 200 | 文档理解 | 人工智能与机器学习 | https://www.aliyun.com/product/ai/docmind |
| 201 | NLP基础服务2.0_基础版_资源包 | 人工智能与机器学习 | https://ai.aliyun.com/nlp |
| 202 | NLP自学习平台模型调用资源包 | 人工智能与机器学习 | https://ai.aliyun.com/nlp/nlpautoml |
| 203 | 文字识别-票证核验 | 人工智能与机器学习 | https://ai.aliyun.com/ocr |
| 204 | 共享资源包 | 人工智能与机器学习 | https://www.aliyun.com/product/flowbag |
| 205 | 小语种识别资源包 | 人工智能与机器学习 | https://www.aliyun.com/product/ai/ocr/language |
| 206 | 教育场景识别资源包 | 人工智能与机器学习 | https://ai.aliyun.com/ocr/edu |
| 207 | 票据凭证识别资源包 | 人工智能与机器学习 | https://ai.aliyun.com/ocr/invoice |
| 208 | 车辆物流识别资源包 | 人工智能与机器学习 | https://ai.aliyun.com/ocr/vehicle |
| 209 | 企业资质识别资源包 | 人工智能与机器学习 | https://ai.aliyun.com/ocr/certification |
| 210 | 个人证照识别资源包 | 人工智能与机器学习 | https://ai.aliyun.com/ocr/card |
| 211 | 通用文字识别资源包 | 人工智能与机器学习 | https://ai.aliyun.com/ocr/general |
| 212 | 说话人识别资源包 | 人工智能与机器学习 | https://ai.aliyun.com/nls/trans |
| 213 | 长文本语音合成资源包 | 人工智能与机器学习 | https://ai.aliyun.com/nls/tts |
| 214 | 语音合成资源包 | 人工智能与机器学习 | https://ai.aliyun.com/nls/tts |
| 215 | 一句话识别资源包 | 人工智能与机器学习 | https://ai.aliyun.com/nls |
| 216 | 实时语音识别资源包 | 人工智能与机器学习 | https://ai.aliyun.com/nls/trans |
| 217 | 录音文件识别·闲时版资源包 | 人工智能与机器学习 | https://ai.aliyun.com/nls/filetrans |
| 218 | 录音文件识别·极速版资源包 | 人工智能与机器学习 | https://ai.aliyun.com/nls/filetrans |
| 219 | 录音文件识别资源包 | 人工智能与机器学习 | https://ai.aliyun.com/nls/filetrans |
| 220 | PAI-DSW资源抵扣包 | 人工智能与机器学习 | https://help.aliyun.com/zh/pai/user-guide/ai-computing-resource-managemen |
| 221 | PAI-DLC资源抵扣包 | 人工智能与机器学习 | https://help.aliyun.com/zh/pai/user-guide/ai-computing-resource-managemen |
| 222 | 模型在线服务PAI-EAS | 人工智能与机器学习 | https://common-buy.aliyun.com/?commodityCode=learn_EasDedicatedPrepay_public_cn |
| 223 | 虚拟数字人视频合成资源包 | 通义实验室 | https://www.aliyun.com/product/ai/avatar |
| 224 | AI实时互动License个数 | 智能媒体服务 | https://help.aliyun.com/zh/model-studio/product-billing |
| 225 | 智能AI | 智能媒体服务 | https://www.aliyun.com/solution/tech-solution/build-ai-applications-based-on-alibaba-cloud-model-studio |
| 226 | AI实时互动中国站 | 智能媒体服务 | https://help.aliyun.com/zh/ims/user-guide/real-time-conversational-ai-overview |
| 227 | BetterYeah AI Agent开发平台企业版 | 云市场-数据智能 | https://market.aliyun.com/detail/cmgj00071729 |
| 228 | BetterYeah AI Agent开发平台团队版 | 云市场-数据智能 | https://market.aliyun.com/detail/cmgj00071877 |
| 229 | BetterYeah AI Agent开发平台私有化版 | 云市场-数据智能 | https://market.aliyun.com/detail/cmgj00072450 |
| 230 | BetterYeah AI智能客服专业版 | 云市场-数据智能 | https://market.aliyun.com/detail/cmgj00072467 |
| 231 | BetterYeah AI Nova Agent团队版 | 云市场-数据智能 | https://market.aliyun.com/detail/cmgj00072568 |
| 232 | BetterYeah AI多模态知识库 | 云市场-数据智能 | https://market.aliyun.com/detail/cmgj00072641 |
| 233 | 刻象-AI内容运营专家 | 云市场-数据智能 | https://market.aliyun.com/detail/cmgj00074519 |
| 234 | 轻量网站搭建 | 域名与网站 | https://wanwang.aliyun.com/website/xiaozhi |
| 235 | 智能建站系统万小智1.0 | 域名与网站 | https://wanwang.aliyun.com/website/xiaozhi |
| 236 | 智能建站系统万小智2.0 | 域名与网站 | https://wanwang.aliyun.com/website/xiaozhi |
| 237 | 万小智灵感值充值包 | 域名与网站 | https://wanwang.aliyun.com/website/xiaozhi |

#### 大模型产品（10%，81 条）

| # | 产品 | 产品分类 | 官方链接 |
| --- | --- | --- | --- |
| 1 | 通用模型调用资源包 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian |
| 2 | 通义千问图像生成模型资源包qwen-image | 大模型服务平台百炼产品 | https://www.aliyun.com/product/tongyi |
| 3 | 通义千问图像生成模型资源包qwen-image-plus | 大模型服务平台百炼产品 | https://www.aliyun.com/product/tongyi |
| 4 | 全妙大模型视频理解与分析节省计划 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian/quanmiao |
| 5 | 全妙大模型视频理解与分析 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian/quanmiao |
| 6 | 通义万相模型节省计划 | 大模型服务平台百炼产品 | https://www.aliyun.com/benefit/scene/wan |
| 7 | 通义百聆-通义语音模型节省计划 | 大模型服务平台百炼产品 | https://common-buy.aliyun.com/?commodityCode=sfm_VoiceModel_spn_cn |
| 8 | 全妙API节省计划（token类） | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian/quanmiao |
| 9 | 向量及排序模型服务节省计划 | 大模型服务平台百炼产品 | https://common-buy.aliyun.com/?commodityCode=sfm_embeddingrerank_spn_cn |
| 10 | 听悟Agent特价ASR资源包 | 大模型服务平台百炼产品 | https://common-buy.aliyun.com/?commodityCode=sfm_TingwuDiscountASR_dp_cn |
| 11 | 多模态交互开发套件设备授权 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian/multi-modal-app |
| 12 | 大语言模型推理资源包qwen-max | 大模型服务平台百炼产品 | https://www.aliyun.com/activity/superproducts/discount |
| 13 | 大语言模型推理资源包 | 大模型服务平台百炼产品 | https://www.aliyun.com/activity/superproducts/discount |
| 14 | 入门型AI通用节省计划 | 大模型服务平台百炼产品 | https://www.aliyun.com/benefit |
| 15 | AI通用型节省计划 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/savings-plan-and-resource-package |
| 16 | 百炼Coding Plan | 大模型服务平台百炼产品 | https://www.aliyun.com/benefit/scene/codingplan |
| 17 | 大模型服务平台百炼--万相模型 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/tongyi |
| 18 | 大模型服务平台百炼-千问全模态模型 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/tongyi |
| 19 | 万相营造API服务-图生视频 | 大模型服务平台百炼产品 | https://www.aliyun.com/exp/wan |
| 20 | 万相营造商业版 | 大模型服务平台百炼产品 | https://www.aliyun.com/exp/wan |
| 21 | 模型专属定制 | 大模型服务平台百炼产品 | https://bailian.console.aliyun.com/cn-beijing |
| 22 | 模型订阅服务 | 大模型服务平台百炼产品 | https://bailian.console.aliyun.com/cn-beijing |
| 23 | 大语言模型推理资源包qwen-turbo | 大模型服务平台百炼产品 | https://bailian.console.aliyun.com/cn-beijing |
| 24 | 通义法睿_预付费包年包月 | 大模型服务平台百炼产品 | https://tongyi.aliyun.com/farui/chat?showPrice=1 |
| 25 | 百炼知识库（RAG）-旗舰版资源包 | 大模型服务平台百炼产品 | https://common-buy.aliyun.com/?commodityCode=sfm_ragserviceenterprise_dp_cn |
| 26 | 百炼知识库（RAG）-标准版资源包 | 大模型服务平台百炼产品 | https://common-buy.aliyun.com/?commodityCode=sfm_ragservicestandard_dp_cn |
| 27 | 百炼预置吞吐（包天） | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/model-deployment-introduction |
| 28 | 通义法睿_预付费按次售卖 | 大模型服务平台百炼产品 | https://common-buy.aliyun.com/?commodityCode=sfm_faruiprepaid_public_cn |
| 29 | 百炼模型单元（包年包月） | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/model-deployment-api |
| 30 | 大模型服务平台 | 大模型服务平台百炼产品 | https://bailian.console.aliyun.com/cn-beijing |
| 31 | 数据飞轮资源包 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/qwen-dianjin-announcements |
| 32 | 全妙智能检索生成应用后付费API资源包（Token类API） | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian/quanmiao |
| 33 | 预置吞吐单元容量包 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/model-deployment-introduction |
| 34 | 政务公文写作配套工具 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/government-document-tool-billing |
| 35 | PPT生成 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian/quanmiao |
| 36 | 智能人才匹配引擎 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/open-search/retrieval-engine-edition/recall-operation-guide |
| 37 | 多模态交互后付费免费试用 | 大模型服务平台百炼产品 | https://bailian.console.aliyun.com/cn-beijing |
| 38 | 多模态交互实训平台 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian/multi-modal-app |
| 39 | Token Plan 团队版 | 大模型服务平台百炼产品 | https://www.aliyun.com/benefit/scene/tokenplan |
| 40 | TokenPlan个人版 | 大模型服务平台百炼产品 | https://common-buy.aliyun.com/token-plan/personal |
| 41 | TokenPlan个人版-用量包 | 大模型服务平台百炼产品 | https://common-buy.aliyun.com/token-plan/personal |
| 42 | AI创作助手 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian/quanmiao |
| 43 | 多模态交互开发套件按量后付费节省计划 | 大模型服务平台百炼产品 | https://bailian.console.aliyun.com/cn-beijing |
| 44 | 多模态交互开发套件按量后付费 | 大模型服务平台百炼产品 | https://bailian.console.aliyun.com/cn-beijing |
| 45 | 百炼大模型Happy系列 | 大模型服务平台百炼产品 | https://www.aliyun.com/benefit/scene/happyhorse |
| 46 | 大模型训练商品 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian |
| 47 | 大模型服务平台百炼--向量模型 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/tongyi |
| 48 | 大模型服务平台百炼--垂类模型 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/tongyi |
| 49 | 大模型服务平台百炼--千问语音模型 | 大模型服务平台百炼产品 | https://www.aliyun.com/product/tongyi |
| 50 | 阿里云百炼插件服务-联网搜索 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/web-search |
| 51 | 百炼知识库（RAG）-后付费 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/using-the-knowledge-base |
| 52 | 通义播客音频生成 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/brief-introduction-of-ai-podcast |
| 53 | 通义深度搜索应用 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/deepsearch-guide |
| 54 | 新闻榜单订阅 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/car-machine-network-hot-information-interactive-question-and-answer-billing |
| 55 | 百炼模型单元（按量付费） | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian |
| 56 | 通义多模态翻译 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/official-application-tongyi-translate-overview |
| 57 | 通义法睿 | 大模型服务平台百炼产品 | https://tongyi.aliyun.com/farui/home |
| 58 | 通义点金_金融大模型应用 | 大模型服务平台百炼产品 | https://dianjin.biz.aliyun.com/home/apps |
| 59 | 大模型推理商品 | 大模型服务平台百炼产品 | https://www.aliyun.com/activity/superproducts/discount |
| 60 | 通义晓蜜对话Agent | 大模型服务平台百炼产品 | https://www.aliyun.com/product/beebot |
| 61 | 通义晓蜜Contact Center AI | 大模型服务平台百炼产品 | https://www.aliyun.com/product/ccc |
| 62 | 通义听悟Agent服务 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/tingwu/ |
| 63 | 百炼大模型-百聆语音模型 | 大模型服务平台百炼产品 | https://bailian.console.aliyun.com/cn-beijing/ |
| 64 | 百炼大模型部署 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/model-studio/model-deployment-api |
| 65 | 全妙智能检索生成应用后付费API | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian/quanmiao |
| 66 | 通义拍照解题辅导（公测） | 大模型服务平台百炼产品 | https://www.aliyun.com/product/bailian |
| 67 | 内部结算卡时商品 | 大模型服务平台百炼产品 | https://help.aliyun.com/zh/dms/support/faq-about-orders |
| 68 | Token Plan 按量付费 | 大模型服务平台百炼产品 | https://www.aliyun.com/benefit/scene/tokenplan |
| 69 | 析言GBI | 模型平台与服务 | https://www.aliyun.com/product/bailian/xiyan |
| 70 | 大语言模型推理节省计划 | 大数据计算 | https://www.aliyun.com/benefit/scene/ai-discount |
| 71 | 智能对话机器人（通义版） | 人工智能与机器学习 | https://www.aliyun.com/product/beebot |
| 72 | 魔笔订阅服务 | 多端低代码开发平台魔笔 | https://www.aliyun.com/product/miniappdev |
| 73 | 智能对话分析资源包 | 智能对话分析 | https://www.aliyun.com/product/sca |
| 74 | 智能对话分析服务 | 智能对话分析 | https://www.aliyun.com/product/sca |
| 75 | 智能外呼机器人-并发包月模式 | 智能外呼机器人 | https://www.aliyun.com/product/outboundbot |
| 76 | 智能外呼机器人-按外呼量 | 智能外呼机器人 | https://www.aliyun.com/product/outboundbot |
| 77 | 智能外呼-按量付费 | 智能外呼机器人 | https://www.aliyun.com/product/outboundbot |
| 78 | 云联络中心 | 云联络中心 | https://www.aliyun.com/product/ccc |
| 79 | 云联络中心 | 云联络中心 | https://www.aliyun.com/product/ccc |
| 80 | 云联络中心-智能工作台 | 云联络中心 | https://www.aliyun.com/product/ccc |
| 81 | 云呼叫中心-数字员工 | 智能客服 | https://www.aliyun.com/product/ccc |

#### Agent-B类（15%，43 条）

| # | 产品 | 产品分类 | 官方链接 |
| --- | --- | --- | --- |
| 1 | JVS Claw积分包 | 无影 | https://www.aliyun.com/activity/wuying/wuyingjvs |
| 2 | JVS Claw套餐 | 无影 | https://www.aliyun.com/activity/wuying/wuyingjvs |
| 3 | 企业版_JVS Claw_中国站 | 无影 | https://www.aliyun.com/activity/wuying/wuyingjvs |
| 4 | JVS Crew按量后付费 | 无影 | https://www.aliyun.com/activity/wuying/wuyingjvs |
| 5 | 企业版_JVS Copilot_中国站 | 无影 | https://www.aliyun.com/activity/wuying/wuyingjvs |
| 6 | Mobile Agent套餐 | 无影 | https://www.aliyun.com/product/cloud-phone |
| 7 | AI云手机积分包 | 无影 | https://www.aliyun.com/product/cloud-phone |
| 8 | JVS Crew积分包 | 无影 | https://www.aliyun.com/product/jvs |
| 9 | 企业版_共享积分包_中国站 | 无影 | https://www.aliyun.com/activity/wuying/wuyingjvs |
| 10 | Qoder/QoderWork - 年付Teams版（席位月分期返还） | 云市场 | https://market.aliyun.com/detail/cmgj00074250 |
| 11 | Qoder/QoderWork - Teams国际版 | 云市场 | https://market.aliyun.com/detail/cmgj00073966 |
| 12 | Quick BI AI Pro版 | 大数据计算 | https://www.aliyun.com/product/quick-bi |
| 13 | Quick BI AI版_Credit加油包 | 大数据计算 | https://www.aliyun.com/product/quick-bi |
| 14 | 会员计划 | 万镜一刻 | https://www.aliyun.com/product/news/28925 |
| 15 | 积分加油包 | 万镜一刻 | https://www.aliyun.com/product/news/28925 |
| 16 | 通义星尘大模型服务 | 媒体服务 | https://bailian.console.aliyun.com/cn-beijing |
| 17 | 存储容量单位包SCU | 人工智能与机器学习 | https://www.aliyun.com/product/storage/scu |
| 18 | 日志服务SLS | 人工智能与机器学习 | https://www.aliyun.com/product/sls |
| 19 | 块存储EBS | 人工智能与机器学习 | https://www.aliyun.com/product/ebs |
| 20 | 体验洞察Agent | 人工智能与机器学习 | https://www.aliyun.com/activity/daily/agentone/voc |
| 21 | 灵感生图Agent | 人工智能与机器学习 | https://help.aliyun.com/zh/document_detail/3021110.html |
| 22 | 电商运营Agent | 人工智能与机器学习 | https://www.aliyun.com/product/agentone |
| 23 | 直播画面巡检时长包 | 人工智能与机器学习 | https://common-buy.aliyun.com/?commodityCode=agentone_livepackage_public_cn |
| 24 | 直播画面巡检试用包 | 人工智能与机器学习 | https://common-buy.aliyun.com/?commodityCode=agentone_livepackage_public_cn |
| 25 | 直播话术巡检时长包 | 人工智能与机器学习 | https://common-buy.aliyun.com/?commodityCode=agentone_livepackage_public_cn |
| 26 | 直播话术巡检试用包 | 人工智能与机器学习 | https://common-buy.aliyun.com/?commodityCode=agentone_livepackage_public_cn |
| 27 | 店小蜜大客版Agent | 人工智能与机器学习 | https://fuwu.taobao.com/ser/detail.htm?service_code=FW_GOODS-1001288902 |
| 28 | JST智能应用开发平台 | 人工智能与机器学习 | https://help.aliyun.com/zh/pai/use-cases/langstudio-x-qwen3-rag-network-search-ai-intelligent-question-and-answer-application |
| 29 | 直播巡检Agent | 人工智能与机器学习 | https://agentone.console.aliyun.com/ui/agent_store/trial/ui_AgentOneGuide |
| 30 | 线索评级Agent | 人工智能与机器学习 | https://agentone.console.aliyun.com/ui/agent_store/trial/ui_AgentOneGuide |
| 31 | AI增值包 | 人工智能与机器学习 | https://help.aliyun.com/zh/document_detail/3014333.html |
| 32 | 数据分析Agent | 人工智能与机器学习 | https://www.aliyun.com/solution/tech-solution/hologres-mcp |
| 33 | 智能外呼Agent | 人工智能与机器学习 | https://www.aliyun.com/product/agentone |
| 34 | 智能呼入Agent | 人工智能与机器学习 | https://www.aliyun.com/product/agentone |
| 35 | 文本机器人Agent | 人工智能与机器学习 | https://www.aliyun.com/product/agentone |
| 36 | 智能在线客服Agent | 人工智能与机器学习 | https://www.aliyun.com/product/agentone |
| 37 | 智能热线客服Agent | 人工智能与机器学习 | https://www.aliyun.com/product/agentone |
| 38 | 智能质检Agent | 人工智能与机器学习 | https://www.aliyun.com/product/agentone |
| 39 | 智能工单Agent | 人工智能与机器学习 | https://www.aliyun.com/product/agentone |
| 40 | WinNexO销售运营增长Agent | 人工智能与机器学习 | https://help.aliyun.com/zh/document_detail/3027343.html |
| 41 | AgentOne Credit增值包 | 人工智能与机器学习 | https://www.aliyun.com/product/agentone |
| 42 | STAROps资源包 | 全域智能运维平台STAROps | https://starops.console.aliyun.com/next/open |
| 43 | STAROps按量付费 | 全域智能运维平台STAROps | https://starops.console.aliyun.com/next/open |

#### Agent-A类（10%，27 条）

| # | 产品 | 产品分类 | 官方链接 |
| --- | --- | --- | --- |
| 1 | Qoder/QoderWork - 共享资源包 - 国际版 | 云市场 | https://market.aliyun.com/detail/cmgj00073967 |
| 2 | Qoder-Teams-席位包年 | 云市场 | https://www.aliyun.com/product/qoder |
| 3 | Qoder-Teams版本 | 云市场 | https://www.aliyun.com/product/qoder |
| 4 | Qoder-Teams-Credits共享资源包 | 云市场 | https://market.aliyun.com/detail/cmgj00072998 |
| 5 | 骡子快跑（MuleRun）Enterprise版Credits | 云市场 | https://market.aliyun.com/detail/cmgj00073851.html |
| 6 | 骡子快跑（MuleRun）Team版 | 云市场 | https://market.aliyun.com/detail/cmgj00073770.html |
| 7 | 骡子快跑（MuleRun）Team版Credits | 云市场 | https://market.aliyun.com/detail/cmgj00073850.html |
| 8 | 堆友-团队算力加油包 | 云市场 | https://market.aliyun.com/detail/cmgj00074694 |
| 9 | 堆友-团队会员 | 云市场 | https://market.aliyun.com/detail/cmgj00074693 |
| 10 | 堆友-个人算力加油包 | 云市场 | https://market.aliyun.com/detail/cmgj00074690 |
| 11 | 堆友-个人尊享版会员卡 | 云市场 | https://market.aliyun.com/detail/cmgj00074689 |
| 12 | 堆友-个人旗舰版会员卡 | 云市场 | https://market.aliyun.com/detail/cmgj00074687 |
| 13 | 堆友-个人专业版会员卡 | 云市场 | https://market.aliyun.com/detail/cmgj00074158 |
| 14 | 无影AgentBay积分包 | 无影 | https://www.aliyun.com/activity/Wuying/wuyingProductsConsole |
| 15 | 无影终端 | 无影 | https://www.aliyun.com/activity/Wuying/wuyingProductsConsole |
| 16 | 无影工作站 | 无影 | https://help.aliyun.com/zh/wuying-workspace/product-overview/graphics-workstation |
| 17 | 无影个人版核时套餐 | 无影 | https://www.aliyun.com/activity/wuying/dj |
| 18 | 无影个人版套餐包 | 无影 | https://www.aliyun.com/activity/wuying/dj |
| 19 | 无影个人版核时包 | 无影 | https://www.aliyun.com/activity/wuying/dj |
| 20 | 无影个人版月套包 | 无影 | https://www.aliyun.com/activity/wuying/dj |
| 21 | QoderCN个人版订阅计划-pro | 开发工具 | https://common-buy.aliyun.com/?commodityCode=lingma_CNpersonalPro_public_cn |
| 22 | QoderCN个人版资源包（Add-On Pack） | 开发工具 | https://common-buy.aliyun.com/?commodityCode=lingma_CNaddOnPackPro_public_cn |
| 23 | QoderCN企业版订阅计划-teams团队版 | 开发工具 | https://common-buy.aliyun.com/?commodityCode=lingma_CNteams_public_cn |
| 24 | 秒悟 | 秒悟 | https://www.aliyun.com/benefit/scene/meoo |
| 25 | 秒悟Meoo积分充值包 | 秒悟 | https://www.aliyun.com/benefit/scene/meoo |
| 26 | 千问办公企业版席位 | 千问 | https://common-buy.aliyun.com/subscription/total-package?ProductUnitCode=qwenwork&SubscriptionCode=qwenwork_enterprise_stan_totalpack |
| 27 | 千问办公企业版积分包 | 千问 | https://common-buy.aliyun.com/subscription/addon?productUnitCode=qwenwork&subscriptionCode=qwenwork_enterprise_pack |

#### 云资源其它产品（15%，22 条）

| # | 产品 | 产品分类 | 官方链接 |
| --- | --- | --- | --- |
| 1 | PolarDB MySQL版Mybase | 数据库 | https://common-buy.aliyun.com/?commodityCode=polardb_mybase_public_cn |
| 2 | 数据库上下文服务 | 数据库 | https://common-buy.aliyun.com/?commodityCode=drds_contextpre_public_cn |
| 3 | 信息查询服务-通用搜索（节省计划） | 企业云服务通信 | https://www.aliyun.com/product/iqs |
| 4 | 信息查询服务-通用搜索 | 企业云服务通信 | https://www.aliyun.com/product/iqs |
| 5 | 堆友-个人专业版会员卡 | 产品生态发展 | https://market.aliyun.com/detail/cmgj00072556 |
| 6 | 钉钉AI表格 | 产品生态发展 | https://market.aliyun.com/detail/cmgj00073043 |
| 7 | 钉钉AI表格行数增购包 | 产品生态发展 | https://market.aliyun.com/detail/cmgj00073045 |
| 8 | 玄瞳AI_通用翻拍识别 | 产品生态发展 | https://market.aliyun.com/detail/cmapi00071928 |
| 9 | 玄瞳AI_超级模型 | 产品生态发展 | https://market.aliyun.com/detail/cmapi00071964 |
| 10 | 玄瞳AI_店头场景识别 | 产品生态发展 | https://market.aliyun.com/detail/cmapi00071965 |
| 11 | 玄瞳AI_陈列场景检测 | 产品生态发展 | https://market.aliyun.com/detail/cmapi00071969 |
| 12 | 玄瞳AI_sku识别 | 产品生态发展 | https://market.aliyun.com/detail/cmapi00071973 |
| 13 | e签宝AI电子合同 | 产品生态发展 | https://market.aliyun.com/detail/cmgj00072595 |
| 14 | e签宝AI电子合同增量包 | 产品生态发展 | https://market.aliyun.com/detail/cmgj00072597 |
| 15 | ChatExcel | 产品生态发展 | https://market.aliyun.com/detail/cmgj00071214 |
| 16 | 一知智能AI直播数字人 | 产品生态发展 | https://market.aliyun.com/detail/cmgj00072914 |
| 17 | 绘蛙企业套餐 | 产品生态发展 | https://market.aliyun.com/detail/cmgj00072967 |
| 18 | 绘蛙图片API | 产品生态发展 | https://market.aliyun.com/detail/cmapi00073653 |
| 19 | 绘蛙视频API | 产品生态发展 | https://market.aliyun.com/detail/cmapi00073655 |
| 20 | 蛙图片API-服饰 | 产品生态发展 | https://market.aliyun.com/detail/cmapi00074421 |
| 21 | AgentBay按量付费 | 无影 | https://www.aliyun.com/product/agentbay |
| 22 | 教育内容生成算法 | 人工智能与机器学习 | https://www.aliyun.com/product/ssecp |

#### 爆款推荐（按所属类别，13 条）

| # | 产品 | 产品分类 | 官方链接 |
| --- | --- | --- | --- |
| 1 | 百炼大模型推理 | 爆款产品推荐 | https://www.aliyun.com/product/bailian |
| 2 | Token Plan 团队版 | 爆款产品推荐 | https://www.aliyun.com/benefit/scene/tokenplan |
| 3 | 入门型AI通用节省计划 | 爆款产品推荐 | https://www.aliyun.com/benefit |
| 4 | HappyHorse | 爆款产品推荐 | https://www.aliyun.com/benefit/scene/happyhorse |
| 5 | MuleRun | 爆款产品推荐 | https://www.aliyun.com/product/mulerun |
| 6 | 万小智 | 爆款产品推荐 | https://wanwang.aliyun.com/website/xiaozhi |
| 7 | Qoder CN | 爆款产品推荐 | https://www.aliyun.com/product/lingma |
| 8 | 无影个人版月套包 | 爆款产品推荐 | https://www.aliyun.com/product/wuying/gws/personal_edition |
| 9 | 云服务器ECS(包月) | 爆款产品推荐 | https://www.aliyun.com/product/ecs |
| 10 | 轻量应用服务器 | 爆款产品推荐 | https://www.aliyun.com/product/swas |
| 11 | 对象存储OSS资源包 | 爆款产品推荐 | https://www.aliyun.com/product/oss |
| 12 | 关系型数据库RDS(包月) | 爆款产品推荐 | https://www.aliyun.com/product/rds |
| 13 | 云服务器(按量付费) | 爆款产品推荐 | https://www.aliyun.com/product/ecs |

#### 大模型其他产品（35%，12 条）

| # | 产品 | 产品分类 | 官方链接 |
| --- | --- | --- | --- |
| 1 | 智能消除资源包 | MaaS | https://common-buy.aliyun.com/subscription/addon?productUnitCode=imoa&subscriptionCode=imoa_Removal_annual_pack |
| 2 | 智能抠图资源包 | MaaS | https://common-buy.aliyun.com/subscription/addon?productUnitCode=imoa&subscriptionCode=imoa_Cutout_annual_pack |
| 3 | 文本翻译资源包 | MaaS | https://www.aliyun.com/product/ai/base_alimt |
| 4 | 智能消除_10万张资源年包 | MaaS | https://common-buy.aliyun.com/subscription/addon?productUnitCode=imoa&subscriptionCode=imoa_imoa_pp_erase_pack_pack |
| 5 | 视频翻译资源包 | MaaS | https://common-buy.aliyun.com/subscription/addon?productUnitCode=aio&subscriptionCode=aio_VideoTranslation_annual_pack |
| 6 | 元素识别资源包 | MaaS | https://common-buy.aliyun.com/subscription/addon?productUnitCode=imoa&subscriptionCode=imoa_Detection_annual_pack |
| 7 | 图片翻译标准版资源包 | MaaS | https://www.aliyun.com/product/aidge |
| 8 | 图片翻译Pro版资源包 | MaaS | https://common-buy.aliyun.com/subscription/addon?productUnitCode=aio&subscriptionCode=aio_ImageTranslationPro_annual_pack |
| 9 | 电商视频生成 | MaaS | https://common-buy.aliyun.com/?commodityCode=cvc_PayAsYouGo_cn |
| 10 | 商品素材优化 | MaaS | https://ecoa.console.aliyun.com/translate?category=assetOptimize&apiType=Cutout |
| 11 | 全模态翻译 | MaaS | https://ecoa.console.aliyun.com/translate?category=translate&apiType=TextTranslation |
| 12 | 智能巡检 | MaaS | https://ecoa.console.aliyun.com/inspect/capabilities |

#### Agent-D类（5%，8 条）

| # | 产品 | 产品分类 | 官方链接 |
| --- | --- | --- | --- |
| 1 | if Studio-AI智能创作-视频专家-兑换码 | 云市场 | https://market.aliyun.com/detail/cmgj00074134 |
| 2 | if Studio-AI智能创作-设计专家-兑换码 | 云市场 | https://market.aliyun.com/detail/cmgj00074132 |
| 3 | if Studio-AI智能创作-设计专家 | 云市场 | https://market.aliyun.com/detail/cmgj00074131 |
| 4 | if Studio-AI智能创作-视频专家 | 云市场 | https://market.aliyun.com/detail/cmgj00074129 |
| 5 | 服饰美化-标准版 | 云市场 | https://market.aliyun.com/detail/cmapi00074284 |
| 6 | 海报扩图-高清增强版 | 云市场 | https://market.aliyun.com/detail/cmapi00074283 |
| 7 | 海报扩图-标准版 | 云市场 | https://market.aliyun.com/detail/cmapi00074279 |
| 8 | 服饰美化-高清增强版 | 云市场 | https://market.aliyun.com/detail/cmapi00074285 |

#### Agent-C类（30%，7 条）

| # | 产品 | 产品分类 | 官方链接 |
| --- | --- | --- | --- |
| 1 | 骡子快跑（MuleRun）Enterprise版 | 云市场 | https://market.aliyun.com/detail/cmgj00073771 |
| 2 | 骡子快跑企业版 | 云市场 | https://market.aliyun.com/detail/cmgj00073785 |
| 3 | AI建站万小智2.0 | 域名与网站 | https://wanwang.aliyun.com/website/xiaozhi |
| 4 | 万小智资源包 | 域名与网站 | https://wanwang.aliyun.com/website/xiaozhi |
| 5 | Qoder/QoderWork - Enterprise国际版 | 云市场 | https://market.aliyun.com/detail/cmgj00074168 |
| 6 | Qoder CN企业标准版订阅 | 开发工具 | https://common-buy.aliyun.com/?commodityCode=lingma_CNenterprise_public_cn |
| 7 | 秒悟团队版 | 大模型服务平台百炼 | https://meoo.com/pricing?tab=subscription&view=enterprise |

#### Agent-E类（20%，2 条）

| # | 产品 | 产品分类 | 官方链接 |
| --- | --- | --- | --- |
| 1 | Qoder CN Teams credits共享额度包 | 开发工具 | https://common-buy.aliyun.com/?commodityCode=lingma_CNaddOnPackTeams_public_cn |
| 2 | Qoder CN企业VPC credits共享额度包 | 开发工具 | https://common-buy.aliyun.com/?commodityCode=lingma_CNaddOnEnterprise_public_cn |

#### Agent-F类（35%，1 条）

| # | 产品 | 产品分类 | 官方链接 |
| --- | --- | --- | --- |
| 1 | Qoder CN企业VPC订阅 | 开发工具 | https://common-buy.aliyun.com/?commodityCode=lingma_CNenterpriseVPC_public_cn |

#### 补充行（2 条，源表 2026-09-30 追加）

| # | 产品 | 返利类别 | 返利比例 | 产品分类 | 官方链接 |
| --- | --- | --- | --- | --- | --- |
| 1 | 内容分发网络 CDN | 未填写（核验后回退） | 未知 | 未填写 | https://www.aliyun.com/product/cdn |
| 2 | 短信服务 | 未填写（核验后回退） | 未知 | 未填写 | https://www.aliyun.com/product/sms |

> 这两行在源表中原本只填了产品名称、付费类型、官方链接与推广链接。2026-09-30 先补入 A 列序号（454 / 455）与**推定**的返利类别「云资源产品」；**同日经核验后回退**——官方返利明细第十节（云资源产品 25%）与第十一节（云资源其它产品 15%）两档清单均未列出二者，云大使素材库虽可推广但未给产品级比例，故 B 列清空、`rebateRate` 回 `null`。证据与处置见 [产品评审模块方案 §20.6](./product-review-module-plan.md)；产品大类（D 列）仍为空。
> 库内 key 由覆盖表锁定为 `aliyun_cdn` / `aliyun_sms`（`短信服务` 为纯中文名，不加覆盖会退化成 `aliyun_item0`）。

### 2.4 已到手的阿里云推广链接（9 条，?userCode=zzo5y1mb，2026-09-29 已登记）

| 产品 | 推广链接 | 拟用语义 key | 库内对应 |
| --- | --- | --- | --- |
| 内容分发网络 CDN | https://www.aliyun.com/product/cdn?userCode=zzo5y1mb | aliyun_cdn | aliyun_cdn ✅（2026-09-30 起库内有同名条目） |
| 短信服务 | https://www.aliyun.com/product/sms?userCode=zzo5y1mb | aliyun_sms | aliyun_sms ✅（2026-09-30 起库内有同名条目） |
| AI建站万小智3.0 | https://wanwang.aliyun.com/website/index?userCode=zzo5y1mb | aliyun_wanxiaozhi | aliyun_item6（万小智，链接不同） |
| 对象存储 OSS | https://www.aliyun.com/product/oss?userCode=zzo5y1mb | aliyun_oss | aliyun_oss ✅ |
| 数字证书管理服务 | https://www.aliyun.com/product/cas?userCode=zzo5y1mb | aliyun_ssl | aliyun_ssl（库内官方链接为产品页 `/product/ssl-certificate`，链接不同） |
| RDS 存储包 | https://www.aliyun.com/product/rds?userCode=zzo5y1mb | aliyun_rds | aliyun_rds ✅ |
| 秒悟 | https://www.aliyun.com/benefit/scene/meoo?userCode=zzo5y1mb | aliyun_meoo | aliyun_meoo / aliyun_item130 |
| 云服务器（按量付费） | https://www.aliyun.com/product/ecs?userCode=zzo5y1mb | aliyun_ecs | aliyun_ecs ✅ |
| 轻量应用服务器 | https://www.aliyun.com/product/swas?source=5176.29345612&userCode=zzo5y1mb | aliyun_lighthouse | aliyun_lighthouse ✅ |

### 2.5 已到手的腾讯云 CPS 推广链接（5 条）

| 产品 | 推广链接 | 语义 key | 库内对应 |
| --- | --- | --- | --- |
| 轻量应用服务器 | https://cloud.tencent.com/act/cps/redirect?redirect=1079&cps_key=d9f58dd80ce97b538864779dbc22ef47&from=console | tencent-cn_lighthouse | tencent-cn_lighthouse ✅ |
| 对象存储 COS 资源包 | https://cloud.tencent.com/act/cps/redirect?redirect=1020&cps_key=d9f58dd80ce97b538864779dbc22ef47&from=console | tencent-cn_cos | tencent-cn_cos ✅ |
| 云直播 | https://cloud.tencent.com/act/cps/redirect?redirect=1038&cps_key=d9f58dd80ce97b538864779dbc22ef47&from=console | tencent-cn_css | tencent-cn_item15（key 已退化） |
| 网站建设（**已停售**） | https://cloud.tencent.com/act/cps/redirect?redirect=2497&cps_key=d9f58dd80ce97b538864779dbc22ef47&from=console | tencent-cn_wdc | tencent-cn_item34（key 已退化） |
| 云官网AI建站 | https://cloud.tencent.com/act/pro/imageweb?from=20421&from_column=20421&cps_key=d9f58dd80ce97b538864779dbc22ef47 | tencent-cn_imageweb | tencent-cn_imageweb ✅（2026-09-30 新增） |

> 腾讯云 CPS 链接最终域名仍为 `cloud.tencent.com`，未跳短链域，白名单无需扩充。
> 至此 13 条链接已全部登记进 affiliateLinks.js；登记 ≠ 上线，骨架期 `REVIEWS_PUBLISHED=false`，`/go/` 路由仍未注册。
> **2026-09-30 更新**：`tencent-cn_wdc`（网站建设）对应产品已停售、链接落地页无法确认，`status` 已由 `active` 改为 `paused`（详见 [产品评审模块方案 §19](./product-review-module-plan.md)）。`tencent-cn_imageweb`（云官网AI建站）同日实测 HTTP 200、无跳转后登记为 `active`（详见 §20）。现表内为 **13 条 `active` + 1 条 `paused`**。

