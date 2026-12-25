export type RiskFlag = 0 | 1 | 2;

export type RiskLevelText = '低危' | '中危' | '高危';

export type TaskStatus =
  | '待处理'
  | '媒体处理中'
  | '分析中'
  | '已完成'
  | '分析失败';

export type ActiveWorkbenchTab = 'list' | 'prompt';

export type QuickFilterKey =
  | 'all'
  | 'inconsistent'
  | 'pending_rating'
  | 'text_skipped'
  | 'high_or_mid';

export interface ApiKeyChannel {
  id: string;
  name: string;
  provider: string;
  baseUrl: string;
  apiKey: string;
  models: string[];
  enabled: boolean;
  updatedAt: string;
}

export interface PromptVersion {
  version: string;
  name: string;
  status: 'online' | 'draft' | 'archived';
  isOnline: boolean;
  apiKeyChannelId: string;
  modelName: string;
  summary: string;
  systemPrompt: string;
  parentVersion?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ZdsjResultPayload {
  reason: string;
  level: RiskLevelText;
  score: number;
}

export interface HumanRatingInfo {
  level: RiskLevelText;
  flag: RiskFlag;
  reason: string;
  ratedAt: string;
}

export interface OpinionRecord {
  sourceGuid: string;
  reportTime: string;
  title: string;
  content: string;
  url: string;
  type: string;
  hasVideo: boolean;
  imageCount: number;
  textSkipped: boolean;
  status: TaskStatus;
  failReason?: string;
  promptVersion: string;
  apiKeyChannelName: string;
  modelName: string;
  zdsjFlag: RiskFlag | null;
  zdsjResult: ZdsjResultPayload | null;
  visualDesc: string;
  visualDescEmptyReason: string | null;
  matchedCategory: string;
  humanRating: HumanRatingInfo | null;
  isConsistent: boolean | null;
  reviewNote: string;
}

export interface DryRunResult {
  sourceGuid?: string;
  title: string;
  content: string;
  oldFlag: RiskFlag | null;
  newFlag: RiskFlag;
  newLevel: RiskLevelText;
  newScore: number;
  newReason: string;
  humanFlag: RiskFlag | null;
  matchedCategory: string;
  latencyMs: number;
  status:
    | 'fixed'
    | 'still_consistent'
    | 'unchanged_mismatch'
    | 'regressed'
    | 'custom';
}

export interface TenRuleItem {
  code: string;
  name: string;
  riskHint: string;
  summary: string;
  snippet: string;
}

export const RISK_FLAG_TO_LEVEL: Record<RiskFlag, RiskLevelText> = {
  0: '低危',
  1: '中危',
  2: '高危',
};

export const RISK_LEVEL_TO_FLAG: Record<RiskLevelText, RiskFlag> = {
  低危: 0,
  中危: 1,
  高危: 2,
};

export const VISUAL_DESC_EMPTY_NO_TEXT =
  '当前仅启用文本研判，未包含可分析文本';
export const VISUAL_DESC_EMPTY_MEDIA_IGNORED =
  '当前仅启用文本研判，暂未解析音视频附件';
export const VISUAL_DESC_EMPTY_TEXT_ONLY = '纯文本舆情，无媒体附件';
export const CLIENT_FIXED_RATING_REASON = '总队人工研判';

export function formatNowDateTime(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

export function maskApiKey(key: string): string {
  const trimmed = key.trim();
  if (!trimmed) return '未配置';
  if (trimmed.length <= 10) return '••••••';
  return `${trimmed.slice(0, 6)}••••${trimmed.slice(-4)}`;
}

export function buildApiResultResponse(record: OpinionRecord) {
  return {
    code: 0,
    msg: '操作成功',
    data: {
      sourceGuid: record.sourceGuid,
      status: record.status,
      zdsjFlag: record.zdsjFlag ?? 0,
      zdsjResult: record.zdsjResult
        ? JSON.stringify(record.zdsjResult)
        : '',
      visualDesc: record.visualDesc,
      visualSource: record.hasVideo || record.imageCount > 0 ? 1 : null,
      visualDescEmptyReason: record.visualDescEmptyReason,
      extend: {
        promptVersion: record.promptVersion,
        apiKeyChannel: record.apiKeyChannelName,
        modelName: record.modelName,
        matchedCategory: record.matchedCategory || null,
        textSkipped: record.textSkipped,
      },
    },
  };
}
