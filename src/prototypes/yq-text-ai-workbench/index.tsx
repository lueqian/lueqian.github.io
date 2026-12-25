/**
 * @name 舆情文本AI研判与提示词调优工作台
 */
import React, { useEffect, useMemo, useState } from 'react';
import './style.css';
import {
  INITIAL_API_KEY_CHANNELS,
  INITIAL_PROMPT_VERSIONS,
  INITIAL_RECORDS,
} from './data/mockData';
import {
  ActiveWorkbenchTab,
  ApiKeyChannel,
  CLIENT_FIXED_RATING_REASON,
  formatNowDateTime,
  OpinionRecord,
  PromptVersion,
  QuickFilterKey,
  RISK_LEVEL_TO_FLAG,
  RiskLevelText,
  VISUAL_DESC_EMPTY_MEDIA_IGNORED,
  VISUAL_DESC_EMPTY_NO_TEXT,
  VISUAL_DESC_EMPTY_TEXT_ONLY,
} from './types';
import { evaluateTextWithPrompt } from './utils/dryRunEngine';
import { TopHeader } from './components/TopHeader';
import { OpinionListView } from './components/OpinionListView';
import { RecordDetailDrawer } from './components/RecordDetailDrawer';
import {
  PromptConfigView,
  PromptDraftState,
} from './components/PromptConfigView';
import { ApiKeyManagerModal } from './components/ApiKeyManagerModal';
import { DryRunDrawer } from './components/DryRunDrawer';
import { PromptDiffModal } from './components/PromptDiffModal';
import {
  ApiSimulatorDrawer,
  SimulatePushPayload,
} from './components/ApiSimulatorDrawer';

const STORAGE_KEYS = {
  records: 'yq_text_ai_records_v1',
  channels: 'yq_text_ai_channels_v1',
  versions: 'yq_text_ai_versions_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as T;
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // 忽略本地存储读取异常
  }
  return fallback;
}

function toDraftState(pv: PromptVersion): PromptDraftState {
  return {
    version: pv.version,
    name: pv.name,
    summary: pv.summary,
    apiKeyChannelId: pv.apiKeyChannelId,
    modelName: pv.modelName,
    systemPrompt: pv.systemPrompt,
  };
}

export default function YqTextAiWorkbenchPrototype() {
  const [records, setRecords] = useState<OpinionRecord[]>(() =>
    readStorage(STORAGE_KEYS.records, INITIAL_RECORDS),
  );
  const [channels, setChannels] = useState<ApiKeyChannel[]>(() =>
    readStorage(STORAGE_KEYS.channels, INITIAL_API_KEY_CHANNELS),
  );
  const [versions, setVersions] = useState<PromptVersion[]>(() =>
    readStorage(STORAGE_KEYS.versions, INITIAL_PROMPT_VERSIONS),
  );

  const [activeTab, setActiveTab] = useState<ActiveWorkbenchTab>('list');
  const [quickFilter, setQuickFilter] = useState<QuickFilterKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [versionFilter, setVersionFilter] = useState('all');
  const [selectedGuid, setSelectedGuid] = useState<string | null>(null);

  const [selectedVersion, setSelectedVersion] = useState<string>(() => {
    const draft = readStorage(STORAGE_KEYS.versions, INITIAL_PROMPT_VERSIONS).find(
      (v) => v.status === 'draft',
    );
    return (
      draft?.version ??
      INITIAL_PROMPT_VERSIONS[0].version
    );
  });

  const [draft, setDraft] = useState<PromptDraftState>(() => {
    const list = readStorage(STORAGE_KEYS.versions, INITIAL_PROMPT_VERSIONS);
    const target = list.find((v) => v.status === 'draft') ?? list[0];
    return toDraftState(target);
  });

  const [showChannelModal, setShowChannelModal] = useState(false);
  const [showDiffModal, setShowDiffModal] = useState(false);
  const [showDryRunDrawer, setShowDryRunDrawer] = useState(false);
  const [dryRunInitialGuid, setDryRunInitialGuid] = useState<string | null>(null);
  const [showSimulatorDrawer, setShowSimulatorDrawer] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => setToastMsg(msg);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 2800);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(records));
    } catch {
      // 忽略存储配额限制
    }
  }, [records]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.channels, JSON.stringify(channels));
    } catch {
      // 忽略存储配额限制
    }
  }, [channels]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.versions, JSON.stringify(versions));
    } catch {
      // 忽略存储配额限制
    }
  }, [versions]);

  const onlineVersionObj = useMemo(
    () => versions.find((v) => v.isOnline) ?? versions[0],
    [versions],
  );

  const inconsistentCount = useMemo(
    () => records.filter((r) => r.isConsistent === false).length,
    [records],
  );

  const filteredRecordGuids = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records
      .filter((rec) => {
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
          const hay =
            `${rec.sourceGuid} ${rec.title} ${rec.content} ${rec.type}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .map((r) => r.sourceGuid);
  }, [records, quickFilter, searchQuery, versionFilter]);

  const selectedRecord = useMemo(
    () => records.find((r) => r.sourceGuid === selectedGuid) ?? null,
    [records, selectedGuid],
  );

  const selectedIndex = selectedGuid
    ? filteredRecordGuids.indexOf(selectedGuid)
    : -1;

  const getChannelName = (channelId: string) =>
    channels.find((c) => c.id === channelId)?.name ?? '未绑定渠道';

  const handleSelectVersion = (ver: string) => {
    const target = versions.find((v) => v.version === ver);
    if (!target) return;
    setSelectedVersion(target.version);
    setDraft(toDraftState(target));
  };

  const handleCreateDraftFrom = (sourceVer: string) => {
    const src = versions.find((v) => v.version === sourceVer) ?? versions[0];
    const nextMinor = versions.length;
    const nextVersion = `v1.${nextMinor}.0-draft`;
    const now = formatNowDateTime();
    const newDraft: PromptVersion = {
      version: nextVersion,
      name: `${src.name}（新草稿）`,
      status: 'draft',
      isOnline: false,
      parentVersion: src.version,
      apiKeyChannelId: src.apiKeyChannelId,
      modelName: src.modelName,
      summary: `复制自 ${src.version}`,
      systemPrompt: src.systemPrompt,
      createdAt: now,
      updatedAt: now,
    };
    setVersions((prev) => [...prev, newDraft]);
    setSelectedVersion(nextVersion);
    setDraft(toDraftState(newDraft));
    showToast(`已基于 ${src.version} 新建草稿 ${nextVersion}`);
  };

  const handleSaveDraft = () => {
    const now = formatNowDateTime();
    setVersions((prev) =>
      prev.map((pv) =>
        pv.version === selectedVersion
          ? {
              ...pv,
              name: draft.name.trim() || pv.name,
              summary: draft.summary.trim(),
              apiKeyChannelId: draft.apiKeyChannelId,
              modelName: draft.modelName,
              systemPrompt: draft.systemPrompt,
              updatedAt: now,
            }
          : pv,
      ),
    );
    showToast(`已保存草稿 ${selectedVersion}`);
  };

  const handleSubmitNewVersion = () => {
    if (!draft.name.trim() || !draft.systemPrompt.trim()) {
      showToast('请填写版本名称与系统提示词');
      return;
    }
    const now = formatNowDateTime();
    const baseNum = versions.length + 1;
    const newVersionCode = `v1.${baseNum}.0`;
    const nextVersion: PromptVersion = {
      version: newVersionCode,
      name: draft.name.trim(),
      status: 'draft',
      isOnline: false,
      parentVersion: selectedVersion,
      apiKeyChannelId: draft.apiKeyChannelId,
      modelName: draft.modelName,
      summary: draft.summary.trim() || `提交自 ${selectedVersion}`,
      systemPrompt: draft.systemPrompt,
      createdAt: now,
      updatedAt: now,
    };
    setVersions((prev) => [...prev, nextVersion]);
    setSelectedVersion(newVersionCode);
    setDraft(toDraftState(nextVersion));
    showToast(`已提交新版本 ${newVersionCode}（${draft.modelName}）`);
  };

  const handlePublishOnline = (ver: string) => {
    const now = formatNowDateTime();
    setVersions((prev) =>
      prev.map((pv) => {
        if (pv.version === ver) {
          return { ...pv, isOnline: true, status: 'online', updatedAt: now };
        }
        if (pv.isOnline) {
          return { ...pv, isOnline: false, status: 'archived', updatedAt: now };
        }
        return pv;
      }),
    );
    showToast(`已将 ${ver} 设为线上生效版本`);
  };

  const handleSaveChannel = (channel: ApiKeyChannel) => {
    setChannels((prev) => {
      const exists = prev.some((c) => c.id === channel.id);
      if (exists) {
        return prev.map((c) => (c.id === channel.id ? channel : c));
      }
      return [...prev, channel];
    });
    if (draft.apiKeyChannelId === channel.id && !channel.models.includes(draft.modelName)) {
      setDraft((prev) => ({ ...prev, modelName: channel.models[0] ?? '' }));
    }
    showToast(`已保存 API Key 渠道「${channel.name}」`);
  };

  const handleDeleteChannel = (channelId: string) => {
    if (channels.length <= 1) {
      showToast('至少需保留一个 API Key 渠道');
      return;
    }
    const usedByVersion = versions.find((v) => v.apiKeyChannelId === channelId);
    if (usedByVersion) {
      showToast(`渠道正被版本 ${usedByVersion.version} 使用，无法删除`);
      return;
    }
    setChannels((prev) => prev.filter((c) => c.id !== channelId));
    showToast('已删除 API Key 渠道');
  };

  const handleSaveNote = (sourceGuid: string, note: string) => {
    setRecords((prev) =>
      prev.map((r) => (r.sourceGuid === sourceGuid ? { ...r, reviewNote: note } : r)),
    );
    showToast(`已保存 ${sourceGuid} 排查备注`);
  };

  const handleSimulateRating = (sourceGuid: string, level: RiskLevelText) => {
    const flag = RISK_LEVEL_TO_FLAG[level];
    const now = formatNowDateTime();
    setRecords((prev) =>
      prev.map((r) => {
        if (r.sourceGuid !== sourceGuid) return r;
        const consistent = r.zdsjFlag !== null ? r.zdsjFlag === flag : null;
        return {
          ...r,
          humanRating: {
            level,
            flag,
            reason: CLIENT_FIXED_RATING_REASON,
            ratedAt: now,
          },
          isConsistent: consistent,
        };
      }),
    );
    showToast(`${sourceGuid} 已收到人工评级「${level}」`);
  };

  const handleRetryFailed = (sourceGuid: string) => {
    setRecords((prev) =>
      prev.map((r) => {
        if (r.sourceGuid !== sourceGuid) return r;
        const evalRes = evaluateTextWithPrompt({
          sourceGuid: r.sourceGuid,
          title: r.title,
          content: r.content,
          systemPrompt: onlineVersionObj.systemPrompt,
          modelName: onlineVersionObj.modelName,
        });
        const isConsistent = r.humanRating
          ? evalRes.newFlag === r.humanRating.flag
          : null;
        return {
          ...r,
          status: '已完成',
          failReason: undefined,
          promptVersion: onlineVersionObj.version,
          apiKeyChannelName: getChannelName(onlineVersionObj.apiKeyChannelId),
          modelName: onlineVersionObj.modelName,
          zdsjFlag: evalRes.newFlag,
          zdsjResult: {
            reason: evalRes.newReason,
            level: evalRes.newLevel,
            score: evalRes.newScore,
          },
          matchedCategory: evalRes.matchedCategory,
          isConsistent,
        };
      }),
    );
    showToast(`${sourceGuid} 重试分析已完成`);
  };

  const handleSimulatePush = (payload: SimulatePushPayload): OpinionRecord => {
    const now = formatNowDateTime();
    const guid = `${payload.envPrefix}20261225-${String(records.length + 1).padStart(3, '0')}`;
    const trimmedTitle = payload.title.trim();
    const trimmedContent = payload.content.trim();
    const textSkipped = !trimmedTitle && !trimmedContent;

    const evalRes = evaluateTextWithPrompt({
      sourceGuid: guid,
      title: trimmedTitle,
      content: trimmedContent,
      systemPrompt: onlineVersionObj.systemPrompt,
      modelName: onlineVersionObj.modelName,
    });

    const hasMedia = payload.hasVideo || payload.imageCount > 0;
    const emptyReason = textSkipped
      ? VISUAL_DESC_EMPTY_NO_TEXT
      : hasMedia
        ? VISUAL_DESC_EMPTY_MEDIA_IGNORED
        : VISUAL_DESC_EMPTY_TEXT_ONLY;

    const created: OpinionRecord = {
      sourceGuid: guid,
      reportTime: now,
      title: trimmedTitle,
      content: trimmedContent,
      url: payload.url.trim(),
      type: payload.type.trim(),
      hasVideo: payload.hasVideo,
      imageCount: payload.imageCount,
      textSkipped,
      status: '已完成',
      promptVersion: onlineVersionObj.version,
      apiKeyChannelName: getChannelName(onlineVersionObj.apiKeyChannelId),
      modelName: onlineVersionObj.modelName,
      zdsjFlag: evalRes.newFlag,
      zdsjResult: {
        reason: evalRes.newReason,
        level: evalRes.newLevel,
        score: evalRes.newScore,
      },
      visualDesc: '',
      visualDescEmptyReason: emptyReason,
      matchedCategory: evalRes.matchedCategory,
      humanRating: null,
      isConsistent: null,
      reviewNote: '',
    };

    setRecords((prev) => [created, ...prev]);
    setActiveTab('list');
    setQuickFilter('all');
    setSelectedGuid(created.sourceGuid);
    showToast(
      textSkipped
        ? `已受理 ${guid}（无文本跳过，默认低危兜底）`
        : `已受理并完成研判 ${guid}`,
    );
    return created;
  };

  const handleTryRunRecord = (guid: string) => {
    setSelectedGuid(null);
    setActiveTab('prompt');
    setDryRunInitialGuid(guid);
    setShowDryRunDrawer(true);
  };

  const handleResetDemo = () => {
    window.localStorage.removeItem(STORAGE_KEYS.records);
    window.localStorage.removeItem(STORAGE_KEYS.channels);
    window.localStorage.removeItem(STORAGE_KEYS.versions);
    setRecords(INITIAL_RECORDS);
    setChannels(INITIAL_API_KEY_CHANNELS);
    setVersions(INITIAL_PROMPT_VERSIONS);
    const defaultDraft =
      INITIAL_PROMPT_VERSIONS.find((v) => v.status === 'draft') ??
      INITIAL_PROMPT_VERSIONS[0];
    setSelectedVersion(defaultDraft.version);
    setDraft(toDraftState(defaultDraft));
    setQuickFilter('all');
    setSearchQuery('');
    setVersionFilter('all');
    setSelectedGuid(null);
    showToast('已重置全部示例数据');
  };

  return (
    <div className="yq-root flex flex-col">
      <TopHeader
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        onlineVersion={onlineVersionObj.version}
        onlineModelName={onlineVersionObj.modelName}
        inconsistentCount={inconsistentCount}
        onOpenSimulator={() => setShowSimulatorDrawer(true)}
        onResetDemo={handleResetDemo}
      />

      <main className="mx-auto w-[96%] max-w-[1720px] flex-1 py-6">
        {activeTab === 'list' ? (
          <OpinionListView
            records={records}
            promptVersions={versions}
            quickFilter={quickFilter}
            onChangeQuickFilter={setQuickFilter}
            searchQuery={searchQuery}
            onChangeSearchQuery={setSearchQuery}
            versionFilter={versionFilter}
            onChangeVersionFilter={setVersionFilter}
            onResetFilters={() => {
              setQuickFilter('all');
              setSearchQuery('');
              setVersionFilter('all');
            }}
            selectedGuid={selectedGuid}
            onSelectRecord={setSelectedGuid}
            onTryRunRecord={handleTryRunRecord}
          />
        ) : (
          <PromptConfigView
            versions={versions}
            channels={channels}
            selectedVersion={selectedVersion}
            onSelectVersion={handleSelectVersion}
            draft={draft}
            onChangeDraft={setDraft}
            onSaveDraft={handleSaveDraft}
            onSubmitNewVersion={handleSubmitNewVersion}
            onCreateDraftFrom={handleCreateDraftFrom}
            onPublishOnline={handlePublishOnline}
            onOpenChannelManager={() => setShowChannelModal(true)}
            onOpenDiffModal={() => setShowDiffModal(true)}
            onOpenDryRun={() => {
              setDryRunInitialGuid(null);
              setShowDryRunDrawer(true);
            }}
          />
        )}
      </main>

      <RecordDetailDrawer
        record={selectedRecord}
        hasPrev={selectedIndex > 0}
        hasNext={
          selectedIndex >= 0 && selectedIndex < filteredRecordGuids.length - 1
        }
        onNavigate={(dir) => {
          if (selectedIndex < 0) return;
          const nextIdx = dir === 'prev' ? selectedIndex - 1 : selectedIndex + 1;
          if (nextIdx >= 0 && nextIdx < filteredRecordGuids.length) {
            setSelectedGuid(filteredRecordGuids[nextIdx]);
          }
        }}
        onClose={() => setSelectedGuid(null)}
        onSaveNote={handleSaveNote}
        onSimulateRating={handleSimulateRating}
        onRetryFailed={handleRetryFailed}
        onTryRunRecord={handleTryRunRecord}
      />

      <ApiKeyManagerModal
        isOpen={showChannelModal}
        channels={channels}
        onClose={() => setShowChannelModal(false)}
        onSaveChannel={handleSaveChannel}
        onDeleteChannel={handleDeleteChannel}
      />

      <DryRunDrawer
        isOpen={showDryRunDrawer}
        onClose={() => setShowDryRunDrawer(false)}
        records={records}
        initialRecordGuid={dryRunInitialGuid}
        draftVersionLabel={selectedVersion}
        channelName={getChannelName(draft.apiKeyChannelId)}
        modelName={draft.modelName || '未选择模型'}
        systemPrompt={draft.systemPrompt}
      />

      <PromptDiffModal
        isOpen={showDiffModal}
        onClose={() => setShowDiffModal(false)}
        versions={versions}
        channels={channels}
      />

      <ApiSimulatorDrawer
        isOpen={showSimulatorDrawer}
        onClose={() => setShowSimulatorDrawer(false)}
        records={records}
        onlineVersion={onlineVersionObj.version}
        onlineModelName={onlineVersionObj.modelName}
        onSimulatePush={handleSimulatePush}
        onSimulateRating={handleSimulateRating}
      />

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 rounded-md bg-slate-900 px-4 py-2.5 text-[14px] font-medium text-white shadow-lg"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
