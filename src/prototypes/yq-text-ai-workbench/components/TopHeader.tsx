import React from 'react';
import {
  FileText,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Terminal,
} from 'lucide-react';
import { ActiveWorkbenchTab } from '../types';

interface TopHeaderProps {
  activeTab: ActiveWorkbenchTab;
  onChangeTab: (tab: ActiveWorkbenchTab) => void;
  onlineVersion: string;
  onlineModelName: string;
  inconsistentCount: number;
  onOpenSimulator: () => void;
  onResetDemo: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeTab,
  onChangeTab,
  onlineVersion,
  onlineModelName,
  inconsistentCount,
  onOpenSimulator,
  onResetDemo,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="mx-auto w-[96%] max-w-[1720px]">
        {/* 第一行：双极化布局，左侧核心业务与线上状态纯文本，右侧系统操作 */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2563EB] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-[20px] font-semibold leading-tight text-[#1E293B]">
                舆情文本AI研判与提示词调优工作台
              </h1>
              <p className="mt-0.5 text-[14px] text-[#64748B]">
                线上版本 {onlineVersion} · {onlineModelName} · 仅启用标题正文研判
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenSimulator}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-[#2563EB] px-4 text-[15px] font-medium text-white transition hover:bg-[#1D4ED8]"
            >
              <Terminal className="h-4 w-4" />
              模拟接口联调
            </button>
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3.5 text-[15px] font-medium text-[#334155] transition hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4 text-[#64748B]" />
              重置示例
            </button>
          </div>
        </div>

        {/* 第二行：双板块切换 Tab */}
        <nav className="flex items-center gap-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onChangeTab('list')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[15px] font-medium transition ${
              activeTab === 'list'
                ? 'border-[#2563EB] text-[#2563EB]'
                : 'border-transparent text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            <FileText className="h-4 w-4" />
            舆情结果列表
            {inconsistentCount > 0 && (
              <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700">
                {inconsistentCount} 条差异
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('prompt')}
            className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-[15px] font-medium transition ${
              activeTab === 'prompt'
                ? 'border-[#2563EB] text-[#2563EB]'
                : 'border-transparent text-[#64748B] hover:text-[#1E293B]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            提示词与模型配置
          </button>
        </nav>
      </div>
    </header>
  );
};
