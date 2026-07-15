(function initMbtiModule(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else {
    root.MbtiTest = api;
    api.init();
  }
})(typeof window !== "undefined" ? window : globalThis, function createMbtiModule() {
  "use strict";

  const VERSION = "mbti-v1";
  const STORAGE_KEY = "tHubMbtiProgress";
  const DIMENSIONS = [
    { key: "EI", left: "E", right: "I", leftName: "外倾", rightName: "内倾", label: "精力来源" },
    { key: "SN", left: "S", right: "N", leftName: "实感", rightName: "直觉", label: "信息偏好" },
    { key: "TF", left: "T", right: "F", leftName: "思考", rightName: "情感", label: "决策方式" },
    { key: "JP", left: "J", right: "P", leftName: "判断", rightName: "感知", label: "生活节奏" }
  ];

  const QUESTIONS = [
    { d: "EI", q: "进入一个几乎没有熟人的聚会时，你通常会？", a: ["主动找人聊起来", "E"], b: ["先观察环境，等合适的交流机会", "I"] },
    { d: "SN", q: "学习一项新工具时，哪种方式更适合你？", a: ["先看具体示例并照着操作", "S"], b: ["先理解整体原理和可能用途", "N"] },
    { d: "TF", q: "面对重要选择时，你更自然地优先考虑？", a: ["标准是否一致、利弊是否合理", "T"], b: ["决定会怎样影响相关的人", "F"] },
    { d: "JP", q: "准备一次周末出行时，你通常更喜欢？", a: ["提前确定路线和时间安排", "J"], b: ["保留空间，到时再决定细节", "P"] },
    { d: "EI", q: "忙碌一周后，哪种周末更能让你恢复精力？", a: ["独处或只和很熟的人相处", "I"], b: ["参加活动，和不同的人见面", "E"] },
    { d: "SN", q: "听别人讲一段经历时，你更容易记住？", a: ["它表达的含义和延伸想法", "N"], b: ["发生了什么以及具体细节", "S"] },
    { d: "TF", q: "需要指出同事的问题时，你通常倾向于？", a: ["先顾及对方感受，再委婉说明", "F"], b: ["直接讲清问题和改进标准", "T"] },
    { d: "JP", q: "面对一份两周后截止的任务，你更可能？", a: ["先安排节点并逐步完成", "J"], b: ["先探索思路，在临近截止时集中完成", "P"] },
    { d: "EI", q: "来到一个新的团队时，你更可能？", a: ["较快向大家介绍自己并发起交流", "E"], b: ["先熟悉氛围，再逐渐加入交流", "I"] },
    { d: "SN", q: "理解复杂内容时，哪类信息更能说服你？", a: ["可以验证的事实和实际案例", "S"], b: ["有解释力的模型和整体联系", "N"] },
    { d: "TF", q: "两个人发生争执时，你更关注？", a: ["每个人的处境能否被理解", "F"], b: ["谁的观点和依据更站得住脚", "T"] },
    { d: "JP", q: "原定计划突然改变时，你的第一反应更接近？", a: ["有些不适，希望尽快重新确定安排", "J"], b: ["觉得正常，可以顺势调整", "P"] },
    { d: "EI", q: "有一个尚未成熟的想法时，你更习惯？", a: ["边和别人讨论边把想法理清", "E"], b: ["先自己想清楚，再向别人表达", "I"] },
    { d: "SN", q: "制定方案时，你通常先看？", a: ["未来可能打开哪些新方向", "N"], b: ["现有资源和现实限制是什么", "S"] },
    { d: "TF", q: "朋友遇到烦恼来找你时，你更自然地？", a: ["帮对方分析原因并寻找解决办法", "T"], b: ["先陪伴倾听，让对方感到被理解", "F"] },
    { d: "JP", q: "你的日常待办通常是什么状态？", a: ["会列出清单，并希望逐项完成", "J"], b: ["根据当天状态灵活选择先做什么", "P"] },
    { d: "EI", q: "连续参加几天集体活动后，你通常会？", a: ["仍想继续认识人和参与讨论", "E"], b: ["需要一段安静时间恢复状态", "I"] },
    { d: "SN", q: "回忆一次旅行时，你更先想到？", a: ["当时形成的整体感受和联想", "N"], b: ["去过的地点、吃过的东西等细节", "S"] },
    { d: "TF", q: "一条规则对少数人造成困难时，你更倾向于？", a: ["结合具体处境考虑例外", "F"], b: ["保持规则一致，避免标准摇摆", "T"] },
    { d: "JP", q: "购买重要物品前，你通常会？", a: ["比较清楚后尽快做出决定", "J"], b: ["继续看看其他可能，晚些再定", "P"] },
    { d: "EI", q: "需要联系不熟悉的人时，你更愿意？", a: ["直接打电话，在交流中处理", "E"], b: ["先组织文字，通过消息或邮件联系", "I"] },
    { d: "SN", q: "解决重复出现的问题时，你通常先尝试？", a: ["已经证明有效的方法", "S"], b: ["重新理解问题，尝试不同路径", "N"] },
    { d: "TF", q: "选择合作伙伴时，哪一点更容易影响你？", a: ["对方是否可靠、理性且胜任", "T"], b: ["对方是否体贴、真诚且容易相处", "F"] },
    { d: "JP", q: "一项长期计划刚开始时，你更希望？", a: ["先确定目标、步骤和完成标准", "J"], b: ["先行动，在过程中逐渐调整方向", "P"] },
    { d: "EI", q: "小组讨论刚开始时，你通常会？", a: ["先听大家怎么说，形成想法后发言", "I"], b: ["较早提出观点，带动讨论展开", "E"] },
    { d: "SN", q: "日常聊天中，哪类话题更吸引你？", a: ["真实发生的事和实用信息", "S"], b: ["假设、趋势和各种可能性", "N"] },
    { d: "TF", q: "评审一份作品时，你更容易注意？", a: ["它是否准确、清晰、符合要求", "T"], b: ["它想表达什么，以及给人的感受", "F"] },
    { d: "JP", q: "难得空出一整天时，你更可能？", a: ["临时决定做什么，跟着兴致走", "P"], b: ["提前想好最值得完成的几件事", "J"] },
    { d: "EI", q: "一个没有安排的晚上，你更偏好？", a: ["约人见面或参加外部活动", "E"], b: ["留给自己，安静做喜欢的事", "I"] },
    { d: "SN", q: "收到一项开放任务时，你更希望说明中包含？", a: ["明确步骤、样例和交付要求", "S"], b: ["目标和边界，其余可以自由探索", "N"] },
    { d: "TF", q: "团队必须做出取舍时，你更容易支持？", a: ["整体效率最高、逻辑最一致的方案", "T"], b: ["多数成员更能接受和投入的方案", "F"] },
    { d: "JP", q: "旅行中发现一处计划外的地方时，你会？", a: ["如果有趣就改变安排去看看", "P"], b: ["先完成原计划，有余量再考虑", "J"] },
    { d: "EI", q: "在人多的行业活动中，你更看重？", a: ["认识更多人，建立广泛联系", "E"], b: ["和少数人进行深入交流", "I"] },
    { d: "SN", q: "判断一个新点子时，你先关注？", a: ["它未来可能带来的变化", "N"], b: ["它现在是否可行、能否落地", "S"] },
    { d: "TF", q: "别人请你给出真实评价时，你通常会？", a: ["如实指出优缺点，即使听起来直接", "T"], b: ["调整表达，避免不必要地伤害对方", "F"] },
    { d: "JP", q: "同时有多个任务时，你更习惯？", a: ["按优先级逐个收尾", "J"], b: ["在几个任务之间切换，保持选择空间", "P"] },
    { d: "EI", q: "一群人突然安静下来时，你通常？", a: ["不介意沉默，等有内容再说", "I"], b: ["会找一个话题让交流继续", "E"] },
    { d: "SN", q: "工作流程运行良好时，你更可能？", a: ["继续沿用，保持稳定可靠", "S"], b: ["仍想试试有没有更有趣的新做法", "N"] },
    { d: "TF", q: "做决定后有人表示失望，你更可能重新考虑？", a: ["如果对方确实因此受到明显影响", "F"], b: ["如果出现了新的事实或逻辑依据", "T"] },
    { d: "JP", q: "对于还没做完的事情，你通常？", a: ["放着也没关系，需要时再继续", "P"], b: ["会惦记，希望尽快形成结论", "J"] },
    { d: "EI", q: "独自旅行时，你更可能？", a: ["主动和当地人或其他旅客聊天", "E"], b: ["享受自己的节奏，不刻意认识别人", "I"] },
    { d: "SN", q: "向别人复述一件事时，你更自然地？", a: ["说明事情经过和关键事实", "S"], b: ["提炼其中的模式、含义或启发", "N"] },
    { d: "TF", q: "看到一项明显低效但大家都喜欢的做法时，你会？", a: ["优先提出更有效率的替代方案", "T"], b: ["先理解它对大家的意义，再考虑改变", "F"] },
    { d: "JP", q: "临近假期但还没有计划时，你通常觉得？", a: ["轻松，临时决定也会很有意思", "P"], b: ["不太踏实，希望尽早安排下来", "J"] }
  ];

  const CHOICES = [
    { label: "A 更符合我", a: 3, b: 0 },
    { label: "A 略符合我", a: 2, b: 1 },
    { label: "B 略符合我", a: 1, b: 2 },
    { label: "B 更符合我", a: 0, b: 3 }
  ];

  const PROFILES = {
    ISTJ: { summary: "你倾向于安静地观察事实，用清晰标准做决定，并通过可靠的计划把事情落实。稳定、责任感和可验证的结果通常比新奇感更重要。", strengths: ["做事可靠，重视承诺与细节", "擅长建立秩序并持续执行"], challenges: ["面对频繁变化时可能需要更多适应时间", "有时会低估情绪和关系因素的影响"], work: "明确目标、职责和流程能帮助你发挥稳定表现。面对创新任务时，先获得实际案例再逐步扩展通常更顺手。", relations: "你往往通过行动而非夸张表达来体现重视。适度说出自己的感受和期待，能减少别人对你沉默的误读。", growth: "在计划中主动留出试验空间，并在做出判断前询问他人的感受与不同解释。" },
    ISFJ: { summary: "你倾向于留意具体需要，以温和而有条理的方式支持身边的人。熟悉的经验、稳定关系和把事情照顾周全会带来安全感。", strengths: ["细致体贴，能注意他人的实际需要", "耐心可靠，愿意维护团队稳定"], challenges: ["可能承担过多而不主动表达压力", "面对冲突或突然变化时容易消耗精力"], work: "清楚的职责、可预期的节奏和有实际价值的任务较适合你。你通常能在服务、协作和细节执行中建立信任。", relations: "你重视持续的关心和可靠回应，但不一定直接说出自己的需求。练习及时设定边界，会让关系更平衡。", growth: "把自己的需要也纳入决定，并允许某些事情以“足够好”而非“照顾到所有人”的方式完成。" },
    INFJ: { summary: "你倾向于从安静观察中形成对人和未来的整体理解，并希望行动符合内在价值。你常把长远意义与对他人的影响放在一起考虑。", strengths: ["善于洞察模式、动机和长期方向", "有同理心，也愿意为重要价值持续投入"], challenges: ["容易对自己和关系抱有过高期待", "想法复杂时可能难以及时向外表达"], work: "有意义、允许深入思考且能改善他人体验的任务容易激发你。把远景拆成可验证的小步骤，可以提高落地效率。", relations: "你偏好少而深入的关系，并期待真诚交流。不要假设别人能自动理解你的暗示，直接表达会更有效。", growth: "用现实反馈检验直觉，接受不同的人可能以不同方式表达在意与承诺。" },
    INTJ: { summary: "你倾向于独立构建对复杂问题的理解，用长期视角设计更有效的路径。你通常重视能力、逻辑和自主空间。", strengths: ["擅长系统思考和长期规划", "能够独立推进复杂、困难的问题"], challenges: ["可能显得过于直接或对低效缺乏耐心", "容易在完善方案时忽略即时沟通"], work: "高自主度、复杂目标和改进空间会让你更投入。尽早展示中间成果，有助于让他人跟上你的思路。", relations: "你可能更习惯用解决问题和兑现承诺来表达关心。补充情绪回应，能让理性建议更容易被接受。", growth: "在优化系统的同时关注使用它的人，并为反馈、试错和非理性但真实的需求留出位置。" },
    ISTP: { summary: "你倾向于冷静观察眼前问题，通过亲手尝试找到简洁有效的解决办法。你珍惜自由度，也善于在变化中快速应对。", strengths: ["临场冷静，擅长排查实际问题", "动手能力强，能够快速适应环境"], challenges: ["长期规划和重复维护可能降低兴趣", "有时会把需要沟通的问题留到太晚"], work: "明确问题、足够自主和及时反馈最容易调动你的能力。短周期实验通常比冗长讨论更有效。", relations: "你尊重彼此空间，不喜欢过度解释，但别人可能需要更明确的回应。提前说明想法能避免疏离感。", growth: "在解决眼前问题之外，定期检查长期影响，并把重要承诺转化为可执行的提醒。" },
    ISFP: { summary: "你倾向于安静感受当下，以个人价值和真实体验判断什么值得投入。你通常温和、灵活，并对环境与他人的细微变化敏感。", strengths: ["观察细腻，尊重个体差异", "适应性强，能用实际行动表达关心"], challenges: ["可能回避必要的冲突和长期安排", "受到否定时容易把反馈理解得过于个人化"], work: "友善氛围、具体成果和一定自由度能帮助你发挥。把长期任务拆成短而清楚的节点会更容易坚持。", relations: "你重视自然、真实的相处，不喜欢被强迫表态。适时说出边界和不满，比默默退开更有建设性。", growth: "在照顾当下感受的同时练习提前规划，并把批评区分为对事情的反馈和对个人的评价。" },
    INFP: { summary: "你倾向于依据内在价值理解世界，并不断寻找人与经历背后的意义。你通常富有想象力，希望选择与真实自我保持一致。", strengths: ["价值感清晰，富有同理心和想象力", "能够看到个体潜力与多种可能"], challenges: ["理想与现实差距可能带来失望", "面对繁琐执行和明确冲突时容易拖延"], work: "具有意义、允许创造和能帮助人的任务更容易让你投入。外部节点和小步交付有助于把丰富想法变成成果。", relations: "你重视理解、真诚和深层连接，但可能把需求藏在期待中。直接、具体地表达会让关系更稳固。", growth: "在坚持价值的同时接受现实约束，用持续的小行动代替等待完全理想的条件。" },
    INTP: { summary: "你倾向于独立分析概念和系统，喜欢追问规则为何成立以及还有哪些可能。理解本身常常比快速得出结论更有吸引力。", strengths: ["逻辑分析深入，善于发现系统漏洞", "好奇开放，能提出非传统解释"], challenges: ["可能不断扩展问题而延迟完成", "容易忽略沟通中的情绪和执行细节"], work: "复杂问题、自主研究和开放探索适合你。先定义“完成”的最低标准，可以避免分析无限延伸。", relations: "你往往通过分享想法和解决问题表达重视。先确认对方需要倾听还是建议，会让交流更顺畅。", growth: "为想法设置验证期限，把观点放到现实中试验，并练习及时回应他人的情绪信号。" },
    ESTP: { summary: "你倾向于直接投入现实环境，在互动和行动中迅速判断什么有效。变化、挑战和即时反馈通常能激发你的状态。", strengths: ["行动果断，临场反应和协调能力强", "务实敏锐，能快速抓住当前机会"], challenges: ["可能低估长期风险或后续维护", "节奏较快时容易让谨慎的人感到压力"], work: "目标清楚、反馈及时并允许现场决策的环境更适合你。重要项目需要用检查点补足长期跟进。", relations: "你通常坦率、有活力，也愿意一起解决现实问题。放慢一点听完他人的担忧，会提升合作质量。", growth: "在行动前增加一次后果检查，并为不紧急但重要的长期事项建立固定复盘。" },
    ESFP: { summary: "你倾向于从现实互动中获得能量，重视当下体验以及身边人的感受。你通常自然热情，愿意让环境变得轻松而有活力。", strengths: ["亲和灵活，善于营造积极氛围", "关注现实需要，行动及时而具体"], challenges: ["长期抽象规划可能难以保持注意", "可能为了维持气氛而避开困难话题"], work: "有互动、看得见成果并能及时帮助人的任务容易让你投入。使用短周期目标可以支持长期稳定性。", relations: "你擅长热情回应和共享体验。关系遇到问题时，保持轻松之外也要给严肃感受足够空间。", growth: "为未来的重要目标预留时间和资源，并练习在不舒服时仍完成必要的深入沟通。" },
    ENFP: { summary: "你倾向于从人与新可能中获得能量，善于发现联系并激发热情。自由探索、真实表达和有意义的改变通常很重要。", strengths: ["创意丰富，容易看到人与项目的潜力", "热情开放，能够连接和鼓舞他人"], challenges: ["兴趣转移快，收尾和重复维护可能困难", "承诺过多时容易分散精力"], work: "开放探索、跨领域协作和有价值感的目标较适合你。限制同时推进的项目数量，有助于创意真正落地。", relations: "你喜欢真诚、有活力的交流，也需要被理解和回应。不要用新的可能性绕开当前必须处理的问题。", growth: "选择少数真正重要的方向持续投入，并建立能够支持收尾的简单结构。" },
    ENTP: { summary: "你倾向于通过交流探索想法，快速发现规则中的空白和新的组合。挑战既有假设、尝试不同路径通常会让你兴奋。", strengths: ["反应敏捷，擅长创新和重新定义问题", "能够从多个角度辩证分析观点"], challenges: ["可能为了探索而忽略执行和维护", "辩论热情有时会盖过他人的感受"], work: "复杂挑战、高自主度和快速试验能发挥你的优势。与擅长执行的人协作，并明确停止探索的时间点会更有效。", relations: "你通过观点碰撞建立连接，但对方未必把争论视为游戏。确认彼此交流目的能减少误伤。", growth: "让新想法接受现实数据和持续执行的检验，并在表达反对前先复述对方真正关心的内容。" },
    ESTJ: { summary: "你倾向于直接组织现实资源，用明确标准和计划推动目标完成。效率、责任和可衡量的进展通常能给你确定感。", strengths: ["组织执行有力，能快速建立清晰秩序", "责任意识强，敢于推动决定落地"], challenges: ["可能对不同节奏和模糊探索缺乏耐心", "强调任务时容易忽略关系感受"], work: "职责清楚、目标明确的环境容易让你发挥领导和执行能力。为不同工作风格保留协商空间能提升团队投入。", relations: "你往往通过承担责任和解决事务表达关心。除了给出安排，也要给别人表达情绪与选择的机会。", growth: "把“不同于我的方法”和“低效”区分开，在做决定前主动邀请安静成员提出意见。" },
    ESFJ: { summary: "你倾向于从积极互动中获得能量，并通过具体照顾和清楚安排维护群体合作。被需要、获得回应和共同完成事情很重要。", strengths: ["善于协作，能及时发现他人的现实需要", "组织周到，愿意维护承诺和团队氛围"], challenges: ["可能过度在意认可或回避不和谐", "为了照顾大家容易忽略自己的边界"], work: "稳定合作、明确反馈和直接帮助他人的工作更容易带来满足。面对变化时，提前了解原因和步骤会更从容。", relations: "你主动投入关系，也希望获得明确回应。练习允许别人用不同方式表达在意，不把沉默直接等同于拒绝。", growth: "在征求他人意见前先确认自己的需要，并接受合理分歧不代表关系出现问题。" },
    ENFJ: { summary: "你倾向于在互动中理解人和共同方向，并主动组织大家朝有意义的目标前进。成长、连接和群体协调通常对你很重要。", strengths: ["善于理解和鼓励他人，具有协调力", "能把愿景转化为共同参与的方向"], challenges: ["可能承担过多情绪责任", "为了共识而延后必要的个人决定"], work: "需要沟通、发展他人并服务共同愿景的任务较适合你。用事实指标检验判断，可以平衡对人际信号的敏感。", relations: "你愿意投入和沟通，但可能期待同等强度的回应。尊重不同人的独处需求能让关系更轻松。", growth: "把帮助与替别人负责区分开，给自己保留独立判断和恢复精力的时间。" },
    ENTJ: { summary: "你倾向于通过交流快速形成战略，并组织资源实现有挑战的目标。效率、成长和掌握全局通常能够激发你的投入。", strengths: ["目标感强，擅长战略判断和资源组织", "面对复杂决策时果断并愿意承担责任"], challenges: ["高标准和快节奏可能让他人感到压力", "容易先解决问题，后处理情绪影响"], work: "高难度目标、决策空间和可衡量成果适合你。让团队参与形成方案，而不只是接受方案，通常能提升执行质量。", relations: "你可能通过规划未来和解决问题表达重视。先提供理解与陪伴，再讨论方案，会让关心更容易被感受到。", growth: "把耐心视为长期效率的一部分，并定期询问他人没有在会议中说出的顾虑。" }
  };

  function scoreAnswers(answers, elapsedMs = 0) {
    if (!Array.isArray(answers) || answers.length !== QUESTIONS.length || answers.some((answer) => !Number.isInteger(answer) || answer < 0 || answer > 3)) {
      throw new Error("需要完成全部 44 道题后才能计算结果。");
    }

    const totals = Object.fromEntries(DIMENSIONS.map((dimension) => [dimension.key, { [dimension.left]: 0, [dimension.right]: 0 }]));
    let aSideCount = 0;
    QUESTIONS.forEach((question, index) => {
      const choice = CHOICES[answers[index]];
      totals[question.d][question.a[1]] += choice.a;
      totals[question.d][question.b[1]] += choice.b;
      if (answers[index] <= 1) aSideCount += 1;
    });

    const dimensions = DIMENSIONS.map((dimension) => {
      const leftScore = totals[dimension.key][dimension.left];
      const rightScore = totals[dimension.key][dimension.right];
      const total = leftScore + rightScore;
      const leftPercent = Math.round((leftScore / total) * 100);
      const rightPercent = 100 - leftPercent;
      const selected = leftScore > rightScore ? dimension.left : dimension.right;
      return {
        ...dimension,
        leftScore,
        rightScore,
        leftPercent,
        rightPercent,
        selected,
        margin: Math.abs(leftPercent - 50),
        boundary: Math.abs(leftPercent - 50) <= 5
      };
    });

    const type = dimensions.map((dimension) => dimension.selected).join("");
    const averageMargin = dimensions.reduce((sum, dimension) => sum + dimension.margin, 0) / dimensions.length;
    const sideRatio = Math.max(aSideCount, QUESTIONS.length - aSideCount) / QUESTIONS.length;
    const warnings = [];
    if (elapsedMs > 0 && elapsedMs < 90000) warnings.push("本次答题较快");
    if (sideRatio >= 0.82) warnings.push("选择位置较为集中");
    const boundaryCount = dimensions.filter((dimension) => dimension.boundary).length;
    if (boundaryCount) warnings.push(`${boundaryCount} 个维度接近边界`);

    let stabilityLevel = averageMargin >= 15 ? 2 : averageMargin >= 9 ? 1 : 0;
    if (warnings.some((warning) => warning.includes("较快") || warning.includes("位置"))) stabilityLevel = Math.max(0, stabilityLevel - 1);
    const stability = ["较低", "中等", "较稳定"][stabilityLevel];

    return { type, dimensions, totals, stability, stabilityLevel, warnings, elapsedMs };
  }

  function validateQuestionBank() {
    const counts = Object.fromEntries(DIMENSIONS.map((dimension) => [dimension.key, 0]));
    QUESTIONS.forEach((question) => {
      if (!counts.hasOwnProperty(question.d)) throw new Error(`未知维度：${question.d}`);
      if (!question.q || !question.a?.[0] || !question.b?.[0]) throw new Error("题目内容不完整");
      if (question.a[1] === question.b[1]) throw new Error(`题目两侧倾向重复：${question.q}`);
      counts[question.d] += 1;
    });
    if (QUESTIONS.length !== 44 || Object.values(counts).some((count) => count !== 11)) throw new Error("题库必须为 44 道题且每个维度各 11 道");
    return counts;
  }

  function getTypeLabel(type) {
    const names = { E: "外倾", I: "内倾", S: "实感", N: "直觉", T: "思考", F: "情感", J: "判断", P: "感知" };
    return [...type].map((letter) => names[letter]).join(" · ");
  }

  function readProgress(storage) {
    try {
      const progress = JSON.parse(storage.getItem(STORAGE_KEY) || "null");
      if (!progress || progress.version !== VERSION || !Array.isArray(progress.answers)) return null;
      return progress;
    } catch (error) {
      return null;
    }
  }

  function writeProgress(storage, state) {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, answers: state.answers, index: state.index, startedAt: state.startedAt }));
    } catch (error) {
      // 会话存储不可用时仍可完成当前测试。
    }
  }

  function clearProgress(storage) {
    try { storage.removeItem(STORAGE_KEY); } catch (error) { /* 忽略不可用的会话存储。 */ }
  }

  function init() {
    const app = document.querySelector("#mbtiTestApp");
    if (!app) return;
    validateQuestionBank();

    const elements = {
      welcome: app.querySelector("#mbtiWelcome"), quiz: app.querySelector("#mbtiQuiz"), result: app.querySelector("#mbtiResult"),
      start: app.querySelector("#mbtiStart"), resume: app.querySelector("#mbtiResume"), previous: app.querySelector("#mbtiPrevious"), exit: app.querySelector("#mbtiExit"),
      question: app.querySelector("#mbtiQuestion"), options: app.querySelector("#mbtiOptions"), progressText: app.querySelector("#mbtiProgressText"),
      progressPercent: app.querySelector("#mbtiProgressPercent"), progressBar: app.querySelector("#mbtiProgressBar"), progressTrack: app.querySelector(".mbti-progress-track"),
      type: app.querySelector("#mbtiType"), typeLabel: app.querySelector("#mbtiTypeLabel"), summary: app.querySelector("#mbtiSummary"), stability: app.querySelector("#mbtiStability"),
      dimensions: app.querySelector("#mbtiDimensions"), profileTitle: app.querySelector("#mbtiProfileTitle"), strengths: app.querySelector("#mbtiStrengths"),
      challenges: app.querySelector("#mbtiChallenges"), work: app.querySelector("#mbtiWork"), relations: app.querySelector("#mbtiRelations"), growth: app.querySelector("#mbtiGrowth"),
      copy: app.querySelector("#mbtiCopy"), restart: app.querySelector("#mbtiRestart"), copyStatus: app.querySelector("#mbtiCopyStatus")
    };
    const state = { answers: Array(QUESTIONS.length).fill(null), index: 0, startedAt: 0, latestResult: null, advanceTimer: 0 };
    const initialProgress = readProgress(window.sessionStorage);
    if (initialProgress && initialProgress.answers.some((answer) => answer !== null) && initialProgress.answers.some((answer) => answer === null)) elements.resume.hidden = false;

    function show(view) {
      elements.welcome.hidden = view !== "welcome";
      elements.quiz.hidden = view !== "quiz";
      elements.result.hidden = view !== "result";
      window.scrollTo({ top: app.offsetTop, behavior: "smooth" });
    }

    function begin(useSaved) {
      window.clearTimeout(state.advanceTimer);
      const savedProgress = useSaved ? readProgress(window.sessionStorage) : null;
      if (savedProgress) {
        state.answers = QUESTIONS.map((_, index) => Number.isInteger(savedProgress.answers[index]) ? savedProgress.answers[index] : null);
        state.index = Math.min(Math.max(Number(savedProgress.index) || 0, 0), QUESTIONS.length - 1);
        state.startedAt = Number(savedProgress.startedAt) || Date.now();
      } else {
        state.answers = Array(QUESTIONS.length).fill(null);
        state.index = 0;
        state.startedAt = Date.now();
        clearProgress(window.sessionStorage);
      }
      show("quiz");
      renderQuestion();
    }

    function renderQuestion() {
      const question = QUESTIONS[state.index];
      const completed = state.answers.filter(Number.isInteger).length;
      const percent = Math.round((completed / QUESTIONS.length) * 100);
      elements.question.textContent = question.q;
      elements.progressText.textContent = `第 ${state.index + 1} / ${QUESTIONS.length} 题`;
      elements.progressPercent.textContent = `${percent}%`;
      elements.progressBar.style.width = `${Math.max(percent, 2)}%`;
      elements.progressTrack.setAttribute("aria-valuenow", String(completed));
      elements.previous.disabled = state.index === 0;
      elements.options.replaceChildren(...CHOICES.map((choice, choiceIndex) => createOption(question, choice, choiceIndex)));
      window.requestAnimationFrame(() => elements.options.querySelector("input:checked")?.focus() || elements.options.querySelector("input")?.focus());
    }

    function createOption(question, choice, choiceIndex) {
      const label = document.createElement("label");
      label.className = "mbti-option";
      const input = document.createElement("input");
      input.type = "radio";
      input.name = "mbti-answer";
      input.value = String(choiceIndex);
      input.checked = state.answers[state.index] === choiceIndex;
      const shortcut = document.createElement("kbd");
      shortcut.textContent = String(choiceIndex + 1);
      const content = document.createElement("span");
      const heading = document.createElement("strong");
      const description = document.createElement("small");
      heading.textContent = choice.label;
      description.textContent = choiceIndex <= 1 ? question.a[0] : question.b[0];
      content.append(heading, description);
      label.append(input, shortcut, content);
      input.addEventListener("change", () => selectAnswer(choiceIndex));
      return label;
    }

    function selectAnswer(choiceIndex) {
      window.clearTimeout(state.advanceTimer);
      state.answers[state.index] = choiceIndex;
      writeProgress(window.sessionStorage, state);
      elements.options.querySelectorAll("input").forEach((input) => { input.disabled = true; });
      state.advanceTimer = window.setTimeout(() => {
        if (state.index < QUESTIONS.length - 1) {
          state.index += 1;
          writeProgress(window.sessionStorage, state);
          renderQuestion();
        } else {
          renderResult();
        }
      }, 180);
    }

    function renderResult() {
      const elapsedMs = Math.max(0, Date.now() - state.startedAt);
      const result = scoreAnswers(state.answers, elapsedMs);
      const profile = PROFILES[result.type];
      state.latestResult = result;
      clearProgress(window.sessionStorage);
      elements.type.textContent = result.type;
      elements.typeLabel.textContent = getTypeLabel(result.type);
      elements.summary.textContent = profile.summary;
      elements.stability.className = `mbti-stability level-${result.stabilityLevel}`;
      const details = result.warnings.length ? `：${result.warnings.join("、")}` : "：四个维度的倾向相对清晰";
      elements.stability.textContent = `结果稳定度 ${result.stability}${details}`;
      elements.dimensions.replaceChildren(...result.dimensions.map(createDimension));
      elements.profileTitle.textContent = `${result.type} 性格偏好画像`;
      elements.strengths.replaceChildren(...profile.strengths.map(createListItem));
      elements.challenges.replaceChildren(...profile.challenges.map(createListItem));
      elements.work.textContent = profile.work;
      elements.relations.textContent = profile.relations;
      elements.growth.textContent = profile.growth;
      show("result");
      elements.type.focus?.();
    }

    function createDimension(dimension) {
      const item = document.createElement("article");
      item.className = "mbti-dimension";
      const head = document.createElement("div");
      head.className = "mbti-dimension-head";
      const title = document.createElement("strong");
      const status = document.createElement("span");
      title.textContent = dimension.label;
      status.textContent = dimension.boundary ? "边界倾向" : `${dimension.selected} 倾向`;
      head.append(title, status);
      const labels = document.createElement("div");
      labels.className = "mbti-dimension-labels";
      labels.innerHTML = `<span><b>${dimension.left}</b> ${dimension.leftName} ${dimension.leftPercent}%</span><span>${dimension.rightPercent}% ${dimension.rightName} <b>${dimension.right}</b></span>`;
      const track = document.createElement("div");
      track.className = "mbti-dimension-track";
      const fill = document.createElement("span");
      fill.style.width = `${dimension.leftPercent}%`;
      track.append(fill);
      item.append(head, labels, track);
      return item;
    }

    function createListItem(text) {
      const item = document.createElement("li");
      item.textContent = text;
      return item;
    }

    function getCopyText() {
      const result = state.latestResult;
      const lines = [`我的 MBTI 性格偏好类型：${result.type}（${getTypeLabel(result.type)}）`, `结果稳定度：${result.stability}`];
      result.dimensions.forEach((dimension) => lines.push(`${dimension.leftName} ${dimension.leftPercent}% / ${dimension.rightName} ${dimension.rightPercent}%${dimension.boundary ? "（边界倾向）" : ""}`));
      lines.push("结果仅用于自我探索和娱乐参考。");
      return lines.join("\n");
    }

    elements.start.addEventListener("click", () => begin(false));
    elements.resume.addEventListener("click", () => begin(true));
    elements.previous.addEventListener("click", () => { window.clearTimeout(state.advanceTimer); if (state.index > 0) { state.index -= 1; writeProgress(window.sessionStorage, state); renderQuestion(); } });
    elements.exit.addEventListener("click", () => { writeProgress(window.sessionStorage, state); elements.resume.hidden = false; show("welcome"); });
    elements.restart.addEventListener("click", () => { state.latestResult = null; elements.resume.hidden = true; begin(false); });
    elements.copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(getCopyText()); elements.copyStatus.textContent = "结果已复制。"; }
      catch (error) { elements.copyStatus.textContent = "复制失败，请手动选择结果内容。"; }
      elements.copyStatus.hidden = false;
    });
    document.addEventListener("keydown", (event) => {
      if (elements.quiz.hidden || !["1", "2", "3", "4"].includes(event.key)) return;
      const input = elements.options.querySelector(`input[value="${Number(event.key) - 1}"]`);
      if (input && !input.disabled) { input.checked = true; input.dispatchEvent(new Event("change", { bubbles: true })); }
    });
  }

  return { VERSION, QUESTIONS, DIMENSIONS, CHOICES, PROFILES, scoreAnswers, validateQuestionBank, getTypeLabel, init };
});
