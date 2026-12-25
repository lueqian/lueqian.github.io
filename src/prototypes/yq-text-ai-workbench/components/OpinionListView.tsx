import React, { useMemo } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FlaskConical,
  Image as ImageIcon,
  RotateCcw,
  Search,
  Video,
} from 'lucide-react';
import {
  OpinionRecord,
  PromptVersion,
  QuickFilterKey,
  RISK_FLAG_TO_LEVEL,
  RiskFlag,
} from '../types';

interface OpinionListViewProps {
  records: OpinionRecord[];
  promptVersions: PromptVersion[];
  quickFilter: QuickFilterKey;
  onChangeQuickFilter: (key: QuickFilterKey) => void;
  searchQuery: string;
  onChangeSearchQuery: (q: string) => void;
  versionFilter: string;
  onChangeVersionFilter: (v: string) => void;
  onResetFilters: () => void;
  selectedGuid: string | null;
  onSelectRecord: (guid: string) => void;
  onTryRunRecord: (guid: string) => void;
}

const RISK_BADGE_STYLE: Record<RiskFlag, string> = {
  0: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  1: 'border-amber-200 bg-amber-50 text-amber-800',
  2: 'border-rose-200 bg-rose-50 text-rose-700',
};

export const OpinionListView: React.FC<OpinionListViewProps> = ({
  records,
  promptVersions,
  quickFilter,
  onChangeQuickFilter,
  searchQuery,
  onChangeSearchQuery,
  versionFilter,
  onChangeVersionFilter,
  onResetFilters,
  selectedGuid,
  onSelectRecord,
  onTryRunRecord,
}) => {
  const stats = useMemo(() => {
    const total = records.length;
    const completed = records.filter((r) => r.status === '已完成').length;
    const rated = records.filter((r) => r.humanRating !== null);
    const inconsistent = rated.filter((r) => r.isConsistent === false).length;
    const consistent = rated.filter((r) => r.isConsistent === true).length;
    const consistencyRate =
      rated.length > 0 ? Math.round((consistent / rated.length) * 100) : 0;
    const textSkipped = records.filter((r) => r.textSkipped).length;
    const highOrMid = records.filter(
      (r) => r.zdsjFlag === 2 || r.zdsjFlag === 1,
    ).length;
    const pendingRating = records.filter((r) => r.humanRating === null).length;

    return {
      total,
      completed,
      ratedCount: rated.length,
      inconsistent,
      consistent,
      consistencyRate,
      textSkipped,
      highOrMid,
      pendingRating,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (quickFilter === 'inconsistent' && rec.isConsistent !== false) {
        return false;
      }
      if (quickFilter === 'pending_rating' && rec.humanRating !== null) {
        return false;
      }
      if (quickFilter === 'text_skipped' && !rec.textSkipped) {
        return false;
      }
      if (
        quickFilter === 'high_or_mid' &&
        rec.zdsjFlag !== 2 &&
        rec.zdsjFlag !== 1
      ) {
        return false;
      }
      if (versionFilter !== 'all' && rec.promptVersion !== versionFilter) {
        return false;
      }
      if (q) {
        const haystack =
          `${rec.sourceGuid} ${rec.title} ${rec.content} ${rec.type}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [records, quickFilter, versionFilter, searchQuery]);

  const quickTabs: { key: QuickFilterKey; label: string; count: number }[] = [
    { key: 'all', label: '全部', count: stats.total },
    { key: 'inconsistent', label: 'AI与人工不一致', count: stats.inconsistent },
    { key: 'pending_rating', label: '待收人工评级', count: stats.pendingRating },
    { key: 'text_skipped', label: '无文本跳过', count: stats.textSkipped },
    { key: 'high_or_mid', label: '高中危', count: stats.highOrMid },
  ];

  return (
    <div className="space-y-4">
      {/* 顶部轻量统计条 */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onChangeQuickFilter('all')}
          className="yq-card p-5 text-left transition hover:border-[#94A3B8]"
        >
          <div className="text-[14px] text-[#64748B]">接入总量</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-[#1E293B]">
              {stats.total}
            </span>
            <span className="text-[14px] text-[#64748B]">条上报</span>
          </div>
          <div className="mt-1.5 text-[13px] text-[#64748B]">
            含无文本跳过 {stats.textSkipped} 条
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChangeQuickFilter('high_or_mid')}
          className="yq-card p-5 text-left transition hover:border-[#94A3B8]"
        >
          <div className="text-[14px] text-[#64748B]">已完成研判</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-[#1E293B]">
              {stats.completed}
            </span>
            <span className="text-[14px] text-[#64748B]">
              / {stats.total} 条
            </span>
          </div>
          <div className="mt-1.5 text-[13px] text-[#64748B]">
            高中危 {stats.highOrMid} 条
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChangeQuickFilter('pending_rating')}
          className="yq-card p-5 text-left transition hover:border-[#94A3B8]"
        >
          <div className="text-[14px] text-[#64748B]">已收人工评级</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-[#1E293B]">
              {stats.ratedCount}
            </span>
            <span className="text-[14px] text-[#64748B]">条回传</span>
          </div>
          <div className="mt-1.5 text-[13px] text-[#64748B]">
            待收人工评级 {stats.pendingRating} 条
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChangeQuickFilter('inconsistent')}
          className={`yq-card p-5 text-left transition ${
            stats.inconsistent > 0
              ? 'border-rose-200 bg-rose-50/40 hover:border-rose-300'
              : 'hover:border-[#94A3B8]'
          }`}
        >
          <div className="text-[14px] font-medium text-rose-700">
            AI 与人工差异
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-semibold text-rose-700">
              {stats.inconsistent}
            </span>
            <span className="text-[14px] text-rose-700/80">
              条不一致 · 一致率 {stats.consistencyRate}%
            </span>
          </div>
          <div className="mt-1.5 text-[13px] text-[#2563EB]">
            点击筛选差异样本调优 →
          </div>
        </button>
      </section>

      {/* 快捷筛选与搜索栏 */}
      <section className="yq-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            {quickTabs.map((tab) => {
              const active = quickFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => onChangeQuickFilter(tab.key)}
                  className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3.5 text-[14px] font-medium transition ${
                    active
                      ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                      : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-slate-50'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="text-[13px] opacity-80">{tab.count}</span>
                </button>
              );
            })}
          </div>

          <span className="text-[14px] text-[#64748B]">
            当前展示 {filteredRecords.length} / {records.length} 条
          </span>
        </div>

        <div className="mt-4 grid grid-cols-12 gap-4">
          <div className="relative col-span-12 md:col-span-6">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onChangeSearchQuery(e.target.value)}
              placeholder="搜索任务编号、标题、正文或类型"
              className="yq-control pl-10"
            />
          </div>

          <div className="col-span-12 flex gap-3 md:col-span-6">
            <select
              aria-label="筛选提示词版本"
              value={versionFilter}
              onChange={(e) => onChangeVersionFilter(e.target.value)}
              className="yq-control flex-1"
            >
              <option value="all">全部提示词版本</option>
              {promptVersions.map((pv) => (
                <option key={pv.version} value={pv.version}>
                  {pv.version} · {pv.modelName}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-4 text-[14px] font-medium text-[#334155] transition hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4 text-[#64748B]" />
              重置
            </button>
          </div>
        </div>
      </section>

      {/* 舆情结果列表 */}
      <section className="yq-card overflow-hidden">
        {filteredRecords.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-[15px] font-medium text-[#334155]">
              当前筛选条件下暂无舆情记录
            </p>
            <p className="mt-1.5 text-[14px] text-[#64748B]">
              可调整筛选条件，或通过右上角「模拟接口联调」推送新记录
            </p>
          </div>
        ) : (
          <div className="yq-scroll overflow-x-auto">
            <table className="w-full min-w-[1160px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[13px] font-semibold text-[#64748B]">
                  <th className="w-[210px] px-5 py-3.5">任务编号与报送时间</th>
                  <th className="min-w-[300px] px-4 py-3.5">舆情标题与正文</th>
                  <th className="w-[210px] px-4 py-3.5">AI 研判结果</th>
                  <th className="w-[150px] px-4 py-3.5">客户人工评级</th>
                  <th className="w-[125px] px-4 py-3.5">一致性对比</th>
                  <th className="w-[165px] px-4 py-3.5">提示词与模型</th>
                  <th className="w-[150px] px-5 py-3.5 text-right">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[14px]">
                {filteredRecords.map((rec) => {
                  const isProd = rec.sourceGuid.startsWith('prod-');
                  const isSelected = rec.sourceGuid === selectedGuid;
                  const isInconsistent = rec.isConsistent === false;

                  return (
                    <tr
                      key={rec.sourceGuid}
                      onClick={() => onSelectRecord(rec.sourceGuid)}
                      className={`cursor-pointer transition ${
                        isSelected
                          ? 'bg-[#EFF6FF]'
                          : isInconsistent
                            ? 'bg-rose-50/25 hover:bg-rose-50/50'
                            : 'hover:bg-slate-50'
                      }`}
                    >
                      {/* 任务编号与报送时间 */}
                      <td className="px-5 py-4 align-top">
                        <div className="font-mono text-[13px] font-semibold text-[#1E293B]">
                          {rec.sourceGuid}
                        </div>
                        <div className="mt-1 text-[13px] text-[#64748B]">
                          {isProd ? '生产' : '测试'} · {rec.reportTime}
                        </div>
                      </td>

                      {/* 舆情标题与正文 */}
                      <td className="max-w-[420px] px-4 py-4 align-top">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-medium text-[#0F172A]">
                            {rec.textSkipped
                              ? '（无标题与正文，仅媒体附件）'
                              : rec.title || '（无标题）'}
                          </span>
                          {rec.textSkipped && (
                            <span className="shrink-0 rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 text-[12px] font-medium text-[#64748B]">
                              无文本跳过
                            </span>
                          )}
                        </div>
                        <p className="mt-1 line-clamp-1 text-[13px] text-[#64748B]">
                          {rec.content.trim()
                            ? rec.content
                            : '正文为空'}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[12px] text-[#64748B]">
                          <span>{rec.type || '未分类'}</span>
                          {rec.hasVideo && (
                            <span className="inline-flex items-center gap-1">
                              <Video className="h-3.5 w-3.5" /> 附带视频（暂不解析）
                            </span>
                          )}
                          {rec.imageCount > 0 && (
                            <span className="inline-flex items-center gap-1">
                              <ImageIcon className="h-3.5 w-3.5" /> 附带图片 {rec.imageCount} 张
                            </span>
                          )}
                        </div>
                      </td>

                      {/* AI 研判结果 */}
                      <td className="px-4 py-4 align-top">
                        {rec.status === '分析失败' ? (
                          <div>
                            <span className="inline-flex rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-[13px] font-medium text-rose-700">
                              分析失败
                            </span>
                            <p className="mt-1 line-clamp-1 text-[12px] text-rose-600">
                              {rec.failReason || '模型调用异常'}
                            </p>
                          </div>
                        ) : rec.zdsjFlag !== null && rec.zdsjResult ? (
                          <div>
                            <span
                              className={`inline-flex rounded border px-2 py-0.5 text-[13px] font-semibold ${RISK_BADGE_STYLE[rec.zdsjFlag]}`}
                            >
                              {RISK_FLAG_TO_LEVEL[rec.zdsjFlag]} ·{' '}
                              {rec.zdsjResult.score.toFixed(1)}
                            </span>
                            <p className="mt-1 line-clamp-1 text-[12px] text-[#64748B]">
                              {rec.zdsjResult.reason}
                            </p>
                          </div>
                        ) : (
                          <span className="text-[13px] text-[#64748B]">
                            {rec.status}
                          </span>
                        )}
                      </td>

                      {/* 客户人工评级 */}
                      <td className="px-4 py-4 align-top">
                        {rec.humanRating ? (
                          <div>
                            <span
                              className={`inline-flex rounded border px-2 py-0.5 text-[13px] font-semibold ${RISK_BADGE_STYLE[rec.humanRating.flag]}`}
                            >
                              {rec.humanRating.level}
                            </span>
                            <div className="mt-1 text-[12px] text-[#64748B]">
                              {rec.humanRating.reason}
                            </div>
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[13px] text-[#64748B]">
                            <Clock className="h-3.5 w-3.5 text-[#94A3B8]" />
                            待回传
                          </span>
                        )}
                      </td>

                      {/* 一致性对比 */}
                      <td className="px-4 py-4 align-top">
                        {rec.isConsistent === true ? (
                          <span className="inline-flex items-center gap-1 text-[13px] font-medium text-emerald-700">
                            <CheckCircle2 className="h-4 w-4" />
                            一致
                          </span>
                        ) : rec.isConsistent === false ? (
                          <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-rose-700">
                            <AlertTriangle className="h-4 w-4" />
                            不一致
                          </span>
                        ) : (
                          <span className="text-[13px] text-[#94A3B8]">
                            待比对
                          </span>
                        )}
                      </td>

                      {/* 提示词与模型 */}
                      <td className="px-4 py-4 align-top">
                        <div className="font-mono text-[13px] font-medium text-[#1E293B]">
                          {rec.promptVersion}
                        </div>
                        <div className="mt-1 text-[12px] text-[#64748B]">
                          {rec.modelName}
                        </div>
                      </td>

                      {/* 操作 */}
                      <td className="px-5 py-4 text-right align-top">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectRecord(rec.sourceGuid);
                            }}
                            className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1.5 text-[13px] font-medium text-[#334155] transition hover:bg-slate-50"
                          >
                            详情
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onTryRunRecord(rec.sourceGuid);
                            }}
                            className="inline-flex items-center gap-1 rounded-md bg-[#EFF6FF] px-2.5 py-1.5 text-[13px] font-medium text-[#2563EB] transition hover:bg-blue-100"
                          >
                            <FlaskConical className="h-3.5 w-3.5" />
                            试跑
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
