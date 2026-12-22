import React from 'react';
import { Button, DatePicker, Input, Select } from 'antd';
import dayjs from 'dayjs';
import { BellRing, Plus, Search } from 'lucide-react';
import { useAppStore } from '../store';
import {
  CALENDAR_TYPE_OPTIONS,
  DisplayView,
  TASK_TYPE_OPTIONS,
  TaskType,
} from '../types';

const VIEW_TABS: { key: DisplayView; label: string }[] = [
  { key: 'today', label: '今日' },
  { key: 'month', label: '当月' },
  { key: 'duty', label: '排班' },
  { key: 'dutyStatistics', label: '排班统计' },
];

export const OptionBar: React.FC = () => {
  const {
    displayView,
    setDisplayView,
    departments,
    selectedDeptFilter,
    setSelectedDeptFilter,
    calendarTypes,
    setCalendarTypes,
    dutyFilter,
    setDutyFilter,
    openNodeModal,
    openTaskModal,
  } = useAppStore();

  return (
    <div className="sc2-panel-card px-4 py-3 flex flex-wrap items-center gap-3">
      {/* 四视图分段切换 */}
      <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#2563EB] shrink-0">
        {VIEW_TABS.map((tab) => {
          const active = displayView === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setDisplayView(tab.key)}
              className={`px-3.5 h-8 rounded-md text-[13px] transition-all cursor-pointer border-0 whitespace-nowrap ${
                active
                  ? 'bg-white text-[#2563EB] font-semibold shadow-sm'
                  : 'bg-transparent text-white/90 hover:text-white hover:bg-white/15 font-medium'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 动态筛选器 */}
      {displayView === 'today' && (
        <div className="flex items-center gap-2">
          <span className="text-[13px] text-slate-600 whitespace-nowrap">日历归属：</span>
          <Select
            allowClear
            placeholder="全部单位"
            style={{ width: 180 }}
            value={selectedDeptFilter || undefined}
            onChange={(val) => setSelectedDeptFilter(val ?? '')}
            options={departments.map((d) => ({ value: d.id, label: d.name }))}
          />
        </div>
      )}

      {displayView === 'month' && (
        <div className="flex items-center gap-2">
          <span className="text-[13px] text-slate-600 whitespace-nowrap">日历类型：</span>
          <Select
            mode="multiple"
            allowClear
            maxTagCount="responsive"
            placeholder="全部类型（含敏感节点）"
            style={{ width: 260 }}
            value={calendarTypes}
            onChange={setCalendarTypes}
            options={CALENDAR_TYPE_OPTIONS}
          />
        </div>
      )}

      {(displayView === 'duty' || displayView === 'dutyStatistics') && (
        <div className="flex flex-wrap items-center gap-2.5">
          <Select
            mode="multiple"
            allowClear
            maxTagCount="responsive"
            placeholder="任务类型"
            style={{ width: 180 }}
            value={dutyFilter.taskTypes}
            onChange={(vals: TaskType[]) =>
              setDutyFilter((prev) => ({ ...prev, taskTypes: vals }))
            }
            options={TASK_TYPE_OPTIONS.map((t) => ({ value: t.value, label: t.label }))}
          />
          <Select
            mode="multiple"
            allowClear
            maxTagCount="responsive"
            placeholder="责任单位"
            style={{ width: 180 }}
            value={dutyFilter.deptIds}
            onChange={(vals: string[]) =>
              setDutyFilter((prev) => ({ ...prev, deptIds: vals }))
            }
            options={departments.map((d) => ({ value: d.id, label: d.name }))}
          />
          <DatePicker.RangePicker
            allowClear={false}
            style={{ width: 240 }}
            value={[dayjs(dutyFilter.dateRange[0]), dayjs(dutyFilter.dateRange[1])]}
            onChange={(dates) => {
              if (!dates || !dates[0] || !dates[1]) return;
              setDutyFilter((prev) => ({
                ...prev,
                dateRange: [dates[0]!.format('YYYY-MM-DD'), dates[1]!.format('YYYY-MM-DD')],
              }));
            }}
          />
          <Input
            allowClear
            prefix={<Search className="w-3.5 h-3.5 text-slate-400" />}
            placeholder="搜索任务名称"
            style={{ width: 168 }}
            value={dutyFilter.keyword}
            onChange={(e) =>
              setDutyFilter((prev) => ({ ...prev, keyword: e.target.value }))
            }
          />
        </div>
      )}

      {/* 右侧核心操作按钮（今日视图突出呈现，其他视图也保持便捷触达） */}
      <div className="ml-auto flex items-center gap-2.5 shrink-0">
        <Button
          icon={<BellRing className="w-4 h-4 text-rose-500" />}
          onClick={() => openNodeModal({ mode: 'create', node: null })}
        >
          敏感时间/事件节点设置
        </Button>
        <Button
          type="primary"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => openTaskModal({ mode: 'create', task: null, defaultTaskType: 'L2' })}
        >
          任务布控
        </Button>
      </div>
    </div>
  );
};
