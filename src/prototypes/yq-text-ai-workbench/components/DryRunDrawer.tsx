import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Loader2,
  Play,
  X,
} from 'lucide-react';
import {
  DryRunResult,
  OpinionRecord,
  RISK_FLAG_TO_LEVEL,
  RiskFlag,
} from '../types';
import { evaluateTextWithPrompt } from '../utils/dryRunEngine';

interface DryRunDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  records: OpinionRecord[];
  initialRecordGuid: string | null;
  draftVersionLabel: string;
  channelName: string;
  modelName: string;
  systemPrompt: string;
}

const RISK_STYLE: Record<RiskFlag, string> = {
  0: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  1: 'border-amber-200 bg-amber-50 text-amber-800',
  2: 'border-rose-200 bg-rose-50 text-rose-700',
};

export const DryRunDrawer: React.FC<DryRunDrawerProps> = ({
  isOpen,
  onClose,
  records,
  initialRecordGuid,
  draftVersionLabel,
  channelName,
  modelName,
  systemPrompt,
}) => {
  const [mode, setMode] = useState<'history' | 'custom'>('history');
  const [selectedGuid, setSelectedGuid] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customContent, setCustomContent] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState<DryRunResult | null>(null);

  const sortedHistory = useMemo(() => {
    const inconsistent = records.filter((r) => r.isConsistent === false);
    const others = records.filter((r) => r.isConsistent !== false);
    return [...inconsistent, ...others];
  }, [records]);

  useEffect(() => {
    if (!isOpen) return;
    if (initialRecordGuid) {
      setMode('history');
      setSelectedGuid(initialRecordGuid);
    } else if (!selectedGuid && sortedHistory.length > 0) {
      setSelectedGuid(sortedHistory[0].sourceGuid);
    }
    setResult(null);
  }, [isOpen, initialRecordGuid, sortedHistory, selectedGuid]);

  const activeRecord = useMemo(
    () => records.find((r) => r.sourceGuid === selectedGuid) ?? sortedHistory[0],
    [records, selectedGuid, sortedHistory],
  );

  if (!isOpen) return null;

  const handleRun = () => {
    setIsRunning(true);
    window.setTimeout(() => {
      if (mode === 'history' && activeRecord) {
        const res = evaluateTextWithPrompt({
          sourceGuid: activeRecord.sourceGuid,
          title: activeRecord.title,
          content: activeRecord.content,
          systemPrompt,
          modelName,
          oldFlag: activeRecord.zdsjFlag,
          humanFlag: activeRecord.humanRating?.flag ?? null,
        });
        setResult(res);
      } else {
        const res = evaluateTextWithPrompt({
          title: customTitle,
          content: customContent,
          systemPrompt,
          modelName,
        });
        setResult(res);
      }
      setIsRunning(false);
    }, 380);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/20">
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-[#E2E8F0] bg-[#F8FAFC] shadow-xl">
        <header className="flex items-center justify-between border-b border-[#E2E8F0] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-[#2563EB]" />
            <div>
              <h2 className="text-[18px] font-semibold text-[#1E293B]">
                单条试跑验证
              </h2>
              <p className="text-[13px] text-[#64748B]">
                {draftVersionLabel} · {channelName} · {modelName}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭试跑抽屉"
            className="rounded-md border border-[#E2E8F0] bg-white p-2 text-[#64748B] hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="yq-scroll flex-1 space-y-5 overflow-y-auto p-6">
          {/* 模式切换 */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('history');
                setResult(null);
              }}
              className={`h-10 flex-1 rounded-md border text-[14px] font-medium transition ${
                mode === 'history'
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                  : 'border-[#CBD5E1] bg-white text-[#334155]'
              }`}
            >
              历史样本试跑（优先差异样本）
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('custom');
                setResult(null);
              }}
              className={`h-10 flex-1 rounded-md border text-[14px] font-medium transition ${
                mode === 'custom'
                  ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                  : 'border-[#CBD5E1] bg-white text-[#334155]'
              }`}
            >
              自定义文本试跑
            </button>
          </div>

          <section className="yq-card p-6">
            {mode === 'history' ? (
              <div className="space-y-4">
                <div>
                  <label className="yq-label" htmlFor="dryrun-record-select">
                    选择历史样本
                  </label>
                  <select
                    id="dryrun-record-select"
                    value={activeRecord?.sourceGuid || ''}
                    onChange={(e) => {
                      setSelectedGuid(e.target.value);
                      setResult(null);
                    }}
                    className="yq-control text-[14px]"
                  >
                    {sortedHistory.map((rec) => (
                      <option key={rec.sourceGuid} value={rec.sourceGuid}>
                        {rec.isConsistent === false ? '【差异】' : ''}
                        {rec.sourceGuid} ·{' '}
                        {rec.textSkipped
                          ? '无文本跳过件'
                          : (rec.title || '无标题').slice(0, 24)}
                      </option>
                    ))}
                  </select>
                </div>

                {activeRecord && (
                  <div className="space-y-2 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-[14px]">
                    <div className="font-medium text-[#0F172A]">
                      {activeRecord.title || '（无标题）'}
                    </div>
                    <p className="leading-relaxed text-[#475569]">
                      {activeRecord.content || '（无正文）'}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1 text-[13px] text-[#64748B]">
                      <span>
                        原线上 AI：
                        {activeRecord.zdsjFlag !== null
                          ? RISK_FLAG_TO_LEVEL[activeRecord.zdsjFlag]
                          : '失败'}
                      </span>
                      <span>
                        客户人工：
                        {activeRecord.humanRating
                          ? activeRecord.humanRating.level
                          : '待回传'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="yq-label" htmlFor="dryrun-title">
                    测试标题
                  </label>
                  <input
                    id="dryrun-title"
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="输入舆情标题（可留空）"
                    className="yq-control"
                  />
                </div>
                <div>
                  <label className="yq-label" htmlFor="dryrun-content">
                    测试正文
                  </label>
                  <textarea
                    id="dryrun-content"
                    rows={4}
                    value={customContent}
                    onChange={(e) => setCustomContent(e.target.value)}
                    placeholder="输入待研判的舆情正文内容"
                    className="yq-textarea"
                  />
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                disabled={isRunning}
                onClick={handleRun}
                className="inline-flex h-10 items-center gap-2 rounded-md bg-[#2563EB] px-5 text-[15px] font-medium text-white transition hover:bg-[#1D4ED8] disabled:opacity-60"
              >
                {isRunning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    正在试跑...
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" />
                    开始试跑
                  </>
                )}
              </button>
            </div>
          </section>

          {/* 试跑结果对比 */}
          {result && (
            <section className="yq-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <h3 className="text-[15px] font-semibold text-[#1E293B]">
                  试跑输出对比
                </h3>
                <span className="text-[13px] text-[#64748B]">
                  模拟耗时 {result.latencyMs} 毫秒
                </span>
              </div>

              {result.status !== 'custom' && (
                <div className="mt-4 flex flex-wrap items-center gap-3 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-[14px]">
                  <span className="text-[#64748B]">原线上 AI：</span>
                  {result.oldFlag !== null ? (
                    <span
                      className={`rounded border px-2 py-0.5 text-[13px] font-semibold ${RISK_STYLE[result.oldFlag]}`}
                    >
                      {RISK_FLAG_TO_LEVEL[result.oldFlag]}
                    </span>
                  ) : (
                    <span className="text-[#64748B]">失败</span>
                  )}

                  <ArrowRight className="h-4 w-4 text-[#94A3B8]" />

                  <span className="text-[#64748B]">本次试跑：</span>
                  <span
                    className={`rounded border px-2 py-0.5 text-[13px] font-semibold ${RISK_STYLE[result.newFlag]}`}
                  >
                    {result.newLevel}
                  </span>

                  <span className="text-[#CBD5E1]">|</span>

                  <span className="text-[#64748B]">客户人工：</span>
                  {result.humanFlag !== null && (
                    <span
                      className={`rounded border px-2 py-0.5 text-[13px] font-semibold ${RISK_STYLE[result.humanFlag]}`}
                    >
                      {RISK_FLAG_TO_LEVEL[result.humanFlag]}
                    </span>
                  )}

                  <div className="ml-auto">
                    {result.status === 'fixed' ? (
                      <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" /> 已修正对齐
                      </span>
                    ) : result.status === 'still_consistent' ? (
                      <span className="inline-flex items-center gap-1 text-[13px] font-medium text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" /> 持续一致
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[13px] font-medium text-amber-700">
                        <AlertTriangle className="h-4 w-4" /> 仍与人工不一致
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-4 space-y-2.5 text-[14px]">
                <div className="flex items-center gap-3">
                  <span
                    className={`rounded border px-2.5 py-0.5 text-[13px] font-semibold ${RISK_STYLE[result.newFlag]}`}
                  >
                    {result.newLevel} · {result.newScore.toFixed(1)}
                  </span>
                  <span className="text-[#64748B]">{result.matchedCategory}</span>
                </div>
                <p className="leading-relaxed text-[#334155]">
                  {result.newReason}
                </p>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
