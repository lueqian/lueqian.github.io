import React, { useMemo, useState } from 'react';
import { App, Dropdown, Empty, Tooltip } from 'antd';
import dayjs from 'dayjs';
import {
  Activity,
  ChevronRight,
  Clock,
  Flame,
  Globe,
  MoreHorizontal,
  Users,
} from 'lucide-react';
import { getTaskTimeStatus, isTaskActive } from '../quota';
import { useAppStore } from '../store';
import {
  EMERGENCY_MODE_OPTIONS,
  SourceControlTask,
  TASK_CARD_SORT,
  TASK_TYPE_MAP,
  TASK_TYPE_OPTIONS,
  TaskType,
} from '../types';

const MODE_STYLE_MAP = EMERGENCY_MODE_OPTIONS.reduce(
  (acc, item) => {
    acc[item.value] = { color: item.color, bgColor: item.bgColor };
    return acc;
  },
  {} as Record<string, { color: string; bgColor: string }>
);

const TaskRowCard: React.FC<{
  task: SourceControlTask;
  isL5?: boolean;
}> = ({ task, isL5 = false }) => {
  const { openTaskDetail, openTaskModal, deleteTask, setAllTasksModalOpen } = useAppStore();
  const { modal, message } = App.useApp();

  const timeStatus = getTaskTimeStatus(task);
  const modeStyle = MODE_STYLE_MAP[task.emergencyMode] ?? {
    color: '#2563EB',
    bgColor: '#EFF6FF',
  };
  const canOpenDetail = ['L1', 'L2', 'L3', 'L4', 'L6'].includes(task.taskType);
  const isRatePositive = task.rate24ColumnTotal.startsWith('+');
  const isRateNegative = task.rate24ColumnTotal.startsWith('-');

  const handleCardClick = () => {
    if (canOpenDetail) {
      openTaskDetail(task.taskType, task.taskId);
    } else if (task.taskType === 'L8') {
      setAllTasksModalOpen(true);
    } else {
      openTaskModal({ mode: 'detail', task });
    }
  };

  const handleDelete = () => {
    modal.confirm({
      title: '确认删除该任务？',
      content:
        task.taskType === 'L2' || task.taskType === 'L3'
          ? `删除「${task.taskName}」后，该任务不再占用所属单位（${task.createdByDeptName}）的${task.taskType === 'L2' ? '账号' : '站点'}限额。`
          : `确认删除「${task.taskName}」吗？删除后无法恢复。`,
      okText: '确认删除',
      okButtonProps: { danger: true },
      cancelText: '取消',
      onOk: () => {
        deleteTask(task.taskId);
        message.success('任务已删除，关联额度已即时重算');
      },
    });
  };

  return (
    <div
      onClick={handleCardClick}
      className="group rounded-lg bg-[#F8FAFC] hover:bg-[#EFF6FF]/75 border border-slate-200/80 hover:border-blue-300 px-3 py-2.5 transition-all cursor-pointer"
    >
      {/* 第一行：任务名 + 状态 + 排班 + 处置模式 + 单位 + 更多操作 */}
      <div className="flex items-center gap-2 min-w-0">
        {isL5 && (
          <span
            className="shrink-0 w-1.5 h-5 rounded-full"
            style={{ backgroundColor: modeStyle.color }}
          />
        )}
        <Tooltip title={task.taskName} mouseEnterDelay={0.4}>
          <div className="text-[14px] font-medium text-slate-800 group-hover:text-[#2563EB] truncate min-w-0 flex-1 transition-colors">
            {task.taskName}
          </div>
        </Tooltip>

        <div className="flex items-center gap-1.5 shrink-0">
          {timeStatus.tone === 'expired' && (
            <span className="px-1.5 py-0.5 rounded text-[11px] bg-slate-200/80 text-slate-500">
              已过期
            </span>
          )}
          {timeStatus.tone === 'pending' && (
            <span className="px-1.5 py-0.5 rounded text-[11px] bg-amber-100 text-amber-700">
              未开始
            </span>
          )}
          {task.todayDutyCount > 0 && (
            <Tooltip title={`今日有 ${task.todayDutyCount} 人值守`}>
              <span className="px-1.5 py-0.5 rounded text-[11px] font-medium bg-blue-100 text-[#2563EB]">
                班
              </span>
            </Tooltip>
          )}
          <span
            className="px-1.5 py-0.5 rounded text-[11px] font-medium"
            style={{ color: modeStyle.color, backgroundColor: modeStyle.bgColor }}
          >
            {task.emergencyMode}
          </span>
          <span className="hidden 2xl:inline-block max-w-[100px] truncate text-[11px] text-slate-500">
            {task.createdByDeptName}
          </span>
        </div>

        <div onClick={(e) => e.stopPropagation()} className="shrink-0">
          <Dropdown
            trigger={['click']}
            menu={{
              items: [
                {
                  key: 'view',
                  label: canOpenDetail ? '进入任务详情' : '查看任务详情',
                  onClick: () =>
                    canOpenDetail
                      ? openTaskDetail(task.taskType, task.taskId)
                      : openTaskModal({ mode: 'detail', task }),
                },
                {
                  key: 'edit',
                  label: '编辑任务',
                  onClick: () => openTaskModal({ mode: 'edit', task }),
                },
                { type: 'divider' },
                {
                  key: 'delete',
                  danger: true,
                  label: '删除任务',
                  onClick: handleDelete,
                },
              ],
            }}
          >
            <button
              type="button"
              className="w-6 h-6 rounded hover:bg-slate-200/70 flex items-center justify-center text-slate-400 hover:text-slate-700 border-0 bg-transparent cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </Dropdown>
        </div>
      </div>

      {/* 第二行：L5 展示要求正文，其余类型展示核心统计指标 */}
      {isL5 ? (
        <div className="mt-1.5 text-[12.5px] leading-5 text-slate-600 line-clamp-3 whitespace-pre-line">
          {task.taskRequire}
        </div>
      ) : (
        <div className="mt-2 flex items-center justify-between gap-2 text-[12px] text-slate-600">
          <div className="flex items-center gap-3 min-w-0">
            {['L1', 'L4', 'L6', 'L8'].includes(task.taskType) && (
              <Tooltip title="累计监测声量">
                <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                  <Activity className="w-3.5 h-3.5 text-[#2563EB]" />
                  {task.total.toLocaleString()}
                </span>
              </Tooltip>
            )}
            {task.taskType === 'L2' && (
              <Tooltip title="关联重点账号数">
                <span className="inline-flex items-center gap-1 text-rose-600 font-medium">
                  <Users className="w-3.5 h-3.5" />
                  {task.accountIds?.length ?? 0} 个账号
                </span>
              </Tooltip>
            )}
            {task.taskType === 'L3' && (
              <Tooltip title="关联重点阵地站点数">
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <Globe className="w-3.5 h-3.5" />
                  {task.siteDomains?.length ?? 0} 个站点
                </span>
              </Tooltip>
            )}

            <Tooltip title="近 24 小时新增及环比">
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                {task.near24ColumnTotal > 0 ? task.near24ColumnTotal : '暂无新增'}
                {task.near24ColumnTotal > 0 && (
                  <span
                    className={
                      isRatePositive
                        ? 'text-rose-600 font-medium'
                        : isRateNegative
                          ? 'text-emerald-600 font-medium'
                          : 'text-slate-400'
                    }
                  >
                    {task.rate24ColumnTotal}
                  </span>
                )}
              </span>
            </Tooltip>
          </div>

          {['L1', 'L4', 'L6'].includes(task.taskType) && (
            <Tooltip
              title={
                task.hotList && task.hotList.length > 0
                  ? task.hotList
                      .map((h) => `${h.site}热榜第${h.rank}：${h.title}（${h.heat}）`)
                      .join('\n')
                  : '当前未上热榜'
              }
            >
              <span className="inline-flex items-center gap-1 text-[11.5px] shrink-0">
                <Flame
                  className={`w-3.5 h-3.5 ${
                    task.hotRank ? 'text-orange-500' : 'text-slate-300'
                  }`}
                />
                <span className={task.hotRank ? 'text-orange-600 font-medium' : 'text-slate-400'}>
                  {task.hotRank ? `${task.hotSite ?? ''} #${task.hotRank}` : '未上榜'}
                </span>
              </span>
            </Tooltip>
          )}
        </div>
      )}
    </div>
  );
};

export const TodayView: React.FC = () => {
  const {
    tasks,
    nodes,
    selectedDeptFilter,
    openNodeModal,
    openTaskDetail,
    setAllTasksModalOpen,
  } = useAppStore();
  const [highlightType, setHighlightType] = useState<TaskType | 'ALL'>('ALL');

  const filteredTasks = useMemo(() => {
    if (!selectedDeptFilter) return tasks;
    return tasks.filter(
      (t) =>
        t.createdByDeptId === selectedDeptFilter ||
        t.taskDeptIds.includes(selectedDeptFilter)
    );
  }, [tasks, selectedDeptFilter]);

  const activeTasksCountByType = useMemo(() => {
    const map: Record<TaskType, number> = {
      L1: 0,
      L2: 0,
      L3: 0,
      L4: 0,
      L5: 0,
      L6: 0,
      L8: 0,
    };
    filteredTasks.forEach((t) => {
      map[t.taskType] += 1;
    });
    return map;
  }, [filteredTasks]);

  const totalCount = filteredTasks.length;

  const groupedTasks = useMemo(() => {
    const groups: Partial<Record<TaskType, SourceControlTask[]>> = {};
    filteredTasks.forEach((t) => {
      if (highlightType !== 'ALL' && t.taskType !== highlightType) return;
      if (!groups[t.taskType]) groups[t.taskType] = [];
      groups[t.taskType]!.push(t);
    });
    // 生效中排前面，已过期沉底
    Object.values(groups).forEach((arr) => {
      arr?.sort((a, b) => Number(isTaskActive(b)) - Number(isTaskActive(a)));
    });
    return groups;
  }, [filteredTasks, highlightType]);

  const l5Tasks = groupedTasks.L5 ?? [];
  const rightTypes = TASK_TYPE_OPTIONS.filter(
    (t) => t.value !== 'L5' && (groupedTasks[t.value]?.length ?? 0) > 0
  ).sort((a, b) => TASK_CARD_SORT[a.value] - TASK_CARD_SORT[b.value]);

  const todayNodes = useMemo(() => {
    const now = dayjs();
    return nodes.filter((n) => dayjs(n.endTime).isAfter(now.subtract(1, 'day')));
  }, [nodes]);

  return (
    <div className="flex flex-col gap-4">
      {/* 顶部行：数据概览（54%）+ 敏感时间/事件节点（46%） */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 sc2-overview-card rounded-lg px-5 py-3.5 flex flex-col justify-between min-h-[132px]">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-semibold text-slate-800">数据概览</span>
            {highlightType !== 'ALL' && (
              <button
                type="button"
                onClick={() => setHighlightType('ALL')}
                className="text-xs text-[#2563EB] hover:underline border-0 bg-transparent cursor-pointer"
              >
                显示全部类型
              </button>
            )}
          </div>
          <div className="flex items-stretch gap-1 overflow-x-auto sc2-scroll pt-2">
            <button
              type="button"
              onClick={() => setHighlightType('ALL')}
              className={`flex-1 min-w-[76px] rounded-md px-2 py-2 flex flex-col items-center justify-center transition-colors border-0 cursor-pointer ${
                highlightType === 'ALL'
                  ? 'bg-[#2563EB]/10'
                  : 'bg-transparent hover:bg-white/70'
              }`}
            >
              <span className="text-[26px] font-semibold leading-8 text-[#2563EB]">
                {totalCount}
              </span>
              <span className="text-[12px] text-slate-600 mt-1 whitespace-nowrap">今日任务</span>
            </button>

            {TASK_TYPE_OPTIONS.map((t) => {
              const count = activeTasksCountByType[t.value];
              const isSelected = highlightType === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => setHighlightType(isSelected ? 'ALL' : t.value)}
                  className={`flex-1 min-w-[72px] rounded-md px-2 py-2 flex flex-col items-center justify-center transition-colors border-0 cursor-pointer relative ${
                    isSelected
                      ? 'bg-white shadow-sm ring-1 ring-blue-300'
                      : 'bg-transparent hover:bg-white/70'
                  }`}
                >
                  <span className="text-[24px] font-semibold leading-8 text-slate-800">
                    {count}
                  </span>
                  <span className="text-[12px] text-slate-500 mt-1 whitespace-nowrap">
                    {t.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 sc2-node-card rounded-lg px-5 py-3.5 flex flex-col justify-between min-h-[132px]">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-semibold text-rose-600">敏感时间/事件节点</span>
            <button
              type="button"
              onClick={() => openNodeModal({ mode: 'create', node: null })}
              className="text-xs text-rose-600 hover:underline border-0 bg-transparent cursor-pointer"
            >
              + 新增节点
            </button>
          </div>
          {todayNodes.length > 0 ? (
            <div className="flex items-center gap-2.5 overflow-x-auto sc2-scroll pt-2 pb-0.5">
              {todayNodes.map((node, index) => (
                <Tooltip
                  key={node.id}
                  placement="bottom"
                  title={
                    <div className="text-xs space-y-1">
                      <div className="font-semibold">{node.name}</div>
                      <div>
                        时间：{dayjs(node.startTime).format('MM-DD')} 至{' '}
                        {dayjs(node.endTime).format('MM-DD')}
                      </div>
                      {node.descr && <div>说明：{node.descr}</div>}
                    </div>
                  }
                >
                  <button
                    type="button"
                    onClick={() => openNodeModal({ mode: 'edit', node })}
                    className="shrink-0 w-[132px] h-[64px] rounded-md bg-rose-500/[0.08] hover:bg-rose-500/[0.14] border border-rose-200/70 px-3 py-2 text-left transition-colors cursor-pointer"
                  >
                    <div className="text-[11px] text-slate-500 leading-4">
                      节点 {index + 1} · {dayjs(node.startTime).format('MM/DD')}
                    </div>
                    <div className="text-[14px] font-medium text-rose-600 truncate mt-1">
                      {node.name}
                    </div>
                  </button>
                </Tooltip>
              ))}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-400">
              暂无生效中的节点信息
            </div>
          )}
        </div>
      </div>

      {/* 底部主体：左侧 L5 工作要求（30%）+ 右侧动态分组任务网格 */}
      {totalCount === 0 ? (
        <div className="sc2-panel-card py-16">
          <Empty description="当前筛选条件下暂无布控任务" />
        </div>
      ) : (
        <div
          className={`grid gap-4 ${
            l5Tasks.length > 0 && rightTypes.length > 0
              ? 'grid-cols-1 xl:grid-cols-12'
              : 'grid-cols-1'
          }`}
        >
          {l5Tasks.length > 0 && (
            <section
              className={`sc2-panel-card p-4 flex flex-col ${
                rightTypes.length > 0 ? 'xl:col-span-4' : ''
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2 h-4 rounded-sm"
                    style={{ backgroundColor: TASK_TYPE_MAP.L5.color }}
                  />
                  <h3 className="text-[15px] font-semibold text-slate-800 m-0">
                    工作要求
                  </h3>
                  <span className="text-xs text-slate-400">（{l5Tasks.length}）</span>
                </div>
              </div>
              <div className="flex flex-col gap-2.5 max-h-[600px] overflow-y-auto sc2-scroll pr-1">
                {l5Tasks.map((task) => (
                  <TaskRowCard key={task.taskId} task={task} isL5 />
                ))}
              </div>
            </section>
          )}

          {rightTypes.length > 0 && (
            <div
              className={`grid gap-4 ${
                l5Tasks.length > 0 ? 'xl:col-span-8' : ''
              } ${
                rightTypes.length === 1
                  ? 'grid-cols-1'
                  : rightTypes.length === 2
                    ? 'grid-cols-1 md:grid-cols-2'
                    : 'grid-cols-1 md:grid-cols-2 2xl:grid-cols-3'
              }`}
            >
              {rightTypes.map((meta) => {
                const list = groupedTasks[meta.value] ?? [];
                return (
                  <section
                    key={meta.value}
                    className="sc2-panel-card p-4 flex flex-col min-h-[260px]"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2 h-4 rounded-sm shrink-0"
                          style={{ backgroundColor: meta.color }}
                        />
                        <h3 className="text-[15px] font-semibold text-slate-800 truncate m-0">
                          {meta.label}
                        </h3>
                        <span className="text-xs text-slate-400 shrink-0">
                          （{list.length}）
                        </span>
                      </div>

                      {meta.hasDetailTab ? (
                        <button
                          type="button"
                          onClick={() => openTaskDetail(meta.value)}
                          className="inline-flex items-center gap-0.5 text-xs text-[#2563EB] hover:underline border-0 bg-transparent cursor-pointer shrink-0"
                        >
                          更多
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : meta.value === 'L8' ? (
                        <button
                          type="button"
                          onClick={() => setAllTasksModalOpen(true)}
                          className="inline-flex items-center gap-0.5 text-xs text-[#2563EB] hover:underline border-0 bg-transparent cursor-pointer shrink-0"
                        >
                          所有任务
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : null}
                    </div>

                    <div className="flex flex-col gap-2.5 flex-1 max-h-[340px] overflow-y-auto sc2-scroll pr-1">
                      {list.map((task) => (
                        <TaskRowCard key={task.taskId} task={task} />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
