import React from 'react';
import { Button, Empty, Popconfirm, Tag } from 'antd';
import {
  Activity,
  Edit3,
  FileText,
  Globe,
  Link2,
  ShieldAlert,
  Sparkles,
  Unlink,
  Video,
} from 'lucide-react';
import { DEPT_LABEL_MAP } from '../../mock-data';
import { useAppStore } from '../../store';
import { SceneThumbnailCell } from '../SceneMediaPreview';
import { IntranetAlertCard } from '../overview/IntranetAlertCard';

export const Stage1EventDetail: React.FC<{ onEdit: () => void }> = ({ onEdit }) => {
  const {
    networkEnv,
    activeEvent,
    getLinkedAlertByEvent,
    openBindEventToAlertModal,
    unbindAlertFromEvent,
  } = useAppStore();
  if (!activeEvent) return null;

  const isPolice = networkEnv === 'police';
  const linkedAlert = getLinkedAlertByEvent(activeEvent);

  const infoItems = [
    { label: '事件标题', value: activeEvent.title, full: true },
    { label: '舆情类型', value: activeEvent.opinionType.join(' / ') || activeEvent.opinionTypeLabel },
    { label: '主责属地', value: DEPT_LABEL_MAP[activeEvent.dutyArea] || activeEvent.dutyArea },
    { label: '风险等级', value: `${activeEvent.riskLevel}预警` },
    { label: '上报人 / 派单源', value: activeEvent.reporter },
    { label: '上报 / 开启时间', value: activeEvent.reportTime },
    { label: '发生时间', value: activeEvent.occurTime },
    { label: '发生地址', value: activeEvent.address, full: true },
  ];

  return (
    <div className="space-y-4">
      {/* 事件基本信息卡 */}
      <section className="bg-white rounded-lg border border-[#EAECEF] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#F0F0F0]">
          <div className="flex items-center gap-2 flex-wrap">
            <FileText className="w-4 h-4 text-[#075EFF]" />
            <span className="text-[15px] font-bold text-[#222]">事件基本信息</span>
            <Tag color={activeEvent.sourceType === 'APP' ? 'blue' : 'default'} className="!m-0">
              {activeEvent.sourceType === 'APP' ? '手机App上报' : '互联网手动建单'}
            </Tag>
            <Tag
              color="cyan"
              className="!m-0 !inline-flex !items-center gap-1 whitespace-nowrap"
            >
              <Globe className="w-3 h-3 shrink-0" />
              <span>
                {isPolice
                  ? `互联网单向回传 · ${activeEvent.syncedToPoliceAt}`
                  : `已同步至公安网 · ${activeEvent.syncedToPoliceAt}`}
              </span>
            </Tag>
          </div>
          {!isPolice && (
            <Button size="small" icon={<Edit3 className="w-3.5 h-3.5" />} onClick={onEdit}>
              编辑协同与布控配置
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[13.5px]">
          {infoItems.map((cell) => (
            <div
              key={cell.label}
              className={`p-3 rounded-md bg-[#F9FAFB] border border-[#F0F0F0] ${
                cell.full ? 'md:col-span-2' : ''
              }`}
            >
              <div className="text-[12px] text-[#777] mb-1">{cell.label}</div>
              <div className="text-[#222] font-medium">{cell.value || '--'}</div>
            </div>
          ))}

          <div className="p-3 rounded-md bg-[#F9FAFB] border border-[#F0F0F0] md:col-span-2">
            <div className="text-[12px] text-[#777] mb-1.5">可见 / 协同部门</div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {activeEvent.visibleDeptCodes.map((code) => (
                <Tag key={code} color="blue" className="!m-0">
                  {DEPT_LABEL_MAP[code] || code}
                </Tag>
              ))}
            </div>
          </div>

          <div className="p-3 rounded-md bg-[#F9FAFB] border border-[#F0F0F0] md:col-span-2">
            <div className="text-[12px] text-[#777] mb-1">事件概述</div>
            <div className="text-[#333] leading-relaxed whitespace-pre-line">
              {activeEvent.summary}
            </div>
          </div>
        </div>
      </section>

      {/* 公安网端专属：1:1 关联内网警情与舆情布控闭环概况 */}
      {isPolice && (
        <section className="bg-white rounded-lg border border-[#EAECEF] p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#F0F0F0] flex-wrap">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#075EFF]" />
              <span className="text-[15px] font-bold text-[#222]">
                关联警情
              </span>
              {linkedAlert ? (
                <Tag color="success" className="!m-0">
                  已绑定 · {activeEvent.linkedBy || '--'} 于 {activeEvent.linkedAt || '--'}
                </Tag>
              ) : (
                <Tag color="warning" className="!m-0">
                  暂未绑定内网警情
                </Tag>
              )}
            </div>

            {linkedAlert ? (
              <Popconfirm
                title="确认取消关联？"
                description="如绑错警情，取消关联后可重新选择正确警情"
                okText="确认"
                cancelText="取消"
                onConfirm={() => unbindAlertFromEvent(linkedAlert.ZLDBH, activeEvent.id)}
              >
                <Button size="small" danger icon={<Unlink className="w-3.5 h-3.5" />}>
                  取消关联
                </Button>
              </Popconfirm>
            ) : (
              <Button
                type="primary"
                size="small"
                icon={<Link2 className="w-3.5 h-3.5" />}
                onClick={() => openBindEventToAlertModal(activeEvent.id)}
              >
                关联警情
              </Button>
            )}
          </div>

          {linkedAlert ? (
            <div className="space-y-3">
              {/* 对应舆情布控情况闭环概况条 */}
              <div className="p-3.5 rounded-lg bg-[#F5F8FF] border border-[#D8E2FF] space-y-2">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[13px] font-bold text-[#1E3A8A] inline-flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-[#075EFF]" />
                    警情对应的互联网舆情布控概况（已同步回传）
                  </span>
                  <span className="text-[12px] text-[#555]">
                    全网传播量：
                    <strong className="text-[#075EFF] mx-1">
                      {activeEvent.volume.toLocaleString()}
                    </strong>
                    · 态势：<strong>{activeEvent.trend}</strong> · 处置链接{' '}
                    <strong>{activeEvent.onlineDisposals.length}</strong> 条 · 阶段报告{' '}
                    <strong>{activeEvent.stageReports.length}</strong> 份
                  </span>
                </div>
                <div className="text-[12.5px] text-[#333] bg-white/85 px-3 py-1.5 rounded border border-[#E0EAFF]">
                  <span className="text-[#666]">布控关键词：</span>
                  <code className="font-mono text-[#075EFF]">{activeEvent.networkConfig.keywords}</code>
                </div>
              </div>

              <IntranetAlertCard
                alert={linkedAlert}
                linkedEventTitle={activeEvent.title}
              />
            </div>
          ) : (
            <div className="p-5 rounded-lg bg-[#FAFBFF] border border-[#E2E8F0] space-y-1">
              <div className="text-[13.5px] font-semibold text-[#222]">
                尚未关联内网指挥中心警情
              </div>
              <div className="text-[12.5px] text-[#666]">
                本事件由互联网端手动建单后单向回传至公安网。若对应专网已接收到报警派单，请点击右上角「关联警情」按钮手动绑定，实现「警情接报 → 舆情布控 → 处置复盘」闭环。
              </div>
            </div>
          )}
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 现场视频与图片 */}
        <section className="bg-white rounded-lg border border-[#EAECEF] p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#F0F0F0]">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-[#075EFF]" />
              <span className="text-[15px] font-bold text-[#222]">现场视频与图片</span>
            </div>
            <span className="text-[12px] text-[#666]">
              共 {activeEvent.sceneFiles.length} 个文件
            </span>
          </div>
          {activeEvent.sceneFiles.length > 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {activeEvent.sceneFiles.map((f) => (
                <div key={f.id} className="space-y-1">
                  <SceneThumbnailCell files={[f]} />
                  <div className="text-[12px] text-[#444] truncate">{f.name}</div>
                </div>
              ))}
            </div>
          ) : (
            <Empty description="暂无现场视频或图片附件" />
          )}
        </section>

        {/* 视频解读 / AI 研判报告 */}
        <section className="bg-white rounded-lg border border-[#EAECEF] p-5 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-[#F0F0F0]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#075EFF]" />
              <span className="text-[15px] font-bold text-[#222]">AI 研判与解读报告</span>
            </div>
            <Tag color="orange" className="!m-0">
              AI 建议：{activeEvent.aiJudgement.riskLevelSuggestion}
            </Tag>
          </div>

          <div className="space-y-2.5 text-[13px]">
            {activeEvent.aiJudgement.sceneDescription && (
              <div className="p-2.5 rounded bg-[#F5F8FF] border border-[#E0EAFF]">
                <div className="text-[12px] font-semibold text-[#075EFF] mb-0.5">
                  场景描述
                </div>
                <div className="text-[#333] leading-relaxed">
                  {activeEvent.aiJudgement.sceneDescription}
                </div>
              </div>
            )}
            <div className="p-2.5 rounded bg-[#F9FAFB] border border-[#EEEEEE]">
              <div className="text-[12px] font-semibold text-[#222] mb-0.5">
                风险评估
              </div>
              <div className="text-[#444] leading-relaxed">
                {activeEvent.aiJudgement.summary}
              </div>
            </div>
            <div className="p-2.5 rounded bg-[#F9FAFB] border border-[#EEEEEE]">
              <div className="text-[12px] font-semibold text-[#222] mb-1">
                关键观察
              </div>
              <ul className="list-disc pl-4 space-y-1 text-[#444]">
                {activeEvent.aiJudgement.keyObservations.map((k, idx) => (
                  <li key={idx}>{k}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </div>

      {/* 审批记录 */}
      <section className="bg-white rounded-lg border border-[#EAECEF] p-5 space-y-3">
        <div className="text-[15px] font-bold text-[#222] pb-2 border-b border-[#F0F0F0]">
          审批流转记录
        </div>
        {activeEvent.auditLogs.length > 0 ? (
          <div className="space-y-2.5">
            {activeEvent.auditLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-lg bg-[#F9FAFB] border border-[#EEEEEE] space-y-1.5 text-[13px]"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <Tag color={log.status === 'APPROVED' ? 'success' : 'error'} className="!m-0">
                      {log.status === 'APPROVED' ? '审批通过' : '已驳回'}
                    </Tag>
                    <span className="font-semibold text-[#222]">
                      上报单位：{log.reportDept}（{log.reporter}）
                    </span>
                  </div>
                  <span className="text-[12px] text-[#666]">
                    审批人：{log.auditor} · {log.auditTime}
                  </span>
                </div>
                <div className="text-[#444]">审批意见：{log.comment}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-[13px] text-[#888] py-2">
            暂无审批流转记录
          </div>
        )}
      </section>
    </div>
  );
};
