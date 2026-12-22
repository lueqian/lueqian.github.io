import React, { useMemo, useState } from 'react';
import { App, Button, Input, Modal, Select, Space, Tag } from 'antd';
import dayjs from 'dayjs';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '../store';
import { DutyRecord, SourceControlTask, TASK_TYPE_MAP, TaskType } from '../types';

interface DutyViewProps {
  /** 当嵌入二级详情页的「排班管理」页签时，限定只展示单个任务 */
  scopedTaskId?: string;
}

const FEEDBACK_OPTIONS: DutyRecord['feedbackPeriod'][] = [
  '每2小时',
  '每4小时',
  '每日一次',
  '实时反馈',
];

const DEPT_COLORS = [
  { bg: '#DBEAFE', text: '#1D4ED8' },
  { bg: '#D1FAE5', text: '#047857' },
  { bg: '#EDE9FE', text: '#6D28D9' },
  { bg: '#FEF3C7', text: '#B45309' },
  { bg: '#FFE4E6', text: '#BE123C' },
];

export const DutyView: React.FC<DutyViewProps> = ({ scopedTaskId }) => {
  const {
    tasks,
    departments,
    dutyFilter,
    setDutyFilter,
    dutyRecords,
    upsertDutyRecords,
    deleteDutyRecord,
  } = useAppStore();
  const { message } = App.useApp();

  const [editModal, setEditModal] = useState<{
    open: boolean;
    task?: SourceControlTask;
    date?: string;
    existing?: DutyRecord;
  }>({ open: false });

  const [formDeptId, setFormDeptId] = useState<string>('dept-yuzhong');
  const [formUser, setFormUser] = useState<string>('李华');
  const [formPeriod, setFormPeriod] = useState<DutyRecord['feedbackPeriod']>('每4小时');
  const [formDays, setFormDays] = useState<number>(1);
  const [formNote, setFormNote] = useState<string>('');

  const dateList = useMemo(() => {
    const start = dayjs(dutyFilter.dateRange[0]);
    const end = dayjs(dutyFilter.dateRange[1]);
    const diff = Math.min(20, Math.max(6, end.diff(start, 'day')));
    const weekdayNames = ['日', '一', '二', '三', '四', '五', '六'];
    return Array.from({ length: diff + 1 }, (_, i) => {
      const d = start.add(i, 'day');
      return {
        date: d.format('YYYY-MM-DD'),
        dayNum: d.format('MM/DD'),
        weekday: `周${weekdayNames[d.day()]}`,
        isToday: d.isSame(dayjs(), 'day'),
      };
    });
  }, [dutyFilter.dateRange]);

  const visibleTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (scopedTaskId) return t.taskId === scopedTaskId;
      if (dutyFilter.taskTypes.length && !dutyFilter.taskTypes.includes(t.taskType)) {
        return false;
      }
      if (dutyFilter.keyword && !t.taskName.includes(dutyFilter.keyword.trim())) {
        return false;
      }
      if (
        dutyFilter.deptIds.length &&
        !dutyFilter.deptIds.some(
          (id) => t.createdByDeptId === id || t.taskDeptIds.includes(id)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [tasks, scopedTaskId, dutyFilter]);

  const groupedByType = useMemo(() => {
    const groups: { taskType: TaskType; items: SourceControlTask[] }[] = [];
    const order: TaskType[] = ['L1', 'L2', 'L3', 'L4', 'L6', 'L5', 'L8'];
    order.forEach((tt) => {
      const items = visibleTasks.filter((t) => t.taskType === tt);
      if (items.length) groups.push({ taskType: tt, items });
    });
    return groups;
  }, [visibleTasks]);

  const shiftRange = (direction: -1 | 1) => {
    const start = dayjs(dutyFilter.dateRange[0]);
    const end = dayjs(dutyFilter.dateRange[1]);
    const span = Math.max(7, end.diff(start, 'day'));
    setDutyFilter((prev) => ({
      ...prev,
      dateRange: [
        start.add(direction * span, 'day').format('YYYY-MM-DD'),
        end.add(direction * span, 'day').format('YYYY-MM-DD'),
      ],
    }));
  };

  const openCellEditor = (
    task: SourceControlTask,
    date: string,
    existing?: DutyRecord
  ) => {
    setEditModal({ open: true, task, date, existing });
    setFormDeptId(existing?.deptId ?? task.createdByDeptId);
    setFormUser(existing?.dutyUser ?? task.createdByUserName);
    setFormPeriod(existing?.feedbackPeriod ?? '每4小时');
    setFormDays(1);
    setFormNote(existing?.note ?? '');
  };

  const handleSaveDuty = () => {
    if (!editModal.task || !editModal.date) return;
    const dept = departments.find((d) => d.id === formDeptId) ?? departments[0];
    const start = dayjs(editModal.date);
    const records: DutyRecord[] = Array.from(
      { length: Math.max(1, Math.min(7, formDays)) },
      (_, idx) => {
        const dStr = start.add(idx, 'day').format('YYYY-MM-DD');
        return {
          id:
            idx === 0 && editModal.existing
              ? editModal.existing.id
              : `duty-${editModal.task!.taskId}-${dStr}-${dept.id}`,
          taskId: editModal.task!.taskId,
          taskType: editModal.task!.taskType,
          deptId: dept.id,
          deptName: dept.name,
          date: dStr,
          shiftLabel: idx % 2 === 0 ? '白班' : '晚班',
          dutyUser: formUser.trim() || '值班民警',
          feedbackPeriod: formPeriod,
          status: editModal.existing?.status ?? '待反馈',
          note: formNote.trim() || undefined,
        };
      }
    );
    upsertDutyRecords(records);
    setEditModal({ open: false });
    message.success(`已保存 ${records.length} 天排班安排`);
  };

  return (
    <div className="sc2-panel-card overflow-hidden flex flex-col">
      {/* 头部日期翻页与日期列 */}
      <div className="overflow-x-auto sc2-scroll">
        <div className="min-w-[1060px]">
          <div className="grid grid-cols-[220px_1fr] bg-slate-50 border-b border-slate-200">
            <div className="px-3 py-2.5 flex items-center justify-between border-r border-slate-200">
              <Button
                size="small"
                type="text"
                icon={<ChevronLeft className="w-4 h-4" />}
                onClick={() => shiftRange(-1)}
              />
              <span className="text-[13px] font-semibold text-slate-700">
                {dayjs(dutyFilter.dateRange[0]).format('YYYY年MM月')}
              </span>
              <Button
                size="small"
                type="text"
                icon={<ChevronRight className="w-4 h-4" />}
                onClick={() => shiftRange(1)}
              />
            </div>

            <div
              className="grid"
              style={{ gridTemplateColumns: `repeat(${dateList.length}, minmax(0, 1fr))` }}
            >
              {dateList.map((d) => (
                <div
                  key={d.date}
                  className={`py-2 px-1 text-center border-r border-slate-200 last:border-r-0 ${
                    d.isToday ? 'bg-blue-50' : ''
                  }`}
                >
                  <div
                    className={`text-[12px] font-semibold ${
                      d.isToday ? 'text-[#2563EB]' : 'text-slate-700'
                    }`}
                  >
                    {d.dayNum}
                  </div>
                  <div className="text-[11px] text-slate-400">{d.weekday}</div>
                </div>
              ))}
            </div>
          </div>

          {/* 排班主体 */}
          <div className="divide-y divide-slate-200">
            {groupedByType.map((group) => (
              <div key={group.taskType}>
                {!scopedTaskId && (
                  <div className="px-4 py-1.5 bg-slate-50/70 text-[12px] font-semibold text-slate-600 border-b border-slate-100">
                    {TASK_TYPE_MAP[group.taskType].label}（{group.items.length}）
                  </div>
                )}

                {group.items.map((task) => (
                  <div
                    key={task.taskId}
                    className="grid grid-cols-[220px_1fr] hover:bg-slate-50/60 transition-colors border-b border-slate-100 last:border-b-0"
                  >
                    <div className="px-3 py-3 border-r border-slate-200 flex flex-col justify-center">
                      <div className="text-[13px] font-medium text-slate-800 truncate">
                        {task.taskName}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5 truncate">
                        {task.createdByDeptName}
                      </div>
                    </div>

                    <div
                      className="grid"
                      style={{ gridTemplateColumns: `repeat(${dateList.length}, minmax(0, 1fr))` }}
                    >
                      {dateList.map((d) => {
                        const cellRecords = dutyRecords.filter(
                          (r) => r.taskId === task.taskId && r.date === d.date
                        );
                        const first = cellRecords[0];
                        const colorIdx = first
                          ? Math.abs(
                              first.deptId.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
                            ) % DEPT_COLORS.length
                          : 0;
                        return (
                          <div
                            key={d.date}
                            onClick={() => openCellEditor(task, d.date, first)}
                            className={`min-h-[60px] p-1 border-r border-slate-100 last:border-r-0 flex flex-col justify-center gap-1 cursor-pointer group hover:bg-blue-50/60 transition-colors ${
                              d.isToday ? 'bg-blue-50/30' : ''
                            }`}
                          >
                            {first ? (
                              <div
                                className="rounded px-1.5 py-1 text-[11px] leading-tight"
                                style={{
                                  backgroundColor: DEPT_COLORS[colorIdx].bg,
                                  color: DEPT_COLORS[colorIdx].text,
                                }}
                              >
                                <div className="font-semibold truncate">
                                  {first.deptName.replace('区分局', '')}
                                </div>
                                <div className="opacity-85 truncate">
                                  {first.dutyUser} · {first.feedbackPeriod.replace('反馈', '')}
                                </div>
                              </div>
                            ) : (
                              <div className="hidden group-hover:flex items-center justify-center text-slate-400">
                                <Plus className="w-3.5 h-3.5" />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 新增/编辑排班弹窗 */}
      <Modal
        open={editModal.open}
        title={editModal.existing ? '编辑值班排班' : '新增值班排班'}
        onCancel={() => setEditModal({ open: false })}
        width={480}
        footer={
          <div className="flex items-center justify-between pt-2">
            <div>
              {editModal.existing && (
                <Button
                  danger
                  icon={<Trash2 className="w-3.5 h-3.5" />}
                  onClick={() => {
                    deleteDutyRecord(editModal.existing!.id);
                    setEditModal({ open: false });
                    message.success('已移除该条排班');
                  }}
                >
                  删除排班
                </Button>
              )}
            </div>
            <Space>
              <Button onClick={() => setEditModal({ open: false })}>取消</Button>
              <Button type="primary" onClick={handleSaveDuty}>
                保存
              </Button>
            </Space>
          </div>
        }
      >
        <div className="space-y-4 py-2">
          <div>
            <div className="text-[12px] text-slate-500 mb-1">任务名称</div>
            <div className="text-[14px] font-medium text-slate-800">
              {editModal.task?.taskName}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="sc2-form-label">值班日期</label>
              <Tag color="blue" className="text-[13px] py-1 px-2.5">
                {editModal.date}
              </Tag>
            </div>
            <div>
              <label className="sc2-form-label">连续排班天数</label>
              <Select
                className="w-full"
                value={formDays}
                onChange={setFormDays}
                options={[1, 2, 3, 5, 7].map((n) => ({ value: n, label: `${n} 天` }))}
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="sc2-form-label sc2-form-label-required">值班单位</label>
              <Select
                className="w-full"
                value={formDeptId}
                onChange={setFormDeptId}
                options={departments.map((d) => ({ value: d.id, label: d.name }))}
              />
            </div>
            <div>
              <label className="sc2-form-label">值班人员</label>
              <Input
                value={formUser}
                onChange={(e) => setFormUser(e.target.value)}
                placeholder="请输入值班人员"
              />
            </div>
          </div>
          <div>
            <label className="sc2-form-label">反馈周期</label>
            <Select
              className="w-full"
              value={formPeriod}
              onChange={setFormPeriod}
              options={FEEDBACK_OPTIONS.map((f) => ({ value: f, label: f }))}
            />
          </div>
          <div>
            <label className="sc2-form-label">排班备注</label>
            <Input.TextArea
              rows={2}
              value={formNote}
              onChange={(e) => setFormNote(e.target.value)}
              placeholder="可选填写盯控要点或交接要求"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};
