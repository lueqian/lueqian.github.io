import {
  ApprovalItem,
  CommandTemplate,
  DepartmentOption,
  EventItem,
  IntranetAlertRecord,
  MessageItem,
  MessageType,
  NetworkControlConfig,
  PermissionKey,
  RiskLevel,
  RolePreset,
  SimilarCase,
} from './types';

export const PERMISSION_META: {
  key: PermissionKey;
  label: string;
  desc: string;
  isNew?: boolean;
}[] = [
  {
    key: 'eagle:system:PPOIC:intranetAlertNotify',
    label: '内网警情进行线上舆情布控通知权限',
    desc: '允许接收内网指挥中心同步警情的实时消息提醒，并从通知直达开启事件',
    isNew: true,
  },
  {
    key: 'eagle:system:PPOIC:intranetAlertList',
    label: '内网警情列表权限',
    desc: '允许在总览右上角查看「警情同步」入口，查看近7天内网警情及开启状态并补开事件',
    isNew: true,
  },
  {
    key: 'eagle:system:PPOIC:canApprove',
    label: '警舆同处审批权限',
    desc: '显示「审批中心」入口并允许执行通过/驳回审批操作',
  },
  {
    key: 'eagle:system:PPOIC:canCreateEvent',
    label: '手工新建警舆事件权限',
    desc: '显示「新建事件」红色按钮（不影响通过内网警情协同开启事件）',
  },
  {
    key: 'eagle:system:PPOIC:canExport',
    label: '事件列表导出权限',
    desc: '显示「导出 Excel」按钮并允许导出列表台账',
  },
];

export const DEPARTMENT_OPTIONS: DepartmentOption[] = [
  { value: 'wazd', label: '网安支队', group: '市局直属' },
  { value: 'zhzx', label: '市局指挥中心', group: '市局直属' },
  { value: 'qzzx', label: '情指中心', group: '市局直属' },
  { value: 'xwxc', label: '新闻宣传处', group: '市局直属' },
  { value: '清江浦区', label: '清江浦区分局', group: '区县分局' },
  { value: '淮安区', label: '淮安区分局', group: '区县分局' },
  { value: '淮阴区', label: '淮阴区分局', group: '区县分局' },
  { value: '洪泽区', label: '洪泽区分局', group: '区县分局' },
  { value: '涟水县', label: '涟水县公安局', group: '区县分局' },
  { value: '生态文旅区', label: '生态文旅区分局', group: '区县分局' },
  { value: '金湖县', label: '金湖县公安局', group: '区县分局' },
  { value: '盱眙县', label: '盱眙县公安局', group: '区县分局' },
  { value: '经开区', label: '经开区分局', group: '区县分局' },
];

export const DEPT_LABEL_MAP: Record<string, string> = DEPARTMENT_OPTIONS.reduce(
  (acc, item) => {
    acc[item.value] = item.label;
    return acc;
  },
  {} as Record<string, string>
);

export const DISTRICT_OPTIONS = DEPARTMENT_OPTIONS.filter((d) => d.group === '区县分局').map((d) => ({
  label: d.value,
  value: d.value,
}));

export const OPINION_TYPE_TREE = [
  {
    label: '社会安全',
    value: '社会安全',
    children: [
      { label: '群体性事件', value: '群体性事件' },
      { label: '劳资纠纷', value: '劳资纠纷' },
      { label: '校园安全', value: '校园安全' },
    ],
  },
  {
    label: '涉警涉政',
    value: '涉警涉政',
    children: [
      { label: '涉警负面', value: '涉警负面' },
      { label: '执法争议', value: '执法争议' },
    ],
  },
  {
    label: '公共治理',
    value: '公共治理',
    children: [
      { label: '公共卫生', value: '公共卫生' },
      { label: '网络谣言', value: '网络谣言' },
      { label: '交通出行', value: '交通出行' },
      { label: '生态环保', value: '生态环保' },
    ],
  },
];

export const RISK_LEVEL_OPTIONS: { label: RiskLevel; value: RiskLevel }[] = [
  { label: '红色', value: '红色' },
  { label: '橙色', value: '橙色' },
  { label: '黄色', value: '黄色' },
  { label: '蓝色', value: '蓝色' },
];

export const SITE_SOURCE_OPTIONS = [
  '抖音',
  '微博',
  '小红书',
  '今日头条',
  '快手',
  '微信公众号',
  '本地论坛',
];

export const XZQH_MAP: Record<string, string> = {
  '320800': '淮安市',
  '320803': '淮安市淮安区',
  '320804': '淮安市淮阴区',
  '320812': '淮安市清江浦区',
  '320813': '淮安市洪泽区',
  '320826': '淮安市涟水县',
  '320830': '淮安市盱眙县',
  '320831': '淮安市金湖县',
  '320899': '淮安市生态文旅区',
};

export function formatTimestamp(ts?: number): string {
  if (!ts) return '--';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '--';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export const ROLE_PRESETS: RolePreset[] = [
  {
    id: 'role-wazd',
    name: '陈志远（网安值班员）',
    roleName: '网安支队 · 值班民警',
    deptCode: 'wazd',
    deptName: '网安支队',
    description: '拥有内网警情通知与列表全量权限，可接收派单提醒并协同多部门开启布控。',
    permissions: {
      'eagle:system:PPOIC:intranetAlertNotify': true,
      'eagle:system:PPOIC:intranetAlertList': true,
      'eagle:system:PPOIC:canApprove': true,
      'eagle:system:PPOIC:canCreateEvent': true,
      'eagle:system:PPOIC:canExport': true,
    },
  },
  {
    id: 'role-zhzx',
    name: '周文博（指挥长）',
    roleName: '市局指挥中心 · 指挥长',
    deptCode: 'zhzx',
    deptName: '市局指挥中心',
    description: '关闭实时通知打扰，保留内网警情列表查漏与审批权限，可查看所有含指挥中心的协办事件。',
    permissions: {
      'eagle:system:PPOIC:intranetAlertNotify': false,
      'eagle:system:PPOIC:intranetAlertList': true,
      'eagle:system:PPOIC:canApprove': true,
      'eagle:system:PPOIC:canCreateEvent': false,
      'eagle:system:PPOIC:canExport': true,
    },
  },
  {
    id: 'role-qjp',
    name: '李明辉（清江浦网安）',
    roleName: '清江浦分局 · 处置民警',
    deptCode: '清江浦区',
    deptName: '清江浦区分局',
    description: '无内网派单权限，仅可在列表中查看可见部门包含「清江浦区分局」的事件并开展处置。',
    permissions: {
      'eagle:system:PPOIC:intranetAlertNotify': false,
      'eagle:system:PPOIC:intranetAlertList': false,
      'eagle:system:PPOIC:canApprove': false,
      'eagle:system:PPOIC:canCreateEvent': false,
      'eagle:system:PPOIC:canExport': true,
    },
  },
  {
    id: 'role-jh',
    name: '孙浩然（金湖网安）',
    roleName: '金湖县局 · 处置民警',
    deptCode: '金湖县',
    deptName: '金湖县公安局',
    description: '用于验证多部门隔离：未勾选「金湖县公安局」的事件在本账号列表中完全不可见。',
    permissions: {
      'eagle:system:PPOIC:intranetAlertNotify': false,
      'eagle:system:PPOIC:intranetAlertList': false,
      'eagle:system:PPOIC:canApprove': false,
      'eagle:system:PPOIC:canCreateEvent': false,
      'eagle:system:PPOIC:canExport': true,
    },
  },
];

export const MESSAGE_TYPE_CONFIG: Record<
  MessageType,
  {
    label: string;
    autoDialog: boolean;
    hasSound: boolean;
    notification: 'jytc' | 'timeout' | 'schedule' | 'default';
  }
> = {
  JYTC_INTRANET_ALERT: {
    label: '内网警情协同提醒',
    autoDialog: true,
    hasSound: true,
    notification: 'jytc',
  },
  JYTC_REPORT_AUDIT: {
    label: '警舆同处审批消息',
    autoDialog: true,
    hasSound: true,
    notification: 'jytc',
  },
  JYTC_KEY_SOURCE_POST: {
    label: '重点源新帖提醒',
    autoDialog: false,
    hasSound: false,
    notification: 'default',
  },
  EXECUTE_LOG_TIMEOUT: {
    label: '指令到期提醒',
    autoDialog: true,
    hasSound: true,
    notification: 'timeout',
  },
  SCHEDULE_NOTICE: {
    label: '值班排班通知',
    autoDialog: true,
    hasSound: false,
    notification: 'schedule',
  },
  EXECUTE_LOG: {
    label: '待办处置指令',
    autoDialog: true,
    hasSound: true,
    notification: 'default',
  },
};

export const INITIAL_INTRANET_ALERTS: IntranetAlertRecord[] = [
  {
    ZLDBH: '202612180942184021ab19',
    XZQH: '320812',
    SJDBH: '2026121809401200000',
    CJDBH: '2026121809421800000000',
    ZLXDSJ: 1797558138000,
    SCBJSJ: 1797558012000,
    BJR: '张女士（商户代表）',
    LXDH: '13952384106',
    SFDZ: '淮安市清江浦区翔宇大道万达广场北广场1号门',
    SJXQ: '2026年12月18日09时40分，群众报警称：清江浦区万达广场北广场聚集约40余名餐饮商户，因供暖改造及物业费用分摊问题发生争执并拉扯条幅，现场有多名围观群众举手机拍摄视频并在抖音直播。',
    GXDWDM: 'wazd',
    GXDWMC: '网安支队',
    AYDM: '110205',
    AYMC: '群体聚集纠纷求助',
    JJYXM: 'Ds王磊',
    CJYXM: '陈志强（清江浦派出所）',
    CJCS: '辖区派出所6名警力已到场拉设警戒带并劝离围观人员，已口头制止直播行为，正引导商户代表至物业办公室协商；因现场视频已上传短视频平台，请网安支队协同开展线上舆情布控。',
    GXSJC: 1797558610000,
    coDisposeStatus: 'PENDING',
  },
  {
    ZLDBH: '202612180855091192ef08',
    XZQH: '320803',
    SJDBH: '2026121808514000000',
    CJDBH: '2026121808550900000000',
    ZLXDSJ: 1797555309000,
    SCBJSJ: 1797555100000,
    BJR: '刘先生',
    LXDH: '13852319920',
    SFDZ: '淮安市淮安区楚州大道实验小学东门斑马线处',
    SJXQ: '2026年12月18日08时51分，报警人称：淮安区实验小学东门护学岗路段发生一起电动自行车与网约车刮擦事故，双方车主情绪激动引发家长围观，已有自媒体账号在本地群内发布“校门口发生恶性撞人”不实消息。',
    GXDWDM: 'wazd',
    GXDWMC: '网安支队',
    AYDM: '130108',
    AYMC: '涉校交通纠纷及谣言风险',
    JJYXM: 'Ds贾涛',
    CJYXM: '赵建军（交警二大队）',
    CJCS: '交警已到场固定现场痕迹并带离涉事车辆，确认无人员受伤；请网安支队协助排查校门口不实碰撞谣言扩散链条。',
    GXSJC: 1797555920000,
    coDisposeStatus: 'PENDING',
  },
  {
    ZLDBH: '20261217185224491024cd230',
    XZQH: '320800',
    SJDBH: '20261217185107200000',
    CJDBH: '202612171852244000000000',
    ZLXDSJ: 1797504744491,
    SCBJSJ: 1797504667214,
    BJR: '未提供',
    LXDH: '81330110',
    SFDZ: '淮安市生态文旅区玉兰路吾悦广场',
    SJXQ: '2026年12月17日18时51分，未提供报警称：淮安市生态文旅区玉兰路吾悦广场，商场外围出现人员异常聚集并伴随网络转发情况，请求联动核查。',
    GXDWDM: 'wazd',
    GXDWMC: '网安支队',
    AYDM: '230199',
    AYMC: '其他日常生活求助',
    JJYXM: 'Ds贾涛',
    CJYXM: 'Ds贾涛',
    CJCS: '',
    GXSJC: 1797504743764,
    coDisposeStatus: 'PENDING',
  },
  {
    ZLDBH: '202612171420183310bc41',
    XZQH: '320813',
    SJDBH: '2026121714180200000',
    CJDBH: '2026121714201800000000',
    ZLXDSJ: 1797488418000,
    SCBJSJ: 1797488282000,
    BJR: '吴女士',
    LXDH: '15952340087',
    SFDZ: '淮安市洪泽区东九道湖畔新城三期配电房旁',
    SJXQ: '2026年12月17日14时18分，群众报警称：洪泽区湖畔新城三期因供电线路抢修连续停电超过6小时，80余名业主在小区南门聚集讨说法，部分业主在小红书和微信业主群号召集体前往街道办。',
    GXDWDM: 'wazd',
    GXDWMC: '网安支队',
    AYDM: '110412',
    AYMC: '民生诉求聚集警情',
    JJYXM: 'Ds林晓',
    CJYXM: '周立强（高良涧派出所）',
    CJCS: '社区民警联合供电抢修队已进驻现场说明抢修预计17时恢复，当前聚集情绪逐步平缓，建议线上持续监测小区关键词防止二次炒作。',
    GXSJC: 1797489600000,
    coDisposeStatus: 'PENDING',
  },
  {
    ZLDBH: '202612161015338840aa72',
    XZQH: '320826',
    SJDBH: '2026121610120500000',
    CJDBH: '2026121610153300000000',
    ZLXDSJ: 1797387333000,
    SCBJSJ: 1797387125000,
    BJR: '高先生',
    LXDH: '13770382219',
    SFDZ: '淮安市涟水县常青西路农贸市场南门',
    SJXQ: '2026年12月16日10时12分，报警称涟水县农贸市场周边因摊位占道整治产生执法争执，现场围观人员拍摄执法片段并配文“粗暴执法”在抖音快速传播。',
    GXDWDM: 'wazd',
    GXDWMC: '网安支队',
    AYDM: '120304',
    AYMC: '涉警执法争议警情',
    JJYXM: 'Ds王磊',
    CJYXM: '徐海峰（涟城派出所）',
    CJCS: '督察及法制部门已调取全程执法记录仪画面固定证据，现场人员已劝离，请网安支队跟进核查传播源头并协同处置。',
    GXSJC: 1797390900000,
    coDisposeStatus: 'OPENED',
    eventId: 'evt-102',
    openedBy: '陈志远（网安值班员）',
    openedAt: '2026-12-16 10:28:15',
    openedVisibleDepts: ['wazd', 'zhzx', '涟水县'],
  },
];

function matchDistrictFromAlert(alert: IntranetAlertRecord): string {
  const text = `${alert.SFDZ} ${alert.SJXQ}`;
  const found = DEPARTMENT_OPTIONS.find(
    (d) => d.group === '区县分局' && text.includes(d.value.replace('区', '').replace('县', ''))
  );
  if (found) return found.value;
  if (alert.XZQH === '320812') return '清江浦区';
  if (alert.XZQH === '320803') return '淮安区';
  if (alert.XZQH === '320804') return '淮阴区';
  if (alert.XZQH === '320813') return '洪泽区';
  if (alert.XZQH === '320826') return '涟水县';
  if (alert.XZQH === '320831') return '金湖县';
  if (alert.XZQH === '320830') return '盱眙县';
  return '生态文旅区';
}

export function buildAiDesignFromIntranetAlert(alert: IntranetAlertRecord): {
  suggestedTitle: string;
  suggestedSummary: string;
  matchedDistrict: string;
  defaultVisibleDepts: string[];
  suggestedOpinionType: string[];
  suggestedRiskLevel: RiskLevel;
  networkConfig: NetworkControlConfig;
  aiJudgement: {
    riskLevelSuggestion: RiskLevel;
    summary: string;
    keyObservations: string[];
    sceneDescription: string;
  };
  similarCases: SimilarCase[];
} {
  const matchedDistrict = matchDistrictFromAlert(alert);
  const cityName = XZQH_MAP[alert.XZQH] || '淮安市';

  // 从 SFDZ、SJXQ、AYMC、CJCS 提取核心地标和风险实体词
  const placeMatch = alert.SFDZ.match(/(万达广场|吾悦广场|实验小学|湖畔新城|农贸市场|玉兰路|楚州大道|翔宇大道)/);
  const placeToken = placeMatch ? placeMatch[1] : alert.SFDZ.replace(/淮安市[^区县]*[区县]/, '').slice(0, 10);

  let coreTopicTokens = '聚集|维权|冲突|围观';
  let opinionType = ['社会安全', '群体性事件'];
  let riskLevel: RiskLevel = '橙色';

  if (alert.SJXQ.includes('校') || alert.AYMC.includes('校')) {
    coreTopicTokens = '小学|校门口|撞人|事故|家长';
    opinionType = ['公共治理', '网络谣言'];
    riskLevel = '红色';
  } else if (alert.SJXQ.includes('停电') || alert.SJXQ.includes('物业') || alert.SJXQ.includes('商户')) {
    coreTopicTokens = '停电|物业|聚集|讨说法|维权';
    opinionType = ['社会安全', '群体性事件'];
    riskLevel = '红色';
  } else if (alert.SJXQ.includes('执法') || alert.AYMC.includes('涉警')) {
    coreTopicTokens = '执法|民警|城管|推搡|真相';
    opinionType = ['涉警涉政', '涉警负面'];
    riskLevel = '红色';
  } else if (alert.SJXQ.includes('聚集') || alert.AYMC.includes('求助')) {
    coreTopicTokens = '聚集|围观|现场视频|求助|纠纷';
    opinionType = ['社会安全', '群体性事件'];
    riskLevel = '橙色';
  }

  const keywordLogic = `(${matchedDistrict}|${placeToken}) AND (${coreTopicTokens})`;
  const excludeWords = '广告、促销、打折、房产租售、招聘信息、测试工单';

  const shortPlace = placeToken || matchedDistrict;
  const suggestedTitle = `${cityName.slice(0, 3)}${matchedDistrict}${shortPlace}${alert.AYMC.replace('其他', '')}涉稳舆情协同处置`;
  const suggestedSummary = `${alert.SJXQ}${alert.CJCS ? `\n【现场处警措施】${alert.CJCS}` : ''}`;

  return {
    suggestedTitle,
    suggestedSummary,
    matchedDistrict,
    defaultVisibleDepts: Array.from(new Set(['wazd', 'zhzx', matchedDistrict])),
    suggestedOpinionType: opinionType,
    suggestedRiskLevel: riskLevel,
    networkConfig: {
      keywords: keywordLogic,
      priorityPlaces: `江苏省/${cityName.slice(0, 3)}/${matchedDistrict}`,
      excludeWords,
      siteTypes: ['抖音', '微博', '小红书', '今日头条', '快手'],
      matchMode: ['标题', '正文', 'OCR图文识别', '视频语音转写'],
      sentiment: ['负面', '中性'],
      itemType: ['原帖', '转发', '评论'],
      aiSourceFields: ['事发地址(SFDZ)', '事件内容(SJXQ)', '案由名称(AYMC)', '处警措施(CJCS)', '行政区划(XZQH)'],
    },
    aiJudgement: {
      riskLevelSuggestion: riskLevel,
      sceneDescription: `接内网指挥中心（指令单 ${alert.ZLDBH.slice(-8)}）通报：事发地位于${alert.SFDZ}，案由为「${alert.AYMC}」，接警员${alert.JJYXM}、处警员${alert.CJYXM}。${alert.CJCS ? '现场已开展先期处置。' : '暂未反馈现场处警措施，需持续核查现场态势。'}`,
      summary: `AI 综合分析内网警情全要素认为：事发地属商业密集或民生敏感区域，存在现场围观人员拍摄短视频及群聊二次加工传播风险，建议立即启动「${matchedDistrict} + ${shortPlace}」定向关键词布控，并同步授权市局指挥中心与${matchedDistrict}分局协同处置。`,
      keyObservations: [
        `重点排查事发地「${placeToken}」周边 3 公里内抖音同城热榜与直播切片。`,
        `核查「${alert.AYMC}」是否存在情绪化夸大标题或不实伤亡/冲突谣言。`,
        alert.CJCS
          ? '结合处警措施跟进最新协商进展，适时由宣传部门准备权威情况通报。'
          : '当前警情处警措施字段暂空，建议立即联系处警单位补充现场反馈。',
      ],
    },
    similarCases: [
      {
        id: 'sim-1',
        title: `2025年11月${matchedDistrict}商圈商户物业纠纷聚集舆情处置`,
        similarity: 92,
        occurTime: '2025-11-14 15:20',
        dutyArea: matchedDistrict,
        riskPoints: '商户现场拍摄维权视频易引发同城账号搬运剪辑，评论区易出现“强拆”“暴力清场”等次生谣言。',
        controlKeyPoints: '接报30分钟内对商圈地标词+纠纷词上线全网预警，第一时间联系辖区派出所固定现场事实并协同网评引导。',
      },
      {
        id: 'sim-2',
        title: '市区学校门口交通刮擦引发不实撞人谣言处置案例',
        similarity: 84,
        occurTime: '2026-01-09 08:35',
        dutyArea: '淮安区',
        riskPoints: '家长微信群断章取义传播现场照片，短时间内形成恐慌性转发。',
        controlKeyPoints: '快速定位两群扩散源头群组，通过交警官方声明与群内辟谣图文实现2小时内降温平息。',
      },
    ],
  };
}

export const INITIAL_EVENTS: EventItem[] = [
  {
    id: 'evt-101',
    title: '淮安市清江浦区万达广场商户聚集维权网络传播',
    summary:
      '商圈内部部分商户因租金及物业费分摊产生争议，约30余名商户在广场聚集表达诉求。辖区派出所已出警维持秩序，部分现场视频已在抖音及微博扩散，需同步开展网上监测与两群管控。',
    opinionType: ['社会安全', '群体性事件'],
    opinionTypeLabel: '群体性事件',
    dutyArea: '清江浦区',
    visibleDeptCodes: ['wazd', 'zhzx', '清江浦区'],
    riskLevel: '红色',
    occurTime: '2026-12-18 09:00:00',
    reportTime: '2026-12-18 09:12:00',
    reporter: '张伟（清江浦网安）',
    address: '淮安市清江浦区翔宇大道万达广场北广场',
    sourceType: 'APP',
    volume: 112400,
    spreadRate24: 42.5,
    originalCount: 386,
    commentCount: 4210,
    trend: '急速扩散',
    growthRatePerHour: 42.3,
    predict4hTotal: 198500,
    predictionReasoning: '过去2小时抖音同城热点视频新增转发1.8万次，衍生话题已进入城市热榜前十，预计未来4小时仍将高速发酵。',
    trendSeries: [18, 22, 29, 41, 63, 88],
    status: 'processing',
    sceneFiles: [
      {
        id: 'f-101-v1',
        name: '万达北广场现场执勤回传视频.mp4',
        type: 'video',
        sizeText: '14.6 MB',
        sceneTag: '城市广场现场',
        toneText: '视频 · 00:48',
        accentColor: '#1d4ed8',
      },
      {
        id: 'f-101-i1',
        name: '现场警戒线布置照片.jpg',
        type: 'image',
        sizeText: '2.1 MB',
        sceneTag: '警戒隔离',
        toneText: '现场图片',
        labels: ['人群聚集', '警力到位'],
        accentColor: '#0369a1',
      },
      {
        id: 'f-101-i2',
        name: '商户代表协商现场.jpg',
        type: 'image',
        sizeText: '1.8 MB',
        sceneTag: '协商处置',
        toneText: '现场图片',
        labels: ['秩序平稳'],
        accentColor: '#0f766e',
      },
    ],
    networkConfig: {
      keywords: '(清江浦|万达广场) AND (聚集|商户|维权|物业)',
      priorityPlaces: '江苏省/淮安市/清江浦区',
      excludeWords: '促销、周年庆、品牌开业',
      siteTypes: ['抖音', '微博', '小红书', '今日头条', '快手'],
      matchMode: ['标题', '正文', 'OCR图文识别'],
      sentiment: ['负面', '中性'],
      itemType: ['原帖', '转发', '评论'],
    },
    aiJudgement: {
      riskLevelSuggestion: '红色',
      sceneDescription: '现场约30余人集中停留，已拉设警戒隔离，部分人员持手机拍摄短视频上传社交平台。',
      summary: '事件涉商圈商户切身利益且处于城市核心商圈，视频画面冲击感强，极易引发同城自媒体二次剪辑放大，建议立即启动全网预警与重点源账号追踪。',
      keyObservations: [
        '关注抖音账号「淮安热点追踪」连续发布的现场剪辑视频。',
        '防范评论区出现“保安打人”等衍生谣言传播。',
        '密切跟踪微信商户维权群动向，防止线下跨区联动聚集。',
      ],
    },
    auditLogs: [
      {
        id: 'al-101-1',
        status: 'APPROVED',
        reporter: '张伟',
        reportDept: '清江浦区分局',
        reportTime: '2026-12-18 09:12:00',
        auditor: '陈志远',
        auditTime: '2026-12-18 09:18:22',
        comment: '情况属实且视频热度攀升较快，同意启动警舆同处并抄送指挥中心协同督办。',
        notifyDept: '清江浦区分局',
        notifyRole: '值班处置岗',
      },
    ],
    networkArticles: [
      {
        id: 'art-101-1',
        title: '清江浦万达广场商户集体维权，现场来了不少警察维持秩序！',
        content: '今天上午路过万达北广场看到好多商户拉横幅，听说是因为物业费涨价一直谈不拢，大家快来看看现场视频。',
        authorName: '淮安热点追踪',
        authorId: 'dy_992817',
        siteName: '抖音',
        publishTime: '2026-12-18 09:32:10',
        url: 'https://www.douyin.com/video/74492018273',
        sentiment: '负面',
        riskLevel: '红色',
        repostCount: 1420,
        commentCount: 892,
        disposed: true,
      },
      {
        id: 'art-101-2',
        title: '实拍万达商业街协商现场，商户诉求何时能解决？',
        content: '已经持续一个多小时了，希望有关部门能公平公正处理，保障小商户合法权益。',
        authorName: '苏北民生眼',
        authorId: 'wb_550192',
        siteName: '微博',
        publishTime: '2026-12-18 10:05:44',
        url: 'https://weibo.com/550192/P4x9Lm10Q',
        sentiment: '负面',
        riskLevel: '橙色',
        repostCount: 386,
        commentCount: 214,
        disposed: false,
      },
      {
        id: 'art-101-3',
        title: '听说万达广场商户跟物业起冲突有人受伤？求核实',
        content: '朋友群里发了个短视频看着挺吓人的，不知道是不是真的，大家先别过去凑热闹。',
        authorName: '清江浦生活圈',
        authorId: 'xhs_331902',
        siteName: '小红书',
        publishTime: '2026-12-18 10:28:03',
        url: 'https://www.xiaohongshu.com/explore/674a901b',
        sentiment: '负面',
        riskLevel: '红色',
        repostCount: 219,
        commentCount: 165,
        disposed: false,
      },
    ],
    sceneCommands: [
      {
        id: 'sc-101-1',
        templateId: 'tpl-1',
        name: '商圈聚集现场稳控指引',
        requirement: '请辖区出警单位迅速隔离聚集核心区域，劝离围观及直播人员，配合协调物业与商户代表进室内开展对话。',
        checklist: [
          { id: 'ck-1', text: '部署警力在商场各出入口把守，防止人员继续涌入', checked: true },
          { id: 'ck-2', text: '开设警戒线隔离主要区域并保留现场执法记录', checked: true },
          { id: 'ck-3', text: '对现场举手机直播人员进行法治告知与劝阻', checked: false },
        ],
        receiverDept: '清江浦区分局',
        receiverUser: '李明辉',
        signTimeoutHours: 2,
        status: '已签收',
        issuedTime: '2026-12-18 09:20:00',
        signedTime: '2026-12-18 09:24:11',
        feedbacks: [
          {
            id: 'fb-1',
            author: '李明辉（清江浦区分局）',
            time: '2026-12-18 09:50:30',
            content: '已按清单完成北广场警戒带布置，5名商户代表已引导至3楼会议室由街道及市场监管部门共同调解，外围围观群众已基本散去。',
          },
        ],
      },
    ],
    personSources: [
      {
        userId: 'dy_992817',
        userName: '淮安热点追踪',
        siteName: '抖音',
        postCnt: 412,
        fansCount: 68400,
        riskTag: '高频搬运现场视频',
        homeUrl: 'https://www.douyin.com/user/dy_992817',
        posts: [
          {
            id: 'kp-101-1',
            title: '最新现场！清江浦万达广场商户聚集事件持续追踪',
            content: '刚刚收到的二号门补充画面，听说下午还有更多商户要过来声援，持续关注后续进展。',
            publishTime: '2026-12-18 10:42:00',
            siteName: '抖音',
            url: 'https://www.douyin.com/video/74492881204',
            interactCount: 3420,
            disposed: false,
          },
          {
            id: 'kp-101-2',
            title: '清江浦万达广场商户集体维权，现场来了不少警察维持秩序！',
            content: '上午9点实拍，现场围了不少人。',
            publishTime: '2026-12-18 09:32:10',
            siteName: '抖音',
            url: 'https://www.douyin.com/video/74492018273',
            interactCount: 2312,
            disposed: true,
          },
        ],
      },
      {
        userId: 'wb_550192',
        userName: '苏北民生眼',
        siteName: '微博',
        postCnt: 185,
        fansCount: 21500,
        riskTag: '本地民生大V',
        homeUrl: 'https://weibo.com/u/550192',
        posts: [
          {
            id: 'kp-101-3',
            title: '实拍万达商业街协商现场，商户诉求何时能解决？',
            content: '商业租赁合同履行争议应当依法调解，避免影响周边交通秩序。',
            publishTime: '2026-12-18 10:05:44',
            siteName: '微博',
            url: 'https://weibo.com/550192/P4x9Lm10Q',
            interactCount: 600,
            disposed: false,
          },
        ],
      },
    ],
    onlineDisposals: [
      {
        id: 'od-101-1',
        title: '清江浦万达广场商户集体维权，现场来了不少警察维持秩序！',
        content: '今天上午路过万达北广场看到好多商户拉横幅，听说是因为物业费涨价一直谈不拢。',
        authorName: '淮安热点追踪',
        authorId: 'dy_992817',
        siteName: '抖音',
        publishTime: '2026-12-18 09:32:10',
        url: 'https://www.douyin.com/video/74492018273',
        status: 'DISPATCHED',
        commands: [
          {
            id: 'cmd-1',
            commandName: '属地核查与平台降热',
            content: '请清江浦区分局核实视频内“冲突受伤”传言，并联系抖音平台对不实拼接画面做限流处理。',
            receiverDept: '清江浦区分局',
            receiverUser: '李明辉',
            dispatchTime: '2026-12-18 09:40:00',
            status: '执行中',
          },
        ],
      },
      {
        id: 'od-101-2',
        title: '最新现场！清江浦万达广场商户聚集事件持续追踪（待下发）',
        content: '号称下午还有商户赶来声援，存在诱导线下聚集风险。',
        authorName: '淮安热点追踪',
        authorId: 'dy_992817',
        siteName: '抖音',
        publishTime: '2026-12-18 10:42:00',
        url: 'https://www.douyin.com/video/74492881204',
        status: 'NOT_DISPATCHED',
        commands: [],
      },
    ],
    groupDisposals: [
      {
        id: 'gd-101-1',
        groupName: '万达金街商户维权沟通总群',
        groupNo: 'wx_wd882910',
        platform: '微信群',
        groupType: '涉事家属',
        memberCount: 164,
        riskLevel: '高风险',
        status: '待处置',
        opinion: '群内存在组织下午继续集中拉条幅言论，群主「老周餐饮」频繁转发剪辑视频，需属地社区民警上门约谈劝导。',
        attachments: ['群聊截图_01.png', '群成员统计表.xlsx'],
        persons: [
          {
            id: 'gp-1',
            account: 'zhou_catering_99',
            name: '周建国',
            memberType: '群主或管理员',
            idCard: '32080219820415221X',
            phone: '13852301188',
            hometown: '江苏省淮安市清江浦区长西街道',
            postContent: '大家下午两点到北门集合，把昨天录的视频再往抖音发一遍。',
          },
        ],
      },
      {
        id: 'gd-101-2',
        groupName: '淮安同城吃瓜交流3群',
        groupNo: '774829104',
        platform: 'QQ群',
        groupType: '传播视频',
        memberCount: 418,
        riskLevel: '中风险',
        status: '已封堵',
        opinion: '已完成群内不实谣言消息清理并联系平台封堵涉事视频转发链接。',
        attachments: ['QQ群处置回执.png'],
        persons: [],
      },
    ],
    stageReports: [
      {
        id: 'sr-101-1',
        title: '淮安市清江浦区万达广场聚集事件阶段性处置专报（第一期）',
        sourceTag: '阶段报告',
        createTime: '2026-12-18 11:00:00',
        author: '陈志远（网安支队）',
        content: `### 一、事件概况\n2026年12月18日9时许，清江浦区万达广场北广场发生部分商户因物业费分摊纠纷聚集事件。辖区派出所迅速出警拉设警戒区并组织调解，目前现场秩序平稳。\n\n### 二、舆情发现情况\n截至当前全网共监测相关信息 **3 条**（含红色预警 2 条、橙色预警 1 条），累计传播量约 **11.24 万次**，主要集中在抖音、微博及小红书平台。\n\n### 三、协同处置进展\n- **现场防控**：清江浦区分局已签收防控提示并完成代表劝离谈判。\n- **网上与两群处置**：已下发 1 条平台降热指令，同步纳管 2 个重点传播微信/QQ群组。\n\n### 四、下步工作建议\n1. 持续关注抖音账号「淮安热点追踪」后续动向；\n2. 推动街道及市场监管部门调解结果及时对外通报。`,
      },
    ],
    reviewSummary: {
      overallScore: 91,
      updateTime: '2026-12-18 11:20:00',
      metrics: [
        { id: 'speed', label: '响应速度', score: 94, desc: '接报12分钟内完成审批并启动全网布控' },
        { id: 'effect', label: '处置效果', score: 88, desc: '现场聚集1小时内疏散，网传谣言获有效压制' },
        { id: 'accuracy', label: '信息准确性', score: 92, desc: 'AI研判与关键词命中率高，无遗漏核心源头' },
        { id: 'coordination', label: '协同配合', score: 90, desc: '网安、指挥中心、清江浦分局多部门联动顺畅' },
      ],
      sections: [
        {
          id: 'highlights',
          title: '处置亮点',
          content: '接报后15分钟内完成全网巡查与关键词专题搭建，市局指挥中心、网安支队与清江浦区分局通过多部门可见协同机制实时同步现场调解进展与网上谣言核查结论。',
        },
        {
          id: 'improvement',
          title: '改进建议',
          content: '针对抖音同城直播切片传播快的特点，建议在接警初期同步将直播关键词纳入首轮布控，缩短二次搬运发现时间。',
        },
        {
          id: 'experience',
          title: '经验沉淀',
          content: '固化“商圈纠纷类警情”多部门协同模板：预设网安支队+指挥中心+属地分局联合可见，同步推进现场稳控清单与两群源头摸排。',
        },
      ],
    },
  },
  {
    id: 'evt-102',
    title: '涟水县农贸市场执法争议视频网上传播（内网派单开启）',
    summary:
      '【内网指挥中心派单协同】涟水县农贸市场周边摊位占道整治引发口角争执，现场围观人员拍摄执法片段配文“粗暴执法”在抖音传播。督察与法制部门已固定执法记录仪证据。',
    opinionType: ['涉警涉政', '涉警负面'],
    opinionTypeLabel: '涉警负面',
    dutyArea: '涟水县',
    visibleDeptCodes: ['wazd', 'zhzx', '涟水县'],
    riskLevel: '红色',
    occurTime: '2026-12-16 10:12:05',
    reportTime: '2026-12-16 10:28:15',
    reporter: 'Ds王磊（内网指挥中心派单）',
    address: '淮安市涟水县常青西路农贸市场南门',
    sourceType: 'INTRANET',
    intranetAlert: INITIAL_INTRANET_ALERTS[4],
    volume: 86300,
    spreadRate24: 26.4,
    originalCount: 214,
    commentCount: 3180,
    trend: '持续上升',
    growthRatePerHour: 18.6,
    predict4hTotal: 118400,
    predictionReasoning: '涉警话题评论区情绪偏激，已出现跨地市大V转发讨论，需加快发布执法记录仪核查情况。',
    trendSeries: [22, 31, 40, 52, 65, 76],
    status: 'pendingControl',
    sceneFiles: [
      {
        id: 'f-102-v1',
        name: '执法记录仪核查片段.mp4',
        type: 'video',
        sizeText: '22.4 MB',
        sceneTag: '执法现场',
        toneText: '视频 · 01:15',
        accentColor: '#b91c1c',
      },
    ],
    networkConfig: {
      keywords: '(涟水|农贸市场|常青西路) AND (执法|粗暴|冲突|警察)',
      priorityPlaces: '江苏省/淮安市/涟水县',
      excludeWords: '菜价、早市营业时间、招租',
      siteTypes: ['抖音', '微博', '快手', '今日头条'],
      matchMode: ['标题', '正文', '视频语音转写'],
      sentiment: ['负面'],
      itemType: ['原帖', '转发', '评论'],
      aiSourceFields: ['事发地址(SFDZ)', '事件内容(SJXQ)', '案由名称(AYMC)', '处警措施(CJCS)'],
    },
    aiJudgement: {
      riskLevelSuggestion: '红色',
      sceneDescription: '内网指挥中心指令单 8840aa72 派单协同，涉农贸市场占道整治执法争议。',
      summary: '断章取义类涉警视频极易在短视频平台引发二次舆情，建议即刻固化原始视频事实，联动涟水县局做好正面回应准备。',
      keyObservations: ['重点排查剪辑去头去尾片段的首发账号。', '协同督察部门出具事实核查口径。'],
    },
    auditLogs: [],
    networkArticles: [
      {
        id: 'art-102-1',
        title: '涟水农贸市场门口这是怎么了？摊贩东西被收引发争吵',
        content: '路过看到好多人围着拍视频，具体原因不太清楚。',
        authorName: '涟水微资讯',
        authorId: 'dy_338122',
        siteName: '抖音',
        publishTime: '2026-12-16 11:02:00',
        url: 'https://www.douyin.com/video/74481002931',
        sentiment: '负面',
        riskLevel: '红色',
        repostCount: 920,
        commentCount: 540,
        disposed: false,
      },
    ],
    sceneCommands: [],
    personSources: [
      {
        userId: 'dy_338122',
        userName: '涟水微资讯',
        siteName: '抖音',
        postCnt: 210,
        fansCount: 41200,
        riskTag: '本地自媒体',
        homeUrl: 'https://www.douyin.com/user/dy_338122',
        posts: [
          {
            id: 'kp-102-1',
            title: '涟水农贸市场门口争执后续进展',
            content: '网友投稿画面，希望官方尽快说明情况。',
            publishTime: '2026-12-16 11:02:00',
            siteName: '抖音',
            url: 'https://www.douyin.com/video/74481002931',
            interactCount: 1460,
            disposed: false,
          },
        ],
      },
    ],
    onlineDisposals: [],
    groupDisposals: [],
    stageReports: [],
    reviewSummary: {
      overallScore: 86,
      updateTime: '2026-12-16 18:00:00',
      metrics: [
        { id: 'speed', label: '响应速度', score: 90, desc: '内网派单后16分钟完成同处开启' },
        { id: 'effect', label: '处置效果', score: 84, desc: '不实配文视频已提交平台核处' },
        { id: 'accuracy', label: '信息准确性', score: 85, desc: '核心账号覆盖完整' },
        { id: 'coordination', label: '协同配合', score: 85, desc: '市县两级网安联动及时' },
      ],
      sections: [
        { id: 'highlights', title: '处置亮点', content: '依托内网派单直接启动线上布控，缩短涉警舆情发现窗口期。' },
        { id: 'improvement', title: '改进建议', content: '进一步压缩执法核查视频脱敏公开响应时间。' },
        { id: 'experience', title: '经验沉淀', content: '涉警执法类警情同步拉通法制与督察核查结论。' },
      ],
    },
  },
  {
    id: 'evt-103',
    title: '淮安区某小学食堂食材配送争议引发家长讨论',
    summary: '家长群传出某小学食材配送车照片引发食品安全担忧，区市场监管与教体局已入校抽检封存留样。',
    opinionType: ['公共治理', '公共卫生'],
    opinionTypeLabel: '公共卫生',
    dutyArea: '淮安区',
    visibleDeptCodes: ['wazd', 'zhzx', '淮安区'],
    riskLevel: '橙色',
    occurTime: '2026-12-17 12:15:00',
    reportTime: '2026-12-17 12:40:00',
    reporter: '周建（淮安区网安）',
    address: '淮安市淮安区淮城镇某小学',
    sourceType: 'APP',
    volume: 49200,
    spreadRate24: 15.8,
    originalCount: 152,
    commentCount: 1640,
    trend: '缓慢上升',
    growthRatePerHour: 9.4,
    predict4hTotal: 62800,
    predictionReasoning: '家长群截图在微博与本地论坛出现二次转载，增速趋缓，需重点保障官方检测结论及时触达。',
    trendSeries: [20, 25, 31, 37, 43, 51],
    status: 'processing',
    sceneFiles: [
      {
        id: 'f-103-i1',
        name: '学校食堂留样封存检查图.jpg',
        type: 'image',
        sizeText: '1.9 MB',
        sceneTag: '食堂检查',
        toneText: '现场图片',
        labels: ['联合检查'],
        accentColor: '#d97706',
      },
    ],
    networkConfig: {
      keywords: '(淮安区|小学) AND (食堂|食材|食品安全|抽检)',
      priorityPlaces: '江苏省/淮安市/淮安区',
      excludeWords: '招生简章、寒假放假',
      siteTypes: ['微博', '微信公众号', '本地论坛', '抖音'],
      matchMode: ['标题', '正文'],
      sentiment: ['负面', '中性'],
      itemType: ['原帖', '转发', '评论'],
    },
    aiJudgement: {
      riskLevelSuggestion: '橙色',
      summary: '涉校园食品安全话题家长敏感度高，但官方联合检查介入及时，可通过权威检测通报稳定舆论。',
      keyObservations: ['重点排查各年级家长微信群内情绪帖。', '协助教育部门做好正面科普回应。'],
    },
    auditLogs: [],
    networkArticles: [],
    sceneCommands: [],
    personSources: [],
    onlineDisposals: [],
    groupDisposals: [],
    stageReports: [],
    reviewSummary: {
      overallScore: 88,
      updateTime: '2026-12-17 19:30:00',
      metrics: [
        { id: 'speed', label: '响应速度', score: 89, desc: '25分钟启动布控' },
        { id: 'effect', label: '处置效果', score: 87, desc: '家长情绪总体平稳' },
        { id: 'accuracy', label: '信息准确性', score: 90, desc: '关键群组摸排准确' },
        { id: 'coordination', label: '协同配合', score: 86, desc: '教体与市场监管联动良好' },
      ],
      sections: [
        { id: 'highlights', title: '处置亮点', content: '同步关注线上舆情与家长微信群稳定。' },
        { id: 'improvement', title: '改进建议', content: '抽检结果通报可配合图文长图提升可读性。' },
        { id: 'experience', title: '经验沉淀', content: '涉校类舆情需重点做好两群闭环澄清。' },
      ],
    },
  },
  {
    id: 'evt-104',
    title: '淮阴区京沪高速路段交通事故伤亡谣言核处',
    summary: '网传京沪高速淮阴段多车追尾致重大伤亡，经交警高速大队核实为轻微追尾无人员重伤，官方辟谣后热度快速回落。',
    opinionType: ['公共治理', '网络谣言'],
    opinionTypeLabel: '网络谣言',
    dutyArea: '淮阴区',
    visibleDeptCodes: ['wazd', '淮阴区', 'xwxc'],
    riskLevel: '橙色',
    occurTime: '2026-12-17 07:45:00',
    reportTime: '2026-12-17 08:05:00',
    reporter: '马超（淮阴网安）',
    address: '京沪高速淮阴南收费站附近',
    sourceType: 'MANUAL',
    volume: 37400,
    spreadRate24: -14.2,
    originalCount: 94,
    commentCount: 980,
    trend: '下降',
    growthRatePerHour: -8.5,
    predict4hTotal: 28100,
    predictionReasoning: '交警支队官方微博发布辟谣通报后，原发造谣帖文已下架，全网传播热度呈明显下降趋势。',
    trendSeries: [82, 71, 60, 48, 36, 26],
    status: 'done',
    sceneFiles: [
      {
        id: 'f-104-i1',
        name: '高速路面通行恢复画面.jpg',
        type: 'image',
        sizeText: '1.5 MB',
        sceneTag: '路面通行',
        toneText: '现场照片',
        labels: ['通行正常'],
        accentColor: '#059669',
      },
    ],
    networkConfig: {
      keywords: '(京沪高速|淮阴) AND (车祸|追尾|伤亡|封路)',
      priorityPlaces: '江苏省/淮安市/淮阴区',
      excludeWords: '货车招聘、加油优惠',
      siteTypes: ['抖音', '微博', '今日头条'],
      matchMode: ['标题', '正文'],
      sentiment: ['负面'],
      itemType: ['原帖', '转发'],
    },
    aiJudgement: {
      riskLevelSuggestion: '橙色',
      summary: '高速交通事故类谣言属于典型“移花接木”，建议联动交警支队第一时间发布通行实景视频辟谣。',
      keyObservations: ['溯源使用外地旧视频拼接的造谣账号。'],
    },
    auditLogs: [],
    networkArticles: [],
    sceneCommands: [],
    personSources: [],
    onlineDisposals: [],
    groupDisposals: [],
    stageReports: [],
    reviewSummary: {
      overallScore: 95,
      updateTime: '2026-12-17 16:00:00',
      metrics: [
        { id: 'speed', label: '响应速度', score: 96, desc: '20分钟完成辟谣素材对接' },
        { id: 'effect', label: '处置效果', score: 95, desc: '传播热度2小时内回落至低位' },
        { id: 'accuracy', label: '信息准确性', score: 94, desc: '造谣账号核查精准' },
        { id: 'coordination', label: '协同配合', score: 95, desc: '网安、交警、宣传三方高效协同' },
      ],
      sections: [
        { id: 'highlights', title: '处置亮点', content: '现场视频辟谣直观有力，迅速阻断谣言扩散。' },
        { id: 'improvement', title: '改进建议', content: '无明显短板，建议继续保持高速联动机制。' },
        { id: 'experience', title: '经验沉淀', content: '交通谣言采用“实景短视频+图文辟谣”效果最佳。' },
      ],
    },
  },
  {
    id: 'evt-105',
    title: '洪泽区某新建楼盘交付延期引发业主维权讨论',
    summary: '业主在本地论坛及抖音反映小区配套绿化未按期完工，辖区住建及街道已介入约谈开发商明确整改时间表。',
    opinionType: ['社会安全', '劳资纠纷'],
    opinionTypeLabel: '群体性事件',
    dutyArea: '洪泽区',
    visibleDeptCodes: ['wazd', 'zhzx', '洪泽区'],
    riskLevel: '黄色',
    occurTime: '2026-12-16 15:30:00',
    reportTime: '2026-12-16 16:00:00',
    reporter: '刘波（洪泽网安）',
    address: '淮安市洪泽区洪泽湖大道某楼盘售楼处',
    sourceType: 'MANUAL',
    volume: 20400,
    spreadRate24: 3.1,
    originalCount: 68,
    commentCount: 512,
    trend: '平稳',
    growthRatePerHour: 2.5,
    predict4hTotal: 22100,
    predictionReasoning: '讨论集中在业主维权群与本地贴吧，未见外溢性爆款视频，整体走势平稳。',
    trendSeries: [38, 39, 41, 41, 42, 43],
    status: 'pendingControl',
    sceneFiles: [],
    networkConfig: {
      keywords: '(洪泽|楼盘|交付) AND (维权|延期|绿化|开发商)',
      priorityPlaces: '江苏省/淮安市/洪泽区',
      excludeWords: '二手房源、学区房出租',
      siteTypes: ['抖音', '本地论坛', '小红书'],
      matchMode: ['标题', '正文'],
      sentiment: ['负面', '中性'],
      itemType: ['原帖', '评论'],
    },
    aiJudgement: {
      riskLevelSuggestion: '黄色',
      summary: '属于局部房产交付纠纷，短期可控，重点防范周末业主集中前往售楼处引发聚集。',
      keyObservations: ['密切监测业主群内周六集合动向。'],
    },
    auditLogs: [],
    networkArticles: [],
    sceneCommands: [],
    personSources: [],
    onlineDisposals: [],
    groupDisposals: [],
    stageReports: [],
    reviewSummary: {
      overallScore: 89,
      updateTime: '2026-12-17 10:00:00',
      metrics: [
        { id: 'speed', label: '响应速度', score: 88, desc: '响应及时' },
        { id: 'effect', label: '处置效果', score: 90, desc: '成功预警周末聚集苗头' },
        { id: 'accuracy', label: '信息准确性', score: 89, desc: '信息归集完整' },
        { id: 'coordination', label: '协同配合', score: 89, desc: '与住建部门信息互通顺畅' },
      ],
      sections: [
        { id: 'highlights', title: '处置亮点', content: '提前排查两群动向，未酿成大规模线下聚集。' },
        { id: 'improvement', title: '改进建议', content: '持续跟踪开发商承诺节点兑现情况。' },
        { id: 'experience', title: '经验沉淀', content: '房产维权类事件重点在“周末节点+业主核心群”。' },
      ],
    },
  },
  {
    id: 'evt-106',
    title: '金湖县校园周边早高峰交通拥堵集中吐槽',
    summary: '家长在本地论坛集中反映某中学门前早高峰接送拥堵问题，交警大队已增设潮汐护学车道并发布优化公告。',
    opinionType: ['公共治理', '交通出行'],
    opinionTypeLabel: '交通出行',
    dutyArea: '金湖县',
    visibleDeptCodes: ['wazd', '金湖县'],
    riskLevel: '蓝色',
    occurTime: '2026-12-15 08:40:00',
    reportTime: '2026-12-15 09:10:00',
    reporter: '孙浩然（金湖网安）',
    address: '淮安市金湖县建设路中学门前',
    sourceType: 'MANUAL',
    volume: 9600,
    spreadRate24: -5.2,
    originalCount: 34,
    commentCount: 245,
    trend: '下降',
    growthRatePerHour: -4.8,
    predict4hTotal: 8200,
    predictionReasoning: '交通疏导措施见效，正面点赞评论增多，负面情绪已基本消退。',
    trendSeries: [56, 50, 44, 38, 32, 26],
    status: 'done',
    sceneFiles: [
      {
        id: 'f-106-i1',
        name: '护学车道施划现场.jpg',
        type: 'image',
        sizeText: '1.2 MB',
        sceneTag: '校门路口',
        toneText: '现场图片',
        labels: ['秩序改善'],
        accentColor: '#2563eb',
      },
    ],
    networkConfig: {
      keywords: '(金湖|中学|早高峰) AND (拥堵|停车|接送)',
      priorityPlaces: '江苏省/淮安市/金湖县',
      excludeWords: '驾校报名',
      siteTypes: ['本地论坛', '微信公众号'],
      matchMode: ['标题', '正文'],
      sentiment: ['负面', '中性'],
      itemType: ['原帖', '评论'],
    },
    aiJudgement: {
      riskLevelSuggestion: '蓝色',
      summary: '民生建议类温和舆情，配合交警整改公告发布后即实现舆情平稳着陆。',
      keyObservations: ['持续观察次周周一早高峰反馈。'],
    },
    auditLogs: [],
    networkArticles: [],
    sceneCommands: [],
    personSources: [],
    onlineDisposals: [],
    groupDisposals: [],
    stageReports: [],
    reviewSummary: {
      overallScore: 93,
      updateTime: '2026-12-16 11:00:00',
      metrics: [
        { id: 'speed', label: '响应速度', score: 92, desc: '30分钟完成转办' },
        { id: 'effect', label: '处置效果', score: 94, desc: '整改见效，群众满意度高' },
        { id: 'accuracy', label: '信息准确性', score: 92, desc: '定位精准' },
        { id: 'coordination', label: '协同配合', score: 94, desc: '交警大队响应迅速' },
      ],
      sections: [
        { id: 'highlights', title: '处置亮点', content: '以解决实际民生痛点带动网络正面评价。' },
        { id: 'improvement', title: '改进建议', content: '保持常态化早高峰巡查。' },
        { id: 'experience', title: '经验沉淀', content: '民生吐槽类舆情重在快速办实事并公开反馈。' },
      ],
    },
  },
];

export const INITIAL_APPROVALS: ApprovalItem[] = [
  {
    id: 'apr-201',
    eventTitle: '清江浦区水渡口广场夜间摊贩管理争执事件',
    eventSummary:
      '昨晚21时许，水渡口广场外围多名流动摊贩与管理队员发生言语争执，现场约20余人围观拍照，目前已基本散去，但有网民将现场画面配夸大标题发至抖音。',
    opinionType: ['社会安全', '群体性事件'],
    opinionTypeLabel: '群体性事件',
    dutyArea: '清江浦区',
    riskLevel: '橙色',
    occurTime: '2026-12-17 21:20:00',
    reporter: '李明辉',
    reportDept: '清江浦区分局',
    reportTime: '2026-12-18 08:45:00',
    address: '淮安市清江浦区水渡口广场东侧',
    status: 'PENDING',
    sceneFiles: [
      {
        id: 'apr-f-1',
        name: '水渡口夜间现场视频.mp4',
        type: 'video',
        sizeText: '9.8 MB',
        sceneTag: '夜间广场',
        toneText: '视频 · 00:32',
        accentColor: '#ea580c',
      },
      {
        id: 'apr-f-2',
        name: '现场劝离后照片.jpg',
        type: 'image',
        sizeText: '1.6 MB',
        sceneTag: '现场照片',
        toneText: '已恢复通行',
        labels: ['夜间执勤'],
        accentColor: '#0284c7',
      },
    ],
    aiJudgement: {
      riskLevelSuggestion: '橙色',
      sceneDescription: '夜间广场周边人流较大，现场人员争执未升级为肢体冲突，经出警劝导已散去。',
      summary: '存在抖音同城二次剪辑传播风险，建议审批通过后立即启动「水渡口 + 摊贩」关键词监测。',
      keyObservations: ['重点核查现场视频是否存在恶意剪辑配音。', '协调城管部门发布文明劝导说明。'],
    },
  },
  {
    id: 'apr-202',
    eventTitle: '经开区某工业园区企业夜间异味投诉聚集',
    eventSummary:
      '周边居民在微博集中投诉某化工园区夜间散发刺激性气味，环保部门已到厂区排查检测，部分居民仍在持续发帖讨论。',
    opinionType: ['公共治理', '生态环保'],
    opinionTypeLabel: '生态环保',
    dutyArea: '经开区',
    riskLevel: '橙色',
    occurTime: '2026-12-18 06:30:00',
    reporter: '韩飞',
    reportDept: '经开区分局',
    reportTime: '2026-12-18 09:05:00',
    address: '淮安市经济技术开发区深圳东路附近',
    status: 'PENDING',
    sceneFiles: [
      {
        id: 'apr-f-3',
        name: '园区周边检测现场.jpg',
        type: 'image',
        sizeText: '2.3 MB',
        sceneTag: '园区厂房',
        toneText: '现场图片',
        labels: ['环保检测'],
        accentColor: '#d97706',
      },
    ],
    aiJudgement: {
      riskLevelSuggestion: '橙色',
      summary: '环保类舆情容易引起周边多小区居民共鸣转发，建议启动全网监测并跟进环保检测权威公告。',
      keyObservations: ['持续关注业主微信群诉求动向。'],
    },
  },
  {
    id: 'apr-203',
    eventTitle: '淮安市清江浦区万达广场商户聚集维权网络传播',
    eventSummary: '商圈内部部分商户因租金及物业费分摊争议聚集，现场已有视频上传网络。',
    opinionType: ['社会安全', '群体性事件'],
    opinionTypeLabel: '群体性事件',
    dutyArea: '清江浦区',
    riskLevel: '红色',
    occurTime: '2026-12-18 09:00:00',
    reporter: '张伟',
    reportDept: '清江浦区分局',
    reportTime: '2026-12-18 09:12:00',
    address: '淮安市清江浦区翔宇大道万达广场北广场',
    status: 'APPROVED',
    notifyDept: '清江浦区分局',
    notifyRole: '值班处置岗',
    sceneFiles: [],
    aiJudgement: {
      riskLevelSuggestion: '红色',
      summary: '高风险商圈聚集事件，已批准开启并纳入重点协同督办。',
      keyObservations: ['关注重点短视频账号搬运动向。'],
    },
  },
];

export const INITIAL_COMMAND_TEMPLATES: CommandTemplate[] = [
  {
    id: 'tpl-1',
    name: '商圈聚集现场稳控指引',
    type: '现场指令',
    requirement: '请辖区出警单位迅速隔离聚集核心区域，劝离围观及直播人员，配合协调责任方与诉求代表开展室内对话。',
    checklist: [
      '部署警力在商场各出入口把守，防止人员继续涌入',
      '开设警戒线隔离主要区域并保留现场执法记录',
      '对现场举手机直播人员进行法治告知与劝阻',
    ],
    updateTime: '2026-12-10 14:20:00',
  },
  {
    id: 'tpl-2',
    name: '涉校突发事件护学维稳清单',
    type: '现场指令',
    requirement: '优先保障师生安全与校门秩序，快速辟除家长群不实伤亡传言，避免围观造成次生交通拥堵。',
    checklist: [
      '增派护学警力疏导校门两侧通道，确保校车及接送车辆有序通行',
      '联合校方及社区网格员向现场家长同步真实情况',
      '固定现场事故或冲突画面，移交网安开展谣言溯源',
    ],
    updateTime: '2026-12-12 09:30:00',
  },
  {
    id: 'tpl-3',
    name: '涉警执法争议现场固定指引',
    type: '现场指令',
    requirement: '规范执法用语并全程开启执法记录仪，第一时间保存完整音视频原始素材以备核查辟谣。',
    checklist: [
      '调取涉事时段全部执法记录仪及周边监控原始文件',
      '安排法制、督察人员同步介入复核执法流程',
      '对恶意挑衅、断章取义拍摄并起哄人员依法取证',
    ],
    updateTime: '2026-12-14 16:45:00',
  },
];

export const INITIAL_MESSAGES: MessageItem[] = [
  {
    messageId: 'msg-intranet-01',
    type: 'JYTC_INTRANET_ALERT',
    title: '内网警情协同布控提醒',
    time: '2026-12-18 09:42:18',
    body: '淮安市清江浦区翔宇大道万达广场北广场1号门：群体聚集纠纷求助，请网安支队协同开启线上舆情布控。',
    intranetAlert: INITIAL_INTRANET_ALERTS[0],
  },
  {
    messageId: 'msg-audit-pending-01',
    type: 'JYTC_REPORT_AUDIT',
    title: '清江浦区水渡口广场夜间摊贩管理争执事件',
    time: '2026-12-18 08:45:00',
    body: '清江浦区分局上报新的警舆同处事件，请指挥中心及网安及时完成审批。',
    auditStatus: 'PENDING',
    eventTitle: '清江浦区水渡口广场夜间摊贩管理争执事件',
    approvalId: 'apr-201',
  },
  {
    messageId: 'msg-audit-approved-01',
    type: 'JYTC_REPORT_AUDIT',
    title: '淮安区城东医院门前就医停车排队纠纷事件',
    time: '2026-12-18 09:19:00',
    body: '您提交的上报已审批通过，请点击启动网上舆情预警专题配置。',
    auditStatus: 'APPROVED',
    eventTitle: '淮安区城东医院门前就医停车排队纠纷事件',
  },
  {
    messageId: 'msg-keysource-01',
    type: 'JYTC_KEY_SOURCE_POST',
    title: '重点源新帖提醒',
    time: '2026-12-18 10:42:15',
    body: '重点监控账号发布了新的关联贴文，请及时研判处置。',
    eventId: 'evt-101',
    eventTitle: '淮安市清江浦区万达广场商户聚集维权网络传播',
    riskLevel: '红色',
    postCount: 2,
    authors: [
      { userId: 'dy_992817', userName: '淮安热点追踪', siteName: '抖音', count: 1 },
      { userId: 'wb_550192', userName: '苏北民生眼', siteName: '微博', count: 1 },
    ],
  },
  {
    messageId: 'msg-timeout-01',
    type: 'EXECUTE_LOG_TIMEOUT',
    title: '清江浦万达广场聚集事件不实拼接视频核查',
    time: '2026-12-18 10:35:00',
    body: '指令即将超时，请尽快反馈处置进度。',
    instructionName: '属地核查降热',
    actualRequirement: '请清江浦区分局在15分钟内补充“现场无人员受伤”核查说明并反馈至网上处置台账。',
    field: '2',
    eventId: 'evt-101',
  },
  {
    messageId: 'msg-schedule-01',
    type: 'SCHEDULE_NOTICE',
    title: '12月18日市局网安支队联合值班排班提醒',
    time: '2026-12-18 08:00:00',
    body: '今日白班值班长：陈志远；协办席位：市局指挥中心周文博、清江浦分局李明辉。请准时接入协同处置台。',
    taskType: 'duty_daily',
    taskId: 'task-20261218',
  },
];
