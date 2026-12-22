import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  App,
  Button,
  Descriptions,
  Empty,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Timeline,
} from 'antd';
import dayjs from 'dayjs';
import * as echarts from 'echarts';
import { Plus, Radar } from 'lucide-react';
import { useAppStore } from '../store';
import { DisposalLedgerItem, SourceControlTask } from '../types';
import { DutyView } from './DutyView';

const useChart = (option: echarts.EChartsOption) => {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chart = echarts.init(el);
    chart.setOption(option);
    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);
    return () => {
      ro.disconnect();
      chart.dispose();
    };
  }, [option]);
  return ref;
};

/* ---------- 态势追踪开启弹窗 ---------- */
export const SituationTrackModal: React.FC<{
  open: boolean;
  task: SourceControlTask;
  activeTrackCount: number;
  onCancel: () => void;
  onConfirm: (days: number, intervalMinutes: number) => void;
}> = ({ open, task, activeTrackCount, onCancel, onConfirm }) => {
  const [days, setDays] = useState(7);
  const [interval, setInterval] = useState(1440);

  useEffect(() => {
    if (open) {
      setDays(7);
      setInterval(1440);
    }
  }, [open]);

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      width={540}
      centered
      title="开启事件态势追踪"
      okText="开启追踪"
      cancelText="取消"
      onOk={() => onConfirm(days, interval)}
    >
      <div className="space-y-4 py-2">
        <div>
          <label className="sc2-form-label">绑定当前任务</label>
          <Input disabled value={task.taskName} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="sc2-form-label sc2-form-label-required">
              追踪执行周期（1~7天）
            </label>
            <div className="flex items-center gap-2">
              <InputNumber
                min={1}
                max={7}
                value={days}
                onChange={(v) => typeof v === 'number' && setDays(v)}
                className="w-full"
              />
              <span className="text-slate-600 text-sm shrink-0">天</span>
            </div>
          </div>
          <div>
            <label className="sc2-form-label sc2-form-label-required">自动更新频次</label>
            <Select
              className="w-full"
              value={interval}
              onChange={setInterval}
              options={[
                { value: 360, label: '每 6 小时' },
                { value: 720, label: '每 12 小时' },
                { value: 1440, label: '每 24 小时' },
              ]}
            />
          </div>
        </div>
        <Alert
          type="warning"
          showIcon
          title={`全局同时处于“追踪进行中”的任务上限为 5 个（当前已启用 ${activeTrackCount}/5）`}
          description="达到上限时需先结束其他低优先级任务的追踪状态。"
        />
      </div>
    </Modal>
  );
};

/* ---------- 扩展页签 1：事件详情 ---------- */
export const EventDetailTab: React.FC<{
  task: SourceControlTask;
  onOpenTrack: () => void;
}> = ({ task, onOpenTrack }) => {
  if (!task.trackingEnabled) {
    return (
      <div className="h-full flex flex-col items-center justify-center py-20 px-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-[#2563EB] flex items-center justify-center mb-4">
          <Radar className="w-7 h-7" />
        </div>
        <div className="text-[16px] font-semibold text-slate-800">
          「{task.taskName}」尚未开启态势追踪
        </div>
        <p className="text-[13px] text-slate-500 max-w-md mt-2 leading-6">
          开启态势追踪后，系统将自动绑定该任务并按设定频次抓取全网监测数据，生成事件脉络、情感走向与核心观点研判结果。
        </p>
        <Button type="primary" size="large" className="mt-4" onClick={onOpenTrack}>
          开启态势追踪
        </Button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-7 space-y-4">
        <div className="sc2-panel-card p-5">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-[15px] font-semibold text-slate-800 m-0">事件综述</h4>
            <Tag color="processing">
              追踪中 · 每 {(task.updateIntervalMinutes ?? 1440) / 60} 小时更新
            </Tag>
          </div>
          <p className="text-[13.5px] leading-6 text-slate-700 m-0">
            {task.taskRequire}
          </p>
          <Descriptions className="mt-4" column={2} size="small" bordered>
            <Descriptions.Item label="创建单位">{task.createdByDeptName}</Descriptions.Item>
            <Descriptions.Item label="应急模式">{task.emergencyMode}</Descriptions.Item>
            <Descriptions.Item label="追踪周期">{task.trackingDays ?? 7} 天</Descriptions.Item>
            <Descriptions.Item label="启动时间">
              {task.trackingStartedAt ?? task.startTime}
            </Descriptions.Item>
            <Descriptions.Item label="累计声量">
              {task.total.toLocaleString()} 条
            </Descriptions.Item>
            <Descriptions.Item label="24小时新增">
              {task.near24ColumnTotal} 条（{task.rate24ColumnTotal}）
            </Descriptions.Item>
          </Descriptions>
        </div>

        <div className="sc2-panel-card p-5">
          <h4 className="text-[15px] font-semibold text-slate-800 mb-3 m-0">主要网民观点</h4>
          <div className="space-y-2.5 text-[13px] text-slate-700">
            <div className="p-3 rounded-md bg-slate-50 border border-slate-100">
              <div className="font-medium text-slate-800">支持与肯定（46%）</div>
              <div className="text-slate-600 mt-1">
                普遍认可相关部门反应迅速、排查整改透明，期待建立长效巡查机制。
              </div>
            </div>
            <div className="p-3 rounded-md bg-slate-50 border border-slate-100">
              <div className="font-medium text-slate-800">理性建议（35%）</div>
              <div className="text-slate-600 mt-1">
                建议加强高峰时段现场疏导、完善标识公示与便民咨询渠道。
              </div>
            </div>
            <div className="p-3 rounded-md bg-rose-50/70 border border-rose-100">
              <div className="font-medium text-rose-700">质疑与担忧（19%）</div>
              <div className="text-slate-600 mt-1">
                担忧个别点位整改后出现回潮，呼吁公布阶段性复查通报。
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 sc2-panel-card p-5">
        <h4 className="text-[15px] font-semibold text-slate-800 mb-4 m-0">事件演化时间轴</h4>
        <Timeline
          items={[
            {
              color: 'blue',
              content: (
                <div>
                  <div className="text-xs text-slate-400">
                    {dayjs().subtract(3, 'day').format('MM-DD 09:20')}
                  </div>
                  <div className="text-[13.5px] font-medium text-slate-800">
                    首条关注贴文出现并引发本地转载
                  </div>
                </div>
              ),
            },
            {
              color: 'orange',
              content: (
                <div>
                  <div className="text-xs text-slate-400">
                    {dayjs().subtract(1, 'day').format('MM-DD 14:40')}
                  </div>
                  <div className="text-[13.5px] font-medium text-slate-800">
                    相关短视频进入同城热榜，互动量快速攀升
                  </div>
                </div>
              ),
            },
            {
              color: 'green',
              content: (
                <div>
                  <div className="text-xs text-slate-400">
                    {dayjs().format('MM-DD 10:15')}
                  </div>
                  <div className="text-[13.5px] font-medium text-slate-800">
                    权威部门发布整改通报，正面情绪比例回升
                  </div>
                </div>
              ),
            },
            {
              color: 'blue',
              content: (
                <div>
                  <div className="text-xs text-slate-400">
                    {dayjs().format('MM-DD HH:mm')}
                  </div>
                  <div className="text-[13.5px] font-medium text-slate-800">
                    持续值守监测中，暂未发现次生发酵风险
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};

/* ---------- 扩展页签 2：定量分析 ---------- */
export const QuantitativeAnalysisTab: React.FC<{
  task: SourceControlTask;
  onOpenTrack: () => void;
}> = ({ task, onOpenTrack }) => {
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => dayjs().subtract(6 - i, 'day').format('MM-DD')),
    []
  );

  const seed = useMemo(
    () => Math.max(10, task.near24ColumnTotal || 80),
    [task.near24ColumnTotal]
  );

  const trendOption = useMemo<echarts.EChartsOption>(
    () => ({
      tooltip: { trigger: 'axis' },
      grid: { left: 48, right: 20, top: 24, bottom: 28 },
      xAxis: { type: 'category', data: days, axisLine: { lineStyle: { color: '#E2E8F0' } } },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#F1F5F9' } } },
      series: [
        {
          name: '声量趋势',
          type: 'line',
          smooth: true,
          areaStyle: { color: 'rgba(37, 99, 235, 0.12)' },
          lineStyle: { color: '#2563EB', width: 2.5 },
          itemStyle: { color: '#2563EB' },
          data: [0.45, 0.62, 0.58, 0.88, 1.15, 0.94, 1].map((r) => Math.round(seed * r)),
        },
      ],
    }),
    [days, seed]
  );

  const platformOption = useMemo<echarts.EChartsOption>(
    () => ({
      tooltip: { trigger: 'axis' },
      grid: { left: 48, right: 16, top: 20, bottom: 28 },
      xAxis: {
        type: 'category',
        data: ['抖音', '微博', '小红书', '今日头条', '微信公众号'],
        axisLine: { lineStyle: { color: '#E2E8F0' } },
      },
      yAxis: { type: 'value', splitLine: { lineStyle: { color: '#F1F5F9' } } },
      series: [
        {
          type: 'bar',
          barWidth: 26,
          itemStyle: { color: '#4F46E5', borderRadius: [4, 4, 0, 0] },
          data: [0.38, 0.27, 0.15, 0.12, 0.08].map((r) => Math.round(seed * 3 * r)),
        },
      ],
    }),
    [seed]
  );

  const sentimentOption = useMemo<echarts.EChartsOption>(
    () => ({
      tooltip: { trigger: 'item', formatter: '{b}：{d}%' },
      color: ['#10B981', '#2563EB', '#EF4444'],
      series: [
        {
          type: 'pie',
          radius: ['46%', '72%'],
          label: { formatter: '{b}\n{d}%' },
          data: [
            { name: '正面', value: 46 },
            { name: '中性', value: 35 },
            { name: '负面', value: 19 },
          ],
        },
      ],
    }),
    []
  );

  const trendRef = useChart(trendOption);
  const platformRef = useChart(platformOption);
  const sentimentRef = useChart(sentimentOption);

  if (!task.trackingEnabled) {
    return <EventDetailTab task={task} onOpenTrack={onOpenTrack} />;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: '累计监测声量', value: task.total.toLocaleString(), tone: 'text-[#2563EB]' },
          { label: '近 24 小时新增', value: String(task.near24ColumnTotal), tone: 'text-slate-800' },
          { label: '较前 24 小时环比', value: task.rate24ColumnTotal || '0%', tone: 'text-rose-600' },
          { label: '负面情绪占比', value: '19.0%', tone: 'text-amber-600' },
        ].map((kpi) => (
          <div key={kpi.label} className="sc2-panel-card px-5 py-4">
            <div className="text-[12.5px] text-slate-500">{kpi.label}</div>
            <div className={`text-[24px] font-semibold mt-1 ${kpi.tone}`}>{kpi.value}</div>
          </div>
        ))}
      </div>

      <div className="sc2-panel-card p-4">
        <div className="text-[14px] font-semibold text-slate-800 mb-2">近 7 日声量趋势</div>
        <div ref={trendRef} className="w-full h-[260px]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="sc2-panel-card p-4">
          <div className="text-[14px] font-semibold text-slate-800 mb-2">平台传播分布</div>
          <div ref={platformRef} className="w-full h-[260px]" />
        </div>
        <div className="sc2-panel-card p-4">
          <div className="text-[14px] font-semibold text-slate-800 mb-2">情感倾向占比</div>
          <div ref={sentimentRef} className="w-full h-[260px]" />
        </div>
      </div>
    </div>
  );
};

/* ---------- 扩展页签 3：处置台账 ---------- */
export const DisposalLedgerTab: React.FC<{ task: SourceControlTask }> = ({ task }) => {
  const { ledgerItems, addLedgerItem, updateLedgerStatus, currentUser, currentDept } =
    useAppStore();
  const { message } = App.useApp();

  const [addOpen, setAddOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState('抖音');
  const [actionType, setActionType] =
    useState<DisposalLedgerItem['actionType']>('核查反馈');
  const [note, setNote] = useState('');

  const taskLedgers = useMemo(
    () => ledgerItems.filter((item) => item.taskId === task.taskId),
    [ledgerItems, task.taskId]
  );

  const handleCreate = () => {
    if (!title.trim()) {
      message.warning('请输入事件标题');
      return;
    }
    addLedgerItem({
      id: `led-${Date.now()}`,
      taskId: task.taskId,
      eventTitle: title.trim(),
      sourcePlatform: platform,
      deptName: currentDept.name,
      owner: currentUser.name,
      actionType,
      status: '处置中',
      updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      note: note.trim() || '已录入台账，等待属地跟进反馈。',
    });
    setTitle('');
    setNote('');
    setAddOpen(false);
    message.success('已添加处置台账记录');
  };

  return (
    <div className="sc2-panel-card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-[15px] font-semibold text-slate-800">
          处置台账（{taskLedgers.length}）
        </div>
        <Button type="primary" icon={<Plus className="w-4 h-4" />} onClick={() => setAddOpen(true)}>
          添加台账
        </Button>
      </div>

      {taskLedgers.length === 0 ? (
        <Empty description="当前任务暂无处置台账记录" />
      ) : (
        <Table
          size="middle"
          rowKey="id"
          pagination={false}
          dataSource={taskLedgers}
          columns={[
            { title: '事项标题', dataIndex: 'eventTitle', ellipsis: true },
            { title: '来源平台', dataIndex: 'sourcePlatform', width: 100 },
            { title: '处置类型', dataIndex: 'actionType', width: 100 },
            { title: '责任单位', dataIndex: 'deptName', width: 130 },
            { title: '经办人', dataIndex: 'owner', width: 80 },
            {
              title: '处置状态',
              dataIndex: 'status',
              width: 130,
              render: (val: DisposalLedgerItem['status'], row: DisposalLedgerItem) => (
                <Select
                  size="small"
                  value={val}
                  style={{ width: 104 }}
                  onChange={(next) => {
                    updateLedgerStatus(row.id, next);
                    message.success('台账状态已更新');
                  }}
                  options={[
                    { value: '待跟进', label: '待跟进' },
                    { value: '处置中', label: '处置中' },
                    { value: '已完成', label: '已完成' },
                  ]}
                />
              ),
            },
            { title: '更新时间', dataIndex: 'updatedAt', width: 165 },
            { title: '备注说明', dataIndex: 'note', ellipsis: true },
          ]}
        />
      )}

      <Modal
        open={addOpen}
        onCancel={() => setAddOpen(false)}
        title="添加处置台账"
        okText="保存"
        cancelText="取消"
        onOk={handleCreate}
      >
        <div className="space-y-4 py-2">
          <div>
            <label className="sc2-form-label sc2-form-label-required">事项标题</label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="请输入需录入台账的处置事项"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="sc2-form-label">来源平台</label>
              <Select
                className="w-full"
                value={platform}
                onChange={setPlatform}
                options={['抖音', '微博', '小红书', '今日头条', '微信公众号', '新闻门户'].map(
                  (p) => ({ value: p, label: p })
                )}
              />
            </div>
            <div>
              <label className="sc2-form-label">处置类型</label>
              <Select
                className="w-full"
                value={actionType}
                onChange={setActionType}
                options={['核查反馈', '权威回应', '落地处置', '平台协查', '持续监测'].map(
                  (a) => ({ value: a, label: a })
                )}
              />
            </div>
          </div>
          <div>
            <label className="sc2-form-label">处置备注</label>
            <Input.TextArea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="填写核查结果或跟进要求"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

/* ---------- 扩展页签 4：排班管理 ---------- */
export const LayoutManagementTab: React.FC<{ task: SourceControlTask }> = ({ task }) => {
  return (
    <div className="space-y-3">
      <div className="text-[13px] text-slate-600">
        当前仅展示任务「<span className="font-medium text-slate-800">{task.taskName}</span>」的排班安排，点击单元格可新增或修改。
      </div>
      <DutyView scopedTaskId={task.taskId} />
      <Space />
    </div>
  );
};
