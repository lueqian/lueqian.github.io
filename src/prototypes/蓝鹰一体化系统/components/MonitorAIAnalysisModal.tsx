import React, { useState, useEffect } from 'react';
import {
  Modal,
  Select,
  Input,
  Checkbox,
  Button,
  Dropdown,
  message,
  Empty,
} from 'antd';
import {
  CloseOutlined,
  UserOutlined,
  CalendarOutlined,
  DownOutlined,
  EyeOutlined,
  StarFilled,
  SendOutlined,
  FileTextOutlined,
  PlayCircleOutlined,
  ArrowDownOutlined,
  BarChartOutlined,
  TagOutlined,
} from '@ant-design/icons';
import {
  MonitorArticleItem,
  MONITOR_AREA_OPTIONS,
  MONITOR_DEPT_UNIT_OPTIONS,
  UNIT_COMMON_COMMANDS,
  EXEC_UNIT_COMMANDS,
} from '../data/monitorWarningData';
import MonitorDispatchCommandModal from './MonitorDispatchCommandModal';

const { TextArea } = Input;

export interface MonitorAIAnalysisModalProps {
  open: boolean;
  article: MonitorArticleItem | null;
  onClose: () => void;
  onComplete?: (articleId: string, payload: {
    responsibilityAreas: string[];
    level?: string;
    sentimentType?: string;
    opinion: string;
    unitCommands: string[];
    execDept?: string;
    execCommands: string[];
  }) => void;
}

interface DispatchedRecord {
  id: string;
  time: string;
  target: string;
  commands: string[];
  opinionNote?: string;
  note?: string;
}

export const renderStarsRow = (rating: number) => {
  return (
    <span className="mw-stars">
      {[1, 2, 3, 4, 5].map((idx) => {
        if (rating >= idx) {
          return (
            <span key={idx} className="mw-star-icon full">
              <StarFilled />
            </span>
          );
        }
        if (rating >= idx - 0.5) {
          return (
            <span key={idx} className="mw-star-icon half">
              <span className="mw-star-bg">
                <StarFilled />
              </span>
              <span className="mw-star-half-fill">
                <StarFilled />
              </span>
            </span>
          );
        }
        return (
          <span key={idx} className="mw-star-icon">
            <StarFilled />
          </span>
        );
      })}
    </span>
  );
};

export const renderPlatformBadge = (platform: MonitorArticleItem['platform']) => {
  if (platform === '快手app') {
    return <span className="mw-platform-badge kuaishou">快</span>;
  }
  if (platform === '抖音app') {
    return <span className="mw-platform-badge douyin">抖</span>;
  }
  if (platform === '懂车帝') {
    return <span className="mw-platform-badge dongchedi">懂</span>;
  }
  return <span className="mw-platform-badge toutiao">头</span>;
};

const MonitorAIAnalysisModal: React.FC<MonitorAIAnalysisModalProps> = ({
  open,
  article,
  onClose,
  onComplete,
}) => {
  const [responsibilityAreas, setResponsibilityAreas] = useState<string[]>(['洛阳']);
  const [rightTab, setRightTab] = useState<'analysis' | 'process' | 'detail'>('analysis');
  const [level, setLevel] = useState<string | undefined>(undefined);
  const [sentimentType, setSentimentType] = useState<string | undefined>(undefined);
  const [opinionText, setOpinionText] = useState<string>('');
  const [selectedUnitCmds, setSelectedUnitCmds] = useState<string[]>([]);
  const [unitSupplementOpen, setUnitSupplementOpen] = useState(false);
  const [unitSupplementText, setUnitSupplementText] = useState('');
  const [selectedExecDept, setSelectedExecDept] = useState<string | undefined>(undefined);
  const [selectedExecCmds, setSelectedExecCmds] = useState<string[]>([]);
  const [execSupplementOpen, setExecSupplementOpen] = useState(false);
  const [execSupplementText, setExecSupplementText] = useState('');
  const [ocrExpanded, setOcrExpanded] = useState(false);
  const [dispatchedRecords, setDispatchedRecords] = useState<DispatchedRecord[]>([]);
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);

  useEffect(() => {
    if (article) {
      setResponsibilityAreas(article.defaultResponsibilityAreas || ['洛阳']);
      setRightTab('analysis');
      setLevel(undefined);
      setSentimentType(undefined);
      setOpinionText('');
      setSelectedUnitCmds([]);
      setUnitSupplementOpen(false);
      setUnitSupplementText('');
      setSelectedExecDept(undefined);
      setSelectedExecCmds([]);
      setExecSupplementOpen(false);
      setExecSupplementText('');
      setOcrExpanded(false);
      setDispatchedRecords([]);
      setDispatchModalOpen(false);
    }
  }, [article, open]);

  if (!article) return null;

  const handleCopy = (text: string, label = '信息') => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    message.success(`已复制${label}`);
  };

  const handleOneClickCopyOpinion = () => {
    const content = opinionText.trim() || article.aiAnalysis;
    if (!opinionText.trim()) {
      setOpinionText(article.aiAnalysis);
    }
    handleCopy(content, '研判意见');
  };

  const handleSubmitDispatchModal = (payload: {
    opinion: string;
    unitCommands: string[];
    execCommands: string[];
    supplementContent: string;
  }) => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const timeStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    const newRecords: DispatchedRecord[] = [];
    if (payload.unitCommands.length > 0) {
      newRecords.push({
        id: `rec-unit-${Date.now()}`,
        time: timeStr,
        target: '本单位',
        commands: [...payload.unitCommands],
        opinionNote: payload.opinion || undefined,
        note: payload.supplementContent || undefined,
      });
    }
    if (payload.execCommands.length > 0) {
      newRecords.push({
        id: `rec-exec-${Date.now() + 1}`,
        time: timeStr,
        target: selectedExecDept || '执行单位',
        commands: [...payload.execCommands],
        opinionNote: payload.opinion || undefined,
        note: payload.supplementContent || undefined,
      });
    }
    setDispatchedRecords((prev) => [...newRecords, ...prev]);
    if (payload.opinion) {
      setOpinionText(payload.opinion);
    }
    setDispatchModalOpen(false);
    message.success('处置指令已一键下达');
  };

  const handleSubmitComplete = () => {
    onComplete?.(article.id, {
      responsibilityAreas,
      level,
      sentimentType,
      opinion: opinionText,
      unitCommands: selectedUnitCmds,
      execDept: selectedExecDept,
      execCommands: selectedExecCmds,
    });
    message.success('已完成研判并保存');
    onClose();
  };

  const copyMenuItems = [
    {
      key: 'title',
      label: '复制文章标题',
      onClick: () => handleCopy(article.title, '文章标题'),
    },
    {
      key: 'summary',
      label: '复制AI摘要与研判',
      onClick: () => handleCopy(`${article.aiSummary}\n${article.aiAnalysis}`, 'AI摘要与研判'),
    },
    {
      key: 'all',
      label: '复制完整信息',
      onClick: () =>
        handleCopy(
          `标题：${article.title}\n作者：${article.author}\n平台：${article.platform}\n时间：${article.time}\n摘要：${article.aiSummary}`,
          '完整信息'
        ),
    },
  ];

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      closable={false}
      width="92vw"
      style={{ top: 24, maxWidth: 1460 }}
      className="mw-ai-modal"
      destroyOnHidden
    >
      {/* 弹窗顶部标题栏 */}
      <div className="mw-modal-topbar">
        <span className="mw-modal-topbar-title">AI辅助研判</span>
        <button
          type="button"
          className="mw-modal-close-btn"
          onClick={onClose}
          aria-label="关闭弹窗"
        >
          <CloseOutlined />
        </button>
      </div>

      {/* 顶部文章元信息条 */}
      <div className="mw-modal-meta-banner">
        <div className="mw-modal-banner-row1">
          <div className="mw-modal-banner-title-wrap">
            <span className="mw-modal-article-title">{article.title}</span>
            <span className={`mw-sens-pill ${article.isHot ? 'hot' : 'non-hot'}`}>
              <span className="mw-ai-sparkle-badge">AI</span>
              <span>{article.isHot ? '热敏' : '非热敏'}</span>
            </span>
            {article.extraBadge && (
              <span className="mw-extra-pill">{article.extraBadge}</span>
            )}
          </div>
          <div className="mw-rating-wrap">
            {renderStarsRow(article.rating)}
            <span className="mw-rating-text">{article.ratingText}</span>
          </div>
        </div>

        <div className="mw-modal-banner-row2">
          <span className="mw-modal-area-group">
            <span className="mw-ai-sparkle-badge">AI</span>
            <span>涉事属地：</span>
            <span style={{ color: '#1f2937' }}>{article.incidentArea}</span>
          </span>
          <span className="mw-modal-area-group">
            <span>责任属地：</span>
            <Select
              mode="multiple"
              size="small"
              className="mw-resp-select"
              placeholder="请选择责任属地"
              value={responsibilityAreas}
              onChange={setResponsibilityAreas}
              options={MONITOR_AREA_OPTIONS}
              maxTagCount="responsive"
            />
          </span>
          <span className="mw-tag-source">数据来源：{article.dataSource}</span>
        </div>
      </div>

      {/* 主体左右双栏 */}
      <div className="mw-modal-body-grid">
        {/* 左侧栏 */}
        <div className="mw-modal-col left">
          {/* 事件概述 */}
          <div>
            <div className="mw-section-heading">
              <span className="mw-section-title">事件概述</span>
            </div>
            <div className="mw-overview-box">
              <div className="mw-overview-row">
                <span className="mw-ai-pill-tag summary">
                  <span className="mw-ai-pill-circle">AI</span>
                  <span>摘要</span>
                </span>
                <div className="mw-overview-row-text">{article.aiSummary}</div>
              </div>
              <div className="mw-overview-row">
                <span className="mw-ai-pill-tag analysis">
                  <span className="mw-ai-pill-circle">AI</span>
                  <span>研判</span>
                </span>
                <div className="mw-overview-row-text">{article.aiAnalysis}</div>
              </div>
              <div className="mw-basis-idas-row">
                <div className="mw-basis-card">{article.aiBasisText}</div>
                <div className={`mw-idas-card ${article.idasLevel.toLowerCase()}`}>
                  <span className="mw-idas-grade">{article.idasLevel}</span>
                  <span className="mw-idas-label">IDAS评分</span>
                </div>
              </div>
            </div>
          </div>

          {/* 附件总览 */}
          <div>
            <div className="mw-section-heading">
              <span className="mw-section-title">附件总览</span>
            </div>
            <div className="mw-empty-card">
              <BarChartOutlined style={{ fontSize: 24, color: '#93c5fd' }} />
              <span>暂无数据</span>
            </div>
          </div>

          {/* 原发热度 */}
          <div>
            <div className="mw-section-heading">
              <span className="mw-section-title">原发热度</span>
            </div>
            <div className="mw-origin-card">
              <div className="mw-origin-top">
                <div className="mw-origin-user">
                  <span className="mw-origin-avatar">
                    <UserOutlined />
                  </span>
                  <div>
                    <div className="mw-origin-author-line">
                      <span className="mw-origin-author-name">{article.author}</span>
                      {article.isOriginal && (
                        <span className="mw-tag-original">原 原创</span>
                      )}
                      <span className={`mw-sens-pill ${article.isHot ? 'hot' : 'non-hot'}`}>
                        <span className="mw-ai-sparkle-badge">AI</span>
                        <span>{article.isHot ? '热敏' : '非热敏'}</span>
                      </span>
                    </div>
                    <div className="mw-origin-sub-line">
                      <span>
                        <CalendarOutlined style={{ marginRight: 4 }} />
                        {article.time}
                      </span>
                      <span className="mw-meta-chip">
                        {renderPlatformBadge(article.platform)}
                        <span>{article.platform}</span>
                      </span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <Dropdown menu={{ items: copyMenuItems }} trigger={['click']}>
                    <button type="button" className="mw-link-action">
                      <span>复制信息</span>
                      <DownOutlined style={{ fontSize: 10 }} />
                    </button>
                  </Dropdown>
                  <button
                    type="button"
                    className="mw-link-action"
                    onClick={() => message.info(`正在打开原文链接（ID: ${article.postId}）`)}
                  >
                    查看原文
                  </button>
                </div>
              </div>

              <div className="mw-origin-title">{article.title}</div>

              <div className="mw-ocr-row">
                <div className="mw-ocr-box">
                  <TagOutlined style={{ color: '#2563eb', flexShrink: 0 }} />
                  <span style={{ fontWeight: 500, color: '#1f2937', flexShrink: 0 }}>
                    封面识别：
                  </span>
                  <span className={`mw-ocr-text ${ocrExpanded ? 'expanded' : ''}`}>
                    {article.coverOcrText}
                  </span>
                  <button
                    type="button"
                    className="mw-link-action"
                    style={{ flexShrink: 0, fontSize: 11.5 }}
                    onClick={() => setOcrExpanded((v) => !v)}
                  >
                    {ocrExpanded ? '收起' : '查看全部'}
                  </button>
                </div>
                <div
                  className="mw-video-thumb"
                  style={{ width: 88, height: 52, background: '#9ca3af' }}
                  onClick={() => message.info('暂无视频文件可播放')}
                >
                  <span className="mw-thumb-play">
                    <PlayCircleOutlined />
                  </span>
                </div>
              </div>

              <div className="mw-origin-footer">
                <div className="mw-footer-tags">
                  <span className="mw-tag-source">数据来源：{article.dataSource}</span>
                  {article.originDetailTags.map((tag) => (
                    <span key={tag} className="mw-tag-ai-pill">
                      <span className="mw-ai-sparkle-badge">AI</span>
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
                <span className="mw-meta-chip" style={{ fontSize: 11.5 }}>
                  <EyeOutlined />
                  <span>{article.viewCount}</span>
                </span>
              </div>
            </div>
          </div>

          {/* 相似信息 */}
          <div>
            <div className="mw-section-heading">
              <span className="mw-section-title">
                相似信息
                <span style={{ color: '#1677ff', fontWeight: 500 }}>{article.similarCount}</span>
              </span>
            </div>
            {article.similarItems && article.similarItems.length > 0 ? (
              <div
                style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: 4,
                  padding: '8px 12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                {article.similarItems.map((sim) => (
                  <div
                    key={sim.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      paddingBottom: 6,
                      borderBottom: '1px dashed #eef1f6',
                      fontSize: 12,
                    }}
                  >
                    <span style={{ color: '#1f2937', flex: 1 }}>{sim.title}</span>
                    <span style={{ color: '#9ca3af', whiteSpace: 'nowrap' }}>
                      {sim.author} · {sim.platform}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mw-empty-similar-card">暂无相似信息</div>
            )}
          </div>
        </div>

        {/* 右侧栏 */}
        <div className="mw-modal-col right">
          <div className="mw-right-tabs-bar">
            <div className="mw-right-tabs">
              {[
                { key: 'analysis' as const, label: '分析研判' },
                { key: 'process' as const, label: '处置过程' },
                { key: 'detail' as const, label: '处置详情' },
              ].map((tab) => (
                <div
                  key={tab.key}
                  className={`mw-right-tab ${rightTab === tab.key ? 'active' : ''}`}
                  onClick={() => setRightTab(tab.key)}
                >
                  {tab.label}
                </div>
              ))}
            </div>
            <Button
              size="small"
              icon={<SendOutlined />}
              className="mw-dispatch-outline-btn"
              onClick={() => setDispatchModalOpen(true)}
            >
              下达处置指令
            </Button>
          </div>

          {rightTab === 'analysis' && (
            <>
              {/* 分析研判下拉行 */}
              <div>
                <div className="mw-section-heading">
                  <span className="mw-section-title">分析研判</span>
                </div>
                <div className="mw-inline-form-row">
                  <div className="mw-inline-field">
                    <span className="mw-inline-field-label">等级：</span>
                    <Select
                      size="small"
                      placeholder="请选择"
                      value={level}
                      onChange={setLevel}
                      style={{ flex: 1, minWidth: 100, maxWidth: 180 }}
                      allowClear
                      options={[
                        { label: '1星', value: '1' },
                        { label: '2星', value: '2' },
                        { label: '3星', value: '3' },
                        { label: '4星', value: '4' },
                        { label: '5星', value: '5' },
                      ]}
                    />
                  </div>
                  <div className="mw-inline-field">
                    <span className="mw-inline-field-label">舆情类型：</span>
                    <Select
                      size="small"
                      placeholder="请选择"
                      value={sentimentType}
                      onChange={setSentimentType}
                      style={{ flex: 1, minWidth: 100, maxWidth: 180 }}
                      allowClear
                      options={[
                        { label: '维权类', value: 'rights' },
                        { label: '突发案事件', value: 'incident' },
                        { label: '民生服务', value: 'livelihood' },
                        { label: '违法犯罪线索', value: 'crime' },
                        { label: '其他', value: 'other' },
                      ]}
                    />
                  </div>
                </div>
              </div>

              {/* 人工研判意见 */}
              <div>
                <div className="mw-section-heading">
                  <span className="mw-section-title no-bar">
                    <span
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 3,
                        background: '#2563eb',
                        color: '#ffffff',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 10,
                      }}
                    >
                      <FileTextOutlined />
                    </span>
                    <span>人工研判意见</span>
                  </span>
                </div>
                <TextArea
                  rows={4}
                  placeholder="请输入人工研判意见"
                  value={opinionText}
                  onChange={(e) => setOpinionText(e.target.value)}
                  style={{ fontSize: 12, borderRadius: 4 }}
                />
                <div className="mw-opinion-box-footer">
                  <button
                    type="button"
                    className="mw-link-action"
                    onClick={handleOneClickCopyOpinion}
                  >
                    一键复制
                  </button>
                </div>
              </div>

              {/* 下一步指令下达 */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: '50%',
                      background: '#1677ff',
                      color: '#ffffff',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 10,
                    }}
                  >
                    <ArrowDownOutlined />
                  </span>
                  <span style={{ fontSize: 12.5, fontWeight: 600, color: '#1f2937' }}>
                    下一步指令下达
                  </span>
                  {article.notUploadedVideo && (
                    <span className="mw-tag-no-video">未上传视频</span>
                  )}
                </div>

                <div style={{ fontSize: 11.5, color: '#9ca3af' }}>常用指令</div>

                {/* 本单位指令 */}
                <div className="mw-cmd-group-card">
                  <div className="mw-cmd-group-header">
                    <span className="mw-section-title">本单位指令</span>
                  </div>
                  <Checkbox.Group
                    value={selectedUnitCmds}
                    onChange={(vals) => setSelectedUnitCmds(vals as string[])}
                    className="mw-cmd-checkbox-grid"
                  >
                    {UNIT_COMMON_COMMANDS.map((cmd) => (
                      <Checkbox key={cmd} value={cmd}>
                        {cmd}
                      </Checkbox>
                    ))}
                  </Checkbox.Group>
                  <div className="mw-cmd-supplement-row">
                    <span>补充指令内容</span>
                    <button
                      type="button"
                      className="mw-link-action"
                      style={{ fontSize: 11.5 }}
                      onClick={() => setUnitSupplementOpen((v) => !v)}
                    >
                      {unitSupplementOpen ? '收起' : '填写'}
                    </button>
                  </div>
                  {unitSupplementOpen && (
                    <Input
                      size="small"
                      placeholder="请输入本单位补充指令内容"
                      value={unitSupplementText}
                      onChange={(e) => setUnitSupplementText(e.target.value)}
                      style={{ marginTop: 8, fontSize: 12 }}
                    />
                  )}
                </div>

                {/* 执行单位指令 */}
                <div className="mw-cmd-group-card">
                  <div className="mw-cmd-group-header">
                    <span className="mw-section-title">执行单位指令</span>
                    <Select
                      size="small"
                      placeholder="请选择部门单位"
                      value={selectedExecDept}
                      onChange={setSelectedExecDept}
                      style={{ width: 170 }}
                      allowClear
                      options={MONITOR_DEPT_UNIT_OPTIONS}
                    />
                  </div>
                  <Checkbox.Group
                    value={selectedExecCmds}
                    onChange={(vals) => setSelectedExecCmds(vals as string[])}
                    className="mw-cmd-checkbox-grid"
                  >
                    {EXEC_UNIT_COMMANDS.map((cmd) => (
                      <Checkbox key={cmd} value={cmd}>
                        {cmd}
                      </Checkbox>
                    ))}
                  </Checkbox.Group>
                  <div className="mw-cmd-supplement-row">
                    <span>补充指令内容</span>
                    <button
                      type="button"
                      className="mw-link-action"
                      style={{ fontSize: 11.5 }}
                      onClick={() => setExecSupplementOpen((v) => !v)}
                    >
                      {execSupplementOpen ? '收起' : '填写'}
                    </button>
                  </div>
                  {execSupplementOpen && (
                    <Input
                      size="small"
                      placeholder="请输入执行单位补充指令内容"
                      value={execSupplementText}
                      onChange={(e) => setExecSupplementText(e.target.value)}
                      style={{ marginTop: 8, fontSize: 12 }}
                    />
                  )}
                </div>
              </div>
            </>
          )}

          {rightTab !== 'analysis' && (
            <div style={{ paddingTop: 12 }}>
              {dispatchedRecords.length === 0 ? (
                <div className="mw-empty-similar-card" style={{ minHeight: 260 }}>
                  <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={
                      rightTab === 'process' ? '暂无处置过程记录' : '暂无处置详情记录'
                    }
                  />
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {dispatchedRecords.map((rec) => (
                    <div key={rec.id} className="mw-cmd-group-card">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          fontSize: 12,
                          marginBottom: 6,
                        }}
                      >
                        <strong style={{ color: '#1f2937' }}>{rec.target}</strong>
                        <span style={{ color: '#9ca3af' }}>{rec.time}</span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        {rec.commands.map((c) => (
                          <span key={c} className="mw-tag-source">
                            {c}
                          </span>
                        ))}
                      </div>
                      {rec.opinionNote && (
                        <div style={{ marginTop: 6, fontSize: 12, color: '#374151' }}>
                          人工研判意见：{rec.opinionNote}
                        </div>
                      )}
                      {rec.note && (
                        <div style={{ marginTop: 4, fontSize: 12, color: '#4b5563' }}>
                          补充指令内容：{rec.note}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 底部按钮栏 */}
      <div className="mw-modal-footer">
        <Button className="mw-modal-btn-cancel" onClick={onClose}>
          取消
        </Button>
        <Button
          type="primary"
          className="mw-modal-btn-submit"
          onClick={handleSubmitComplete}
        >
          完成研判
        </Button>
      </div>

      {/* 发起处置指令二级弹窗 */}
      <MonitorDispatchCommandModal
        open={dispatchModalOpen}
        initialOpinion={opinionText}
        initialUnitCommands={selectedUnitCmds}
        initialExecCommands={selectedExecCmds}
        onClose={() => setDispatchModalOpen(false)}
        onSubmit={handleSubmitDispatchModal}
      />
    </Modal>
  );
};

export default MonitorAIAnalysisModal;
