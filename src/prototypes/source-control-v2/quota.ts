import dayjs from 'dayjs';
import { Department, QuotaSummary, SourceControlTask, TaskType } from './types';

/**
 * 判断任务当前是否处于「生效中 / 未过期」状态
 * 规则：长期任务（isLongTerm === 1）或结束时间大于当前时间
 */
export function isTaskActive(task: SourceControlTask, now = dayjs()): boolean {
  if (task.isLongTerm === 1) return true;
  if (!task.endTime) return true;
  return dayjs(task.endTime).isAfter(now);
}

/**
 * 判断任务时间状态标签
 */
export function getTaskTimeStatus(
  task: SourceControlTask,
  now = dayjs()
): { label: string; tone: 'active' | 'pending' | 'expired' } {
  if (task.isLongTerm === 1) {
    if (task.startTime && dayjs(task.startTime).isAfter(now)) {
      return { label: '未开始', tone: 'pending' };
    }
    return { label: '长期', tone: 'active' };
  }
  if (task.startTime && dayjs(task.startTime).isAfter(now)) {
    return { label: '未开始', tone: 'pending' };
  }
  if (task.endTime && dayjs(task.endTime).isBefore(now)) {
    return { label: '已过期', tone: 'expired' };
  }
  return { label: '进行中', tone: 'active' };
}

/**
 * 获取任务类型对应的监测源维度
 */
export function getSourceKindByTaskType(taskType: TaskType): 'account' | 'site' | null {
  if (taskType === 'L2') return 'account';
  if (taskType === 'L3') return 'site';
  return null;
}

/**
 * 计算某个部门在指定维度下的唯一已监测 Key 集合（仅统计生效中/未过期任务）
 */
export function getDeptMonitoredKeys(
  tasks: SourceControlTask[],
  deptId: string,
  sourceKind: 'account' | 'site',
  excludeTaskId?: string,
  now = dayjs()
): { keys: Set<string>; taskNamesByKey: Map<string, string[]> } {
  const targetType: TaskType = sourceKind === 'account' ? 'L2' : 'L3';
  const keys = new Set<string>();
  const taskNamesByKey = new Map<string, string[]>();

  tasks.forEach((task) => {
    if (task.createdByDeptId !== deptId) return;
    if (task.taskType !== targetType) return;
    if (excludeTaskId && task.taskId === excludeTaskId) return;
    if (!isTaskActive(task, now)) return;

    const list = sourceKind === 'account' ? task.accountIds ?? [] : task.siteDomains ?? [];
    list.forEach((key) => {
      if (!key) return;
      keys.add(key);
      const existing = taskNamesByKey.get(key) ?? [];
      if (!existing.includes(task.taskName)) {
        existing.push(task.taskName);
        taskNamesByKey.set(key, existing);
      }
    });
  });

  return { keys, taskNamesByKey };
}

/**
 * 获取某部门当前的实时账号与站点占用概览（用于顶栏与后台配置表）
 */
export function getDeptQuotaSnapshot(
  dept: Department,
  tasks: SourceControlTask[],
  now = dayjs()
) {
  const accountSet = getDeptMonitoredKeys(tasks, dept.id, 'account', undefined, now).keys;
  const siteSet = getDeptMonitoredKeys(tasks, dept.id, 'site', undefined, now).keys;

  const accountActiveCount = tasks.filter(
    (t) => t.createdByDeptId === dept.id && t.taskType === 'L2' && isTaskActive(t, now)
  ).length;
  const accountExpiredCount = tasks.filter(
    (t) => t.createdByDeptId === dept.id && t.taskType === 'L2' && !isTaskActive(t, now)
  ).length;
  const siteActiveCount = tasks.filter(
    (t) => t.createdByDeptId === dept.id && t.taskType === 'L3' && isTaskActive(t, now)
  ).length;
  const siteExpiredCount = tasks.filter(
    (t) => t.createdByDeptId === dept.id && t.taskType === 'L3' && !isTaskActive(t, now)
  ).length;

  return {
    accountUsed: accountSet.size,
    siteUsed: siteSet.size,
    accountLimit: dept.accountLimit,
    siteLimit: dept.siteLimit,
    limitEnabled: dept.limitEnabled,
    accountRemaining: dept.limitEnabled ? Math.max(0, dept.accountLimit - accountSet.size) : Infinity,
    siteRemaining: dept.limitEnabled ? Math.max(0, dept.siteLimit - siteSet.size) : Infinity,
    accountActiveCount,
    accountExpiredCount,
    siteActiveCount,
    siteExpiredCount,
  };
}

/**
 * 评估某任务草稿在当前部门下的配额占用情况
 */
export function evaluateTaskQuota(params: {
  dept: Department;
  tasks: SourceControlTask[];
  sourceKind: 'account' | 'site';
  selectedKeys: string[];
  excludeTaskId?: string;
  now?: dayjs.Dayjs;
}): QuotaSummary {
  const { dept, tasks, sourceKind, selectedKeys, excludeTaskId, now = dayjs() } = params;
  const unitLabel = sourceKind === 'account' ? '账号' : '站点';
  const limit = sourceKind === 'account' ? dept.accountLimit : dept.siteLimit;
  const enabled = dept.limitEnabled;

  // 包含当前任务原值的部门总占用
  const fullDept = getDeptMonitoredKeys(tasks, dept.id, sourceKind, undefined, now);
  // 排除当前正在编辑的任务后的占用
  const other = getDeptMonitoredKeys(tasks, dept.id, sourceKind, excludeTaskId, now);

  const uniqueSelected = Array.from(new Set(selectedKeys.filter(Boolean)));
  let reusedInCurrentCount = 0;
  let netNewCount = 0;

  uniqueSelected.forEach((key) => {
    if (other.keys.has(key)) {
      reusedInCurrentCount += 1;
    } else {
      netNewCount += 1;
    }
  });

  const otherTasksUsed = other.keys.size;
  const projectedTotal = otherTasksUsed + netNewCount;
  const exceedCount = enabled ? Math.max(0, projectedTotal - limit) : 0;
  const remainingBeforeCurrent = enabled ? Math.max(0, limit - otherTasksUsed) : Infinity;
  const remainingAfterCurrent = enabled ? Math.max(0, limit - projectedTotal) : Infinity;

  return {
    enabled,
    sourceKind,
    unitLabel,
    limit,
    deptUsedTotal: fullDept.keys.size,
    otherTasksUsed,
    currentSelectedCount: uniqueSelected.length,
    reusedInCurrentCount,
    netNewCount,
    projectedTotal,
    remainingBeforeCurrent,
    remainingAfterCurrent,
    isExceeded: enabled && projectedTotal > limit,
    exceedCount,
    reusedKeys: other.keys,
    otherTaskNamesByKey: other.taskNamesByKey,
  };
}

/**
 * 校验向当前任务草稿批量追加信源是否超出额度（整批阻断）
 */
export function validateAddItems(params: {
  dept: Department;
  tasks: SourceControlTask[];
  sourceKind: 'account' | 'site';
  currentKeys: string[];
  addingKeys: string[];
  excludeTaskId?: string;
  now?: dayjs.Dayjs;
}): {
  allowed: boolean;
  message: string;
  detailText: string;
  summary: QuotaSummary;
  newUniqueCount: number;
  reusedAddedCount: number;
} {
  const { dept, tasks, sourceKind, currentKeys, addingKeys, excludeTaskId, now = dayjs() } = params;
  const currentSet = new Set(currentKeys.filter(Boolean));
  const mergedSet = new Set([...currentSet, ...addingKeys.filter(Boolean)]);

  const beforeSummary = evaluateTaskQuota({
    dept,
    tasks,
    sourceKind,
    selectedKeys: Array.from(currentSet),
    excludeTaskId,
    now,
  });

  const afterSummary = evaluateTaskQuota({
    dept,
    tasks,
    sourceKind,
    selectedKeys: Array.from(mergedSet),
    excludeTaskId,
    now,
  });

  let newUniqueCount = 0;
  let reusedAddedCount = 0;
  Array.from(new Set(addingKeys.filter(Boolean))).forEach((key) => {
    if (currentSet.has(key)) return;
    if (beforeSummary.reusedKeys.has(key)) {
      reusedAddedCount += 1;
    } else {
      newUniqueCount += 1;
    }
  });

  const unitLabel = sourceKind === 'account' ? '账号' : '站点';
  const baseMessage = buildQuotaExceedMessage(sourceKind);

  if (afterSummary.isExceeded) {
    const detailText = `本单位（${dept.name}）${unitLabel}上限为 ${afterSummary.limit} 个：其他生效任务已占用 ${afterSummary.otherTasksUsed} 个，本任务已净新增 ${beforeSummary.netNewCount} 个，本次尝试追加 ${newUniqueCount} 个新${unitLabel}（另有 ${reusedAddedCount} 个本单位已监测不占额度），合计将达 ${afterSummary.projectedTotal} 个，超出上限 ${afterSummary.exceedCount} 个。`;
    return {
      allowed: false,
      message: baseMessage,
      detailText,
      summary: afterSummary,
      newUniqueCount,
      reusedAddedCount,
    };
  }

  return {
    allowed: true,
    message: '',
    detailText: '',
    summary: afterSummary,
    newUniqueCount,
    reusedAddedCount,
  };
}

export function buildQuotaExceedMessage(sourceKind: 'account' | 'site'): string {
  return sourceKind === 'account'
    ? '可添加的账号超过数量限制，请减少需要监测的范围'
    : '可添加的站点超过数量限制，请减少需要监测的范围';
}
