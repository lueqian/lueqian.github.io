import React, { useMemo, useState } from 'react';
import { App, Button, Descriptions, Drawer, Segmented, Space, Tag } from 'antd';
import dayjs from 'dayjs';
import { ChevronLeft, ChevronRight, Edit3, ExternalLink, Trash2 } from 'lucide-react';
import { getTaskTimeStatus } from '../quota';
import { useAppStore } from '../store';
import { SensitiveNode, SourceControlTask, TASK_TYPE_MAP } from '../types';

type CalendarEvent =
  | { kind: 'task'; id: string; title: string; start: dayjs.Dayjs; end: dayjs.Dayjs; className: string; raw: SourceControlTask }
  | { kind: 'node'; id: string; title: string; start: dayjs.Dayjs; end: dayjs.Dayjs; className: string; raw: SensitiveNode };

const WEEKDAYS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];

export const CalendarView: React.FC = () => {
  const {
    tasks,
    nodes,
    calendarTypes,
    openTaskDetail,
    openTaskModal,
    deleteTask,
    openNodeModal,
    deleteNode,
  } = useAppStore();
  const { modal, message } = App.useApp();

  const [periodMode, setPeriodMode] = useState<'month' | 'week'>('month');
  const [cursorDate, setCursorDate] = useState<dayjs.Dayjs>(dayjs());
  const [activeEvent, setActiveEvent] = useState<CalendarEvent | null>(null);

  const calendarDays = useMemo(() => {
    if (periodMode === 'week') {
      const dow = (cursorDate.day() + 6) % 7; // 周一 = 0
      const start = cursorDate.subtract(dow, 'day').startOf('day');
      return Array.from({ length: 7 }, (_, i) => start.add(i, 'day'));
    }
    const monthStart = cursorDate.startOf('month');
    const startDow = (monthStart.day() + 6) % 7;
    const gridStart = monthStart.subtract(startDow, 'day');
    return Array.from({ length: 42 }, (_, i) => gridStart.add(i, 'day'));
  }, [periodMode, cursorDate]);

  const events = useMemo<CalendarEvent[]>(() => {
    const showAll = calendarTypes.length === 0;
    const result: CalendarEvent[] = [];

    nodes.forEach((node) => {
      if (!showAll && !calendarTypes.includes('N1')) return;
      result.push({
        kind: 'node',
        id: node.id,
        title: node.name,
        start: dayjs(node.startTime).startOf('day'),
        end: dayjs(node.endTime).endOf('day'),
        className: 'sc2-cal-N1',
        raw: node,
      });
    });

    tasks.forEach((task) => {
      if (!showAll && !calendarTypes.includes(task.taskType)) return;
      const start = dayjs(task.startTime).startOf('day');
      const end = task.isLongTerm === 1 || !task.endTime ? dayjs().add(2, 'month') : dayjs(task.endTime).endOf('day');
      result.push({
        kind: 'task',
        id: task.taskId,
        title: task.taskName,
        start,
        end,
        className: `sc2-cal-${task.taskType}`,
        raw: task,
      });
    });

    return result;
  }, [tasks, nodes, calendarTypes]);

  const today = dayjs().startOf('day');

  const shiftPeriod = (delta: number) => {
    setCursorDate((prev) =>
      periodMode === 'month' ? prev.add(delta, 'month') : prev.add(delta, 'week')
    );
  };

  return (
    <div className="sc2-panel-card p-4 flex flex-col gap-3">
      {/* 日历头部 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            size="small"
            icon={<ChevronLeft className="w-4 h-4" />}
            onClick={() => shiftPeriod(-1)}
          />
          <span className="text-[16px] font-semibold text-slate-800 min-w-[120px] text-center">
            {periodMode === 'month'
              ? cursorDate.format('YYYY年M月')
              : `${calendarDays[0].format('MM/DD')} - ${calendarDays[6].format('MM/DD')}`}
          </span>
          <Button
            size="small"
            icon={<ChevronRight className="w-4 h-4" />}
            onClick={() => shiftPeriod(1)}
          />
          <Button size="small" onClick={() => setCursorDate(dayjs())}>
            回到今天
          </Button>
        </div>

        <Segmented
          value={periodMode}
          onChange={(v) => setPeriodMode(v as 'month' | 'week')}
          options={[
            { label: '月视图', value: 'month' },
            { label: '周视图', value: 'week' },
          ]}
        />
      </div>

      {/* 星期表头 */}
      <div className="grid grid-cols-7 border-t border-l border-slate-200 rounded-t-md overflow-hidden">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="bg-slate-50 border-r border-b border-slate-200 py-2 text-center text-[13px] font-medium text-slate-600"
          >
            {day}
          </div>
        ))}
      </div>

      {/* 日期网格 */}
      <div className="grid grid-cols-7 border-l border-slate-200 -mt-3 rounded-b-md overflow-hidden">
        {calendarDays.map((day) => {
          const isToday = day.isSame(today, 'day');
          const isCurrentMonth = day.month() === cursorDate.month();
          const dayEvents = events.filter(
            (ev) => !day.isBefore(ev.start, 'day') && !day.isAfter(ev.end, 'day')
          );
          const maxVisible = periodMode === 'week' ? 12 : 4;
          const visible = dayEvents.slice(0, maxVisible);
          const hiddenCount = dayEvents.length - visible.length;

          return (
            <div
              key={day.format('YYYY-MM-DD')}
              className={`border-r border-b border-slate-200 p-1.5 flex flex-col gap-1 ${
                periodMode === 'week' ? 'min-h-[340px]' : 'min-h-[120px]'
              } ${isCurrentMonth || periodMode === 'week' ? 'bg-white' : 'bg-slate-50/70'}`}
            >
              <div className="flex items-center justify-between px-1">
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[12px] font-medium ${
                    isToday
                      ? 'bg-[#2563EB] text-white'
                      : isCurrentMonth || periodMode === 'week'
                        ? 'text-slate-700'
                        : 'text-slate-400'
                  }`}
                >
                  {day.date()}
                </span>
                {dayEvents.length > 0 && (
                  <span className="text-[11px] text-slate-400">{dayEvents.length} 项</span>
                )}
              </div>

              <div className="flex flex-col gap-1">
                {visible.map((ev) => (
                  <button
                    key={`${ev.kind}-${ev.id}`}
                    type="button"
                    onClick={() => setActiveEvent(ev)}
                    className={`${ev.className} w-full text-left px-1.5 py-0.5 rounded-[3px] text-[11.5px] leading-4 truncate cursor-pointer border-0 hover:opacity-85 transition-opacity`}
                  >
                    {ev.kind === 'node' ? `[节点] ${ev.title}` : ev.title}
                  </button>
                ))}
                {hiddenCount > 0 && (
                  <span className="text-[11px] text-slate-500 pl-1">
                    +{hiddenCount} 项更多
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 日历详情抽屉 */}
      <Drawer
        open={Boolean(activeEvent)}
        onClose={() => setActiveEvent(null)}
        title={activeEvent?.kind === 'node' ? '敏感时间/事件节点详情' : '布控任务详情'}
        size="default"
        extra={
          activeEvent && (
            <Space>
              {activeEvent.kind === 'task' &&
                ['L1', 'L2', 'L3', 'L4', 'L6'].includes(activeEvent.raw.taskType) && (
                  <Button
                    size="small"
                    type="primary"
                    icon={<ExternalLink className="w-3.5 h-3.5" />}
                    onClick={() => {
                      const task = activeEvent.raw;
                      setActiveEvent(null);
                      openTaskDetail(task.taskType, task.taskId);
                    }}
                  >
                    监测详情
                  </Button>
                )}
              <Button
                size="small"
                icon={<Edit3 className="w-3.5 h-3.5" />}
                onClick={() => {
                  if (activeEvent.kind === 'task') {
                    openTaskModal({ mode: 'edit', task: activeEvent.raw });
                  } else {
                    openNodeModal({ mode: 'edit', node: activeEvent.raw });
                  }
                  setActiveEvent(null);
                }}
              >
                编辑
              </Button>
              <Button
                size="small"
                danger
                icon={<Trash2 className="w-3.5 h-3.5" />}
                onClick={() => {
                  const current = activeEvent;
                  modal.confirm({
                    title: current.kind === 'node' ? '确认删除节点？' : '确认删除任务？',
                    content: `删除「${current.title}」后立即生效。`,
                    okText: '删除',
                    okButtonProps: { danger: true },
                    cancelText: '取消',
                    onOk: () => {
                      if (current.kind === 'node') deleteNode(current.id);
                      else deleteTask(current.id);
                      setActiveEvent(null);
                      message.success('已删除');
                    },
                  });
                }}
              >
                删除
              </Button>
            </Space>
          )
        }
      >
        {activeEvent?.kind === 'node' && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="节点名称">{activeEvent.raw.name}</Descriptions.Item>
            <Descriptions.Item label="节点类型">
              <Tag color="error">敏感时间/事件节点</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="时间范围">
              {activeEvent.raw.startTime} 至 {activeEvent.raw.endTime}
            </Descriptions.Item>
            <Descriptions.Item label="关键词">
              {activeEvent.raw.keywords || '未配置'}
            </Descriptions.Item>
            <Descriptions.Item label="节点说明">
              {activeEvent.raw.descr || '暂无说明'}
            </Descriptions.Item>
          </Descriptions>
        )}

        {activeEvent?.kind === 'task' && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="任务名称">{activeEvent.raw.taskName}</Descriptions.Item>
            <Descriptions.Item label="任务类型">
              <Tag
                style={{
                  color: TASK_TYPE_MAP[activeEvent.raw.taskType].color,
                  backgroundColor: TASK_TYPE_MAP[activeEvent.raw.taskType].bgColor,
                  borderColor: TASK_TYPE_MAP[activeEvent.raw.taskType].borderColor,
                }}
              >
                {TASK_TYPE_MAP[activeEvent.raw.taskType].label}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="应急模式">{activeEvent.raw.emergencyMode}</Descriptions.Item>
            <Descriptions.Item label="任务状态">
              {getTaskTimeStatus(activeEvent.raw).label}
            </Descriptions.Item>
            <Descriptions.Item label="创建单位">
              {activeEvent.raw.createdByDeptName}（{activeEvent.raw.createdByUserName}）
            </Descriptions.Item>
            <Descriptions.Item label="执行时间">
              {activeEvent.raw.isLongTerm === 1
                ? `${activeEvent.raw.startTime} 起（长期）`
                : `${activeEvent.raw.startTime} 至 ${activeEvent.raw.endTime}`}
            </Descriptions.Item>
            {activeEvent.raw.taskType === 'L2' && (
              <Descriptions.Item label="关联账号数">
                {activeEvent.raw.accountIds?.length ?? 0} 个
              </Descriptions.Item>
            )}
            {activeEvent.raw.taskType === 'L3' && (
              <Descriptions.Item label="关联站点数">
                {activeEvent.raw.siteDomains?.length ?? 0} 个
              </Descriptions.Item>
            )}
            <Descriptions.Item label="任务要求">
              <span className="whitespace-pre-line">{activeEvent.raw.taskRequire}</span>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
};
