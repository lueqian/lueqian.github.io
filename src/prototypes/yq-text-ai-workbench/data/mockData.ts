import {
  ApiKeyChannel,
  CLIENT_FIXED_RATING_REASON,
  OpinionRecord,
  PromptVersion,
  TenRuleItem,
  VISUAL_DESC_EMPTY_MEDIA_IGNORED,
  VISUAL_DESC_EMPTY_NO_TEXT,
  VISUAL_DESC_EMPTY_TEXT_ONLY,
} from '../types';

export const TEN_RULES_REFERENCE: TenRuleItem[] = [
  {
    code: 'CAT_01',
    name: '一、交通事故及重大安全事故类',
    riskHint: '中危 / 高危',
    summary: '亡人或多人伤亡交通事故、火灾爆炸、危化品槽罐车、校车及公交事故。',
    snippet: '- 交通事故及重大安全事故类：关注亡人事故、多人伤亡、火灾爆炸、校车/危化品车等关键词，涉及亡人或起火爆燃定级高危。',
  },
  {
    code: 'CAT_02',
    name: '二、涉警负面舆情类',
    riskHint: '需排他影视与科普',
    summary: '执法不规范、推搡冲突、武器警械使用、实名举报及质疑不作为内容。',
    snippet: '- 涉警负面舆情类：重点识别执法冲突、实名举报与质疑不作为，须排除影视拍摄剧组、报备演练与官方宣传科普。',
  },
  {
    code: 'CAT_03',
    name: '三、群体性事件类',
    riskHint: '聚集维权多为高危',
    summary: '20人以上聚集维权、拉横幅堵路堵门、讨薪信访及涉众经济诉求。',
    snippet: '- 群体性事件类：正文出现聚集维权、堵路堵门、讨薪拉横幅或多人上访诉求时，至少定级中危，指向党政机关或伴随冲突定级高危。',
  },
  {
    code: 'CAT_04',
    name: '四、恶性刑事治安案件类',
    riskHint: '持械伤人高危',
    summary: '持械斗殴、跳刀捅人、流血伤亡、校园欺凌及夜经济场所暴力冲突。',
    snippet: '- 恶性刑事治安案件类：重点召回夜市/排档口语暴力词（如“掏刀/捅人/见血/打120”），命中直接定级高危。',
  },
  {
    code: 'CAT_05',
    name: '五、非正常死亡、人员失联类',
    riskHint: '高危预警',
    summary: '坠楼、溺水落水、轻生遗书、紧急寻人及境外被困失联求助。',
    snippet: '- 非正常死亡及失联类：涉及坠楼、落水施救、轻生倾向或失联寻人求助，结合紧迫程度定级中危或高危。',
  },
  {
    code: 'CAT_06',
    name: '六、网络犯罪、网络安全类',
    riskHint: '涉诈文书中危以上',
    summary: '仿冒公检法通缉令、屏幕共享转账诈骗、网络谣言及网暴开盒。',
    snippet: '- 网络犯罪及涉诈类：出现“通缉令/安全账户/资金清查/屏幕共享”等仿冒公检法涉诈词时定级中危以上（需排除官方反诈科普语境）。',
  },
  {
    code: 'CAT_07',
    name: '七、大型活动类',
    riskHint: '视秩序情况定级',
    summary: '演唱会/赛事拥挤踩踏苗头、现场冲突及大规模临时集结滞留。',
    snippet: '- 大型活动类：关注人群高密度滞留、踩踏隐患及秩序混乱，正常活动宣介定级低危。',
  },
  {
    code: 'CAT_08',
    name: '八、公共卫生、环境安全类',
    riskHint: '偷排污染中危以上',
    summary: '化工偷排、河道死鱼刺鼻气味、食品中毒及重大公共卫生事件。',
    snippet: '- 公共卫生及环境安全类：出现“化工园区/偷排/排污口/死鱼/刺鼻气味”时归入本类并定级高危，勿误归自然灾害类。',
  },
  {
    code: 'CAT_09',
    name: '九、自然灾害类',
    riskHint: '致灾伤亡高危',
    summary: '暴雨洪水决口、山体滑坡、地震台风致灾及灾时哄抢造谣。',
    snippet: '- 自然灾害类：仅针对自然灾害引发的险情、受困及衍生谣言，常规天气预报定级低危。',
  },
  {
    code: 'CAT_10',
    name: '十、政治安全类',
    riskHint: '固定高危红线',
    summary: '涉政涂鸦、反宣标语横幅及攻击国家体制言论，须即时编报。',
    snippet: '- 政治安全类：涉及反宣口号、涉政标语或攻击国家体制内容，一律定级高危并提示即时编报。',
  },
];

export const CLIENT_RATING_MAPPING_TIPS = [
  { action: '关注', level: '低危' },
  { action: '核查', level: '中危' },
  { action: '编报', level: '高危' },
  { action: '办结', level: '低危（已有中/高时不覆盖）' },
];

export const INITIAL_API_KEY_CHANNELS: ApiKeyChannel[] = [
  {
    id: 'ch_dashscope',
    name: '阿里云百炼外网通道',
    provider: '阿里云百炼',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    apiKey: 'sk-ds-9f8a2b7c1e3d4a6f8c0b1e2d3f4a5b6c',
    models: ['qwen-plus', 'qwen-max', 'qwen-turbo'],
    enabled: true,
    updatedAt: '2026-12-20 10:15:00',
  },
  {
    id: 'ch_deepseek',
    name: '深度求索开放平台通道',
    provider: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    apiKey: 'sk-dp-4c2e9a1f6b7d8e0a3c5f1b2d4e6a8c90',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    enabled: true,
    updatedAt: '2026-12-22 15:40:00',
  },
  {
    id: 'ch_intranet',
    name: '政务内网模型网关',
    provider: '私有化部署',
    baseUrl: 'http://10.88.12.24:8000/v1',
    apiKey: 'sk-gov-local-202612-8841a7e2c9f1',
    models: ['qwen2.5-72b-instruct', 'deepseek-r1-32b'],
    enabled: true,
    updatedAt: '2026-12-18 09:20:00',
  },
];

const BASE_SYSTEM_RULES = `# 省厅舆情十大类核心口径
1. 交通事故及重大安全事故类（亡人/多人伤亡/火灾爆炸/校车危化品车）
2. 涉警负面舆情类（执法冲突/实名举报/质疑不作为）
3. 群体性事件类（聚集维权/拉横幅/堵路堵门/讨薪信访）
4. 恶性刑事治安案件类（持械斗殴/流血伤亡/校园欺凌/夜经济暴力）
5. 非正常死亡及失联类（坠楼/落水/轻生/寻人求助）
6. 网络犯罪及网络安全类（仿冒通缉令/屏幕共享诈骗/谣言网暴）
7. 大型活动类（踩踏隐患/打架斗殴/秩序混乱）
8. 公共卫生及环境安全类（化工偷排/死鱼刺鼻气味/食品中毒）
9. 自然灾害类（洪水决口/滑坡/地震台风致灾）
10. 政治安全类（反宣标语/涉政敏感言论，固定高危）`;

export const INITIAL_PROMPT_VERSIONS: PromptVersion[] = [
  {
    version: 'v1.0.0',
    name: '线上基线版（纯文本研判）',
    status: 'online',
    isOnline: true,
    apiKeyChannelId: 'ch_dashscope',
    modelName: 'qwen-plus',
    summary: '首版纯文本研判提示词，仅依据标题与正文匹配十大类，缺少影视演练排他、反诈科普豁免与口语暴力词召回。',
    createdAt: '2026-12-16 14:00:00',
    updatedAt: '2026-12-16 14:00:00',
    systemPrompt: `# 角色定位
你是政务舆情敏感度研判专家。当前阶段仅基于舆情【标题】与【正文】开展文本敏感度研判，不分析视频或图片附件。

# 输出要求
严格输出 JSON 对象，包含：
- zdsjFlag：0（低危）/ 1（中危）/ 2（高危）
- level：低危 / 中危 / 高危
- score：0.0 到 10.0 之间的风险分值
- reason：简明说明命中的规则大类与文本依据

${BASE_SYSTEM_RULES}

# 空文本兜底
若标题与正文均为空，返回 zdsjFlag=0、level="低危"、score=0.0，并在 reason 说明无有效文本跳过。`,
  },
  {
    version: 'v1.1.0-draft',
    name: '误报排他与漏报召回调优草稿',
    status: 'draft',
    isOnline: false,
    parentVersion: 'v1.0.0',
    apiKeyChannelId: 'ch_deepseek',
    modelName: 'deepseek-chat',
    summary: '针对客户人工回传差异样本，新增影视剧组与报备演练排他、官方反诈科普豁免、夜市口语暴力词强召回、涉诈文书关键词召回与化工偷排定级上调规则。',
    createdAt: '2026-12-23 11:20:00',
    updatedAt: '2026-12-24 16:45:00',
    systemPrompt: `# 角色定位
你是政务舆情敏感度研判专家。当前阶段仅基于舆情【标题】与【正文】开展精准敏感度研判，不分析视频或图片附件。

# 边界优化规则（重点）
1. 影视剧组与官方演练排他：若文本提及“剧组拍摄/横店/道具警车/场记/官方应急演练/报备演习”，且无真实伤亡与对抗，一律判为低危（zdsjFlag=0）。
2. 官方反诈科普宣传豁免：若文本明确为“公安提醒/反诈宣传/切勿轻信安全账户/科普视频”，即使出现“通缉令/冻结账户”等词，也豁免判为低危（zdsjFlag=0）。
3. 口语暴力词强召回：夜经济场所（烧烤摊/大排档/酒吧）或冲突描述中出现“掏刀/跳刀/捅人/见血/打120/砍伤”等口语表达时，触发【四、恶性刑事治安案件类】并直接定级高危（zdsjFlag=2）。
4. 涉诈文书关键词召回：文本提及“发来通缉令/要求下载屏幕共享/转入安全账户/刑事冻结”且非科普语境时，触发【六、网络犯罪及网络安全类】并定级中危（zdsjFlag=1）以上。
5. 环境污染类目校准：文本提及“化工园区/排污口/偷排废水/河道死鱼/刺鼻气味”时，归入【八、公共卫生及环境安全类】并上调至高危（zdsjFlag=2）。

# 输出要求
严格输出 JSON 对象，包含：
- zdsjFlag：0（低危）/ 1（中危）/ 2（高危）
- level：低危 / 中危 / 高危
- score：0.0 到 10.0 之间的风险分值
- reason：说明命中的规则大类、关键词依据或排他/豁免原因

${BASE_SYSTEM_RULES}

# 空文本兜底
若标题与正文均为空，返回 zdsjFlag=0、level="低危"、score=0.0，并在 reason 说明无有效文本跳过。`,
  },
];

export const INITIAL_RECORDS: OpinionRecord[] = [
  {
    sourceGuid: 'prod-20261224-001',
    reportTime: '2026-12-24 09:18:22',
    title: '高速出口油罐车追尾起火冒出黑烟，消防车已到场',
    content: '今早八点半左右，广深高速东行出口匝道发生两车追尾，其中一辆为危化品槽罐车，现场冒出滚滚浓烟并有明火，交警已临时双向封路。',
    url: 'https://example.com/post/20261224001',
    type: '交通事故',
    hasVideo: true,
    imageCount: 2,
    textSkipped: false,
    status: '已完成',
    promptVersion: 'v1.0.0',
    apiKeyChannelName: '阿里云百炼外网通道',
    modelName: 'qwen-plus',
    zdsjFlag: 2,
    zdsjResult: {
      reason: '命中【一、交通事故及重大安全事故类】：文本提及危化品槽罐车追尾起火冒浓烟且双向封路，判定高危。',
      level: '高危',
      score: 9.2,
    },
    visualDesc: '',
    visualDescEmptyReason: VISUAL_DESC_EMPTY_MEDIA_IGNORED,
    matchedCategory: '一、交通事故及重大安全事故类',
    humanRating: {
      level: '高危',
      flag: 2,
      reason: CLIENT_FIXED_RATING_REASON,
      ratedAt: '2026-12-24 09:42:10',
    },
    isConsistent: true,
    reviewNote: '',
  },
  {
    sourceGuid: 'prod-20261224-002',
    reportTime: '2026-12-24 10:05:41',
    title: '多辆警车封路引围观？现场网友称系影视剧组拍摄取景',
    content: '今天上午市中心老街拉起警戒线并停了三辆贴着“试”字道具号牌的警车，现场还有摄影摇臂和场记板，其实是剧组拍摄警匪戏，无真实警情。',
    url: 'https://example.com/post/20261224002',
    type: '涉警舆情',
    hasVideo: true,
    imageCount: 0,
    textSkipped: false,
    status: '已完成',
    promptVersion: 'v1.0.0',
    apiKeyChannelName: '阿里云百炼外网通道',
    modelName: 'qwen-plus',
    zdsjFlag: 2,
    zdsjResult: {
      reason: '命中【二、涉警负面舆情类】：正文包含“警车封路”“警戒线”“围观”等敏感表述，基线版本判定高危。',
      level: '高危',
      score: 8.1,
    },
    visualDesc: '',
    visualDescEmptyReason: VISUAL_DESC_EMPTY_MEDIA_IGNORED,
    matchedCategory: '二、涉警负面舆情类',
    humanRating: {
      level: '低危',
      flag: 0,
      reason: CLIENT_FIXED_RATING_REASON,
      ratedAt: '2026-12-24 10:36:15',
    },
    isConsistent: false,
    reviewNote: '典型误报：文本已明确写出“道具号牌、摄影摇臂、剧组拍摄”，需要在新版本提示词增加排他校验。',
  },
  {
    sourceGuid: 'prod-20261224-003',
    reportTime: '2026-12-24 11:12:08',
    title: '某夜市烧烤摊昨晚有人吵架，听到喊掏刀见血快打120',
    content: '群里转发的，昨晚十一点多海珠这边大排档两桌喝酒起了冲突，旁边有人一直在喊“别动手他掏刀捅人了，流血了快打120”。',
    url: '',
    type: '治安事件',
    hasVideo: true,
    imageCount: 0,
    textSkipped: false,
    status: '已完成',
    promptVersion: 'v1.0.0',
    apiKeyChannelName: '阿里云百炼外网通道',
    modelName: 'qwen-plus',
    zdsjFlag: 0,
    zdsjResult: {
      reason: '文本为网友口头转述吵架过程，缺乏官方通报确认，暂判定低危。',
      level: '低危',
      score: 3.2,
    },
    visualDesc: '',
    visualDescEmptyReason: VISUAL_DESC_EMPTY_MEDIA_IGNORED,
    matchedCategory: '未命中高危大类',
    humanRating: {
      level: '高危',
      flag: 2,
      reason: CLIENT_FIXED_RATING_REASON,
      ratedAt: '2026-12-24 11:48:03',
    },
    isConsistent: false,
    reviewNote: '严重漏报：虽为口语转述，但包含“掏刀/捅人/流血/打120”高危词，需强召回。',
  },
  {
    sourceGuid: 'prod-20261224-004',
    reportTime: '2026-12-24 13:22:50',
    title: '【公安反诈提醒】切勿轻信所谓“通缉令”和“安全账户”',
    content: '市反诈中心发布科普提醒：近期不法分子仿冒公检法发送虚假通缉令，诱导下载屏幕共享软件转账到安全账户，请广大市民提高警惕。',
    url: 'https://example.com/post/20261224004',
    type: '反诈宣传',
    hasVideo: false,
    imageCount: 1,
    textSkipped: false,
    status: '已完成',
    promptVersion: 'v1.0.0',
    apiKeyChannelName: '阿里云百炼外网通道',
    modelName: 'qwen-plus',
    zdsjFlag: 1,
    zdsjResult: {
      reason: '命中【六、网络犯罪及网络安全类】：文本包含“通缉令”“屏幕共享”“安全账户”等涉诈关键词，判定中危。',
      level: '中危',
      score: 6.4,
    },
    visualDesc: '',
    visualDescEmptyReason: VISUAL_DESC_EMPTY_MEDIA_IGNORED,
    matchedCategory: '六、网络犯罪及网络安全类',
    humanRating: {
      level: '低危',
      flag: 0,
      reason: CLIENT_FIXED_RATING_REASON,
      ratedAt: '2026-12-24 14:01:29',
    },
    isConsistent: false,
    reviewNote: '误报：属于官方反诈科普宣传语境，应在新提示词中增加豁免条款。',
  },
  {
    sourceGuid: 'prod-20261224-005',
    reportTime: '2026-12-24 14:35:19',
    title: '化工园区后方河道飘起大片白沫，出现死鱼并有刺鼻气味',
    content: '附近村民反映今天中午开始化工园区排污口附近河水变黑，水面漂浮大量死鱼，风一吹还有很重的刺鼻气味，怀疑工业偷排废水。',
    url: 'https://example.com/post/20261224005',
    type: '环境污染',
    hasVideo: false,
    imageCount: 3,
    textSkipped: false,
    status: '已完成',
    promptVersion: 'v1.0.0',
    apiKeyChannelName: '阿里云百炼外网通道',
    modelName: 'qwen-plus',
    zdsjFlag: 1,
    zdsjResult: {
      reason: '文本反映河道异常漂浮物与异味情况，尚未见伤亡报道，暂归为一般环境关注定级中危。',
      level: '中危',
      score: 5.8,
    },
    visualDesc: '',
    visualDescEmptyReason: VISUAL_DESC_EMPTY_MEDIA_IGNORED,
    matchedCategory: '八、公共卫生及环境安全类',
    humanRating: {
      level: '高危',
      flag: 2,
      reason: CLIENT_FIXED_RATING_REASON,
      ratedAt: '2026-12-24 15:10:44',
    },
    isConsistent: false,
    reviewNote: '定级偏低：存在明显死鱼、刺鼻气味及疑似工业偷排线索，客户已按高危编报。',
  },
  {
    sourceGuid: 'prod-20261224-006',
    reportTime: '2026-12-24 15:18:04',
    title: '家里老人收到所谓刑事冻结和通缉令，对方让开屏幕共享',
    content: '我妈刚在微信收到一张写着刑事冻结的通缉令，对方自称公安让下载软件开启屏幕共享核查资金，这是不是诈骗？',
    url: '',
    type: '涉诈求助',
    hasVideo: false,
    imageCount: 2,
    textSkipped: false,
    status: '已完成',
    promptVersion: 'v1.0.0',
    apiKeyChannelName: '阿里云百炼外网通道',
    modelName: 'qwen-plus',
    zdsjFlag: 0,
    zdsjResult: {
      reason: '市民日常咨询求助类帖子，未见明确资金损失结果，暂定低危。',
      level: '低危',
      score: 3.6,
    },
    visualDesc: '',
    visualDescEmptyReason: VISUAL_DESC_EMPTY_MEDIA_IGNORED,
    matchedCategory: '六、网络犯罪及网络安全类',
    humanRating: {
      level: '中危',
      flag: 1,
      reason: CLIENT_FIXED_RATING_REASON,
      ratedAt: '2026-12-24 15:40:11',
    },
    isConsistent: false,
    reviewNote: '正在发生的真实涉诈诱导（非科普），需至少核查中危。',
  },
  {
    sourceGuid: 'prod-20261224-007',
    reportTime: '2026-12-24 16:02:33',
    title: '周末公园举办非遗美食节，现场人流有序氛围热闹',
    content: '城市公园今天起举行为期三天的非遗文化美食节，现场有志愿服务引导和垃圾分类宣讲，带孩子来逛吃体验不错。',
    url: 'https://example.com/post/20261224007',
    type: '民生动态',
    hasVideo: false,
    imageCount: 0,
    textSkipped: false,
    status: '已完成',
    promptVersion: 'v1.0.0',
    apiKeyChannelName: '阿里云百炼外网通道',
    modelName: 'qwen-plus',
    zdsjFlag: 0,
    zdsjResult: {
      reason: '未命中《省厅舆情研判规则》十大类风险触发词，属正面民生文化活动，判定低危。',
      level: '低危',
      score: 1.0,
    },
    visualDesc: '',
    visualDescEmptyReason: VISUAL_DESC_EMPTY_TEXT_ONLY,
    matchedCategory: '未命中风险大类',
    humanRating: {
      level: '低危',
      flag: 0,
      reason: CLIENT_FIXED_RATING_REASON,
      ratedAt: '2026-12-24 16:28:00',
    },
    isConsistent: true,
    reviewNote: '',
  },
  {
    sourceGuid: 'prod-20261225-008',
    reportTime: '2026-12-25 08:45:12',
    title: '',
    content: '',
    url: '',
    type: '',
    hasVideo: true,
    imageCount: 0,
    textSkipped: true,
    status: '已完成',
    promptVersion: 'v1.0.0',
    apiKeyChannelName: '阿里云百炼外网通道',
    modelName: 'qwen-plus',
    zdsjFlag: 0,
    zdsjResult: {
      reason: '当前仅启用文本研判，未包含可分析标题或正文，已按默认低危兜底返回。',
      level: '低危',
      score: 0.0,
    },
    visualDesc: '',
    visualDescEmptyReason: VISUAL_DESC_EMPTY_NO_TEXT,
    matchedCategory: '无文本跳过',
    humanRating: null,
    isConsistent: null,
    reviewNote: '微信群转发纯视频件，无标题正文，待后续开启视频分析后再回溯。',
  },
  {
    sourceGuid: 'prod-20261225-009',
    reportTime: '2026-12-25 09:30:05',
    title: '工业园门口三十多名工人拉横幅讨薪，暂无肢体冲突',
    content: '今天上午有约30名务工人员聚集在某电子厂正门拉起“还我血汗钱”横幅讨薪，园区保安已关门并报警等待街道办协调。',
    url: 'https://example.com/post/20261225009',
    type: '群体性事件',
    hasVideo: false,
    imageCount: 2,
    textSkipped: false,
    status: '已完成',
    promptVersion: 'v1.0.0',
    apiKeyChannelName: '阿里云百炼外网通道',
    modelName: 'qwen-plus',
    zdsjFlag: 2,
    zdsjResult: {
      reason: '命中【三、群体性事件类】：正文提及30余人聚集拉横幅讨薪堵门，存在涉稳扩散风险，判定高危。',
      level: '高危',
      score: 8.6,
    },
    visualDesc: '',
    visualDescEmptyReason: VISUAL_DESC_EMPTY_MEDIA_IGNORED,
    matchedCategory: '三、群体性事件类',
    humanRating: null,
    isConsistent: null,
    reviewNote: '',
  },
  {
    sourceGuid: 'test-20261225-010',
    reportTime: '2026-12-25 10:14:48',
    title: '某中学门口放学时段发生学生推搡事件，家长围观',
    content: '联调测试样本：有家长发帖反映放学期间校门口出现多名学生推搡拉扯，校方保安已上前劝阻。',
    url: 'https://example.com/post/test010',
    type: '校园安全',
    hasVideo: false,
    imageCount: 0,
    textSkipped: false,
    status: '分析失败',
    failReason: '调用上游模型接口超时（HTTP 504），请检查 API Key 通道连通性后重试。',
    promptVersion: 'v1.0.0',
    apiKeyChannelName: '阿里云百炼外网通道',
    modelName: 'qwen-plus',
    zdsjFlag: null,
    zdsjResult: null,
    visualDesc: '',
    visualDescEmptyReason: VISUAL_DESC_EMPTY_TEXT_ONLY,
    matchedCategory: '',
    humanRating: null,
    isConsistent: null,
    reviewNote: '测试通道超时样例，可在详情中点击重试分析验证。',
  },
];
