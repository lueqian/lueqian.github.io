import React, { useEffect, useMemo, useRef } from 'react';
import { Table, Tag } from 'antd';
import * as echarts from 'echarts';
import { useAppStore } from '../store';
import { TASK_TYPE_MAP } from '../types';

const useEChart = (option: echarts.EChartsOption) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const chart = echarts.init(el);
    chart.setOption(option);

    const observer = new ResizeObserver(() => {
      chart.resize();
    });
    observer.observe(el);

    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [option]);

  return ref;
};

export const DutyAnalysisView: React.FC = () => {
  const { dutyRecords, departments, tasks } = useAppStore();

  const deptStats = useMemo(() => {
    return departments.map((d) => {
      const records = dutyRecords.filter((r) => r.deptId === d.id);
      const finished = records.filter((r) => r.status === '已反馈').length;
      const total = records.length;
      return {
        deptName: d.shortName,
        total,
        finished,
        rate: total > 0 ? Number(((finished / total) * 100).toFixed(1)) : 0,
      };
    });
  }, [departments, dutyRecords]);

  const statusCounts = useMemo(() => {
    const map = { 已反馈: 0, 进行中: 0, 待反馈: 0 };
    dutyRecords.forEach((r) => {
      map[r.status] += 1;
    });
    return map;
  }, [dutyRecords]);

  const barOption = useMemo<echarts.EChartsOption>(
    () => ({
      tooltip: { trigger: 'axis', valueFormatter: (v) => `${v}%` },
      grid: { left: 44, right: 20, top: 24, bottom: 32 },
      xAxis: {
        type: 'category',
        data: deptStats.map((d) => d.deptName),
        axisLine: { lineStyle: { color: '#E2E8F0' } },
        axisLabel: { color: '#475569' },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        axisLabel: { formatter: '{value}%', color: '#64748B' },
        splitLine: { lineStyle: { color: '#F1F5F9' } },
      },
      series: [
        {
          name: '达成率',
          type: 'bar',
          barWidth: 26,
          itemStyle: { color: '#2563EB', borderRadius: [4, 4, 0, 0] },
          data: deptStats.map((d) => d.rate),
        },
      ],
    }),
    [deptStats]
  );

  const pieOption = useMemo<echarts.EChartsOption>(
    () => ({
      tooltip: { trigger: 'item', formatter: '{b}：{c} 次（{d}%）' },
      color: ['#10B981', '#2563EB', '#F59E0B'],
      series: [
        {
          type: 'pie',
          radius: ['42%', '68%'],
          center: ['50%', '50%'],
          label: { formatter: '{b}\n{c} 次' },
          data: [
            { name: '已反馈', value: statusCounts.已反馈 },
            { name: '进行中', value: statusCounts.进行中 },
            { name: '待反馈', value: statusCounts.待反馈 },
          ],
        },
      ],
    }),
    [statusCounts]
  );

  const rowBarOption = useMemo<echarts.EChartsOption>(
    () => ({
      tooltip: { trigger: 'axis' },
      grid: { left: 72, right: 24, top: 18, bottom: 28 },
      xAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#F1F5F9' } },
        axisLabel: { color: '#64748B' },
      },
      yAxis: {
        type: 'category',
        data: deptStats.map((d) => d.deptName),
        axisLine: { lineStyle: { color: '#E2E8F0' } },
        axisLabel: { color: '#475569' },
      },
      series: [
        {
          name: '排班班次',
          type: 'bar',
          barWidth: 16,
          itemStyle: { color: '#4F46E5', borderRadius: [0, 4, 4, 0] },
          data: deptStats.map((d) => d.total),
        },
      ],
    }),
    [deptStats]
  );

  const barRef = useEChart(barOption);
  const pieRef = useEChart(pieOption);
  const rowBarRef = useEChart(rowBarOption);

  const tableData = useMemo(() => {
    return dutyRecords.slice(0, 12).map((r) => ({
      ...r,
      taskName: tasks.find((t) => t.taskId === r.taskId)?.taskName ?? '未命名任务',
    }));
  }, [dutyRecords, tasks]);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="sc2-panel-card p-4">
          <div className="text-[14px] font-semibold text-slate-800 mb-2">各部门工作达成率</div>
          <div ref={barRef} className="w-full h-[260px]" />
        </div>
        <div className="sc2-panel-card p-4">
          <div className="text-[14px] font-semibold text-slate-800 mb-2">工作执行情况分布</div>
          <div ref={pieRef} className="w-full h-[260px]" />
        </div>
        <div className="sc2-panel-card p-4">
          <div className="text-[14px] font-semibold text-slate-800 mb-2">各部门值班任务量</div>
          <div ref={rowBarRef} className="w-full h-[260px]" />
        </div>
      </div>

      <div className="sc2-panel-card p-4">
        <div className="text-[14px] font-semibold text-slate-800 mb-3">近期值班反馈明细</div>
        <Table
          size="small"
          rowKey="id"
          pagination={{ pageSize: 6 }}
          dataSource={tableData}
          columns={[
            { title: '任务名称', dataIndex: 'taskName', ellipsis: true },
            {
              title: '任务类型',
              dataIndex: 'taskType',
              width: 140,
              render: (val: keyof typeof TASK_TYPE_MAP) => (
                <span style={{ color: TASK_TYPE_MAP[val].color }}>
                  {TASK_TYPE_MAP[val].label}
                </span>
              ),
            },
            { title: '值班单位', dataIndex: 'deptName', width: 130 },
            { title: '值班日期', dataIndex: 'date', width: 115 },
            { title: '值班人员', dataIndex: 'dutyUser', width: 90 },
            { title: '反馈周期', dataIndex: 'feedbackPeriod', width: 100 },
            {
              title: '执行状态',
              dataIndex: 'status',
              width: 100,
              render: (status: string) => (
                <Tag
                  color={
                    status === '已反馈'
                      ? 'success'
                      : status === '进行中'
                        ? 'processing'
                        : 'warning'
                  }
                >
                  {status}
                </Tag>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};
