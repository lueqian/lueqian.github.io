import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  KeyRound,
  Send,
  Terminal,
  X,
} from 'lucide-react';
import { CLIENT_RATING_MAPPING_TIPS } from '../data/mockData';
import {
  buildApiResultResponse,
  CLIENT_FIXED_RATING_REASON,
  formatNowDateTime,
  OpinionRecord,
  RISK_LEVEL_TO_FLAG,
  RiskLevelText,
} from '../types';

export interface SimulatePushPayload {
  envPrefix: 'prod-' | 'test-';
  title: string;
  content: string;
  url: string;
  type: string;
  hasVideo: boolean;
  imageCount: number;
}

interface ApiSimulatorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  records: OpinionRecord[];
  onlineVersion: string;
  onlineModelName: string;
  onSimulatePush: (payload: SimulatePushPayload) => OpinionRecord;
  onSimulateRating: (sourceGuid: string, level: RiskLevelText) => void;
}

export const ApiSimulatorDrawer: React.FC<ApiSimulatorDrawerProps> = ({
  isOpen,
  onClose,
  records,
  onlineVersion,
  onlineModelName,
  onSimulatePush,
  onSimulateRating,
}) => {
  const [apiTab, setApiTab] = useState<'push' | 'rating' | 'result'>('push');
  const [token, setToken] = useState('e0f1c2d3-9a8b-4c7d-yq-text-satoken');
  const [tokenTime, setTokenTime] = useState('2026-12-25 09:00:00');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // 上报表单
  const [envPrefix, setEnvPrefix] = useState<'prod-' | 'test-'>('test-');
  const [title, setTitle] = useState(
    '【模拟联调】某路段突发轿车与货车碰撞并冒浓烟',
  );
  const [content, setContent] = useState(
    '接群众反映，上午九点半东环高架匝道发生交通事故，现场有黑烟冒出且交通缓行。',
  );
  const [url, setUrl] = useState('https://example.com/post/sim-demo');
  const [type, setType] = useState('交通事故');
  const [hasVideo, setHasVideo] = useState(true);
  const [imageCount, setImageCount] = useState(0);

  // 人工回传表单
  const [ratingGuid, setRatingGuid] = useState(
    () =>
      records.find((r) => r.humanRating === null)?.sourceGuid ??
      records[0]?.sourceGuid ??
      '',
  );
  const [ratingLevel, setRatingLevel] = useState<RiskLevelText>('高危');

  // 结果查询
  const [resultGuid, setResultGuid] = useState(
    () => records[0]?.sourceGuid ?? '',
  );

  const selectedResultRecord = useMemo(
    () => records.find((r) => r.sourceGuid === resultGuid) ?? records[0],
    [records, resultGuid],
  );

  if (!isOpen) return null;

  const handleRefreshToken = () => {
    const suffix = Math.random().toString(16).slice(2, 10);
    setToken(`e0f1c2d3-${suffix}-yq-text-satoken`);
    setTokenTime(formatNowDateTime());
  };

  const handleCopy = (key: string, text: string) => {
    void navigator.clipboard?.writeText(text);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1500);
  };

  const nextSourceGuid = `${envPrefix}20261225-${String(records.length + 1).padStart(3, '0')}`;

  const pushPreview = JSON.stringify(
    {
      source_guid: nextSourceGuid,
      report_time: formatNowDateTime(),
      title,
      content,
      url,
      type,
      file_videos: hasVideo ? ['demo_video.mp4'] : [],
      file_images:
        imageCount > 0
          ? Array.from({ length: imageCount }, (_, i) => `img_${i + 1}.jpg`)
          : [],
    },
    null,
    2,
  );

  const ratingPreview = JSON.stringify(
    {
      sourceGuid: ratingGuid,
      level: ratingLevel,
      reason: CLIENT_FIXED_RATING_REASON,
    },
    null,
    2,
  );

  const resultPreview = selectedResultRecord
    ? JSON.stringify(buildApiResultResponse(selectedResultRecord), null, 2)
    : '{}';

  const handlePushSubmit = () => {
    const created = onSimulatePush({
      envPrefix,
      title,
      content,
      url,
      type,
      hasVideo,
      imageCount,
    });
    setRatingGuid(created.sourceGuid);
    setResultGuid(created.sourceGuid);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/25">
      <div className="flex h-full w-full max-w-2xl flex-col border-l border-[#E2E8F0] bg-white shadow-xl">
        {/* 标题 */}
        <header className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Terminal className="h-5 w-5 text-[#2563EB]" />
            <div>
              <h2 className="text-[18px] font-semibold text-[#1E293B]">
                模拟接口联调
              </h2>
              <p className="text-[13px] text-[#64748B]">
                按《AI分析对接规范（修订版）》模拟客户调用与回传
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭模拟接口联调"
            className="rounded-md border border-[#E2E8F0] p-2 text-[#64748B] hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* satoken 鉴权条 */}
        <div className="border-b border-[#E2E8F0] bg-[#F8FAFC] px-6 py-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[13px] text-[#334155]">
              <KeyRound className="h-4 w-4 text-emerald-600" />
              <span className="font-mono font-medium">
                POST /api/auth/get-token
              </span>
              <span className="text-[#64748B]">· 更新于 {tokenTime}</span>
            </div>
            <button
              type="button"
              onClick={handleRefreshToken}
              className="rounded-md border border-[#CBD5E1] bg-white px-2.5 py-1 text-[12px] font-medium text-[#334155] hover:bg-slate-50"
            >
              刷新令牌
            </button>
          </div>
          <div className="mt-1 truncate font-mono text-[12px] text-[#64748B]">
            请求头 satoken: {token}
          </div>
        </div>

        {/* 接口切换 Tab */}
        <div className="flex border-b border-[#E2E8F0] px-6">
          {[
            { id: 'push', label: '上报 /api/yq/push' },
            { id: 'rating', label: '人工回传 /api/yq/rating' },
            { id: 'result', label: '结果查询 /api/yq/result' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setApiTab(item.id as 'push' | 'rating' | 'result')}
              className={`border-b-2 px-3 py-3 text-[14px] font-medium transition ${
                apiTab === item.id
                  ? 'border-[#2563EB] text-[#2563EB]'
                  : 'border-transparent text-[#64748B] hover:text-[#1E293B]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* 主体内容 */}
        <div className="yq-scroll flex-1 overflow-y-auto p-6">
          {apiTab === 'push' && (
            <div className="space-y-5">
              <div className="rounded-md border border-blue-200 bg-[#EFF6FF] px-4 py-3 text-[13px] text-[#1E293B]">
                模拟推送将使用当前线上版本{' '}
                <span className="font-mono font-semibold">{onlineVersion}</span>{' '}
                · {onlineModelName} 实时生成文本研判结果。
              </div>

              <div className="grid grid-cols-12 gap-x-5 gap-y-4">
                <div className="col-span-12 sm:col-span-6">
                  <label className="yq-label">来源前缀</label>
                  <select
                    value={envPrefix}
                    onChange={(e) =>
                      setEnvPrefix(e.target.value as 'prod-' | 'test-')
                    }
                    className="yq-control text-[14px]"
                  >
                    <option value="test-">test-（联调测试）</option>
                    <option value="prod-">prod-（生产环境）</option>
                  </select>
                </div>

                <div className="col-span-12 sm:col-span-6">
                  <label className="yq-label">内容类型</label>
                  <input
                    type="text"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    placeholder="如：交通事故（可空）"
                    className="yq-control text-[14px]"
                  />
                </div>

                <div className="col-span-12">
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="yq-label !mb-0">标题</label>
                    <button
                      type="button"
                      onClick={() => {
                        setTitle('');
                        setContent('');
                        setHasVideo(true);
                        setType('');
                      }}
                      className="text-[13px] font-medium text-[#2563EB] hover:underline"
                    >
                      一键清空标题正文（模拟微信群纯视频件）
                    </button>
                  </div>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="可留空"
                    className="yq-control text-[14px]"
                  />
                </div>

                <div className="col-span-12">
                  <label className="yq-label">正文</label>
                  <textarea
                    rows={3}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="可留空"
                    className="yq-textarea text-[14px]"
                  />
                </div>

                <div className="col-span-12 sm:col-span-6">
                  <label className="yq-label">原文链接</label>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="可留空"
                    className="yq-control text-[14px]"
                  />
                </div>

                <div className="col-span-12 sm:col-span-6">
                  <label className="yq-label">附带图片数量</label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={imageCount}
                    onChange={(e) =>
                      setImageCount(
                        Math.max(0, Math.min(5, Number(e.target.value) || 0)),
                      )
                    }
                    className="yq-control text-[14px]"
                  />
                </div>

                <div className="col-span-12">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[14px] text-[#334155]">
                    <input
                      type="checkbox"
                      checked={hasVideo}
                      onChange={(e) => setHasVideo(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
                    />
                    附带视频文件（当前阶段仅记录状态，暂不解析）
                  </label>
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-[13px] text-[#64748B]">
                  <span>表单字段预览</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('push', pushPreview)}
                    className="inline-flex items-center gap-1 text-[#2563EB] hover:underline"
                  >
                    {copiedKey === 'push' ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> 已复制
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> 复制
                      </>
                    )}
                  </button>
                </div>
                <pre className="yq-scroll max-h-44 overflow-auto rounded-md bg-slate-900 p-4 font-mono text-[12px] text-slate-100">
                  {pushPreview}
                </pre>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handlePushSubmit}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-[#2563EB] px-5 text-[15px] font-medium text-white hover:bg-[#1D4ED8]"
                >
                  <Send className="h-4 w-4" />
                  发送模拟上报
                </button>
              </div>
            </div>
          )}

          {apiTab === 'rating' && (
            <div className="space-y-5">
              <div className="rounded-md border border-[#E2E8F0] bg-[#F8FAFC] p-4 text-[13px] text-[#475569]">
                <div className="font-medium text-[#1E293B]">
                  客户端动作映射口径（固定回传 reason = “总队人工研判”）
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {CLIENT_RATING_MAPPING_TIPS.map((tip) => (
                    <div key={tip.action}>
                      {tip.action} → <span className="font-medium">{tip.level}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="yq-label">选择目标记录</label>
                <select
                  value={ratingGuid}
                  onChange={(e) => setRatingGuid(e.target.value)}
                  className="yq-control text-[14px]"
                >
                  {records.map((rec) => (
                    <option key={rec.sourceGuid} value={rec.sourceGuid}>
                      {rec.sourceGuid} ·{' '}
                      {rec.humanRating
                        ? `已评${rec.humanRating.level}`
                        : '待回传'}{' '}
                      · {(rec.title || '无文本跳过件').slice(0, 22)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="yq-label">人工等级</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['低危', '中危', '高危'] as RiskLevelText[]).map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => setRatingLevel(lv)}
                      className={`h-10 rounded-md border text-[14px] font-medium transition ${
                        ratingLevel === lv
                          ? 'border-[#2563EB] bg-[#EFF6FF] text-[#2563EB]'
                          : 'border-[#CBD5E1] bg-white text-[#334155] hover:bg-slate-50'
                      }`}
                    >
                      {lv}（zdsjFlag={RISK_LEVEL_TO_FLAG[lv]}）
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-[13px] text-[#64748B]">
                  <span>请求体预览</span>
                  <button
                    type="button"
                    onClick={() => handleCopy('rating', ratingPreview)}
                    className="inline-flex items-center gap-1 text-[#2563EB] hover:underline"
                  >
                    {copiedKey === 'rating' ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> 已复制
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> 复制
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-auto rounded-md bg-slate-900 p-4 font-mono text-[12px] text-slate-100">
                  {ratingPreview}
                </pre>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!ratingGuid}
                  onClick={() => onSimulateRating(ratingGuid, ratingLevel)}
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-[#2563EB] px-5 text-[15px] font-medium text-white hover:bg-[#1D4ED8] disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  发送模拟回传
                </button>
              </div>
            </div>
          )}

          {apiTab === 'result' && (
            <div className="space-y-5">
              <div>
                <label className="yq-label">查询记录</label>
                <select
                  value={selectedResultRecord?.sourceGuid ?? ''}
                  onChange={(e) => setResultGuid(e.target.value)}
                  className="yq-control text-[14px]"
                >
                  {records.map((rec) => (
                    <option key={rec.sourceGuid} value={rec.sourceGuid}>
                      {rec.sourceGuid} · {rec.status} ·{' '}
                      {(rec.title || '无文本跳过件').slice(0, 26)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between text-[13px] text-[#64748B]">
                  <span className="font-mono">
                    GET /api/yq/result?source_guid=
                    {selectedResultRecord?.sourceGuid}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy('result', resultPreview)}
                    className="inline-flex items-center gap-1 text-[#2563EB] hover:underline"
                  >
                    {copiedKey === 'result' ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> 已复制
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> 复制
                      </>
                    )}
                  </button>
                </div>
                <pre className="yq-scroll max-h-[460px] overflow-auto rounded-md bg-slate-900 p-4 font-mono text-[12px] leading-relaxed text-slate-100">
                  {resultPreview}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
