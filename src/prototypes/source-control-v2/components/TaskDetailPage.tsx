import React, { useMemo, useState } from 'react';
import {
  App,
  Button,
  Checkbox,
  Empty,
  Input,
  Modal,
  Select,
  Space,
  Tabs,
  Tag,
} from 'antd';
import {
  ArrowLeft,
  CheckCircle2,
  Edit3,
  Globe,
  Radar,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { useAppStore } from '../store';
import {
  DETAIL_TASK_TYPES,
  EMERGENCY_MODE_OPTIONS,
  TASK_TYPE_MAP,
  TaskType,
} from '../types';
import {
  DisposalLedgerTab,
  EventDetailTab,
  LayoutManagementTab,
  QuantitativeAnalysisTab,
  SituationTrackModal,
} from './TaskDetailTabs';

type SubTabKey = 'monitor' | 'eventDetail' | 'quantitativeAnalysis' | 'disposalLedger' | 'layoutManagement';

export const TaskDetailPage: React.FC = () => {
  const {
    activeDetailTaskType,
    activeDetailTaskId,
    openTaskDetail,
    backToWorkbench,
    tasks,
    accounts,
    sites,
    articles,
    aiReports,
    generateAiReport,
    toggleArticleDisposed,
    batchDisposeArticles,
    toggleArticleChecked,
    openTaskModal,
    updateTask,
  } = useAppStore();
  const { message } = App.useApp();

  const [subTab, setSubTab] = useState<SubTabKey>('monitor');
  const [keyword, setKeyword] = useState('');
  const [modeFilter, setModeFilter] = useState<string>('ALL');
  const [selectedSourceKey, setSelectedSourceKey] = useState<string>('');
  const [selectedArticleIds, setSelectedArticleIds] = useState<string[]>([]);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchCommand, setBatchCommand] = useState('请属地单位于今日 18:00 前完成核查并反馈处置进展。');
  const [trackModalOpen, setTrackModalOpen] = useState(false);

  const isSourceTask = activeDetailTaskType === 'L2' || activeDetailTaskType === 'L3';

  const typeTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (t.taskType !== activeDetailTaskType) return false;
      if (modeFilter !== 'ALL' && t.emergencyMode !== modeFilter) return false;
      if (keyword.trim() && !t.taskName.includes(keyword.trim())) return false;
      return true;
    });
  }, [tasks, activeDetailTaskType, modeFilter, keyword]);

  const currentTask = useMemo(() => {
    return (
      typeTasks.find((t) => t.taskId === activeDetailTaskId) ??
      tasks.find((t) => t.taskId === activeDetailTaskId && t.taskType === activeDetailTaskType) ??
      typeTasks[0] ??
      null
    );
  }, [typeTasks, tasks, activeDetailTaskId, activeDetailTaskType]);

  const accountMap = useMemo(() => new Map(accounts.map((a) => [a.id, a])), [accounts]);
  const siteMap = useMemo(() => new Map(sites.map((s) => [s.domain, s])), [sites]);

  const boundSources = useMemo(() => {
    if (!currentTask) return [];
    if (currentTask.taskType === 'L2') {
      return (currentTask.accountIds ?? [])
        .map((id) => accountMap.get(id))
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .map((a) => ({
          key: a.id,
          name: a.name,
          subtitle: `${a.platform} · ${a.region}`,
          posts24h: a.recentPosts24h,
        }));
    }
    if (currentTask.taskType === 'L3') {
      return (currentTask.siteDomains ?? [])
        .map((domain) => siteMap.get(domain))
        .filter((x): x is NonNullable<typeof x> => Boolean(x))
        .map((s) => ({
          key: s.domain,
          name: s.name,
          subtitle: `${s.category} · ${s.domain}`,
          posts24h: s.recentPosts24h,
        }));
    }
    return [];
  }, [currentTask, accountMap, siteMap]);

  const taskArticles = useMemo(() => {
    if (!currentTask) return [];
    const exact = articles.filter((a) => a.taskId === currentTask.taskId);
    const base = exact.length > 0 ? exact : articles.filter((a) => a.taskType === currentTask.taskType);
    if (!selectedSourceKey) return base;
    return base.filter((a) => a.authorIdOrDomain === selectedSourceKey);
  }, [articles, currentTask, selectedSourceKey]);

  const taskReports = useMemo(() => {
    if (!currentTask) return [];
    return aiReports.filter((r) => r.taskId === currentTask.taskId);
  }, [aiReports, currentTask]);

  const activeTrackCount = useMemo(
    () => tasks.filter((t) => t.trackingEnabled).length,
    [tasks]
  );

  const handleConfirmTrack = (days: number, intervalMinutes: number) => {
    if (!currentTask) return;
    if (!currentTask.trackingEnabled && activeTrackCount >= 5) {
      message.error('全局同时追踪的任务已达 5 个上限，请先关闭其他任务');
      return;
    }
    updateTask(currentTask.taskId, {
      trackingEnabled: true,
      trackingDays: days,
      updateIntervalMinutes: intervalMinutes,
      trackingStartedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
    });
    setTrackModalOpen(false);
    message.success('已开启事件态势追踪');
  };

  return (
    <div className="max-w-[1720px] w-[96%] mx-auto py-4 flex flex-col gap-4">
      {/* 顶部导航与筛选栏 */}
      <div className="sc2-panel-card px-4 py-3 flex flex-wrap items-center gap-3">
        <Button
          type="primary"
          icon={<ArrowLeft className="w-4 h-4" />}
          onClick={backToWorkbench}
        >
          返回
        </Button>

        {!isSourceTask && (
          <>
            <Input
              allowClear
              prefix={<Search className="w-3.5 h-3.5 text-slate-400" />}
              placeholder="搜索任务名称"
              style={{ width: 190 }}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
            <Select
              style={{ width: 136 }}
              value={modeFilter}
              onChange={setModeFilter}
              options={[
                { value: 'ALL', label: '全部模式' },
                ...EMERGENCY_MODE_OPTIONS.map((m) => ({ value: m.value, label: m.label })),
              ]}
            />
          </>
        )}

        {/* 任务类型页签 */}
        <div className="ml-auto flex items-center gap-1 overflow-x-auto">
          {DETAIL_TASK_TYPES.map((tt: TaskType) => {
            const active = activeDetailTaskType === tt;
            return (
              <button
                key={tt}
                type="button"
                onClick={() => {
                  setSelectedSourceKey('');
                  setSelectedArticleIds([]);
                  setSubTab('monitor');
                  openTaskDetail(tt);
                }}
                className={`px-3 py-1.5 rounded-md text-[13px] transition-colors border-0 cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#EFF6FF] text-[#2563EB] font-semibold'
                    : 'bg-transparent text-slate-600 hover:bg-slate-100'
                }`}
              >
                {TASK_TYPE_MAP[tt].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 主体布局：左侧任务列表 + 右侧内容 */}
      {!currentTask ? (
        <div className="sc2-panel-card py-20">
          <Empty description="该类型下暂无任务" />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* 左侧任务导航栏 */}
          <aside className="lg:col-span-3 sc2-panel-card p-3 space-y-2 max-h-[760px] overflow-y-auto sc2-scroll">
            <div className="px-1.5 py-1 text-[13px] font-semibold text-slate-700 flex items-center justify-between">
              <span>{TASK_TYPE_MAP[activeDetailTaskType].label}</span>
              <span className="text-xs font-normal text-slate-400">
                {typeTasks.length} 项
              </span>
            </div>

            {typeTasks.map((t) => {
              const active = t.taskId === currentTask.taskId;
              return (
                <button
                  key={t.taskId}
                  type="button"
                  onClick={() => {
                    setSelectedSourceKey('');
                    setSelectedArticleIds([]);
                    openTaskDetail(t.taskType, t.taskId);
                  }}
                  className={`w-full text-left p-3 rounded-lg border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#EFF6FF] border-blue-300'
                      : 'bg-slate-50/70 border-slate-200/70 hover:bg-slate-100/80'
                  }`}
                >
                  <div
                    className={`text-[13.5px] font-medium line-clamp-2 ${
                      active ? 'text-[#2563EB]' : 'text-slate-800'
                    }`}
                  >
                    {t.taskName}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-[11.5px] text-slate-500">
                    <span>{t.createdByDeptName}</span>
                    <span>
                      {t.taskType === 'L2'
                        ? `${t.accountIds?.length ?? 0} 账号`
                        : t.taskType === 'L3'
                          ? `${t.siteDomains?.length ?? 0} 站点`
                          : `${t.total.toLocaleString()} 条`}
                    </span>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* 右侧详情工作区 */}
          <section className="lg:col-span-9 space-y-4 min-w-0">
            {/* 任务头信息 */}
            <div className="sc2-panel-card px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-[18px] font-semibold text-slate-900 m-0">
                    {currentTask.taskName}
                  </h2>
                  <Tag
                    style={{
                      color: TASK_TYPE_MAP[currentTask.taskType].color,
                      backgroundColor: TASK_TYPE_MAP[currentTask.taskType].bgColor,
                      borderColor: TASK_TYPE_MAP[currentTask.taskType].borderColor,
                    }}
                  >
                    {TASK_TYPE_MAP[currentTask.taskType].label}
                  </Tag>
                  <Tag>{currentTask.emergencyMode}</Tag>
                </div>
                <div className="mt-1 text-[12.5px] text-slate-500 flex flex-wrap items-center gap-2">
                  <span>创建单位：{currentTask.createdByDeptName}</span>
                  <span className="text-slate-300">·</span>
                  <span>
                    时间：
                    {currentTask.isLongTerm === 1
                      ? `${currentTask.startTime} 起（长期）`
                      : `${currentTask.startTime} 至 ${currentTask.endTime}`}
                  </span>
                </div>
              </div>

              <Space>
                {!isSourceTask && (
                  <Button
                    icon={<Radar className="w-4 h-4" />}
                    onClick={() => setTrackModalOpen(true)}
                  >
                    {currentTask.trackingEnabled ? '态势追踪中' : '开启态势追踪'}
                  </Button>
                )}
                <Button
                  type="primary"
                  ghost
                  icon={<Edit3 className="w-4 h-4" />}
                  onClick={() => openTaskModal({ mode: 'edit', task: currentTask })}
                >
                  {isSourceTask ? '编辑关联信源/任务' : '编辑任务'}
                </Button>
              </Space>
            </div>

            {/* 详情子页签（含 4 个完整扩展页签） */}
            <div className="sc2-panel-card px-5 pt-2 pb-5">
              <Tabs
                activeKey={subTab}
                onChange={(k) => setSubTab(k as SubTabKey)}
                items={[
                  {
                    key: 'monitor',
                    label: isSourceTask
                      ? currentTask.taskType === 'L2'
                        ? '账号发帖盯控'
                        : '阵地发帖盯控'
                      : '监测信息与AI摘要',
                  },
                  { key: 'eventDetail', label: '事件详情' },
                  { key: 'quantitativeAnalysis', label: '定量分析' },
                  { key: 'disposalLedger', label: '处置台账' },
                  { key: 'layoutManagement', label: '排班管理' },
                ]}
              />

              {/* 主 Tab 内容 */}
              {subTab === 'monitor' && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 pt-1">
                  {/* L2/L3 左侧展示已关联账号或阵地清单 */}
                  {isSourceTask && (
                    <div className="xl:col-span-4 border border-slate-200 rounded-lg overflow-hidden bg-white flex flex-col max-h-[580px]">
                      <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-[13px] font-semibold text-slate-700">
                        <span className="inline-flex items-center gap-1.5">
                          {currentTask.taskType === 'L2' ? (
                            <Users className="w-4 h-4 text-rose-500" />
                          ) : (
                            <Globe className="w-4 h-4 text-emerald-600" />
                          )}
                          已关联{currentTask.taskType === 'L2' ? '账号' : '站点'}（
                          {boundSources.length}）
                        </span>
                        {selectedSourceKey && (
                          <button
                            type="button"
                            onClick={() => setSelectedSourceKey('')}
                            className="text-xs font-normal text-[#2563EB] bg-transparent border-0 cursor-pointer"
                          >
                            查看全部
                          </button>
                        )}
                      </div>
                      <div className="flex-1 overflow-y-auto sc2-scroll divide-y divide-slate-100">
                        {boundSources.map((src) => {
                          const active = selectedSourceKey === src.key;
                          return (
                            <button
                              key={src.key}
                              type="button"
                              onClick={() =>
                                setSelectedSourceKey(active ? '' : src.key)
                              }
                              className={`w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-2 border-0 cursor-pointer transition-colors ${
                                active ? 'bg-[#EFF6FF]' : 'bg-white hover:bg-slate-50'
                              }`}
                            >
                              <div className="min-w-0">
                                <div
                                  className={`text-[13px] font-medium truncate ${
                                    active ? 'text-[#2563EB]' : 'text-slate-800'
                                  }`}
                                >
                                  {src.name}
                                </div>
                                <div className="text-[11.5px] text-slate-500 truncate">
                                  {src.subtitle}
                                </div>
                              </div>
                              <span className="text-[11px] text-slate-400 shrink-0">
                                24h:{src.posts24h}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* 信息流 */}
                  <div
                    className={`${
                      isSourceTask ? 'xl:col-span-8' : 'xl:col-span-7'
                    } space-y-3`}
                  >
                    {/* 批量指令操作栏 */}
                    {selectedArticleIds.length > 0 && (
                      <div className="rounded-lg bg-[#EFF6FF] border border-blue-200 px-4 py-2.5 flex items-center justify-between">
                        <span className="text-[13px] text-[#2563EB] font-medium">
                          已勾选 {selectedArticleIds.length} 条监测信息
                        </span>
                        <Space>
                          <Button
                            size="small"
                            onClick={() => setSelectedArticleIds([])}
                          >
                            取消选择
                          </Button>
                          <Button
                            size="small"
                            type="primary"
                            onClick={() => setBatchModalOpen(true)}
                          >
                            批量下达指令
                          </Button>
                        </Space>
                      </div>
                    )}

                    {taskArticles.length === 0 ? (
                      <Empty description="暂无匹配发帖记录" />
                    ) : (
                      taskArticles.map((art) => {
                        const checked = selectedArticleIds.includes(art.id);
                        return (
                          <div
                            key={art.id}
                            className="border border-slate-200 rounded-lg p-4 hover:border-blue-300 transition-colors bg-white"
                          >
                            <div className="flex items-start gap-2.5">
                              <Checkbox
                                className="mt-1"
                                checked={checked}
                                onChange={() =>
                                  setSelectedArticleIds((prev) =>
                                    prev.includes(art.id)
                                      ? prev.filter((id) => id !== art.id)
                                      : [...prev, art.id]
                                  )
                                }
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[14.5px] font-medium text-slate-900">
                                    {art.title}
                                  </span>
                                  <Tag
                                    color={
                                      art.sentiment === '负面'
                                        ? 'error'
                                        : art.sentiment === '正面'
                                          ? 'success'
                                          : 'blue'
                                    }
                                  >
                                    {art.sentiment}
                                  </Tag>
                                  {art.disposed && (
                                    <Tag color="green">已处置/核查</Tag>
                                  )}
                                </div>
                                <p className="text-[13px] text-slate-600 leading-5 mt-1.5 mb-2">
                                  {art.summary}
                                </p>
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span>{art.platform}</span>
                                    <span className="text-slate-300">·</span>
                                    <span>{art.authorName}</span>
                                    <span className="text-slate-300">·</span>
                                    <span>{art.publishTime}</span>
                                    <span className="text-slate-300">·</span>
                                    <span>热度 {art.heatValue}</span>
                                    <span className="text-slate-300">·</span>
                                    <span>评 {art.comments} / 转 {art.reposts}</span>
                                  </div>
                                  <Space size={8}>
                                    {isSourceTask && (
                                      <Button
                                        size="small"
                                        type={art.checked ? 'default' : 'link'}
                                        icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                                        onClick={() => {
                                          toggleArticleChecked(art.id);
                                          message.success(
                                            art.checked ? '已取消核查标记' : '已标记核查'
                                          );
                                        }}
                                      >
                                        {art.checked ? '已核查' : '核查'}
                                      </Button>
                                    )}
                                    <Button
                                      size="small"
                                      onClick={() => {
                                        toggleArticleDisposed(art.id);
                                        message.success(
                                          art.disposed ? '已撤回标记' : '已下达核查指令'
                                        );
                                      }}
                                    >
                                      {art.disposed ? '撤回指令' : '下达指令'}
                                    </Button>
                                  </Space>
                                </div>
                                {art.instructionText && (
                                  <div className="mt-2 px-2.5 py-1.5 rounded bg-emerald-50 text-[12px] text-emerald-700">
                                    指令记录：{art.instructionText}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* 专题类任务右侧展示 AI 态势摘要时间轴 */}
                  {!isSourceTask && (
                    <div className="xl:col-span-5 border border-slate-200 rounded-lg p-4 bg-slate-50/40 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-slate-800">
                          <Sparkles className="w-4 h-4 text-[#2563EB]" />
                          AI 态势摘要
                        </span>
                        <Button
                          size="small"
                          type="primary"
                          onClick={() => {
                            generateAiReport(currentTask);
                            message.success('正在生成最新态势简报');
                          }}
                        >
                          生成新简报
                        </Button>
                      </div>

                      {taskReports.length === 0 ? (
                        <Empty
                          image={Empty.PRESENTED_IMAGE_SIMPLE}
                          description="暂无 AI 摘要报告，点击右上角生成"
                        />
                      ) : (
                        <div className="space-y-3 max-h-[520px] overflow-y-auto sc2-scroll pr-1">
                          {taskReports.map((rep) => (
                            <div
                              key={rep.id}
                              className="bg-white border border-slate-200 rounded-lg p-3.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[13.5px] font-semibold text-slate-800 truncate">
                                  {rep.title}
                                </span>
                                <Tag
                                  color={
                                    rep.status === 'success'
                                      ? 'success'
                                      : rep.status === 'generating'
                                        ? 'processing'
                                        : 'error'
                                  }
                                >
                                  {rep.status === 'success'
                                    ? '已完成'
                                    : rep.status === 'generating'
                                      ? '生成中'
                                      : '失败'}
                                </Tag>
                              </div>
                              <div className="text-[11.5px] text-slate-400 mt-1">
                                {rep.generatedAt} · {rep.rangeLabel}
                              </div>
                              {rep.status === 'generating' ? (
                                <div className="text-[12.5px] text-[#2563EB] mt-3">
                                  正在聚合最新监测数据并提炼研判摘要…
                                </div>
                              ) : (
                                <ul className="mt-2.5 pl-4 space-y-1 text-[12.5px] text-slate-600 list-disc mb-0">
                                  {rep.highlights.map((h, i) => (
                                    <li key={i}>{h}</li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {subTab === 'eventDetail' && (
                <EventDetailTab
                  task={currentTask}
                  onOpenTrack={() => setTrackModalOpen(true)}
                />
              )}

              {subTab === 'quantitativeAnalysis' && (
                <QuantitativeAnalysisTab
                  task={currentTask}
                  onOpenTrack={() => setTrackModalOpen(true)}
                />
              )}

              {subTab === 'disposalLedger' && (
                <DisposalLedgerTab task={currentTask} />
              )}

              {subTab === 'layoutManagement' && (
                <LayoutManagementTab task={currentTask} />
              )}
            </div>
          </section>
        </div>
      )}

      {/* 批量指令弹窗 */}
      <Modal
        open={batchModalOpen}
        onCancel={() => setBatchModalOpen(false)}
        title={`批量下达指令（${selectedArticleIds.length} 条）`}
        okText="下达"
        cancelText="取消"
        onOk={() => {
          batchDisposeArticles(selectedArticleIds, batchCommand.trim() || '已下达核查指令');
          setSelectedArticleIds([]);
          setBatchModalOpen(false);
          message.success('批量指令已下达');
        }}
      >
        <div className="py-2">
          <label className="sc2-form-label">指令内容</label>
          <Input.TextArea
            rows={4}
            value={batchCommand}
            onChange={(e) => setBatchCommand(e.target.value)}
          />
        </div>
      </Modal>

      {/* 态势追踪弹窗 */}
      {currentTask && (
        <SituationTrackModal
          open={trackModalOpen}
          task={currentTask}
          activeTrackCount={activeTrackCount}
          onCancel={() => setTrackModalOpen(false)}
          onConfirm={handleConfirmTrack}
        />
      )}
    </div>
  );
};
