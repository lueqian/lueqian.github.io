import React, { useMemo } from 'react';
import { Button, Popover, Select, Tag, Tooltip } from 'antd';
import { Info, ShieldAlert, Settings2, UserCheck } from 'lucide-react';
import { DEMO_USERS } from '../mock-data';
import { getDeptQuotaSnapshot } from '../quota';
import { useAppStore } from '../store';

export const TopDemoBar: React.FC = () => {
  const {
    currentUser,
    currentDept,
    switchDemoUser,
    tasks,
    simulateConcurrencyConflict,
    setQuotaAdminModalOpen,
    pageMode,
    backToWorkbench,
  } = useAppStore();

  const snapshot = useMemo(
    () => getDeptQuotaSnapshot(currentDept, tasks),
    [currentDept, tasks]
  );

  const accountWarning =
    snapshot.limitEnabled && snapshot.accountUsed >= snapshot.accountLimit * 0.9;
  const siteWarning =
    snapshot.limitEnabled && snapshot.siteUsed >= snapshot.siteLimit * 0.9;

  return (
    <header className="sticky top-0 z-30 h-14 bg-white border-b border-slate-200 px-5 flex items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
      {/* 左侧核心业务与身份上下文区块（紧凑居左） */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => pageMode === 'detail' && backToWorkbench()}
          className="flex items-center gap-2.5 text-left group cursor-pointer bg-transparent border-0 p-0 shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center shadow-sm">
            <ShieldAlert className="w-4.5 h-4.5" />
          </span>
          <div className="leading-tight">
            <div className="text-[15px] font-semibold text-slate-800 group-hover:text-[#2563EB] transition-colors">
              源头防控 2.0
            </div>
            <div className="text-[11px] text-slate-500">蓝鹰一体化舆情防控工作台</div>
          </div>
        </button>

        <span className="h-5 w-px bg-slate-200 shrink-0" />

        <div className="flex items-center gap-2 shrink-0">
          <UserCheck className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-500 whitespace-nowrap">当前登录：</span>
          <Select
            size="small"
            value={currentUser.id}
            onChange={switchDemoUser}
            style={{ width: 236 }}
            popupMatchSelectWidth={268}
            options={DEMO_USERS.map((u) => ({
              value: u.id,
              label: `${u.deptName} · ${u.name}（${u.badgeLabel}）`,
            }))}
          />
        </div>

        {/* 简洁纯文本加中点分隔的额度提示（避免多重胶囊堆叠） */}
        <div className="hidden xl:flex items-center gap-2 text-xs text-slate-600 pl-1 whitespace-nowrap">
          {snapshot.limitEnabled ? (
            <>
              <span className="text-slate-300">·</span>
              <span className={accountWarning ? 'text-rose-600 font-medium' : 'text-slate-600'}>
                账号 {snapshot.accountUsed}/{snapshot.accountLimit}
              </span>
              <span className="text-slate-300">·</span>
              <span className={siteWarning ? 'text-rose-600 font-medium' : 'text-slate-600'}>
                站点 {snapshot.siteUsed}/{snapshot.siteLimit}
              </span>
              <span className="text-slate-400">（生效中任务去重）</span>
            </>
          ) : (
            <>
              <span className="text-slate-300">·</span>
              <span className="text-emerald-700 font-medium">市局单位无数量限制</span>
            </>
          )}
        </div>

        {simulateConcurrencyConflict && (
          <Tag color="warning" className="m-0 text-xs">
            并发超限模拟中
          </Tag>
        )}
      </div>

      {/* 右侧研发配置与说明区块（紧凑居右） */}
      <div className="flex items-center gap-2 shrink-0">
        <Popover
          placement="bottomRight"
          title={<span className="text-sm font-semibold text-slate-800">数量限额校验规则说明</span>}
          content={
            <div className="w-80 text-[13px] leading-6 text-slate-600 space-y-1.5">
              <div>1. 以当前创建人所属部门为准；市局单位不限制，区县默认账号/站点各 ≤ 100 个。</div>
              <div>2. 仅统计本单位生效中/未过期任务，已过期或删除任务自动释放额度。</div>
              <div>3. 跨任务重复监测同一账号或站点自动去重，仅计 1 个额度。</div>
              <div>4. 在选源添加与最终保存两个环节均执行校验，超限时整批阻断并展示明细。</div>
              <div>5. 编辑已有任务时支持删减与等量替换，仅净新增超额才拦截。</div>
            </div>
          }
        >
          <Button size="middle" icon={<Info className="w-4 h-4" />}>
            校验规则
          </Button>
        </Popover>

        <Tooltip
          placement="bottomRight"
          title="评审演示入口：用于向开发团队展示后台如何按部门配置可监测账号/站点的上限（后续可按后台参考样式替换）"
        >
          <Button
            size="middle"
            type="primary"
            ghost
            icon={<Settings2 className="w-4 h-4" />}
            onClick={() => setQuotaAdminModalOpen(true)}
          >
            后台限额配置（演示）
          </Button>
        </Tooltip>
      </div>
    </header>
  );
};
