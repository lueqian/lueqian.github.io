import React, { useEffect, useState } from 'react';
import { App, Button, Input, InputNumber, Tag } from 'antd';
import { Award, Download, Edit3, Save, Shield, X } from 'lucide-react';
import { useAppStore } from '../../store';
import { ReviewSummaryData } from '../../types';

export const Stage5ReviewSummary: React.FC = () => {
  const { message } = App.useApp();
  const { activeEvent, saveReviewSummary } = useAppStore();

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<ReviewSummaryData | null>(null);

  useEffect(() => {
    if (activeEvent) {
      setDraft(activeEvent.reviewSummary);
      setEditing(false);
    }
  }, [activeEvent?.id]);

  if (!activeEvent || !draft) return null;

  const data = editing ? draft : activeEvent.reviewSummary;
  const calcAverage = (metrics: ReviewSummaryData['metrics']) => {
    const sum = metrics.reduce((acc, m) => acc + Number(m.score || 0), 0);
    return Math.round(sum / Math.max(metrics.length, 1));
  };

  const overall = calcAverage(data.metrics);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (overall / 100) * circumference;

  const handleExport = () => {
    const txt = [
      `# ${activeEvent.title} - 复盘评估报告`,
      `综合评分：${overall} 分`,
      '',
      '## 维度评分',
      ...data.metrics.map((m) => `- ${m.label}：${m.score} 分（${m.desc}）`),
      '',
      '## 处置复盘总结',
      ...data.sections.map((s) => `### ${s.title}\n${s.content}\n`),
    ].join('\n');

    const blob = new Blob([txt], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeEvent.title}_复盘报告.md`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('已导出复盘报告');
  };

  return (
    <div className="space-y-4">
      {/* 头部操作卡 */}
      <section className="bg-white rounded-lg border border-[#EAECEF] p-5 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#F0F0F0]">
          <div className="flex items-center gap-2 flex-wrap">
            <Award className="w-4 h-4 text-[#075EFF]" />
            <span className="text-[15px] font-bold text-[#222]">复盘评估与总结</span>
            <Tag
              color="geekblue"
              className="!m-0 text-[11px] !inline-flex !items-center gap-1 whitespace-nowrap"
            >
              <Shield className="w-3 h-3 shrink-0" />
              <span>公安网端 · 复盘档案与评估操作</span>
            </Tag>
            <span className="text-[12px] text-[#666]">
              最近更新：{activeEvent.reviewSummary.updateTime}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {editing ? (
              <>
                <Button
                  size="small"
                  icon={<X className="w-3.5 h-3.5" />}
                  onClick={() => {
                    setDraft(activeEvent.reviewSummary);
                    setEditing(false);
                  }}
                >
                  取消
                </Button>
                <Button
                  type="primary"
                  size="small"
                  icon={<Save className="w-3.5 h-3.5" />}
                  onClick={() => {
                    saveReviewSummary(activeEvent.id, {
                      ...draft,
                      overallScore: calcAverage(draft.metrics),
                    });
                    setEditing(false);
                  }}
                >
                  保存
                </Button>
              </>
            ) : (
              <>
                <Button
                  size="small"
                  icon={<Edit3 className="w-3.5 h-3.5" />}
                  onClick={() => {
                    setDraft(activeEvent.reviewSummary);
                    setEditing(true);
                  }}
                >
                  编辑
                </Button>
                <Button
                  type="primary"
                  size="small"
                  icon={<Download className="w-3.5 h-3.5" />}
                  onClick={handleExport}
                >
                  导出复盘报告
                </Button>
              </>
            )}
          </div>
        </div>

        {/* 综合圆形评分卡 + 4 维度指标网格 */}
        <div className="grid grid-cols-12 gap-4 items-center">
          <div className="col-span-12 md:col-span-4 flex flex-col items-center justify-center p-5 rounded-lg bg-[#F5F8FF] border border-[#D8E2FF]">
            <div className="relative w-[132px] h-[132px] flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 124 124">
                <circle
                  cx="62"
                  cy="62"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="10"
                />
                <circle
                  cx="62"
                  cy="62"
                  r={radius}
                  fill="none"
                  stroke="#075EFF"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[30px] font-bold text-[#075EFF] leading-none">
                  {overall}
                </span>
                <span className="text-[12px] text-[#666] mt-1">综合评分</span>
              </div>
            </div>
            <div className="text-[12px] text-[#555] mt-2">
              {overall >= 90 ? '处置成效优秀 · 闭环规范' : '处置稳妥 · 持续优化'}
            </div>
          </div>

          <div className="col-span-12 md:col-span-8 grid grid-cols-2 gap-3">
            {data.metrics.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-lg border border-[#E5E7EB] bg-[#FAFBFD] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[14px] font-bold text-[#222]">{m.label}</span>
                  {editing ? (
                    <InputNumber
                      min={0}
                      max={100}
                      size="small"
                      value={m.score}
                      onChange={(val) =>
                        setDraft((prev) =>
                          prev
                            ? {
                                ...prev,
                                metrics: prev.metrics.map((x) =>
                                  x.id === m.id ? { ...x, score: Number(val || 0) } : x
                                ),
                              }
                            : prev
                        )
                      }
                    />
                  ) : (
                    <span className="text-[20px] font-bold text-[#075EFF]">
                      {m.score} <span className="text-[12px] font-normal text-[#666]">分</span>
                    </span>
                  )}
                </div>
                <div className="text-[12px] text-[#666]">{m.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 处置复盘总结 */}
      <section className="bg-white rounded-lg border border-[#EAECEF] p-5 space-y-3">
        <div className="text-[15px] font-bold text-[#222] pb-2 border-b border-[#F0F0F0]">
          处置复盘总结
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.sections.map((sec, idx) => (
            <div
              key={sec.id}
              className="p-4 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] space-y-2"
            >
              <div className="text-[14px] font-bold text-[#075EFF]">
                {['一', '二', '三'][idx]}、{sec.title}
              </div>
              {editing ? (
                <Input.TextArea
                  rows={5}
                  value={sec.content}
                  onChange={(e) =>
                    setDraft((prev) =>
                      prev
                        ? {
                            ...prev,
                            sections: prev.sections.map((s) =>
                              s.id === sec.id ? { ...s, content: e.target.value } : s
                            ),
                          }
                        : prev
                    )
                  }
                />
              ) : (
                <p className="text-[13px] text-[#333] leading-relaxed whitespace-pre-line">
                  {sec.content}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
