import React from 'react';
import {
  Alert,
  Button,
  InputNumber,
  Modal,
  Switch,
  Table,
  Tag,
} from 'antd';
import { getDeptQuotaSnapshot } from '../quota';
import { useAppStore } from '../store';
import { Department } from '../types';

type QuotaAdminRow = Department & { snap: ReturnType<typeof getDeptQuotaSnapshot> };

export const QuotaAdminModal: React.FC = () => {
  const {
    quotaAdminModalOpen,
    setQuotaAdminModalOpen,
    departments,
    tasks,
    updateDepartmentQuota,
    simulateConcurrencyConflict,
    setSimulateConcurrencyConflict,
  } = useAppStore();

  const rows: QuotaAdminRow[] = departments.map((dept) => {
    const snap = getDeptQuotaSnapshot(dept, tasks);
    return { ...dept, snap };
  });

  return (
    <Modal
      open={quotaAdminModalOpen}
      onCancel={() => setQuotaAdminModalOpen(false)}
      width={920}
      centered
      title="后台配额设置 · 单位监测数量动态管控"
      footer={
        <div className="flex justify-end pt-2">
          <Button type="primary" onClick={() => setQuotaAdminModalOpen(false)}>
            完成并返回
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <Alert
          type="info"
          showIcon
          title="修改立即生效于全系统"
          description="启用限制后，该单位所有用户创建的生效中 L2（账号）/ L3（站点）任务按跨任务去重口径汇总校验；关闭限制或为市局单位时不进行数量拦截。"
        />

        {/* 模拟同单位并发提交超限开关 */}
        <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3">
          <div>
            <div className="text-[14px] font-medium text-slate-800">
              模拟同单位并发提交超限
            </div>
            <div className="text-[12.5px] text-slate-600 mt-0.5">
              开启后，选源阶段仍正常校验；点击任务布控最终「保存」时将触发并发超限兜底拦截提示。
            </div>
          </div>
          <Switch
            checked={simulateConcurrencyConflict}
            onChange={setSimulateConcurrencyConflict}
          />
        </div>

        <Table<QuotaAdminRow>
          size="middle"
          rowKey="id"
          pagination={false}
          dataSource={rows}
          columns={[
            {
              title: '单位名称',
              dataIndex: 'name',
              width: 150,
              render: (name: string, row: QuotaAdminRow) => (
                <div className="flex items-center gap-2">
                  <span className="font-medium text-slate-800">{name}</span>
                  {row.level === 'city' && <Tag color="blue">市局</Tag>}
                </div>
              ),
            },
            {
              title: '启用限制',
              dataIndex: 'limitEnabled',
              width: 96,
              render: (val: boolean, row: Department) => (
                <Switch
                  checked={val}
                  onChange={(checked) =>
                    updateDepartmentQuota(row.id, {
                      limitEnabled: checked,
                      accountLimit: checked && row.accountLimit === 0 ? 100 : row.accountLimit,
                      siteLimit: checked && row.siteLimit === 0 ? 100 : row.siteLimit,
                    })
                  }
                />
              ),
            },
            {
              title: '账号上限（L2）',
              dataIndex: 'accountLimit',
              width: 140,
              render: (val: number, row: Department) => (
                <InputNumber
                  min={1}
                  max={5000}
                  disabled={!row.limitEnabled}
                  value={row.limitEnabled ? val : undefined}
                  placeholder="不限"
                  className="w-28"
                  onChange={(next) =>
                    typeof next === 'number' &&
                    updateDepartmentQuota(row.id, { accountLimit: next })
                  }
                />
              ),
            },
            {
              title: '当前已用账号',
              width: 155,
              render: (_, row) => (
                <div className="text-[13px]">
                  <span
                    className={
                      row.snap.limitEnabled &&
                      row.snap.accountUsed >= row.snap.accountLimit
                        ? 'text-rose-600 font-semibold'
                        : 'text-slate-800 font-medium'
                    }
                  >
                    {row.snap.accountUsed}
                  </span>
                  {row.snap.limitEnabled && (
                    <span className="text-slate-400"> / {row.snap.accountLimit}</span>
                  )}
                  {row.snap.accountExpiredCount > 0 && (
                    <div className="text-[11px] text-slate-400">
                      另有 {row.snap.accountExpiredCount} 个过期任务未计入
                    </div>
                  )}
                </div>
              ),
            },
            {
              title: '站点上限（L3）',
              dataIndex: 'siteLimit',
              width: 140,
              render: (val: number, row: Department) => (
                <InputNumber
                  min={1}
                  max={5000}
                  disabled={!row.limitEnabled}
                  value={row.limitEnabled ? val : undefined}
                  placeholder="不限"
                  className="w-28"
                  onChange={(next) =>
                    typeof next === 'number' &&
                    updateDepartmentQuota(row.id, { siteLimit: next })
                  }
                />
              ),
            },
            {
              title: '当前已用站点',
              width: 155,
              render: (_, row) => (
                <div className="text-[13px]">
                  <span
                    className={
                      row.snap.limitEnabled && row.snap.siteUsed >= row.snap.siteLimit
                        ? 'text-rose-600 font-semibold'
                        : 'text-slate-800 font-medium'
                    }
                  >
                    {row.snap.siteUsed}
                  </span>
                  {row.snap.limitEnabled && (
                    <span className="text-slate-400"> / {row.snap.siteLimit}</span>
                  )}
                  {row.snap.siteExpiredCount > 0 && (
                    <div className="text-[11px] text-slate-400">
                      另有 {row.snap.siteExpiredCount} 个过期任务未计入
                    </div>
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>
    </Modal>
  );
};
