import React, { useMemo, useState } from 'react';
import {
  App,
  Badge,
  Button,
  Cascader,
  DatePicker,
  Popconfirm,
  Select,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import dayjs, { Dayjs } from 'dayjs';
import {
  AlertTriangle,
  Bell,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Download,
  Globe,
  Link2,
  ListChecks,
  Lock,
  RefreshCw,
  RotateCcw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Unlink,
  Users,
  Wand2,
} from 'lucide-react';
import {
  DEPT_LABEL_MAP,
  DISTRICT_OPTIONS,
  OPINION_TYPE_TREE,
  RISK_LEVEL_OPTIONS,
} from '../../mock-data';
import { useAppStore } from '../../store';
import { EventItem, RiskLevel, TrendLabel } from '../../types';
import { SceneThumbnailCell } from '../SceneMediaPreview';

const { RangePicker } = DatePicker;

const RISK_STYLE: Record<RiskLevel, string> = {
  红色: 'risk-red',
  橙色: 'risk-orange',
  黄色: 'risk-yellow',
  蓝色: 'risk-blue',
};

const TREND_STYLE: Record<TrendLabel, { cls: string; color: string }> = {
  急速扩散: { cls: 'prediction-fast', color: '#f5222d' },
  持续上升: { cls: 'prediction-up', color: '#fa6a00' },
  缓慢上升: { cls: 'prediction-slow', color: '#d89614' },
  平稳: { cls: 'prediction-flat', color: '#1677ff' },
  下降: { cls: 'prediction-down', color: '#00a870' },
};

function formatVolume(val: number): string {
  if (val >= 10000) {
    return `${(val / 10000).toFixed(1)}万`;
  }
  return val.toLocaleString();
}

function buildSvgPoints(series: number[]): string {
  if (!series.length) return '8,24 172,24';
  const min = Math.min(...series);
  const max = Math.max(...series);
  const range = max - min || 1;
  return series
    .map((v, idx) => {
      const x = 8 + (idx / Math.max(series.length - 1, 1)) * 164;
      const y = 30 - ((v - min) / range) * 22;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

export const OverviewPage: React.FC = () => {
  const { message } = App.useApp();
  const {
    networkEnv,
    currentUser,
    hasPermission,
    hasModuleEntryAccess,
    setView,
    visibleEvents,
    unlinkedAlertCount,
    getLinkedAlertByEvent,
    openBindEventToAlertModal,
    unbindAlertFromEvent,
    pendingApprovalCount,
    openEventDetail,
    openCreateEventDialog,
    setApprovalDialogOpen,
    setCommandDialogOpen,
    setIntranetSyncDialogOpen,
  } = useAppStore();

  const [dutyAreaFilter, setDutyAreaFilter] = useState<string | undefined>(undefined);
  const [timeRange, setTimeRange] = useState<[Dayjs, Dayjs] | null>(null);
  const [opinionTypeFilter, setOpinionTypeFilter] = useState<string[] | undefined>(undefined);
  const [riskFilter, setRiskFilter] = useState<RiskLevel | undefined>(undefined);

  // 实际应用的查询条件
  const [appliedFilters, setAppliedFilters] = useState<{
    dutyArea?: string;
    timeRange: [Dayjs, Dayjs] | null;
    opinionType?: string[];
    riskLevel?: RiskLevel;
  }>({ timeRange: null });

  const handleSearch = () => {
    setAppliedFilters({
      dutyArea: dutyAreaFilter,
      timeRange,
      opinionType: opinionTypeFilter,
      riskLevel: riskFilter,
    });
  };

  const handleReset = () => {
    setDutyAreaFilter(undefined);
    setTimeRange(null);
    setOpinionTypeFilter(undefined);
    setRiskFilter(undefined);
    setAppliedFilters({ timeRange: null });
  };

  const filteredEvents = useMemo(() => {
    return visibleEvents.filter((ev) => {
      if (appliedFilters.dutyArea && ev.dutyArea !== appliedFilters.dutyArea) {
        return false;
      }
      if (appliedFilters.riskLevel && ev.riskLevel !== appliedFilters.riskLevel) {
        return false;
      }
      if (appliedFilters.opinionType?.length) {
        const lastType = appliedFilters.opinionType[appliedFilters.opinionType.length - 1];
        if (!ev.opinionType.includes(lastType) && ev.opinionTypeLabel !== lastType) {
          return false;
        }
      }
      if (appliedFilters.timeRange) {
        const [start, end] = appliedFilters.timeRange;
        const t = dayjs(ev.occurTime);
        if (t.isBefore(start) || t.isAfter(end)) return false;
      }
      return true;
    });
  }, [visibleEvents, appliedFilters]);

  const aiSummaryText = useMemo(() => {
    if (!filteredEvents.length) {
      return `当前部门（${currentUser.deptName}）暂无匹配的可见警舆同处事件，可切换顶部角色或调整筛选条件查看。`;
    }
    const redCount = filteredEvents.filter((e) => e.riskLevel === '红色').length;
    const orangeCount = filteredEvents.filter((e) => e.riskLevel === '橙色').length;
    const yellowCount = filteredEvents.filter((e) => e.riskLevel === '黄色').length;
    const blueCount = filteredEvents.filter((e) => e.riskLevel === '蓝色').length;
    const focus = filteredEvents[0];
    return `当前部门（${currentUser.deptName}）共可见 ${filteredEvents.length} 起警舆同处事件，其中红色预警 ${redCount} 起、橙色预警 ${orangeCount} 起、黄色预警 ${yellowCount} 起${
      blueCount ? `、蓝色预警 ${blueCount} 起` : ''
    }。重点关注事件：${focus.title}（全网传播量 ${formatVolume(focus.volume)}，${focus.trend}）。`;
  }, [filteredEvents, currentUser.deptName]);

  const rangePresets: { label: string; value: [Dayjs, Dayjs] }[] = [
    { label: '今天', value: [dayjs().startOf('day'), dayjs().endOf('day')] },
    { label: '近3天', value: [dayjs().subtract(2, 'day').startOf('day'), dayjs().endOf('day')] },
    { label: '近7天', value: [dayjs().subtract(6, 'day').startOf('day'), dayjs().endOf('day')] },
    { label: '一个月', value: [dayjs().subtract(29, 'day').startOf('day'), dayjs().endOf('day')] },
  ];

  const isPolice = networkEnv === 'police';
  const hasEntryAccess = hasModuleEntryAccess(networkEnv);

  const columns: ColumnsType<EventItem> = [
    {
      title: '事件标题',
      dataIndex: 'title',
      key: 'title',
      width: 260,
      ellipsis: true,
      render: (text, record) => (
        <div className="flex items-center gap-2 min-w-0">
          {record.riskLevel === '红色' && (
            <AlertTriangle className="w-4 h-4 text-[#ff4d4f] shrink-0" />
          )}
          <span className="font-semibold text-[#222] truncate">{text}</span>
          {!isPolice && (
            <Tooltip title={`已单向同步至公安网端：${record.syncedToPoliceAt}`}>
              <Tag color="cyan" className="!m-0 text-[10px] px-1.5 leading-4 shrink-0">
                已回传公安网
              </Tag>
            </Tooltip>
          )}
        </div>
      ),
    },
    ...(isPolice
      ? ([
          {
            title: '关联内网警情',
            key: 'linkedAlert',
            width: 205,
            render: (_, record) => {
              const linkedAlert = getLinkedAlertByEvent(record);
              if (linkedAlert) {
                return (
                  <div
                    className="flex items-center justify-between gap-1.5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Tooltip
                      title={
                        <div className="text-[12px] space-y-0.5">
                          <div>案由：{linkedAlert.AYMC}</div>
                          <div>指令单：{linkedAlert.ZLDBH}</div>
                          <div>事发地：{linkedAlert.SFDZ}</div>
                        </div>
                      }
                    >
                      <Tag color="success" className="!m-0 text-[11px] max-w-[136px] truncate">
                        {linkedAlert.AYMC} · …{linkedAlert.ZLDBH.slice(-4)}
                      </Tag>
                    </Tooltip>
                    <Popconfirm
                      title="确认取消关联？"
                      description="取消关联后可重新选择其他内网警情"
                      okText="确认"
                      cancelText="取消"
                      onConfirm={() => unbindAlertFromEvent(linkedAlert.ZLDBH, record.id)}
                    >
                      <Button
                        type="link"
                        size="small"
                        danger
                        className="!p-0 !h-auto text-[11px]"
                        icon={<Unlink className="w-3 h-3" />}
                      >
                        取消关联
                      </Button>
                    </Popconfirm>
                  </div>
                );
              }
              return (
                <div
                  className="flex items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Tag className="!m-0 text-[11px] text-[#888]">未关联</Tag>
                  <Button
                    size="small"
                    type="link"
                    className="!p-0 !h-auto text-[11.5px]"
                    icon={<Link2 className="w-3 h-3" />}
                    onClick={() => openBindEventToAlertModal(record.id)}
                  >
                    关联警情
                  </Button>
                </div>
              );
            },
          },
        ] as ColumnsType<EventItem>)
      : []),
    {
      title: '舆情类型',
      dataIndex: 'opinionTypeLabel',
      key: 'opinionTypeLabel',
      width: 112,
    },
    {
      title: '主责及可见部门',
      dataIndex: 'dutyArea',
      key: 'dutyArea',
      width: 155,
      render: (area, record) => {
        const extraDepts = record.visibleDeptCodes.filter((d) => d !== area);
        const allNames = record.visibleDeptCodes.map((c) => DEPT_LABEL_MAP[c] || c);
        return (
          <Tooltip
            title={
              <div className="text-[12px] space-y-1">
                <div>主责属地：{DEPT_LABEL_MAP[area] || area}</div>
                <div>全部可见部门：{allNames.join('、')}</div>
              </div>
            }
          >
            <div className="flex items-center gap-1 flex-wrap">
              <span className="font-medium text-[#222]">{area}</span>
              {extraDepts.length > 0 && (
                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#F0F5FF] text-[#075EFF] text-[11px] font-medium">
                  <Users className="w-3 h-3" />+{extraDepts.length}
                </span>
              )}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: '风险等级',
      dataIndex: 'riskLevel',
      key: 'riskLevel',
      width: 88,
      align: 'center',
      render: (level: RiskLevel) => (
        <span className={`risk-tag ${RISK_STYLE[level]}`}>{level}</span>
      ),
    },
    {
      title: '发生时间',
      dataIndex: 'occurTime',
      key: 'occurTime',
      width: 150,
      render: (val: string) => <span className="text-[12.5px] text-[#444]">{val.slice(0, 16)}</span>,
    },
    {
      title: '全网传播量',
      dataIndex: 'volume',
      key: 'volume',
      width: 112,
      align: 'right',
      render: (vol: number, record) => (
        <div className="inline-flex items-center justify-end gap-1 font-bold text-[15px] text-[#222]">
          <span>{formatVolume(vol)}</span>
          {record.spreadRate24 > 0 ? (
            <TrendingUp className="w-3.5 h-3.5 text-[#ff4d4f]" />
          ) : record.spreadRate24 < 0 ? (
            <TrendingDown className="w-3.5 h-3.5 text-[#00a870]" />
          ) : null}
        </div>
      ),
    },
    {
      title: '原创条数',
      dataIndex: 'originalCount',
      key: 'originalCount',
      width: 84,
      align: 'center',
      render: (val: number) => <span className="font-semibold text-[#222]">{val}</span>,
    },
    {
      title: '评论条数',
      dataIndex: 'commentCount',
      key: 'commentCount',
      width: 88,
      align: 'center',
      render: (val: number) => (
        <span className="font-semibold text-[#222]">{formatVolume(val)}</span>
      ),
    },
    {
      title: '现场情况',
      dataIndex: 'sceneFiles',
      key: 'sceneFiles',
      width: 136,
      render: (files) => <SceneThumbnailCell files={files} />,
    },
    {
      title: (
        <span className="inline-flex items-center gap-1">
          <Briefcase className="w-3.5 h-3.5" />
          AI 传播预测
        </span>
      ),
      dataIndex: 'trend',
      key: 'trend',
      width: 196,
      render: (trend: TrendLabel, record) => {
        const cfg = TREND_STYLE[trend] || TREND_STYLE['平稳'];
        const sign = record.growthRatePerHour > 0 ? '+' : '';
        const rateStr = `${sign}${record.growthRatePerHour.toFixed(1)}%`;
        return (
          <Tooltip
            title={
              <div className="max-w-[260px] text-[12px] leading-relaxed space-y-1">
                <div>小时增长率：{rateStr}/h</div>
                <div>{record.predictionReasoning}</div>
              </div>
            }
          >
            <div className="w-full">
              <div className="flex items-center justify-between gap-2">
                <span className={`prediction-badge ${cfg.cls}`}>{trend}</span>
                <span
                  className={`text-[11px] font-semibold ${
                    record.growthRatePerHour > 0
                      ? 'text-[#f5222d]'
                      : record.growthRatePerHour < 0
                      ? 'text-[#00a870]'
                      : 'text-[#666]'
                  }`}
                >
                  {rateStr}/h
                </span>
              </div>
              <svg className="w-full h-[34px] block" viewBox="0 0 180 38">
                <polyline
                  points={buildSvgPoints(record.trendSeries)}
                  fill="none"
                  stroke={cfg.color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="text-[11px] text-[#666] leading-none">
                4h预测：<b className="text-[#075EFF]">{formatVolume(record.predict4hTotal)}</b>
              </div>
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: '当前状态',
      dataIndex: 'status',
      key: 'status',
      width: 92,
      align: 'center',
      render: (status: EventItem['status']) => {
        const map = {
          processing: { label: '处置中', cls: 'status-processing' },
          pendingControl: { label: '布控中', cls: 'status-control' },
          done: { label: '已完成', cls: 'status-done' },
        };
        const cfg = map[status];
        return <span className={`status-tag ${cfg.cls}`}>{cfg.label}</span>;
      },
    },
    {
      title: '',
      key: 'arrow',
      width: 34,
      align: 'center',
      render: () => <ChevronRight className="w-4 h-4 text-[#999]" />,
    },
  ];

  if (!hasEntryAccess) {
    const requiredName = isPolice
      ? '警舆同处-事件详情-公安网查看'
      : '警舆同处-事件详情-互联网查看';
    const requiredCode = isPolice
      ? 'eagle:system:PPOIC:detail:police:view'
      : 'eagle:system:PPOIC:detail:internet:view';
    return (
      <div className="p-6 max-w-[960px] mx-auto">
        <div className="bg-white rounded-xl border border-[#EAECEF] p-10 flex flex-col items-center text-center gap-3 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-[#F1F5F9] text-[#64748B] flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div className="text-[16px] font-bold text-[#222]">
            当前角色暂无{isPolice ? '公安网端' : '互联网端'}「警舆同处」模块入口权限
          </div>
          <div className="text-[13px] text-[#666] max-w-[540px] leading-relaxed">
            当前账号「{currentUser.roleName}」未开启权限点「<strong>{requiredName}</strong>」（
            <code className="px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#075EFF] font-mono text-[12px]">
              {requiredCode}
            </code>
            ），因此无法访问{isPolice ? '公安网端' : '互联网端'}列表与详情。
          </div>
          <div className="flex items-center gap-2.5 mt-2">
            <Button
              type="primary"
              icon={<ShieldCheck className="w-3.5 h-3.5" />}
              onClick={() => setView('rolePermissions')}
            >
              前往「角色权限管理」配置权限
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-4 max-w-[1720px] mx-auto">
      {/* 1. 顶部筛选操作卡 */}
      <section className="bg-white rounded-lg p-4 border border-[#EAECEF] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* 左侧筛选项 */}
          <div className="flex items-center flex-wrap gap-x-4 gap-y-2.5">
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-[#555] whitespace-nowrap">责任属地</span>
              <Select
                allowClear
                showSearch
                placeholder="全部"
                className="jytc-filter-select"
                style={{ width: 140 }}
                value={dutyAreaFilter}
                onChange={setDutyAreaFilter}
                options={DISTRICT_OPTIONS}
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[13px] text-[#555] whitespace-nowrap">时间范围</span>
              <RangePicker
                showTime
                presets={rangePresets}
                value={timeRange}
                onChange={(vals) =>
                  setTimeRange(vals && vals[0] && vals[1] ? [vals[0], vals[1]] : null)
                }
                style={{ width: 310 }}
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[13px] text-[#555] whitespace-nowrap">舆情类型</span>
              <Cascader
                allowClear
                placeholder="全部"
                style={{ width: 165 }}
                options={OPINION_TYPE_TREE}
                value={opinionTypeFilter}
                onChange={(val) => setOpinionTypeFilter(val as string[] | undefined)}
              />
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[13px] text-[#555] whitespace-nowrap">风险等级</span>
              <Select
                allowClear
                placeholder="全部"
                className="jytc-filter-select"
                style={{ width: 110 }}
                value={riskFilter}
                onChange={setRiskFilter}
                options={RISK_LEVEL_OPTIONS}
              />
            </div>
          </div>

          {/* 右侧操作按钮组 */}
          <div className="flex items-center gap-2 flex-wrap shrink-0">
            {hasPermission('eagle:system:PPOIC:canExport') && (
              <Button
                icon={<Download className="w-3.5 h-3.5" />}
                onClick={() => message.success('已生成当前可见警舆事件列表导出任务')}
              >
                导出 Excel
              </Button>
            )}
            <Button
              icon={<RotateCcw className="w-3.5 h-3.5" />}
              onClick={handleReset}
            >
              重置
            </Button>
            <Button
              type="primary"
              icon={<Search className="w-3.5 h-3.5" />}
              onClick={handleSearch}
            >
              查询
            </Button>

            {/* 互联网端功能入口：防控提示、审批中心、新建事件 */}
            {!isPolice && (
              <Button
                className="!text-[#009966] !border-[#009966] hover:!bg-[#009966]/8"
                icon={<ListChecks className="w-3.5 h-3.5" />}
                onClick={() => setCommandDialogOpen(true)}
              >
                防控提示
              </Button>
            )}

            {/* 公安网端功能入口：专网警情同步台账 */}
            {isPolice && hasPermission('eagle:system:PPOIC:intranetAlertList') && (
              <Badge count={unlinkedAlertCount} offset={[-4, 2]}>
                <Button
                  className="!text-[#075EFF] !border-[#075EFF] !bg-[#F5F8FF] hover:!bg-[#E8F0FF]"
                  icon={<RefreshCw className="w-3.5 h-3.5" />}
                  onClick={() => setIntranetSyncDialogOpen(true)}
                >
                  警情同步
                </Button>
              </Badge>
            )}

            {!isPolice && hasPermission('eagle:system:PPOIC:canApprove') && (
              <Badge count={pendingApprovalCount} offset={[-4, 2]}>
                <Button
                  className="!text-[#075EFF] !border-[#075EFF] hover:!bg-[#075EFF]/8"
                  icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                  onClick={() => setApprovalDialogOpen(true)}
                >
                  审批中心
                </Button>
              </Badge>
            )}

            {!isPolice && hasPermission('eagle:system:PPOIC:canCreateEvent') && (
              <Button
                className="!bg-[#ED1C24] !border-[#ED1C24] !text-white hover:!bg-[#F04A50] hover:!border-[#F04A50]"
                icon={<Bell className="w-3.5 h-3.5" />}
                onClick={() => openCreateEventDialog('create')}
              >
                新建事件
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* 2. AI 智能摘要横幅 */}
      <section
        className="bg-white rounded-lg px-6 py-3.5 border border-[#EAECEF] flex items-center gap-3.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]"
        style={{ borderLeft: `4px solid ${isPolice ? '#1E3A8A' : '#075EFF'}` }}
      >
        <div
          className={`w-8 h-8 rounded-lg text-white flex items-center justify-center shrink-0 ${
            isPolice ? 'bg-[#1E3A8A]' : 'bg-[#075EFF]'
          }`}
        >
          <Wand2 className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[15px] font-semibold text-[#075EFF]">
                AI 智能摘要
              </span>
              <Tag
                color={isPolice ? 'geekblue' : 'blue'}
                className="!m-0 text-[11px] !inline-flex !items-center gap-1 whitespace-nowrap"
              >
                {isPolice ? (
                  <Shield className="w-3 h-3 shrink-0" />
                ) : (
                  <Globe className="w-3 h-3 shrink-0" />
                )}
                <span>
                  {isPolice
                    ? '公安网端 · 警情关联与处置报告复盘'
                    : '互联网端 · 事件建单与线上布控'}
                </span>
              </Tag>
              <span className="text-[11px] px-2 py-0.5 rounded bg-[#F3F4F6] text-[#666]">
                已按当前部门（{currentUser.deptName}）过滤可见事件
              </span>
            </div>

            {isPolice &&
              unlinkedAlertCount > 0 &&
              hasPermission('eagle:system:PPOIC:intranetAlertList') && (
                <Button
                  type="link"
                  size="small"
                  className="!p-0 !h-auto text-[12px] font-medium"
                  onClick={() => setIntranetSyncDialogOpen(true)}
                >
                  当前有 {unlinkedAlertCount} 条待绑定专网警情，点击前往关联 →
                </Button>
              )}
          </div>
          <div className="text-[13.5px] text-[#222] leading-relaxed">
            {aiSummaryText}
          </div>
        </div>
      </section>

      {/* 3. 事件数据表格 */}
      <section className="bg-white rounded-lg border border-[#E2E2E2] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <Table<EventItem>
          rowKey="id"
          columns={columns}
          dataSource={filteredEvents}
          scroll={{ x: 1320 }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条可见事件`,
          }}
          onRow={(record) => ({
            onClick: () => openEventDetail(record.id, 'detail'),
            className: 'cursor-pointer hover:bg-[#F7F7F7] transition-colors',
          })}
          locale={{
            emptyText: (
              <div className="py-10 flex flex-col items-center gap-2 text-[#666]">
                <ShieldAlert className="w-8 h-8 text-[#94A3B8]" />
                <div>当前部门（{currentUser.deptName}）暂无可见的警舆同处事件</div>
                <div className="text-[12px] text-[#999]">
                  可在顶栏切换角色（如「网安支队」）或通过{isPolice ? '「角色权限管理」' : '「新建事件」'}配置本部门可见范围
                </div>
              </div>
            ),
          }}
        />
      </section>
    </div>
  );
};
