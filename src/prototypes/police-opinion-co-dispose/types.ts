export type NetworkEnv = 'internet' | 'police';

export type PermissionKey =
  | 'eagle:system:PPOIC:detail:internet:view'
  | 'eagle:system:PPOIC:detail:police:view'
  | 'eagle:system:PPOIC:monitor:internet:view'
  | 'eagle:system:PPOIC:disposal:police:view'
  | 'eagle:system:PPOIC:report:police:view'
  | 'eagle:system:PPOIC:review:police:view'
  | 'eagle:system:PPOIC:canExport'
  | 'eagle:system:PPOIC:canApprove'
  | 'eagle:system:PPOIC:canCreateEvent'
  | 'eagle:system:PPOIC:intranetAlertNotify'
  | 'eagle:system:PPOIC:intranetAlertList';

export interface DepartmentOption {
  value: string;
  label: string;
  group: '市局直属' | '区县分局';
}

export interface RolePreset {
  id: string;
  name: string;
  roleName: string;
  deptCode: string;
  deptName: string;
  description: string;
  permissions: Record<PermissionKey, boolean>;
}

export interface CurrentUser {
  id: string;
  name: string;
  roleName: string;
  deptCode: string;
  deptName: string;
  permissions: Record<PermissionKey, boolean>;
}

/** 内网指挥中心派单视图 dsecs.view_jqxx_wazj（18字段 + 同步状态扩展） */
export interface IntranetAlertRecord {
  ZLDBH: string; // 指令单编号
  XZQH: string; // 行政区划
  SJDBH: string; // 事件单编号
  CJDBH: string; // 处警单编号
  ZLXDSJ: number; // 派警时间戳
  SCBJSJ: number; // 报警时间戳
  BJR: string; // 报警人姓名
  LXDH: string; // 联系电话
  SFDZ: string; // 事发地址
  SJXQ: string; // 事件内容
  GXDWDM: string; // 管辖单位代码
  GXDWMC: string; // 管辖单位名称
  AYDM: string; // 案由代码
  AYMC: string; // 案由名称
  JJYXM: string; // 接警员姓名
  CJYXM: string; // 处警员姓名
  CJCS: string; // 处警措施
  GXSJC: number; // 更新时间戳
  linkStatus: 'UNLINKED' | 'LINKED';
  linkedEventId?: string;
  linkedBy?: string;
  linkedAt?: string;
}

export type RiskLevel = '红色' | '橙色' | '黄色' | '蓝色';
export type EventStatus = 'processing' | 'pendingControl' | 'done';
export type TrendLabel = '急速扩散' | '持续上升' | '缓慢上升' | '平稳' | '下降';
export type EventSourceType = 'APP' | 'MANUAL';

export interface SceneMediaFile {
  id: string;
  name: string;
  type: 'video' | 'image';
  sizeText: string;
  sceneTag: string;
  toneText: string;
  labels?: string[];
  accentColor: string;
}

export interface AiJudgement {
  riskLevelSuggestion: RiskLevel;
  summary: string;
  keyObservations: string[];
  sceneDescription?: string;
}

export interface SimilarCase {
  id: string;
  title: string;
  similarity: number;
  occurTime: string;
  dutyArea: string;
  riskPoints: string;
  controlKeyPoints: string;
}

export interface NetworkControlConfig {
  keywords: string;
  priorityPlaces: string;
  excludeWords: string;
  siteTypes: string[];
  matchMode: string[];
  sentiment: string[];
  itemType: string[];
  aiSourceFields?: string[];
}

export interface AuditLogItem {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reporter: string;
  reportDept: string;
  reportTime: string;
  auditor: string;
  auditTime: string;
  comment: string;
  notifyDept?: string;
  notifyRole?: string;
}

export interface NetworkArticleItem {
  id: string;
  title: string;
  content: string;
  authorName: string;
  authorId: string;
  siteName: string;
  publishTime: string;
  url: string;
  sentiment: '负面' | '中性' | '正面';
  riskLevel: RiskLevel;
  repostCount: number;
  commentCount: number;
  disposed: boolean;
}

export interface SceneCommandRecord {
  id: string;
  templateId: string;
  name: string;
  requirement: string;
  checklist: { id: string; text: string; checked: boolean }[];
  receiverDept: string;
  receiverUser: string;
  signTimeoutHours: number;
  status: '待签收' | '已签收' | '已超时' | '已完成';
  issuedTime: string;
  signedTime?: string;
  feedbacks: {
    id: string;
    author: string;
    time: string;
    content: string;
  }[];
}

export interface KeyPersonPost {
  id: string;
  title: string;
  content: string;
  publishTime: string;
  siteName: string;
  url: string;
  interactCount: number;
  disposed: boolean;
}

export interface KeyPersonSource {
  userId: string;
  userName: string;
  siteName: string;
  postCnt: number;
  fansCount: number;
  riskTag: string;
  homeUrl: string;
  posts: KeyPersonPost[];
}

export interface OnlineDisposalItem {
  id: string;
  title: string;
  content: string;
  authorName: string;
  authorId: string;
  siteName: string;
  publishTime: string;
  url: string;
  status: 'DISPATCHED' | 'NOT_DISPATCHED';
  commands: {
    id: string;
    commandName: string;
    content: string;
    receiverDept: string;
    receiverUser: string;
    dispatchTime: string;
    status: '执行中' | '已完成';
  }[];
}

export interface GroupPersonItem {
  id: string;
  account: string;
  name: string;
  memberType: '群主或管理员' | '群成员';
  idCard: string;
  phone: string;
  hometown: string;
  postContent: string;
}

export interface GroupDisposalItem {
  id: string;
  groupName: string;
  groupNo: string;
  platform: '微信群' | 'QQ群' | '钉钉群' | '其他';
  groupType: '传播图片' | '传播视频' | '文字讨论' | '细节讨论' | '涉事家属';
  memberCount: number;
  riskLevel: '高风险' | '中风险' | '低风险';
  status: '待处置' | '已封堵' | '已解散';
  opinion: string;
  attachments: string[];
  persons: GroupPersonItem[];
}

export interface StageReportItem {
  id: string;
  title: string;
  sourceTag: '布控AI报告' | '阶段报告';
  createTime: string;
  author: string;
  content: string;
}

export interface ReviewMetricItem {
  id: 'speed' | 'effect' | 'accuracy' | 'coordination';
  label: string;
  score: number;
  desc: string;
}

export interface ReviewSectionItem {
  id: 'highlights' | 'improvement' | 'experience';
  title: string;
  content: string;
}

export interface ReviewSummaryData {
  overallScore: number;
  updateTime: string;
  metrics: ReviewMetricItem[];
  sections: ReviewSectionItem[];
}

export interface EventItem {
  id: string;
  title: string;
  summary: string;
  opinionType: string[];
  opinionTypeLabel: string;
  dutyArea: string; // 主责属地（单选）
  visibleDeptCodes: string[]; // 可见/协同部门（多选）
  riskLevel: RiskLevel;
  occurTime: string;
  reportTime: string;
  reporter: string;
  address: string;
  sourceType: EventSourceType;
  syncedToPoliceAt: string;
  linkedAlertId?: string;
  linkedBy?: string;
  linkedAt?: string;
  volume: number;
  spreadRate24: number;
  originalCount: number;
  commentCount: number;
  trend: TrendLabel;
  growthRatePerHour: number;
  predict4hTotal: number;
  predictionReasoning: string;
  trendSeries: number[];
  status: EventStatus;
  sceneFiles: SceneMediaFile[];
  networkConfig: NetworkControlConfig;
  aiJudgement: AiJudgement;
  auditLogs: AuditLogItem[];
  networkArticles: NetworkArticleItem[];
  sceneCommands: SceneCommandRecord[];
  personSources: KeyPersonSource[];
  onlineDisposals: OnlineDisposalItem[];
  groupDisposals: GroupDisposalItem[];
  stageReports: StageReportItem[];
  reviewSummary: ReviewSummaryData;
}

export type MessageType =
  | 'JYTC_INTRANET_ALERT'
  | 'JYTC_REPORT_AUDIT'
  | 'JYTC_KEY_SOURCE_POST'
  | 'EXECUTE_LOG_TIMEOUT'
  | 'SCHEDULE_NOTICE'
  | 'EXECUTE_LOG';

export interface MessageItem {
  messageId: string;
  type: MessageType;
  title: string;
  time: string;
  body: string;
  auditStatus?: 'PENDING' | 'REJECTED' | 'APPROVED';
  eventId?: string;
  eventTitle?: string;
  riskLevel?: RiskLevel;
  postCount?: number;
  authors?: { userId: string; userName: string; siteName: string; count: number }[];
  instructionName?: string;
  actualRequirement?: string;
  field?: string;
  taskType?: string;
  taskId?: string;
  intranetAlert?: IntranetAlertRecord;
  approvalId?: string;
}

export type WsStatus = 'open' | 'connecting' | 'closed';

export interface ApprovalItem {
  id: string;
  eventTitle: string;
  eventSummary: string;
  opinionType: string[];
  opinionTypeLabel: string;
  dutyArea: string;
  riskLevel: RiskLevel;
  occurTime: string;
  reporter: string;
  reportDept: string;
  reportTime: string;
  address: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  rejectReason?: string;
  notifyDept?: string;
  notifyRole?: string;
  sceneFiles: SceneMediaFile[];
  aiJudgement: AiJudgement;
}

export interface CommandTemplate {
  id: string;
  name: string;
  type: '现场指令';
  requirement: string;
  checklist: string[];
  updateTime: string;
}
