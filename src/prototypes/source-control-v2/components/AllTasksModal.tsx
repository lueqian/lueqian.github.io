import React, { useMemo, useState } from 'react';
import { Button, Input, Modal, Select, Space, Table, Tag } from 'antd';
import { Search } from 'lucide-react';
import { getTaskTimeStatus } from '../quota';
import { useAppStore } from '../store';
import {
  SourceControlTask,
  TASK_TYPE_MAP,
  TASK_TYPE_OPTIONS,
  TaskType,
} from '../types';

export const AllTasksModal: React.FC = () => {
  const {
    allTasksModalOpen,
    setAllTasksModalOpen,
    tasks,
    openTaskDetail,
    openTaskModal,
  } = useAppStore();

  const [keyword, setKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState<TaskType | 'ALL'>('ALL');

  const dataSource = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return tasks.filter((t) => {
      if (typeFilter !== 'ALL' && t.taskType !== typeFilter) return false;
      if (!q) return true;
      return (
        t.taskName.toLowerCase().includes(q) ||
        t.createdByDeptName.toLowerCase().includes(q)
      );
    });
  }, [tasks, keyword, typeFilter]);

  return (
    <Modal
      open={allTasksModalOpen}
      onCancel={() => setAllTasksModalOpen(false)}
      width={1120}
      centered
      title="所有布控任务"
      footer={null}
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <Input
            allowClear
            prefix={<Search className="w-4 h-4 text-slate-400" />}
            placeholder="搜索任务名称或创建单位"
            style={{ width: 280 }}
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <Select
            style={{ width: 200 }}
            value={typeFilter}
            onChange={setTypeFilter}
            options={[
              { value: 'ALL', label: '全部任务类型' },
              ...TASK_TYPE_OPTIONS.map((t) => ({ value: t.value, label: t.label })),
            ]}
          />
          <span className="text-xs text-slate-500 ml-auto">
            共 {dataSource.length} 条任务
          </span>
        </div>

        <Table
          size="middle"
          rowKey="taskId"
          dataSource={dataSource}
          pagination={{ pageSize: 8 }}
          columns={[
            {
              title: '任务名称',
              dataIndex: 'taskName',
              ellipsis: true,
              render: (val: string, row: SourceControlTask) => (
                <button
                  type="button"
                  className="text-left text-[#2563EB] hover:underline bg-transparent border-0 p-0 cursor-pointer"
                  onClick={() => {
                    setAllTasksModalOpen(false);
                    if (TASK_TYPE_MAP[row.taskType].hasDetailTab) {
                      openTaskDetail(row.taskType, row.taskId);
                    } else {
                      openTaskModal({ mode: 'detail', task: row });
                    }
                  }}
                >
                  {val}
                </button>
              ),
            },
            {
              title: '任务类型',
              dataIndex: 'taskType',
              width: 150,
              render: (val: TaskType) => (
                <Tag
                  style={{
                    color: TASK_TYPE_MAP[val].color,
                    backgroundColor: TASK_TYPE_MAP[val].bgColor,
                    borderColor: TASK_TYPE_MAP[val].borderColor,
                  }}
                >
                  {TASK_TYPE_MAP[val].label}
                </Tag>
              ),
            },
            { title: '创建单位', dataIndex: 'createdByDeptName', width: 130 },
            {
              title: '状态',
              width: 90,
              render: (_, row: SourceControlTask) => {
                const st = getTaskTimeStatus(row);
                return (
                  <Tag
                    color={
                      st.tone === 'expired'
                        ? 'default'
                        : st.tone === 'pending'
                          ? 'warning'
                          : 'success'
                    }
                  >
                    {st.label}
                  </Tag>
                );
              },
            },
            {
              title: '关联规模',
              width: 110,
              render: (_, row: SourceControlTask) =>
                row.taskType === 'L2'
                  ? `${row.accountIds?.length ?? 0} 个账号`
                  : row.taskType === 'L3'
                    ? `${row.siteDomains?.length ?? 0} 个站点`
                    : `${row.total.toLocaleString()} 条`,
            },
            {
              title: '操作',
              width: 130,
              render: (_, row: SourceControlTask) => (
                <Space size={4}>
                  <Button
                    size="small"
                    type="link"
                    onClick={() => {
                      setAllTasksModalOpen(false);
                      openTaskModal({ mode: 'edit', task: row });
                    }}
                  >
                    编辑
                  </Button>
                </Space>
              ),
            },
          ]}
        />
      </div>
    </Modal>
  );
};
