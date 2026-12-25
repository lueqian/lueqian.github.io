import React, { useMemo, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { ApiKeyChannel, PromptVersion } from '../types';
import { computeLineDiff } from '../utils/promptDiff';

interface PromptDiffModalProps {
  isOpen: boolean;
  onClose: () => void;
  versions: PromptVersion[];
  channels: ApiKeyChannel[];
}

export const PromptDiffModal: React.FC<PromptDiffModalProps> = ({
  isOpen,
  onClose,
  versions,
  channels,
}) => {
  const [leftVersion, setLeftVersion] = useState(versions[0]?.version ?? '');
  const [rightVersion, setRightVersion] = useState(
    versions[1]?.version ?? versions[0]?.version ?? '',
  );

  const left = useMemo(
    () => versions.find((v) => v.version === leftVersion) ?? versions[0],
    [versions, leftVersion],
  );
  const right = useMemo(
    () =>
      versions.find((v) => v.version === rightVersion) ??
      versions[1] ??
      versions[0],
    [versions, rightVersion],
  );

  const diffLines = useMemo(() => {
    if (!left || !right) return [];
    return computeLineDiff(left.systemPrompt, right.systemPrompt);
  }, [left, right]);

  if (!isOpen || !left || !right) return null;

  const getChannelName = (id: string) =>
    channels.find((c) => c.id === id)?.name ?? '未绑定渠道';

  const modelChanged =
    left.apiKeyChannelId !== right.apiKeyChannelId ||
    left.modelName !== right.modelName;

  const addedCount = diffLines.filter((l) => l.type === 'added').length;
  const removedCount = diffLines.filter((l) => l.type === 'removed').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4">
      <div className="flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-xl">
        <header className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <h2 className="text-[18px] font-semibold text-[#1E293B]">
              提示词与模型版本对比
            </h2>
            <p className="mt-0.5 text-[13px] text-[#64748B]">
              新增 {addedCount} 行 · 删除 {removedCount} 行
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭版本对比"
            className="rounded-md p-2 text-[#64748B] hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-4">
          <div className="grid grid-cols-12 items-end gap-4">
            <div className="col-span-12 md:col-span-6">
              <label className="yq-label" htmlFor="diff-left">
                基准版本
              </label>
              <select
                id="diff-left"
                value={left.version}
                onChange={(e) => setLeftVersion(e.target.value)}
                className="yq-control text-[14px]"
              >
                {versions.map((v) => (
                  <option key={v.version} value={v.version}>
                    {v.version} · {v.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-span-12 md:col-span-6">
              <label className="yq-label" htmlFor="diff-right">
                对比版本
              </label>
              <select
                id="diff-right"
                value={right.version}
                onChange={(e) => setRightVersion(e.target.value)}
                className="yq-control text-[14px]"
              >
                {versions.map((v) => (
                  <option key={v.version} value={v.version}>
                    {v.version} · {v.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className={`mt-4 flex flex-wrap items-center gap-3 rounded-md border px-4 py-2.5 text-[13px] ${
              modelChanged
                ? 'border-blue-200 bg-[#EFF6FF] text-[#1E293B]'
                : 'border-[#E2E8F0] bg-white text-[#64748B]'
            }`}
          >
            <span className="font-medium">渠道与模型：</span>
            <span>
              {getChannelName(left.apiKeyChannelId)} ·{' '}
              <span className="font-mono">{left.modelName}</span>
            </span>
            <ArrowRight className="h-4 w-4 text-[#64748B]" />
            <span>
              {getChannelName(right.apiKeyChannelId)} ·{' '}
              <span className="font-mono font-medium">{right.modelName}</span>
            </span>
            {!modelChanged && <span>（未变化）</span>}
          </div>
        </div>

        <div className="yq-scroll flex-1 overflow-auto bg-white p-5 font-mono text-[13px] leading-relaxed">
          {diffLines.map((line, idx) => (
            <div
              key={idx}
              className={`flex gap-3 whitespace-pre-wrap px-3 py-0.5 ${
                line.type === 'added'
                  ? 'bg-emerald-50 text-emerald-900'
                  : line.type === 'removed'
                    ? 'bg-rose-50 text-rose-900'
                    : 'text-[#334155]'
              }`}
            >
              <span className="w-8 shrink-0 select-none text-right text-[12px] text-[#94A3B8]">
                {line.oldLine ?? ''}
              </span>
              <span className="w-8 shrink-0 select-none text-right text-[12px] text-[#94A3B8]">
                {line.newLine ?? ''}
              </span>
              <span className="w-4 shrink-0 select-none font-semibold">
                {line.type === 'added'
                  ? '+'
                  : line.type === 'removed'
                    ? '-'
                    : ' '}
              </span>
              <span className="flex-1 break-all">{line.text || ' '}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
