import React, { useState } from 'react';
import { App, Button, Empty, Input, Modal, Tag, Timeline } from 'antd';
import { Copy, Download, Edit3, FileText, Plus, Shield } from 'lucide-react';
import { useAppStore } from '../../store';
import { StageReportItem } from '../../types';

/** 轻量安全的本地 Markdown 渲染器 */
const SimpleMarkdownView: React.FC<{ content: string }> = ({ content }) => {
  const lines = content.split('\n');
  return (
    <div className="jytc-markdown">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={i} className="h-2" />;
        if (trimmed.startsWith('### ')) {
          return <h3 key={i}>{trimmed.slice(4)}</h3>;
        }
        if (trimmed.startsWith('## ')) {
          return <h2 key={i}>{trimmed.slice(3)}</h2>;
        }
        if (trimmed.startsWith('# ')) {
          return <h1 key={i}>{trimmed.slice(2)}</h1>;
        }
        if (trimmed.startsWith('- ')) {
          return (
            <ul key={i}>
              <li>{renderInlineBold(trimmed.slice(2))}</li>
            </ul>
          );
        }
        if (/^\d+\.\s/.test(trimmed)) {
          return (
            <ol key={i}>
              <li>{renderInlineBold(trimmed.replace(/^\d+\.\s/, ''))}</li>
            </ol>
          );
        }
        return <p key={i}>{renderInlineBold(trimmed)}</p>;
      })}
    </div>
  );
};

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#075EFF] text-[12.5px]">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export const Stage4StageReport: React.FC = () => {
  const { message } = App.useApp();
  const { activeEvent, saveStageReport } = useAppStore();

  const [editingReport, setEditingReport] = useState<StageReportItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  if (!activeEvent) return null;

  const openEdit = (item?: StageReportItem) => {
    if (item) {
      setEditingReport(item);
      setEditTitle(item.title);
      setEditContent(item.content);
    } else {
      setEditingReport(null);
      setEditTitle(`${activeEvent.title} - 阶段性处置报告`);
      setEditContent(
        `### 一、事件概况\n${activeEvent.summary}\n\n### 二、舆情态势与处置进展\n- 全网传播量：${activeEvent.volume.toLocaleString()}\n- 网上处置链接：${activeEvent.onlineDisposals.length} 条\n- 两群纳管群组：${activeEvent.groupDisposals.length} 个`
      );
    }
    setModalOpen(true);
  };

  const handleExport = (item: StageReportItem) => {
    const blob = new Blob([`# ${item.title}\n\n${item.content}`], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.title}.md`;
    a.click();
    URL.revokeObjectURL(url);
    message.success('已导出阶段性报告');
  };

  return (
    <div className="bg-white rounded-lg border border-[#EAECEF] p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[#F0F0F0]">
        <div className="flex items-center gap-2 flex-wrap">
          <FileText className="w-4 h-4 text-[#075EFF]" />
          <span className="text-[15px] font-bold text-[#222]">阶段性报告记录流</span>
          <Tag
            color="geekblue"
            className="!m-0 text-[11px] !inline-flex !items-center gap-1 whitespace-nowrap"
          >
            <Shield className="w-3 h-3 shrink-0" />
            <span>公安网端 · 已同步互联网回传报告</span>
          </Tag>
          <span className="text-[12px] text-[#666]">
            支持接收互联网端「布控 - AI 报告」单向回传及在线编辑导出
          </span>
        </div>
        <Button
          type="primary"
          size="small"
          icon={<Plus className="w-3.5 h-3.5" />}
          onClick={() => openEdit()}
        >
          新建阶段报告
        </Button>
      </div>

      {activeEvent.stageReports.length > 0 ? (
        <Timeline
          className="pt-2"
          items={activeEvent.stageReports.map((rep) => ({
            color: rep.sourceTag === '布控AI报告' ? 'blue' : 'green',
            children: (
              <div className="rounded-lg border border-[#E5E7EB] bg-[#FAFBFD] p-4 mb-2 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-bold text-[#222]">{rep.title}</span>
                    <Tag
                      color={rep.sourceTag === '布控AI报告' ? 'blue' : 'green'}
                      className="!m-0"
                    >
                      {rep.sourceTag}
                    </Tag>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] text-[#666]">
                      {rep.author} · {rep.createTime}
                    </span>
                    <Button
                      size="small"
                      icon={<Copy className="w-3 h-3" />}
                      onClick={() => {
                        if (navigator.clipboard?.writeText) {
                          navigator.clipboard.writeText(rep.content).catch(() => {});
                        }
                        message.success('已复制报告内容');
                      }}
                    >
                      复制
                    </Button>
                    <Button
                      size="small"
                      icon={<Edit3 className="w-3 h-3" />}
                      onClick={() => openEdit(rep)}
                    >
                      编辑
                    </Button>
                    <Button
                      type="primary"
                      size="small"
                      icon={<Download className="w-3 h-3" />}
                      onClick={() => handleExport(rep)}
                    >
                      导出
                    </Button>
                  </div>
                </div>

                <div className="bg-white rounded p-4 border border-[#EEEEEE]">
                  <SimpleMarkdownView content={rep.content} />
                </div>
              </div>
            ),
          }))}
        />
      ) : (
        <Empty description="暂无阶段性报告，可在「布控」生成 AI 报告并同步，或点击右上角新建" />
      )}

      <Modal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        width={820}
        okText="保存"
        cancelText="取消"
        title={editingReport ? '编辑阶段性报告' : '新建阶段性报告'}
        onOk={() => {
          saveStageReport(activeEvent.id, {
            id: editingReport?.id,
            title: editTitle,
            sourceTag: editingReport?.sourceTag || '阶段报告',
            content: editContent,
          });
          setModalOpen(false);
        }}
      >
        <div className="space-y-3 pt-2">
          <Input
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            prefix={<span className="text-[#888] text-[12px]">报告标题：</span>}
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-[12px] font-semibold text-[#555] mb-1">
                舆情处置报告内容（支持 Markdown）
              </div>
              <Input.TextArea
                rows={14}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
              />
            </div>
            <div>
              <div className="text-[12px] font-semibold text-[#555] mb-1">报告预览</div>
              <div className="h-[314px] overflow-y-auto p-3 rounded border border-[#E5E7EB] bg-[#FAFAFA] jytc-scroll">
                <SimpleMarkdownView content={editContent} />
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
