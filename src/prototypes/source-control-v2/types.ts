export type TaskType = 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6' | 'L8';

export type EmergencyMode = '常态' | '应急' | '安保' | '专项' | '长期专项';

export type DisplayView = 'today' | 'month' | 'duty' | 'dutyStatistics';

export type SourceItemType = 0 | 1; // 0 = 账号, 1 = 站点

export interface Department {
  id: string;
  name: string;
  shortName: string;
  level: 'city' | 'district';
  limitEnabled: boolean;
  accountLimit: number;
  siteLimit: number;
}

export interface DemoUser {
  id: string;
  name: string;
  role: string;
  deptId: string;
  deptName: string;
  badgeLabel: string;
}

export interface MediaAccount {
  id: string;
  name: string;
  platform: '微博' | '抖音' | '小红书' | '快手' | '微信公众号' | '今日头条' | 'B站';
  platformId: string;
  region: string;
  followers: string;
  recentPosts24h: number;
  tags: string[];
  sourceItemType: 0;
  isManual?: boolean;
}

export interface MediaSite {
  domain: string;
  name: string;
  category: '央媒新闻' | '地方门户' | '行业资讯' | '社区论坛' | '政务官网';
  region: string;
  dailyPosts: number;
  recentPosts24h: number;
  tags: string[];
  sourceItemType: 1;
  isManual?: boolean;
}

export interface ColumnConfig {
  includeWords: string;
  optionalWords: string;
  excludeWords: string;
  siteRanges: string[];
  assignDomains: string[];
  assignAuthors: string[];
}

export interface HotListItem {
  site: string;
  rank: number;
  title: string;
  heat: string;
}

export interface SourceControlTask {
  taskId: string;
  taskName: string;
  taskType: TaskType;
  emergencyMode: EmergencyMode;
  taskRequire: string;
  isLongTerm: 0 | 1;
  startTime: string;
  endTime: string;
  createdByDeptId: string;
  createdByDeptName: string;
  createdByUserName: string;
  taskDeptIds: string[];
  deptNames: string;
  taskUserIds: string[];
  // 统计字段
  total: number;
  near24ColumnTotal: number;
  rate24ColumnTotal: string;
  todayDutyCount: number;
  hotSite?: string;
  hotRank?: number;
  hotList?: HotListItem[];
  // 专题配置 (L1/L4/L6)
  columnConfig?: ColumnConfig;
  // 关联信源 (L2/L3)
  accountIds?: string[];
  siteDomains?: string[];
  // 态势追踪状态
  trackingEnabled?: boolean;
  trackingDays?: number;
  updateIntervalMinutes?: number;
  trackingStartedAt?: string;
}

export interface SensitiveNode {
  id: string;
  type: '1'; // 1 = 敏感时间/事件节点
  name: string;
  startTime: string;
  endTime: string;
  descr: string;
  keywords: string;
}

export interface DutyRecord {
  id: string;
  taskId: string;
  taskType: TaskType;
  deptId: string;
  deptName: string;
  date: string; // YYYY-MM-DD
  shiftLabel: string;
  dutyUser: string;
  feedbackPeriod: '每2小时' | '每4小时' | '每日一次' | '实时反馈';
  status: '已反馈' | '待反馈' | '进行中';
  note?: string;
}

export interface ArticlePost {
  id: string;
  taskId: string;
  taskType: TaskType;
  title: string;
  summary: string;
  platform: string;
  authorName: string;
  authorIdOrDomain: string;
  publishTime: string;
  sentiment: '正面' | '中性' | '负面';
  heatValue: number;
  comments: number;
  reposts: number;
  likes: number;
  region: string;
  url: string;
  tags: string[];
  disposed: boolean;
  checked?: boolean;
  instructionText?: string;
}

export interface AiSummaryReport {
  id: string;
  taskId: string;
  title: string;
  generatedAt: string;
  rangeLabel: string;
  status: 'success' | 'generating' | 'failed';
  highlights: string[];
  contentMarkdown: string;
}

export interface DisposalLedgerItem {
  id: string;
  taskId: string;
  eventTitle: string;
  sourcePlatform: string;
  deptName: string;
  owner: string;
  actionType: '核查反馈' | '权威回应' | '落地处置' | '平台协查' | '持续监测';
  status: '处置中' | '已完成' | '待跟进';
  updatedAt: string;
  note: string;
}

export interface QuotaSummary {
  enabled: boolean;
  sourceKind: 'account' | 'site';
  unitLabel: '账号' | '站点';
  limit: number; // 上限，无限制时为 0
  deptUsedTotal: number; // 当前部门所有生效任务去重总数（含编辑中任务的原值）
  otherTasksUsed: number; // 排除当前编辑任务后，其他生效任务已占用的唯一数量
  currentSelectedCount: number; // 当前任务已选数量
  reusedInCurrentCount: number; // 当前任务中与其他生效任务重复（不占新增额度）的数量
  netNewCount: number; // 当前任务实际新增占用的数量
  projectedTotal: number; // 保存后该部门预计占用的唯一总数
  remainingAfterCurrent: number; // 保存后剩余可新增额度（无限制时为 Infinity）
  remainingBeforeCurrent: number; // 排除当前任务后的剩余可新增额度
  isExceeded: boolean;
  exceedCount: number;
  reusedKeys: Set<string>; // 其他生效任务已监测的 key 集合
  otherTaskNamesByKey: Map<string, string[]>; // key -> 其他生效任务名称列表
}

export interface TaskTypeMeta {
  value: TaskType;
  label: string;
  shortLabel: string;
  color: string;
  bgColor: string;
  borderColor: string;
  hasDetailTab: boolean;
}

export const TASK_TYPE_OPTIONS: TaskTypeMeta[] = [
  {
    value: 'L1',
    label: '重大实体事件跟踪',
    shortLabel: '实体事件',
    color: '#2563EB',
    bgColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    hasDetailTab: true,
  },
  {
    value: 'L2',
    label: '重点账号动态跟踪',
    shortLabel: '重点账号',
    color: '#E11D48',
    bgColor: '#FFF1F2',
    borderColor: '#FECDD3',
    hasDetailTab: true,
  },
  {
    value: 'L3',
    label: '重点阵地实时盯控',
    shortLabel: '重点阵地',
    color: '#059669',
    bgColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    hasDetailTab: true,
  },
  {
    value: 'L4',
    label: '舆情专项专班',
    shortLabel: '专项专班',
    color: '#4F46E5',
    bgColor: '#EEF2FF',
    borderColor: '#C7D2FE',
    hasDetailTab: true,
  },
  {
    value: 'L5',
    label: '工作要求',
    shortLabel: '工作要求',
    color: '#16A34A',
    bgColor: '#F0FDF4',
    borderColor: '#BBF7D0',
    hasDetailTab: false,
  },
  {
    value: 'L6',
    label: '安保任务',
    shortLabel: '安保任务',
    color: '#7C3AED',
    bgColor: '#F5F3FF',
    borderColor: '#DDD6FE',
    hasDetailTab: true,
  },
  {
    value: 'L8',
    label: '通用任务',
    shortLabel: '通用任务',
    color: '#D97706',
    bgColor: '#FFFBEB',
    borderColor: '#FDE68A',
    hasDetailTab: false,
  },
];

export const EMERGENCY_MODE_OPTIONS: {
  label: EmergencyMode;
  value: EmergencyMode;
  color: string;
  bgColor: string;
}[] = [
  { label: '常态', value: '常态', color: '#059669', bgColor: 'rgba(16, 185, 129, 0.14)' },
  { label: '应急', value: '应急', color: '#DC2626', bgColor: 'rgba(239, 68, 68, 0.14)' },
  { label: '安保', value: '安保', color: '#7C3AED', bgColor: 'rgba(124, 58, 237, 0.14)' },
  { label: '专项', value: '专项', color: '#2563EB', bgColor: 'rgba(37, 99, 235, 0.14)' },
  { label: '长期专项', value: '长期专项', color: '#4F46E5', bgColor: 'rgba(79, 70, 229, 0.14)' },
];

export const TASK_TYPE_MAP: Record<TaskType, TaskTypeMeta> = TASK_TYPE_OPTIONS.reduce(
  (acc, item) => {
    acc[item.value] = item;
    return acc;
  },
  {} as Record<TaskType, TaskTypeMeta>
);

export const DETAIL_TASK_TYPES: TaskType[] = ['L1', 'L2', 'L3', 'L4', 'L6'];

export const TASK_CARD_SORT: Record<TaskType, number> = {
  L5: 0,
  L1: 1,
  L6: 2,
  L4: 3,
  L2: 4,
  L3: 5,
  L8: 6,
};

export const CALENDAR_TYPE_OPTIONS = [
  { label: '敏感时间/事件节点', value: 'N1' },
  ...TASK_TYPE_OPTIONS.map((t) => ({ label: t.label, value: t.value })),
];
