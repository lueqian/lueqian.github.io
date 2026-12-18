import React from 'react';
import { Button, Empty, Tag } from 'antd';
import { Edit3, FileText, ShieldAlert, Sparkles, Video } from 'lucide-react';
import { DEPT_LABEL_MAP } from '../../mock-data';
import { useAppStore } from '../../store';
import { SceneThumbnailCell } from '../SceneMediaPreview';
import { IntranetAlertCard } from '../overview/IntranetAlertCard';

export const Stage1EventDetail: React.FC<{ onEdit: () => void }> = ({ onEdit }) => {
  const { activeEvent } = useAppStore();
  if (!activeEvent) return null;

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
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#075EFF]" />
            <span className="text-[15px] font-bold text-[#222]">事件基本信息</span>
            {activeEvent.sourceType === 'APP' && (
              <Tag color="blue" className="!m-0">
                手机App上报
              </Tag>
            )}
            {activeEvent.sourceType === 'INTRANET' && (
              <Tag color="blue" className="!m-0">
                内网指挥中心协同派单
              </Tag>
            )}
          </div>
          <Button size="small" icon={<Edit3 className="w-3.5 h-3.5" />} onClick={onEdit}>
            编辑协同与布控配置
          </Button>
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

      {/* 内网原始警情卡片（仅内网派单来源展示） */}
      {activeEvent.sourceType === 'INTRANET' && activeEvent.intranetAlert && (
        <section className="bg-white rounded-lg border border-[#EAECEF] p-5 space-y-3">
          <div className="flex items-center gap-2 pb-2 border-b border-[#F0F0F0]">
            <ShieldAlert className="w-4 h-4 text-[#075EFF]" />
            <span className="text-[15px] font-bold text-[#222]">
              内网指挥中心原始派单警情（dsecs.view_jqxx_wazj）
            </span>
          </div>
          <IntranetAlertCard alert={activeEvent.intranetAlert} />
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
            {activeEvent.sourceType === 'INTRANET'
              ? '本事件由内网指挥中心派单直接协同开启，免除基层上报审批流程。'
              : '暂无审批流转记录'}
          </div>
        )}
      </section>
    </div>
  );
};
