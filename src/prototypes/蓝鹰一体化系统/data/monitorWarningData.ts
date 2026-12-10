import conflictDisputeImg from '../assets/conflict_dispute.png';
import crowdOnlookersImg from '../assets/crowd_onlookers.png';

export interface MonitorArticleThumbnail {
  type: 'placeholder' | 'photo';
  src?: string;
  label?: string;
}

export interface MonitorSimilarItem {
  id: string;
  title: string;
  author: string;
  platform: string;
  time: string;
}

export interface MonitorArticleStats {
  heat?: number;
  view?: number;
  comment?: number;
  like?: number;
  star?: number;
}

export interface MonitorArticleItem {
  id: string;
  seq: number;
  title: string;
  isHot: boolean;
  extraBadge?: string;
  rating: number;
  ratingText: string;
  author: string;
  authorAvatarType: 'text' | 'gray-user' | 'photo';
  authorAvatarText?: string;
  authorAvatarColor?: string;
  postId: string;
  fansCount?: number;
  location: string;
  platform: '快手app' | '抖音app' | '懂车帝' | '今日头条';
  time: string;
  stats?: MonitorArticleStats;
  aiSummary: string;
  aiAnalysis: string;
  thumbnails: MonitorArticleThumbnail[];
  hasCarouselArrows?: boolean;
  sentimentIndex: number;
  similarCount: number;
  similarItems?: MonitorSimilarItem[];
  dataSource: string;
  aiTags: string[];
  notUploadedVideo: boolean;
  category: string;
  status: 'pending' | 'processing' | 'completed';
  // AI辅助研判弹窗专用字段
  incidentArea: string;
  defaultResponsibilityAreas: string[];
  isOriginal: boolean;
  coverOcrText: string;
  originDetailTags: string[];
  viewCount: number;
  idasLevel: 'P0' | 'P1' | 'P2' | 'P3';
  aiBasisText: string;
}

export const MONITOR_CATEGORY_TABS = [
  { key: 'all', label: '全部', hasAiBadge: true },
  { key: 'ai-discover', label: '主动发现', hasAiBadge: true },
  { key: 'district-report', label: '区县上报', hasAiBadge: false },
  { key: 'key-account', label: '重点账号跟踪', hasAiBadge: true },
  { key: 'special-patrol', label: '专项巡查', hasAiBadge: false },
  { key: 'three-linkage', label: '三情联动', hasAiBadge: false },
  { key: 'police-notice', label: '警种通报', hasAiBadge: false },
  { key: 'data-service', label: '数据服务', hasAiBadge: false },
  { key: 'notice-info', label: '通报信息', hasAiBadge: false },
];

export const MONITOR_AREA_OPTIONS = [
  { label: '洛阳', value: '洛阳' },
  { label: '孟津区', value: '孟津区' },
  { label: '洛宁县', value: '洛宁县' },
  { label: '汝阳县', value: '汝阳县' },
  { label: '涧西区', value: '涧西区' },
  { label: '西工区', value: '西工区' },
  { label: '洛龙区', value: '洛龙区' },
  { label: '伊川县', value: '伊川县' },
];

export const MONITOR_DEPT_UNIT_OPTIONS = [
  { label: '洛阳市局网安支队', value: '洛阳市局网安支队' },
  { label: '孟津区分局网安大队', value: '孟津区分局网安大队' },
  { label: '洛宁县局网安大队', value: '洛宁县局网安大队' },
  { label: '汝阳县局网安大队', value: '汝阳县局网安大队' },
  { label: '涧西区分局网安大队', value: '涧西区分局网安大队' },
  { label: '西工区分局网安大队', value: '西工区分局网安大队' },
  { label: '洛龙区分局网安大队', value: '洛龙区分局网安大队' },
];

export const UNIT_COMMON_COMMANDS = [
  '热搜巡查',
  '网媒跟踪',
  '协调删帖',
  '领导研判',
  '核实情况',
  '通报警种',
  '协调联动',
  '人员落查',
  '信息编报',
];

export const EXEC_UNIT_COMMANDS = [
  '持续监测',
  '线下核实',
  '引导删帖',
  '平台举报',
  '属地认领',
  '事件核报',
  '信息编报',
  '属地落查',
];

export const DISPATCH_MODAL_UNIT_COMMANDS = [
  '置顶热帖',
  '转发扩散',
  '帖文引导',
  '领导研判',
  '热度调控',
  '双通道处置',
  '协调删帖',
  '网媒跟踪',
  '热搜巡查',
  '协调限流',
  '人员落查',
  '信息编报',
  '通报警种',
  '核实情况',
  '指挥室取件',
];

export const DISPATCH_MODAL_EXEC_COMMANDS = [
  '持续监测',
  '平台举报',
  '网信通报',
  '属地认领',
  '落实稳控',
  '引导删帖',
  '线下核实',
  '信息编报',
  '事件核报',
  '属地落查',
];

export const DISPATCH_TEMPLATE_VARS = [
  '单位名称',
  '指令名称',
  '指令类型',
  '处理时限',
];

export const monitorArticlesData: MonitorArticleItem[] = [
  {
    id: 'mw-1',
    seq: 1,
    title: '日复一日的坚守，是无声的勋章',
    isHot: true,
    extraBadge: '多次发声',
    rating: 4.5,
    ratingText: '4.5星',
    author: '1234',
    authorAvatarType: 'gray-user',
    postId: '5887713708',
    location: '洛阳',
    platform: '快手app',
    time: '2026-12-10 15:38:53',
    aiSummary: '洛阳交投下属孟津会盟收费站50余名工人因劳动法权益问题发起集体维权，引发社会关注。',
    aiAnalysis:
      '【风险定性】定性：劳资纠纷及群体性维权舆情，存在激化矛盾、引发负面舆情的重大隐患。 【核心风险要素】：主体：洛阳市交投下属企业（河南交建第一工程有限公司）的50多名工人，身份特殊且人数众多；行为：公开质疑《劳动法》执行缺失，诉求直指企业管理与法律合规性，呈现集体对抗趋势；诉求/指控：指责企业无视劳动法规，侵害劳动者合法权益，挑战性极强。 【舆情发展趋势】：趋势研判：该事件已具备群体性聚集维权的特征，涉及国企背景及百人规模，研判极有可能在[24小时]内发酵为[区域性劳资冲突舆情]，引发[媒体跟进报道及网民对国企用工规范的质疑]。 【关键关注建议】：建议：密切关注事态发展，监测[工人情绪，是否出现线下聚集或过激行为、传播扩散]，防止发展为更大范围舆情风险，须及时介入协调劳资关系。',
    thumbnails: [{ type: 'placeholder' }, { type: 'placeholder' }],
    sentimentIndex: 85.5,
    similarCount: 0,
    similarItems: [],
    dataSource: '主动发现',
    aiTags: ['洛阳', '维权类', '群体性事件'],
    notUploadedVideo: true,
    category: 'ai-discover',
    status: 'pending',
    incidentArea: '洛阳',
    defaultResponsibilityAreas: ['洛阳'],
    isOriginal: true,
    coverOcrText:
      '◎洛阳市连霍高速“孟津会盟收费站洛阳交投洛阳分公司河南交建第一工程有限公司 50多个工人，劳动法何用？劳动法给指定的会盟站',
    originDetailTags: [
      '河南省-洛阳市-孟津区-连霍高速孟津会盟收费站',
      '维权类-劳资维权突发案事件-群体性事件',
    ],
    viewCount: 1,
    idasLevel: 'P0',
    aiBasisText:
      '该帖文涉及国企下属高速公路收费站50余名务工人员集体维权，发布账号存在多次发声记录且诉求直指《劳动法》合规性，属地指向明确、涉众规模较大，极易引发同行业务工群体串联效仿与媒体跟进炒作，综合研判存在较高的线下聚集及舆论外溢风险，需属地立即介入核实处置并稳妥化解劳资矛盾。',
  },
  {
    id: 'mw-2',
    seq: 2,
    title: '#媒体原创 网友称被洛阳一“假地铁口”误导：进去后没有站厅，只看到仓库 地铁方致歉：修建时预留的自然通道，后续会考虑做清晰标注',
    isHot: false,
    rating: 1,
    ratingText: '1星',
    author: '百姓直播',
    authorAvatarType: 'text',
    authorAvatarText: '百',
    authorAvatarColor: '#2563eb',
    postId: '67313287955',
    fansCount: 9048501,
    location: '洛阳',
    platform: '抖音app',
    time: '2026-12-10 14:38:27',
    stats: {
      heat: 1,
      like: 1,
    },
    aiSummary: '网友反映洛阳一“假地铁口”误导行人，地铁方致歉并承诺优化标志。',
    aiAnalysis:
      '经核查，该信息属于常规服务投诉与官方回应，未构成群体性维权或重大舆论风暴，宣传面也未外溢，暂不构成有效敏感舆情。',
    thumbnails: [{ type: 'placeholder' }],
    sentimentIndex: 15.0,
    similarCount: 4,
    similarItems: [
      {
        id: 'sim-2-1',
        title: '洛阳地铁一处未启用出入口引发市民误入，官方回应将增设提示牌',
        author: '洛阳身边事',
        platform: '抖音app',
        time: '2026-12-10 14:15:10',
      },
      {
        id: 'sim-2-2',
        title: '走进洛阳“假地铁口”只有仓库？运营方致歉：系预留通道',
        author: '城市观察员',
        platform: '快手app',
        time: '2026-12-10 13:50:42',
      },
      {
        id: 'sim-2-3',
        title: '网友吐槽地铁预留口标识不清，容易让外地游客走错路',
        author: '河洛微视',
        platform: '今日头条',
        time: '2026-12-10 13:20:08',
      },
      {
        id: 'sim-2-4',
        title: '洛阳地铁回应网友反映出入口标识问题：后续考虑清晰标注',
        author: '中原交通广播',
        platform: '抖音app',
        time: '2026-12-10 12:55:19',
      },
    ],
    dataSource: '主动发现',
    aiTags: ['洛阳'],
    notUploadedVideo: true,
    category: 'ai-discover',
    status: 'pending',
    incidentArea: '洛阳',
    defaultResponsibilityAreas: ['洛阳'],
    isOriginal: true,
    coverOcrText: '网友称被洛阳一“假地铁口”误导：进去后没有站厅，只看到仓库，地铁方回应系修建时预留的自然通道',
    originDetailTags: ['河南省-洛阳市-地铁运营服务', '市政服务类-交通设施标识建议'],
    viewCount: 1,
    idasLevel: 'P3',
    aiBasisText:
      '该信息为本地媒体围绕地铁预留通道标识不清发布的常规民生报道，运营方已及时致歉并承诺优化导引标注，评论区情绪整体理性平和，未发现集体对抗、线下聚集或次生负面炒作苗头，整体传播影响可控，属于低风险常规服务建议类信息。',
  },
  {
    id: 'mw-3',
    seq: 3,
    title: '洛阳永宁有色科技有限公司被指恶意拖欠工资及欠缴社保公积金，引发员工向洛阳市及洛宁县劳动监察部门投诉维权。',
    isHot: true,
    rating: 4,
    ratingText: '4星',
    author: '静静',
    authorAvatarType: 'text',
    authorAvatarText: '静',
    authorAvatarColor: '#7c3aed',
    postId: '1014213856712832',
    fansCount: 200,
    location: '洛阳，洛宁',
    platform: '抖音app',
    time: '2026-12-10 13:32:35',
    stats: {
      heat: 12,
      comment: 4,
      like: 8,
    },
    aiSummary: '洛阳永宁有色科技有限公司被指恶意拖欠工资及欠缴社保公积金，引发员工向洛阳市及洛宁县劳动监察部门投诉维权。',
    aiAnalysis:
      '【风险定性】定性：劳资纠纷类舆情，存在群体性过激及监管失职质疑的重大隐患。 【核心风险要素】：主体：洛阳永宁有色科技有限公司员工，身份为弱势群体劳动者；行为：公开点名企业违法并呼吁各级劳动监察部门履职，呈现集体维权特征；诉求/指控：直指企业长期恶意欠薪、欠缴社保且违法成本为零，隐含对属地监管部门不作为的强烈不满。 【舆情发展趋势】：趋势研判：该事件已具备扩散风险，需属地劳动监察部门及时回应处置。',
    thumbnails: [{ type: 'placeholder' }],
    sentimentIndex: 75.5,
    similarCount: 0,
    similarItems: [],
    dataSource: '主动发现',
    aiTags: ['洛阳', '洛宁', '维权类', '违法犯罪线索'],
    notUploadedVideo: true,
    category: 'ai-discover',
    status: 'pending',
    incidentArea: '洛阳，洛宁',
    defaultResponsibilityAreas: ['洛阳', '洛宁县'],
    isOriginal: true,
    coverOcrText: '洛阳永宁有色科技有限公司恶意拖欠工资及社保公积金，员工向洛阳市及洛宁县劳动监察部门反映诉求',
    originDetailTags: ['河南省-洛阳市-洛宁县-永宁有色科技有限公司', '维权类-劳资欠薪-违法犯罪线索'],
    viewCount: 1,
    idasLevel: 'P1',
    aiBasisText:
      '帖文实名点名洛阳永宁有色科技有限公司长期拖欠工资及社保公积金，并明确喊话市县两级劳动监察部门履职，内容带有较强的对抗性指控与监管质疑导向，易吸引同企业或同类欠薪群体跟帖聚集，存在短期内发酵扩散的风险，建议督促属地及时核查回应。',
  },
  {
    id: 'mw-4',
    seq: 4,
    title: '#国内该出台欠薪处罚法规吗#河南省洛阳市孟津区也是，我在孟津区新区医院干了一年多活，已经4年了，现在还没有拿到工资。',
    isHot: true,
    rating: 4,
    ratingText: '4星',
    author: '百岁传奇',
    authorAvatarType: 'text',
    authorAvatarText: '百',
    authorAvatarColor: '#0f766e',
    postId: '73680500893',
    location: '洛阳',
    platform: '懂车帝',
    time: '2026-12-10 13:24:47',
    aiSummary: '河南洛阳孟津区新区医院被指拖欠员工工资长达四年，引发当事人网络发声维权。',
    aiAnalysis:
      '【风险定性】定性：劳资纠纷/欠薪舆情，存在舆论爆发导致声誉受损及引发类似舆情跟风的重大隐患。 【核心风险要素】：主体：在孟津区新区医院工作的劳动者，身份为弱势群体；行为：通过网络平台公开投诉长达四年的欠薪事实，呈现持续维权态势；诉求/指控：直指医疗机构或相关管理方严重违约，侵害劳动者权益，挑战性较强。 【舆情发展趋势】：趋势研判：该事件已具备“长期欠薪+公立医院背景”特征，舆论易引发二次发酵。',
    thumbnails: [],
    sentimentIndex: 75.5,
    similarCount: 0,
    similarItems: [],
    dataSource: '主动发现',
    aiTags: ['洛阳', '维权类', '突发案事件'],
    notUploadedVideo: true,
    category: 'key-account',
    status: 'pending',
    incidentArea: '洛阳',
    defaultResponsibilityAreas: ['洛阳', '孟津区'],
    isOriginal: true,
    coverOcrText: '河南省洛阳市孟津区新区医院工程务工人员反映被拖欠工资长达四年未结清',
    originDetailTags: ['河南省-洛阳市-孟津区-新区医院', '维权类-欠薪维权-突发案事件'],
    viewCount: 1,
    idasLevel: 'P2',
    aiBasisText:
      '发帖人反映在孟津区新区医院务工被拖欠工资长达四年，借全国性欠薪话题进行属地关联诉求，涉及医疗机构背景具有一定敏感度，但目前仍属个体网络发声阶段，未见多方联动聚集迹象，建议转属地核实欠薪历史成因并做好一对一沟通疏导。',
  },
  {
    id: 'mw-5',
    seq: 5,
    title: '“这种人直接断交！”男子参加朋友的婚礼，看伴娘漂亮，突然抓住她把手里的墨汁全抹在了伴娘的脸上，伴娘被气得坐在地上崩溃大哭，而男子哈哈大笑，说：“婚闹图个乐，不要生气……” “图个乐”三个字，被他手上那副透明手套撕得粉碎。怕墨汁脏了自己的手，提前戴好，端着墨汁藏在身后，站在通道边等人走过来。一个真心觉得“只是闹着玩”的人，...',
    isHot: true,
    rating: 4.5,
    ratingText: '4.5星',
    author: '秃神附体',
    authorAvatarType: 'text',
    authorAvatarText: '秃',
    authorAvatarColor: '#334155',
    postId: '5767912831',
    location: '洛阳，汝阳',
    platform: '今日头条',
    time: '2026-12-10 13:18:00',
    stats: {
      heat: 194,
      view: 193,
      comment: 1,
      like: 0,
      star: 0,
    },
    aiSummary: '河南洛阳一男子在婚礼上恶意将墨汁抹在伴娘脸上并遭抵制，同时提及此前洛阳发生伴娘被婚闹性侵案件，引发公众对低俗婚闹及女性权益保护的强烈愤慨。',
    aiAnalysis:
      '【风险定性】定性：社会伦理热点舆情，存在严重冲击公序良俗及侵害妇女权益的重大隐患。 【核心风险要素】：主体：婚礼参与者（施暴者）及受害者，行为恶劣且具挑衅性；行为：蓄意戴手套泼墨、利用“婚闹”名义实施侮辱，现场无人制止反而哄笑，性质极其恶劣；诉求/指控：舆论直指当地婚习陋规根深蒂固，对女性尊严的践踏及监管缺失。 【舆情发展趋势】：趋势研判：话题极易登上热搜并引发全网声讨，需提前做好正面引导与属地核查。',
    thumbnails: [
      { type: 'photo', src: conflictDisputeImg, label: '现场画面1' },
      { type: 'photo', src: crowdOnlookersImg, label: '现场画面2' },
    ],
    hasCarouselArrows: true,
    sentimentIndex: 85.0,
    similarCount: 0,
    similarItems: [],
    dataSource: '主动发现',
    aiTags: ['洛阳', '汝阳', '其他', '违法犯罪线索'],
    notUploadedVideo: true,
    category: 'special-patrol',
    status: 'pending',
    incidentArea: '洛阳，汝阳',
    defaultResponsibilityAreas: ['洛阳', '汝阳县'],
    isOriginal: true,
    coverOcrText: '婚礼现场男子戴手套将墨汁涂抹在伴娘面部引发伴娘崩溃哭泣与网民强烈谴责',
    originDetailTags: ['河南省-洛阳市-汝阳县-低俗婚闹', '社会热点类-治安隐患-违法犯罪线索'],
    viewCount: 1,
    idasLevel: 'P0',
    aiBasisText:
      '该帖文聚焦男子戴手套向伴娘面部抹墨汁的低俗婚闹事件，画面冲击力强且提及此前同类侵害案件，短期内已产生较高互动量并激起公众对女性权益保护及移风易俗的强烈愤慨，极易登上热搜引发跨区域舆论声讨与地域负面贴标，须第一时间核查涉事人员与属地情况。',
  },
];

// 补充第2页示例数据，用于支持翻页体验（首页严格展示上述5条，无筛选时总计展示74条）
export const monitorExtraPageArticles: MonitorArticleItem[] = [
  {
    id: 'mw-6',
    seq: 6,
    title: '洛阳涧西区某老旧小区供暖管道破裂导致居民楼停暖，物业抢修进度缓慢引发业主抱怨',
    isHot: false,
    rating: 3,
    ratingText: '3星',
    author: '涧西观察',
    authorAvatarType: 'text',
    authorAvatarText: '涧',
    authorAvatarColor: '#2563eb',
    postId: '5887719920',
    fansCount: 4320,
    location: '洛阳，涧西',
    platform: '抖音app',
    time: '2026-12-10 12:15:11',
    stats: { heat: 48, comment: 12, like: 36 },
    aiSummary: '涧西区某小区冬季供暖主管网渗漏抢修中，部分住户反映室内温度较低。',
    aiAnalysis: '【风险定性】民生供暖保障类一般舆情，存在局部聚集投诉可能，建议督促热力及物业加快抢修并公布时间表。',
    thumbnails: [{ type: 'placeholder' }],
    sentimentIndex: 52.0,
    similarCount: 2,
    dataSource: '主动发现',
    aiTags: ['洛阳', '涧西', '民生服务'],
    notUploadedVideo: true,
    category: 'district-report',
    status: 'pending',
    incidentArea: '洛阳',
    defaultResponsibilityAreas: ['洛阳', '涧西区'],
    isOriginal: true,
    coverOcrText: '涧西区某小区供暖管道抢修现场公告',
    originDetailTags: ['河南省-洛阳市-涧西区-民生供暖', '民生服务类-市政抢修'],
    viewCount: 1,
    idasLevel: 'P2',
    aiBasisText:
      '帖文反映冬季供暖管道渗漏抢修进度问题，集中体现小区居民对室温保障的现实关切，若抢修延误可能引发业主群连续吐槽与集中投诉，当前尚属局部民生服务诉求，建议属地督促供暖单位及时通报抢修节点。',
  },
  {
    id: 'mw-7',
    seq: 7,
    title: '洛龙区部分路段早高峰信号灯配时调整后拥堵加剧，车主集中留言建议优化绿波带',
    isHot: false,
    rating: 2.5,
    ratingText: '2.5星',
    author: '河洛车友会',
    authorAvatarType: 'text',
    authorAvatarText: '车',
    authorAvatarColor: '#0284c7',
    postId: '5887724412',
    location: '洛阳，洛龙',
    platform: '今日头条',
    time: '2026-12-10 11:02:40',
    stats: { heat: 31, view: 840, comment: 9, like: 15 },
    aiSummary: '网民反映洛龙区开元大道早高峰路口通行效率下降，建议交管部门动态优化灯控配时。',
    aiAnalysis: '【风险定性】交通出行建议类常规信息，情绪整体理性，交管支队可结合流量研判微调信号周期。',
    thumbnails: [],
    sentimentIndex: 32.5,
    similarCount: 0,
    dataSource: '主动发现',
    aiTags: ['洛阳', '洛龙', '交通出行'],
    notUploadedVideo: true,
    category: 'police-notice',
    status: 'pending',
    incidentArea: '洛阳',
    defaultResponsibilityAreas: ['洛阳', '洛龙区'],
    isOriginal: true,
    coverOcrText: '开元大道早高峰路口通行情况图文反馈',
    originDetailTags: ['河南省-洛阳市-洛龙区-交通管理', '交通类-信号优化建议'],
    viewCount: 1,
    idasLevel: 'P3',
    aiBasisText:
      '内容为本地车主针对早高峰信号灯配时提出的交通出行优化建议，语言表达客观理性，未见激烈情绪宣泄或群体性煽动特征，社会风险极低，可作为常态化交通治理参考意见流转交管部门研判。',
  },
];
