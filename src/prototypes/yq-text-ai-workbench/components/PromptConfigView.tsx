import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  CopyPlus,
  FlaskConical,
  GitCompare,
  KeyRound,
  Lock,
  Rocket,
  RotateCcw,
  Save,
} from 'lucide-react';
import { TEN_RULES_REFERENCE } from '../data/mockData';
import { ApiKeyChannel, PromptVersion } from '../types';

export interface PromptDraftState {
  version: string;
  name: string;
  summary: string;
  apiKeyChannelId: string;
  modelName: string;
  systemPrompt: string;
}

interface PromptConfigViewProps {
  versions: PromptVersion[];
  channels: ApiKeyChannel[];
  selectedVersion: string;
  onSelectVersion: (version: string) => void;
  draft: PromptDraftState;
  onChangeDraft: (next: PromptDraftState) => void;
  onSaveDraft: () => void;
  onSubmitNewVersion: () => void;
  onCreateDraftFrom: (sourceVersion: string) => void;
  onPublishOnline: (version: string) => void;
  onOpenChannelManager: () => void;
  onOpenDiffModal: () => void;
  onOpenDryRun: () => void;
}

export const PromptConfigView: React.FC<PromptConfigViewProps> = ({
  versions,
  channels,
  selectedVersion,
  onSelectVersion,
  draft,
  onChangeDraft,
  onSaveDraft,
  onSubmitNewVersion,
  onCreateDraftFrom,
  onPublishOnline,
  onOpenChannelManager,
  onOpenDiffModal,
  onOpenDryRun,
}) => {
  const [rulesExpanded, setRulesExpanded] = useState(false);

  const currentVersionObj = useMemo(
    () => versions.find((v) => v.version === selectedVersion) ?? versions[0],
    [versions, selectedVersion],
  );

  const enabledChannels = useMemo(
    () => channels.filter((c) => c.enabled || c.id === draft.apiKeyChannelId),
    [channels, draft.apiKeyChannelId],
  );

  const selectedChannel = useMemo(
    () =>
      channels.find((c) => c.id === draft.apiKeyChannelId) ??
      enabledChannels[0] ??
      channels[0],
    [channels, enabledChannels, draft.apiKeyChannelId],
  );

  const availableModels = useMemo(
    () => selectedChannel?.models ?? [],
    [selectedChannel],
  );

  const isReadOnly =
    currentVersionObj?.isOnline || currentVersionObj?.status === 'archived';

  const isDirty = useMemo(() => {
    if (!currentVersionObj) return false;
    return (
      draft.name !== currentVersionObj.name ||
      draft.summary !== currentVersionObj.summary ||
      draft.apiKeyChannelId !== currentVersionObj.apiKeyChannelId ||
      draft.modelName !== currentVersionObj.modelName ||
      draft.systemPrompt !== currentVersionObj.systemPrompt
    );
  }, [currentVersionObj, draft]);

  const handleChannelChange = (channelId: string) => {
    const ch = channels.find((c) => c.id === channelId);
    const nextModel = ch?.models[0] ?? '';
    onChangeDraft({
      ...draft,
      apiKeyChannelId: channelId,
      modelName: nextModel,
    });
  };

  const handleInsertRuleSnippet = (snippet: string) => {
    if (isReadOnly) return;
    onChangeDraft({
      ...draft,
      systemPrompt: `${draft.systemPrompt.trim()}\n${snippet}`,
    });
  };

  const getChannelName = (channelId: string) =>
    channels.find((c) => c.id === channelId)?.name ?? '未绑定渠道';

  return (
    <div className="grid grid-cols-12 items-start gap-5">
      {/* 左侧版本管理列表 (4列) */}
      <aside className="yq-card col-span-12 p-5 lg:col-span-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-[16px] font-semibold text-[#1E293B]">
              版本管理
            </h2>
            <p className="mt-0.5 text-[13px] text-[#64748B]">
              共 {versions.length} 个版本 · 绑定渠道与模型
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenDiffModal}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 text-[13px] font-medium text-[#334155] transition hover:bg-slate-50"
            >
              <GitCompare className="h-4 w-4 text-[#2563EB]" />
              版本对比
            </button>
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {versions.map((pv) => {
            const active = pv.version === currentVersionObj?.version;
            const statusText = pv.isOnline
              ? '线上生效'
              : pv.status === 'draft'
                ? '调优草稿'
                : '历史归档';
            const statusClass = pv.isOnline
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : pv.status === 'draft'
                ? 'bg-[#EFF6FF] text-[#2563EB] border-blue-200'
                : 'bg-slate-100 text-[#64748B] border-slate-200';

            return (
              <div
                key={pv.version}
                onClick={() => onSelectVersion(pv.version)}
                className={`cursor-pointer rounded-lg border p-4 transition ${
                  active
                    ? 'border-[#2563EB] bg-[#EFF6FF]/60'
                    : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[14px] font-semibold text-[#1E293B]">
                    {pv.version}
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 text-[12px] font-medium ${statusClass}`}
                  >
                    {statusText}
                  </span>
                </div>

                <div className="mt-1.5 text-[14px] font-medium text-[#334155]">
                  {pv.name}
                </div>
                <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-[#64748B]">
                  {pv.summary || '暂无变更说明'}
                </p>

                <div className="mt-3 border-t border-slate-100 pt-2.5 text-[12px] text-[#64748B]">
                  <div>
                    {getChannelName(pv.apiKeyChannelId)} ·{' '}
                    <span className="font-mono text-[#334155]">
                      {pv.modelName}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span>更新于 {pv.updatedAt.slice(0, 16)}</span>
                    {!pv.isOnline && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPublishOnline(pv.version);
                        }}
                        className="font-medium text-[#2563EB] hover:underline"
                      >
                        {pv.status === 'archived' ? '回滚生效' : '设为线上'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() =>
              currentVersionObj && onCreateDraftFrom(currentVersionObj.version)
            }
            className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border border-[#CBD5E1] bg-white px-4 text-[15px] font-medium text-[#334155] transition hover:bg-slate-50"
          >
            <CopyPlus className="h-4 w-4 text-[#2563EB]" />
            基于 {currentVersionObj?.version} 新建草稿
          </button>
        </div>
      </aside>

      {/* 右侧配置表单卡片 (8列，严格遵循 user-ui-guidelines.md) */}
      <section className="yq-card col-span-12 p-8 lg:col-span-8">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-5">
          <div>
            <h2 className="text-[20px] font-semibold text-[#1E293B]">
              提示词与模型配置
            </h2>
            <p className="mt-1 text-[14px] text-[#64748B]">
              当前版本 {currentVersionObj?.version} · 绑定 API Key 渠道与对应模型一同提交管理
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenChannelManager}
            className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3.5 text-[14px] font-medium text-[#334155] transition hover:bg-slate-50"
          >
            <KeyRound className="h-4 w-4 text-[#2563EB]" />
            管理 API Key 渠道
          </button>
        </div>

        {isReadOnly && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E2E8F0] bg-[#F1F5F9] px-4 py-3 text-[14px] text-[#475569]">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-[#64748B]" />
              <span>
                {currentVersionObj?.isOnline
                  ? '当前为线上生效版本，内容只读保护；如需调整请复制为新草稿。'
                  : '当前为历史归档版本，内容只读；可回滚为线上生效或复制为新草稿。'}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                currentVersionObj && onCreateDraftFrom(currentVersionObj.version)
              }
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-md bg-[#2563EB] px-3.5 text-[13px] font-medium text-white hover:bg-[#1D4ED8]"
            >
              复制为新草稿
            </button>
          </div>
        )}

        {/* 12列栅格表单，仅使用 col-6 + col-6 与 col-12，字段垂直 gap 20px */}
        <div className="mt-6 grid grid-cols-12 gap-x-6 gap-y-5">
          {/* 行 1：API Key 渠道 + 对应模型 */}
          <div className="col-span-12 md:col-span-6">
            <label
              className="yq-label yq-label-required"
              htmlFor="yq-channel-select"
            >
              API Key 渠道
            </label>
            <select
              id="yq-channel-select"
              disabled={isReadOnly}
              value={draft.apiKeyChannelId}
              onChange={(e) => handleChannelChange(e.target.value)}
              className="yq-control"
            >
              {enabledChannels.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.name}
                  {!ch.enabled ? '（已停用）' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="col-span-12 md:col-span-6">
            <label
              className="yq-label yq-label-required"
              htmlFor="yq-model-select"
            >
              对应模型
            </label>
            <select
              id="yq-model-select"
              disabled={isReadOnly || availableModels.length === 0}
              value={draft.modelName}
              onChange={(e) =>
                onChangeDraft({ ...draft, modelName: e.target.value })
              }
              className="yq-control"
            >
              {availableModels.length === 0 ? (
                <option value="">该渠道暂未配置模型</option>
              ) : (
                availableModels.map((model) => (
                  <option key={model} value={model}>
                    {model}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* 行 2：版本名称 + 变更说明 */}
          <div className="col-span-12 md:col-span-6">
            <label
              className="yq-label yq-label-required"
              htmlFor="yq-version-name"
            >
              版本名称
            </label>
            <input
              id="yq-version-name"
              type="text"
              readOnly={isReadOnly}
              value={draft.name}
              onChange={(e) =>
                onChangeDraft({ ...draft, name: e.target.value })
              }
              placeholder="例如：误报排他与漏报召回调优草稿"
              className="yq-control"
            />
          </div>

          <div className="col-span-12 md:col-span-6">
            <label className="yq-label" htmlFor="yq-version-summary">
              变更说明
            </label>
            <input
              id="yq-version-summary"
              type="text"
              readOnly={isReadOnly}
              value={draft.summary}
              onChange={(e) =>
                onChangeDraft({ ...draft, summary: e.target.value })
              }
              placeholder="简要记录本次提示词或模型调整点"
              className="yq-control"
            />
          </div>

          {/* 行 3：系统提示词编辑区 (col-12) */}
          <div className="col-span-12">
            <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
              <label
                className="yq-label yq-label-required !mb-0"
                htmlFor="yq-system-prompt"
              >
                系统提示词
              </label>
              <button
                type="button"
                onClick={() => setRulesExpanded((v) => !v)}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-[#2563EB] hover:underline"
              >
                <BookOpen className="h-4 w-4" />
                研判标准参考（十大类）
                {rulesExpanded ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {rulesExpanded && (
              <div className="yq-scroll mb-3 max-h-60 space-y-2 overflow-y-auto rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-4">
                <div className="text-[13px] text-[#64748B]">
                  依据纸质研判标准提炼的文本口径，编辑草稿时可点击「插入规则」追加至提示词末尾
                </div>
                {TEN_RULES_REFERENCE.map((rule) => (
                  <div
                    key={rule.code}
                    className="flex flex-wrap items-start justify-between gap-3 rounded-md border border-[#E2E8F0] bg-white p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-medium text-[#1E293B]">
                        {rule.name} ·{' '}
                        <span className="text-[13px] font-normal text-[#64748B]">
                          {rule.riskHint}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-[#64748B]">
                        {rule.summary}
                      </p>
                    </div>
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => handleInsertRuleSnippet(rule.snippet)}
                        className="shrink-0 rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-[12px] font-medium text-[#2563EB] hover:bg-[#EFF6FF]"
                      >
                        插入规则
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <textarea
              id="yq-system-prompt"
              rows={16}
              readOnly={isReadOnly}
              value={draft.systemPrompt}
              onChange={(e) =>
                onChangeDraft({ ...draft, systemPrompt: e.target.value })
              }
              placeholder="输入系统提示词..."
              className="yq-textarea font-mono text-[14px]"
            />
          </div>
        </div>

        {/* 核心操作按钮区：上方 margin-top 固定 32px，水平右对齐 */}
        <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-6">
          <button
            type="button"
            onClick={onOpenDryRun}
            className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-4 text-[15px] font-medium text-[#334155] transition hover:bg-slate-50"
          >
            <FlaskConical className="h-4 w-4 text-[#2563EB]" />
            试跑验证
          </button>

          {!isReadOnly && (
            <>
              <button
                type="button"
                disabled={!isDirty}
                onClick={onSaveDraft}
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-4 text-[15px] font-medium text-[#334155] transition hover:bg-slate-50 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                保存草稿
              </button>

              <button
                type="button"
                onClick={onSubmitNewVersion}
                className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#2563EB] px-4 text-[15px] font-medium text-white transition hover:bg-[#1D4ED8]"
              >
                提交为新版本
              </button>
            </>
          )}

          {currentVersionObj && !currentVersionObj.isOnline && (
            <button
              type="button"
              onClick={() => onPublishOnline(currentVersionObj.version)}
              className="inline-flex h-10 items-center gap-1.5 rounded-md bg-emerald-600 px-4 text-[15px] font-medium text-white transition hover:bg-emerald-700"
            >
              {currentVersionObj.status === 'archived' ? (
                <>
                  <RotateCcw className="h-4 w-4" />
                  回滚为线上生效
                </>
              ) : (
                <>
                  <Rocket className="h-4 w-4" />
                  设为线上生效
                </>
              )}
            </button>
          )}
        </div>
      </section>
    </div>
  );
};
