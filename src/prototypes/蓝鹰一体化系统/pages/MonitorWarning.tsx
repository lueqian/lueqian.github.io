import React, { useMemo, useState } from 'react';
import {
  Input,
  Select,
  DatePicker,
  Button,
  Pagination,
  Dropdown,
  Modal,
  message,
  Empty,
} from 'antd';
import {
  UpOutlined,
  DownOutlined,
  UserOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
  LineChartOutlined,
  EyeOutlined,
  CommentOutlined,
  LikeOutlined,
  StarOutlined,
  PlayCircleOutlined,
  LeftOutlined,
  RightOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import {
  MONITOR_CATEGORY_TABS,
  MONITOR_AREA_OPTIONS,
  monitorArticlesData,
  monitorExtraPageArticles,
  MonitorArticleItem,
} from '../data/monitorWarningData';
import MonitorAIAnalysisModal, {
  renderStarsRow,
  renderPlatformBadge,
} from '../components/MonitorAIAnalysisModal';
import './monitor-warning-replica.css';

const { RangePicker } = DatePicker;

export interface OpinionItem {
  id: string;
  seq: number;
  title: string;
  author: string;
  authorAvatar?: string;
  postId: string;
  heat: number;
  platform: string;
  time: string;
  isHot: boolean;
  rating: number;
  aiSummary: string;
  aiAnalysis: string;
  tags: string[];
  dataSource: string;
  hasVideo: boolean;
  sentimentIndex: number;
  status: string;
  responsibilityArea?: string;
}

export interface MonitorWarningProps {
  onManualReport?: () => void;
}

interface FilterState {
  contentSearch: string;
  reportArea?: string;
  timeRange: [dayjs.Dayjs, dayjs.Dayjs] | null;
  sortBy: string;
  infoStatus: string;
  sentimentLevel?: string;
  sentimentType?: string;
  specialTask?: string;
  responsibilityArea?: string;
  source?: string;
  code: string;
}

const DEFAULT_FILTERS: FilterState = {
  contentSearch: '',
  reportArea: undefined,
  timeRange: [dayjs('2026-12-09 00:00:00'), dayjs('2026-12-10 23:59:59')],
  sortBy: 'time_desc',
  infoStatus: 'pending',
  sentimentLevel: undefined,
  sentimentType: undefined,
  specialTask: undefined,
  responsibilityArea: undefined,
  source: undefined,
  code: '',
};

const PlaceholderVideoGraphic: React.FC = () => (
  <svg
    viewBox="0 0 96 65"
    width="100%"
    height="100%"
    aria-hidden="true"
    style={{ display: 'block' }}
  >
    <defs>
      <linearGradient id="mwThumbBg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#d4dde8" />
        <stop offset="100%" stopColor="#9aa7b8" />
      </linearGradient>
    </defs>
    <rect width="96" height="65" fill="url(#mwThumbBg)" />
    {/* 极简人物剪影矢量背景，贴合截图占位风格 */}
    <ellipse cx="48" cy="59" rx="28" ry="6" fill="rgba(71, 85, 105, 0.22)" />
    <circle cx="44" cy="21" r="6" fill="rgba(71, 85, 105, 0.36)" />
    <path
      d="M35 30 C35 26, 53 26, 53 30 L51 52 L46 52 L44 41 L42 52 L37 52 Z"
      fill="rgba(71, 85, 105, 0.34)"
    />
    <circle cx="62" cy="25" r="5" fill="rgba(51, 65, 85, 0.3)" />
    <path
      d="M55 33 C55 29, 69 29, 69 33 L67 53 L57 53 Z"
      fill="rgba(51, 65, 85, 0.28)"
    />
    {/* 顶部轻微文字占位 */}
    <rect x="33" y="5" width="30" height="5" rx="2" fill="rgba(255, 255, 255, 0.45)" />
  </svg>
);

const MonitorWarning: React.FC<MonitorWarningProps> = ({ onManualReport }) => {
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [filterCollapsed, setFilterCollapsed] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'detail' | 'analysis' | 'simple'>('analysis');
  const [activeTab, setActiveTab] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 5;

  // 弹窗与交互状态
  const [aiModalOpen, setAiModalOpen] = useState<boolean>(false);
  const [activeArticle, setActiveArticle] = useState<MonitorArticleItem | null>(null);
  const [detailArticle, setDetailArticle] = useState<MonitorArticleItem | null>(null);
  const [thumbOffsetMap, setThumbOffsetMap] = useState<Record<string, number>>({});

  const allArticles = useMemo(
    () => [...monitorArticlesData, ...monitorExtraPageArticles],
    []
  );

  const hasCustomFilter = useMemo(() => {
    return Boolean(
      appliedFilters.contentSearch.trim() ||
        appliedFilters.reportArea ||
        appliedFilters.sentimentLevel ||
        appliedFilters.sentimentType ||
        appliedFilters.specialTask ||
        appliedFilters.responsibilityArea ||
        appliedFilters.source ||
        appliedFilters.code.trim() ||
        appliedFilters.infoStatus !== 'pending' ||
        activeTab !== 'all'
    );
  }, [appliedFilters, activeTab]);

  const filteredList = useMemo(() => {
    let list = [...allArticles];

    if (activeTab !== 'all') {
      list = list.filter((item) => item.category === activeTab);
    }

    if (appliedFilters.contentSearch.trim()) {
      const kw = appliedFilters.contentSearch.trim().toLowerCase();
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(kw) ||
          item.author.toLowerCase().includes(kw) ||
          item.aiSummary.toLowerCase().includes(kw) ||
          item.postId.includes(kw)
      );
    }

    if (appliedFilters.reportArea) {
      list = list.filter((item) =>
        item.location.includes(appliedFilters.reportArea!.replace(/[区县]$/, ''))
      );
    }

    if (appliedFilters.responsibilityArea) {
      list = list.filter((item) =>
        item.location.includes(appliedFilters.responsibilityArea!.replace(/[区县]$/, ''))
      );
    }

    if (appliedFilters.infoStatus !== 'all') {
      list = list.filter((item) => item.status === appliedFilters.infoStatus);
    }

    if (appliedFilters.sentimentLevel) {
      const targetLevel = Number(appliedFilters.sentimentLevel);
      list = list.filter((item) => Math.round(item.rating) === targetLevel);
    }

    if (appliedFilters.sentimentType) {
      list = list.filter((item) =>
        item.aiTags.some((t) => t.includes(appliedFilters.sentimentType!))
      );
    }

    if (appliedFilters.source) {
      list = list.filter((item) => item.platform === appliedFilters.source);
    }

    if (appliedFilters.code.trim()) {
      const codeKw = appliedFilters.code.trim();
      list = list.filter((item) => item.postId.includes(codeKw));
    }

    if (appliedFilters.sortBy === 'index_desc') {
      list.sort((a, b) => b.sentimentIndex - a.sentimentIndex);
    } else if (appliedFilters.sortBy === 'rating_desc') {
      list.sort((a, b) => b.rating - a.rating);
    } else {
      list.sort((a, b) => a.seq - b.seq);
    }

    return list;
  }, [allArticles, activeTab, appliedFilters]);

  const displayedTotal = hasCustomFilter ? filteredList.length : 74;

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredList.slice(start, start + pageSize);
  }, [filteredList, currentPage]);

  const handleQuery = () => {
    setAppliedFilters({ ...filters });
    setCurrentPage(1);
  };

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setAppliedFilters(DEFAULT_FILTERS);
    setActiveTab('all');
    setCurrentPage(1);
    message.success('已重置筛选条件');
  };

  const handleOpenAiModal = (article: MonitorArticleItem) => {
    setActiveArticle(article);
    setAiModalOpen(true);
  };

  const handleCopyText = (text: string, label = '信息') => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    message.success(`已复制${label}`);
  };

  const getIndexLevelClass = (score: number) => {
    if (score >= 80) return 'high';
    if (score >= 40) return 'medium';
    return 'low';
  };

  const handleShiftThumb = (articleId: string, total: number, delta: number) => {
    setThumbOffsetMap((prev) => {
      const cur = prev[articleId] || 0;
      const next = (cur + delta + total) % total;
      return { ...prev, [articleId]: next };
    });
  };

  const renderArticleCard = (item: MonitorArticleItem) => {
    const indexLevel = getIndexLevelClass(item.sentimentIndex);
    const offset = thumbOffsetMap[item.id] || 0;
    const orderedThumbs =
      item.thumbnails.length > 1 && offset > 0
        ? [...item.thumbnails.slice(offset), ...item.thumbnails.slice(0, offset)]
        : item.thumbnails;

    const copyMenuItems = [
      {
        key: 'title',
        label: '复制标题',
        onClick: () => handleCopyText(item.title, '标题'),
      },
      {
        key: 'summary',
        label: '复制AI摘要与研判',
        onClick: () => handleCopyText(`${item.aiSummary}\n${item.aiAnalysis}`, 'AI摘要与研判'),
      },
      {
        key: 'all',
        label: '复制完整信息',
        onClick: () =>
          handleCopyText(
            `标题：${item.title}\n作者：${item.author}\nID：${item.postId}\n平台：${item.platform}\n时间：${item.time}`,
            '完整信息'
          ),
      },
    ];

    return (
      <div key={item.id} className="mw-article-item">
        {/* 标题行 */}
        <div className="mw-article-title-row">
          <div className="mw-article-title-left">
            <span className="mw-article-seq">{item.seq}</span>
            <h4
              className="mw-article-title"
              title={item.title}
              onClick={() => handleOpenAiModal(item)}
            >
              {item.title}
            </h4>
            <span className={`mw-sens-pill ${item.isHot ? 'hot' : 'non-hot'}`}>
              <span className="mw-ai-sparkle-badge">AI</span>
              <span>{item.isHot ? '热敏' : '非热敏'}</span>
            </span>
            {item.extraBadge && (
              <span className="mw-extra-pill">{item.extraBadge}</span>
            )}
          </div>
          <div className="mw-rating-wrap">
            {renderStarsRow(item.rating)}
            <span className="mw-rating-text">{item.ratingText}</span>
          </div>
        </div>

        {/* 元信息行 */}
        <div className="mw-article-meta-row">
          <div className="mw-meta-left">
            <span className="mw-author-wrap">
              <span
                className={`mw-author-avatar ${
                  item.authorAvatarType === 'gray-user' ? 'gray-user' : ''
                }`}
                style={
                  item.authorAvatarColor
                    ? { background: item.authorAvatarColor }
                    : undefined
                }
              >
                {item.authorAvatarType === 'gray-user' ? (
                  <UserOutlined style={{ fontSize: 10 }} />
                ) : (
                  item.authorAvatarText || item.author.charAt(0)
                )}
              </span>
              <span>{item.author}</span>
            </span>

            <span className="mw-meta-chip">ID {item.postId}</span>

            {item.fansCount !== undefined && (
              <span className="mw-meta-chip">
                <UserOutlined style={{ fontSize: 11 }} />
                <span>{item.fansCount}</span>
              </span>
            )}

            <span className="mw-meta-chip">
              <EnvironmentOutlined style={{ fontSize: 11 }} />
              <span>{item.location}</span>
            </span>

            <span className="mw-meta-chip">
              {renderPlatformBadge(item.platform)}
              <span>{item.platform}</span>
            </span>

            <span className="mw-meta-chip">
              <ClockCircleOutlined style={{ fontSize: 11 }} />
              <span>{item.time}</span>
            </span>
          </div>

          {item.stats && (
            <div className="mw-meta-stats">
              {item.stats.heat !== undefined && (
                <span className="mw-stat-item">
                  <LineChartOutlined />
                  <span>{item.stats.heat}</span>
                </span>
              )}
              {item.stats.view !== undefined && (
                <span className="mw-stat-item">
                  <EyeOutlined />
                  <span>{item.stats.view}</span>
                </span>
              )}
              {item.stats.comment !== undefined && (
                <span className="mw-stat-item">
                  <CommentOutlined />
                  <span>{item.stats.comment}</span>
                </span>
              )}
              {item.stats.like !== undefined && (
                <span className="mw-stat-item">
                  <LikeOutlined />
                  <span>{item.stats.like}</span>
                </span>
              )}
              {item.stats.star !== undefined && (
                <span className="mw-stat-item">
                  <StarOutlined />
                  <span>{item.stats.star}</span>
                </span>
              )}
            </div>
          )}
        </div>

        {/* AI 摘要 & 研判 + 缩略图 + 舆情指数（简要视图时折叠 AI 栏） */}
        {viewMode !== 'simple' && (
          <div className="mw-analysis-row">
            <div className="mw-ai-bars">
              <div className={`mw-ai-line ${viewMode === 'detail' ? 'expanded' : ''}`}>
                <span className="mw-ai-pill-tag summary">
                  <span className="mw-ai-pill-circle">AI</span>
                  <span>摘要</span>
                </span>
                <div
                  className={`mw-ai-text ${viewMode === 'analysis' ? 'single-line' : ''}`}
                  title={item.aiSummary}
                >
                  {item.aiSummary}
                </div>
              </div>

              <div className={`mw-ai-line ${viewMode === 'detail' ? 'expanded' : ''}`}>
                <span className="mw-ai-pill-tag analysis">
                  <span className="mw-ai-pill-circle">AI</span>
                  <span>研判</span>
                </span>
                <div
                  className={`mw-ai-text ${viewMode === 'analysis' ? 'single-line' : ''}`}
                  title={item.aiAnalysis}
                >
                  {item.aiAnalysis}
                </div>
              </div>
            </div>

            <div className="mw-right-media-group">
              {orderedThumbs.length > 0 && (
                <div className="mw-thumbs-carousel">
                  {item.hasCarouselArrows && (
                    <button
                      type="button"
                      className="mw-carousel-arrow"
                      aria-label="上一张"
                      onClick={() => handleShiftThumb(item.id, item.thumbnails.length, -1)}
                    >
                      <LeftOutlined />
                    </button>
                  )}
                  <div className="mw-thumbs-track">
                    {orderedThumbs.map((thumb, idx) => (
                      <div
                        key={idx}
                        className="mw-video-thumb"
                        onClick={() => handleOpenAiModal(item)}
                      >
                        {thumb.type === 'photo' && thumb.src ? (
                          <img src={thumb.src} alt={thumb.label || '视频画面'} />
                        ) : (
                          <PlaceholderVideoGraphic />
                        )}
                        <span className="mw-thumb-play">
                          <PlayCircleOutlined />
                        </span>
                      </div>
                    ))}
                  </div>
                  {item.hasCarouselArrows && (
                    <button
                      type="button"
                      className="mw-carousel-arrow"
                      aria-label="下一张"
                      onClick={() => handleShiftThumb(item.id, item.thumbnails.length, 1)}
                    >
                      <RightOutlined />
                    </button>
                  )}
                </div>
              )}

              <div className={`mw-index-box ${indexLevel}`}>
                <span className="mw-index-value">{item.sentimentIndex.toFixed(2)}</span>
                <span className="mw-index-label">舆情指数</span>
              </div>
            </div>
          </div>
        )}

        {/* 底部标签与动作栏 */}
        <div className="mw-article-footer">
          <div className="mw-footer-tags">
            {item.similarCount > 0 && (
              <span
                className="mw-tag-similar"
                onClick={() => handleOpenAiModal(item)}
              >
                相似信息 {item.similarCount}
              </span>
            )}
            <span className="mw-tag-source">数据来源：{item.dataSource}</span>
            {item.aiTags.map((tag) => (
              <span key={tag} className="mw-tag-ai-pill">
                <span className="mw-ai-sparkle-badge">AI</span>
                <span>{tag}</span>
              </span>
            ))}
            {item.notUploadedVideo && (
              <span className="mw-tag-no-video">未上传视频</span>
            )}
          </div>

          <div className="mw-footer-actions">
            <button
              type="button"
              className="mw-link-action"
              onClick={() =>
                message.success(`已发起全网一键搜索：${item.title.slice(0, 18)}...`)
              }
            >
              一键搜索
            </button>
            <Dropdown menu={{ items: copyMenuItems }} trigger={['click']}>
              <button type="button" className="mw-link-action">
                <span>复制信息</span>
                <DownOutlined style={{ fontSize: 10 }} />
              </button>
            </Dropdown>
            <button
              type="button"
              className="mw-btn-detail"
              onClick={() => setDetailArticle(item)}
            >
              信息详情
            </button>
            <button
              type="button"
              className="mw-btn-ai-judge"
              onClick={() => handleOpenAiModal(item)}
            >
              <span className="mw-ai-square-badge orange">AI</span>
              <span>辅助研判</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="mw-page">
      {/* 顶部筛选卡片 */}
      <div className="mw-filter-card">
        <div className="mw-filter-row">
          <div className="mw-filter-item">
            <span className="mw-filter-label">内容搜索</span>
            <Input
              placeholder="可输入标题/正文/账号"
              className="mw-input-search"
              value={filters.contentSearch}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, contentSearch: e.target.value }))
              }
              allowClear
            />
          </div>

          <div className="mw-filter-item">
            <span className="mw-filter-label">上报区县</span>
            <Select
              placeholder="请选择"
              className="mw-select-area"
              value={filters.reportArea}
              onChange={(val) =>
                setFilters((prev) => ({ ...prev, reportArea: val }))
              }
              allowClear
              options={MONITOR_AREA_OPTIONS}
            />
          </div>

          <div className="mw-filter-item">
            <span className="mw-filter-label">发布时间</span>
            <RangePicker
              showTime
              format="YYYY-MM-DD HH:mm:ss"
              className="mw-range-picker"
              value={filters.timeRange as any}
              onChange={(val) =>
                setFilters((prev) => ({ ...prev, timeRange: val as any }))
              }
            />
          </div>

          <div className="mw-filter-item">
            <span className="mw-filter-label">排序</span>
            <Select
              className="mw-select-sort"
              value={filters.sortBy}
              onChange={(val) => setFilters((prev) => ({ ...prev, sortBy: val }))}
              options={[
                { label: '发布时间降序', value: 'time_desc' },
                { label: '舆情指数降序', value: 'index_desc' },
                { label: '预警星级降序', value: 'rating_desc' },
              ]}
            />
          </div>

          <div className="mw-filter-item">
            <span className="mw-filter-label">信息状态</span>
            <Select
              className="mw-select-status"
              value={filters.infoStatus}
              onChange={(val) =>
                setFilters((prev) => ({ ...prev, infoStatus: val }))
              }
              options={[
                { label: '未处置', value: 'pending' },
                { label: '处理中', value: 'processing' },
                { label: '已处置', value: 'completed' },
                { label: '全部状态', value: 'all' },
              ]}
            />
          </div>

          <div className="mw-filter-item">
            <span className="mw-filter-label">舆情等级</span>
            <Select
              placeholder="请选择"
              className="mw-select-level"
              value={filters.sentimentLevel}
              onChange={(val) =>
                setFilters((prev) => ({ ...prev, sentimentLevel: val }))
              }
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

          <div className="mw-filter-item">
            <span className="mw-filter-label">舆情类型</span>
            <Select
              placeholder="请选择"
              className="mw-select-type"
              value={filters.sentimentType}
              onChange={(val) =>
                setFilters((prev) => ({ ...prev, sentimentType: val }))
              }
              allowClear
              options={[
                { label: '维权类', value: '维权类' },
                { label: '突发案事件', value: '突发案事件' },
                { label: '群体性事件', value: '群体性事件' },
                { label: '违法犯罪线索', value: '违法犯罪线索' },
                { label: '其他', value: '其他' },
              ]}
            />
          </div>

          <div className="mw-filter-item">
            <span className="mw-filter-label">专项任务</span>
            <Select
              placeholder="请选择"
              className="mw-select-task"
              value={filters.specialTask}
              onChange={(val) =>
                setFilters((prev) => ({ ...prev, specialTask: val }))
              }
              allowClear
              options={[
                { label: '劳资维权专项', value: 'labor' },
                { label: '安全生产巡查', value: 'safety' },
                { label: '重点民生保障', value: 'livelihood' },
              ]}
            />
          </div>
        </div>

        {/* 第二行筛选区（支持收起/展开） */}
        {!filterCollapsed ? (
          <div className="mw-filter-row">
            <div className="mw-filter-item">
              <span className="mw-filter-label">责任属地</span>
              <Select
                placeholder="请选择"
                className="mw-select-resp"
                value={filters.responsibilityArea}
                onChange={(val) =>
                  setFilters((prev) => ({ ...prev, responsibilityArea: val }))
                }
                allowClear
                options={MONITOR_AREA_OPTIONS}
              />
            </div>

            <div className="mw-filter-item">
              <span className="mw-filter-label">信源</span>
              <Select
                placeholder="请选择"
                className="mw-select-source"
                value={filters.source}
                onChange={(val) =>
                  setFilters((prev) => ({ ...prev, source: val }))
                }
                allowClear
                options={[
                  { label: '快手app', value: '快手app' },
                  { label: '抖音app', value: '抖音app' },
                  { label: '懂车帝', value: '懂车帝' },
                  { label: '今日头条', value: '今日头条' },
                ]}
              />
            </div>

            <div className="mw-filter-item">
              <span className="mw-filter-label">编号</span>
              <Input
                placeholder="请输入编号"
                className="mw-input-code"
                value={filters.code}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, code: e.target.value }))
                }
                allowClear
              />
            </div>

            <div className="mw-filter-actions">
              <div className="mw-view-group">
                <button
                  type="button"
                  className={`mw-view-btn ${viewMode === 'detail' ? 'active' : ''}`}
                  onClick={() => setViewMode('detail')}
                >
                  详细视图
                </button>
                <button
                  type="button"
                  className={`mw-view-btn ${viewMode === 'analysis' ? 'active' : ''}`}
                  onClick={() => setViewMode('analysis')}
                >
                  研判视图
                </button>
                <button
                  type="button"
                  className={`mw-view-btn ${viewMode === 'simple' ? 'active' : ''}`}
                  onClick={() => setViewMode('simple')}
                >
                  简要视图
                </button>
              </div>

              <Button className="mw-btn-reset" onClick={handleReset}>
                重置
              </Button>
              <Button type="primary" className="mw-btn-query" onClick={handleQuery}>
                查询
              </Button>
              <button
                type="button"
                className="mw-toggle-collapse"
                onClick={() => setFilterCollapsed(true)}
              >
                <span>收起</span>
                <UpOutlined style={{ fontSize: 10 }} />
              </button>
            </div>
          </div>
        ) : (
          <div className="mw-filter-row" style={{ justifyContent: 'flex-end' }}>
            <div className="mw-filter-actions">
              <div className="mw-view-group">
                <button
                  type="button"
                  className={`mw-view-btn ${viewMode === 'detail' ? 'active' : ''}`}
                  onClick={() => setViewMode('detail')}
                >
                  详细视图
                </button>
                <button
                  type="button"
                  className={`mw-view-btn ${viewMode === 'analysis' ? 'active' : ''}`}
                  onClick={() => setViewMode('analysis')}
                >
                  研判视图
                </button>
                <button
                  type="button"
                  className={`mw-view-btn ${viewMode === 'simple' ? 'active' : ''}`}
                  onClick={() => setViewMode('simple')}
                >
                  简要视图
                </button>
              </div>

              <Button className="mw-btn-reset" onClick={handleReset}>
                重置
              </Button>
              <Button type="primary" className="mw-btn-query" onClick={handleQuery}>
                查询
              </Button>
              <button
                type="button"
                className="mw-toggle-collapse"
                onClick={() => setFilterCollapsed(false)}
              >
                <span>展开</span>
                <DownOutlined style={{ fontSize: 10 }} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 主分类Tab与文章列表白卡 */}
      <div className="mw-main-card">
        <div className="mw-tabs-header">
          <div className="mw-tabs-list">
            {MONITOR_CATEGORY_TABS.map((tab) => (
              <div
                key={tab.key}
                className={`mw-tab-item ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab(tab.key);
                  setCurrentPage(1);
                }}
              >
                {tab.hasAiBadge && <span className="mw-ai-square-badge">AI</span>}
                <span>{tab.label}</span>
              </div>
            ))}
          </div>

          <Button
            type="primary"
            className="mw-manual-report-btn"
            onClick={() => {
              if (onManualReport) {
                onManualReport();
              } else {
                message.info('正在前往手工上报');
              }
            }}
          >
            手工上报
          </Button>
        </div>

        <div className="mw-article-list">
          {pageItems.length > 0 ? (
            pageItems.map(renderArticleCard)
          ) : (
            <div style={{ padding: '48px 0' }}>
              <Empty description="暂无符合条件的监测预警信息" />
            </div>
          )}
        </div>
      </div>

      {/* 底部分页栏 */}
      <div className="mw-footer-bar">
        <Button
          type="primary"
          className="mw-export-btn"
          onClick={() => message.success(`正在导出当前 ${displayedTotal} 条监测预警数据...`)}
        >
          导出数据
        </Button>

        <div className="mw-pagination-right">
          <span>共 {displayedTotal} 条</span>
          <Pagination
            size="small"
            current={currentPage}
            pageSize={pageSize}
            total={displayedTotal}
            onChange={(page) => setCurrentPage(page)}
            showSizeChanger={false}
            showQuickJumper
          />
        </div>
      </div>

      {/* 具体文章 AI 辅助研判弹窗 */}
      <MonitorAIAnalysisModal
        open={aiModalOpen}
        article={activeArticle}
        onClose={() => setAiModalOpen(false)}
      />

      {/* 信息详情快捷预览弹窗 */}
      <Modal
        title="信息详情"
        open={Boolean(detailArticle)}
        onCancel={() => setDetailArticle(null)}
        footer={[
          <Button key="close" onClick={() => setDetailArticle(null)}>
            关闭
          </Button>,
          <Button
            key="judge"
            type="primary"
            onClick={() => {
              if (detailArticle) {
                const target = detailArticle;
                setDetailArticle(null);
                handleOpenAiModal(target);
              }
            }}
          >
            进入 AI 辅助研判
          </Button>,
        ]}
        width={680}
      >
        {detailArticle && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 13 }}>
            <div style={{ fontWeight: 600, fontSize: 15, color: '#111827' }}>
              {detailArticle.title}
            </div>
            <div style={{ color: '#6b7280', fontSize: 12 }}>
              作者：{detailArticle.author} ｜ ID：{detailArticle.postId} ｜ 属地：
              {detailArticle.location} ｜ 平台：{detailArticle.platform} ｜ 发布时间：
              {detailArticle.time}
            </div>
            <div style={{ background: '#f4f7fc', padding: 10, borderRadius: 4 }}>
              <strong>AI 摘要：</strong>
              {detailArticle.aiSummary}
            </div>
            <div style={{ background: '#fffaf0', padding: 10, borderRadius: 4 }}>
              <strong>AI 研判：</strong>
              {detailArticle.aiAnalysis}
            </div>
            <div style={{ color: '#374151', fontSize: 12 }}>
              <strong>封面识别：</strong>
              {detailArticle.coverOcrText}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MonitorWarning;
