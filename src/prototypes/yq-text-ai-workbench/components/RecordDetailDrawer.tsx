import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FlaskConical,
  RefreshCw,
  Save,
  X,
} from 'lucide-react';
import {
  buildApiResultResponse,
  OpinionRecord,
  RISK_FLAG_TO_LEVEL,
  RiskFlag,
  RiskLevelText,
} from '../types';

interface RecordDetailDrawerProps {
  record: OpinionRecord | null;
  hasPrev: boolean;
  hasNext: boolean;
  onNavigate: (direction: 'prev' | 'next') => void;
  onClose: () => void;
  onSaveNote: (sourceGuid: string, note: string) => void;
  onSimulateRating: (sourceGuid: string, level: RiskLevelText) => void;
  onRetryFailed: (sourceGuid: string) => void;
  onTryRunRecord: (sourceGuid: string) => void;
}

const RISK_STYLE: Record<RiskFlag, string> = {
  0: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  1: 'border-amber-200 bg-amber-50 text-amber-800',
  2: 'border-rose-200 bg-rose-50 text-rose-700',
};

export const RecordDetailDrawer: React.FC<RecordDetailDrawerProps> = ({
  record,
  hasPrev,
  hasNext,
  onNavigate,
  onClose,
  onSaveNote,
  onSimulateRating,
  onRetryFailed,
  onTryRunRecord,
}) => {
  const [noteDraft, setNoteDraft] = useState('');
  const [jsonExpanded, setJsonExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!record) return;
    setNoteDraft(record.reviewNote);
    setJsonExpanded(false);
    setCopied(false);
  }, [record]);

  if (!record) return null;

  const resultJson = JSON.stringify(buildApiResultResponse(record), null, 2);
  const isDirty = noteDraft.trim() !== record.reviewNote.trim();

  const handleCopyJson = () => {
    void navigator.clipboard?.writeText(resultJson);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/20">
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-[#E2E8F0] bg-[#F8FAFC] shadow-xl">
        {/* 抽屉顶栏 */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-6 py-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[15px] font-semibold text-[#1E293B]">
                {record.sourceGuid}
              </span>
              {record.textSkipped && (
                <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[12px] font-medium text-[#64748B]">
                  无文本跳过
                </span>
              )}
            </div>
            <p className="mt-1 text-[13px] text-[#64748B]">
              报送时间 {record.reportTime} · {record.promptVersion} · {record.modelName}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => onNavigate('prev')}
              className="inline-flex h-9 items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 text-[13px] font-medium text-[#334155] hover:bg-slate-50 disabled:opacity-40"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> 上一条
            </button>
            <button
              type="button"
              disabled={!hasNext}
              onClick={() => onNavigate('next')}
              className="inline-flex h-9 items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-2.5 text-[13px] font-medium text-[#334155] hover:bg-slate-50 disabled:opacity-40"
            >
              下一条 <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭详情抽屉"
              className="ml-1 rounded-md border border-[#E2E8F0] bg-white p-2 text-[#64748B] hover:bg-slate-100 hover:text-[#1E293B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* 抽屉内容 */}
        <div className="yq-scroll flex-1 space-y-5 overflow-y-auto p-6">
          {/* 1. 客户上报原文 */}
          <section className="yq-card p-6">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h2 className="text-[15px] font-semibold text-[#1E293B]">
                客户上报原文
              </h2>
              <span className="text-[13px] text-[#64748B]">
                {record.type || '未传类型'}
              </span>
            </div>

            <div className="mt-4 space-y-4 text-[15px]">
              <div>
                <div className="text-[13px] font-medium text-[#64748B]">标题</div>
                <p className="mt-1 font-medium text-[#0F172A]">
                  {record.title || '（未提供标题）'}
                </p>
              </div>
              <div>
                <div className="text-[13px] font-medium text-[#64748B]">正文</div>
                <p className="mt-1 whitespace-pre-wrap leading-relaxed text-[#334155]">
                  {record.content || '（未提供正文）'}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 text-[13px] text-[#64748B] sm:grid-cols-2">
                <div>
                  <span className="font-medium text-[#334155]">原文链接：</span>
                  {record.url ? (
                    <span className="break-all text-[#2563EB]">{record.url}</span>
                  ) : (
                    '未提供'
                  )}
                </div>
                <div>
                  <span className="font-medium text-[#334155]">附件情况：</span>
                  {record.hasVideo ? '含视频（当前暂不解析）' : '无视频'} · 图片{' '}
                  {record.imageCount} 张
                </div>
              </div>
            </div>
          </section>

          {/* 2. AI 与人工评级对比 */}
          <section className="yq-card p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h2 className="text-[15px] font-semibold text-[#1E293B]">
                AI 研判与人工评级对比
              </h2>
              {record.isConsistent === true ? (
                <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" /> 一致
                </span>
              ) : record.isConsistent === false ? (
                <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-rose-700">
                  <AlertTriangle className="h-4 w-4" /> 不一致
                </span>
              ) : (
                <span className="text-[13px] text-[#64748B]">待比对</span>
              )}
            </div>

            {record.status === '分析失败' ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-md border border-rose-200 bg-rose-50/70 p-4">
                <div className="text-[14px] text-rose-700">
                  失败原因：{record.failReason || '模型调用异常'}
                </div>
                <button
                  type="button"
                  onClick={() => onRetryFailed(record.sourceGuid)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-md bg-rose-600 px-3.5 text-[14px] font-medium text-white hover:bg-rose-700"
                >
                  <RefreshCw className="h-4 w-4" />
                  重试分析
                </button>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="text-[13px] text-[#64748B]">
                    AI 研判结论（{record.promptVersion}）
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    {record.zdsjFlag !== null && (
                      <span
                        className={`rounded border px-2 py-0.5 text-[13px] font-semibold ${RISK_STYLE[record.zdsjFlag]}`}
                      >
                        {RISK_FLAG_TO_LEVEL[record.zdsjFlag]}
                      </span>
                    )}
                    {record.zdsjResult && (
                      <span className="text-[13px] text-[#64748B]">
                        分值 {record.zdsjResult.score.toFixed(1)}
                      </span>
                    )}
                  </div>
                  <p className="mt-2.5 text-[14px] leading-relaxed text-[#334155]">
                    {record.zdsjResult?.reason || '暂无研判原因'}
                  </p>
                </div>

                <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                  <div className="text-[13px] text-[#64748B]">客户人工评级</div>
                  {record.humanRating ? (
                    <>
                      <div className="mt-2 flex items-center gap-2">
                        <span
                          className={`rounded border px-2 py-0.5 text-[13px] font-semibold ${RISK_STYLE[record.humanRating.flag]}`}
                        >
                          {record.humanRating.level}
                        </span>
                        <span className="text-[12px] text-[#64748B]">
                          {record.humanRating.ratedAt}
                        </span>
                      </div>
                      <p className="mt-2.5 text-[13px] leading-relaxed text-[#64748B]">
                        回传说明：{record.humanRating.reason}（客户侧未提供具体原因文字）
                      </p>
                    </>
                  ) : (
                    <div className="mt-2 space-y-2.5">
                      <p className="text-[13px] text-[#64748B]">
                        尚未收到客户回传，可快捷模拟：
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(['低危', '中危', '高危'] as RiskLevelText[]).map(
                          (lv) => (
                            <button
                              key={lv}
                              type="button"
                              onClick={() =>
                                onSimulateRating(record.sourceGuid, lv)
                              }
                              className="rounded-md border border-[#CBD5E1] bg-white px-3 py-1 text-[13px] font-medium text-[#334155] hover:bg-slate-100"
                            >
                              模拟{lv}
                            </button>
                          ),
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => onTryRunRecord(record.sourceGuid)}
                className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#2563EB] px-4 text-[14px] font-medium text-white transition hover:bg-[#1D4ED8]"
              >
                <FlaskConical className="h-4 w-4" />
                带入提示词试跑
              </button>
            </div>
          </section>

          {/* 3. 对外标准返回 JSON 预览 */}
          <section className="yq-card overflow-hidden">
            <button
              type="button"
              onClick={() => setJsonExpanded((v) => !v)}
              className="flex w-full items-center justify-between px-6 py-4 text-left hover:bg-slate-50"
            >
              <div>
                <h2 className="text-[15px] font-semibold text-[#1E293B]">
                  对外结果接口报文预览
                </h2>
                <p className="mt-0.5 text-[13px] text-[#64748B]">
                  对应 GET /api/yq/result · zdsjResult 为 JSON 字符串
                </p>
              </div>
              {jsonExpanded ? (
                <ChevronUp className="h-4 w-4 text-[#64748B]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#64748B]" />
              )}
            </button>

            {jsonExpanded && (
              <div className="border-t border-[#E2E8F0] px-6 py-4">
                <div className="mb-2 flex justify-end">
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-[#2563EB] hover:underline"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> 已复制
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> 复制报文
                      </>
                    )}
                  </button>
                </div>
                <pre className="yq-scroll max-h-80 overflow-auto rounded-md bg-slate-900 p-4 font-mono text-[12px] leading-relaxed text-slate-100">
                  {resultJson}
                </pre>
              </div>
            )}
          </section>

          {/* 4. 简易排查备注 */}
          <section className="yq-card p-6">
            <label className="yq-label" htmlFor="yq-review-note">
              排查备注
            </label>
            <textarea
              id="yq-review-note"
              rows={3}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="记录差异原因或提示词优化方向，例如：需补充剧组排他规则"
              className="yq-textarea"
            />
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                disabled={!isDirty}
                onClick={() => onSaveNote(record.sourceGuid, noteDraft)}
                className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#2563EB] px-4 text-[14px] font-medium text-white transition hover:bg-[#1D4ED8] disabled:bg-slate-200 disabled:text-slate-500"
              >
                <Save className="h-4 w-4" />
                {isDirty ? '保存备注' : '已保存'}
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
