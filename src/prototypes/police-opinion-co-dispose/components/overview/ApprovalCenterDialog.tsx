import React, { useState } from 'react';
import { Button, Empty, Input, Modal, Select, Tag } from 'antd';
import { CheckCircle2, ChevronDown, ChevronUp, XCircle } from 'lucide-react';
import { DEPARTMENT_OPTIONS } from '../../mock-data';
import { useAppStore } from '../../store';
import { ApprovalItem } from '../../types';
import { SceneThumbnailCell } from '../SceneMediaPreview';

export const ApprovalCenterDialog: React.FC = () => {
  const {
    approvalDialogOpen,
    setApprovalDialogOpen,
    approvals,
    pendingApprovalCount,
    auditApproval,
  } = useAppStore();

  const [expandedAttachIds, setExpandedAttachIds] = useState<Record<string, boolean>>({});
  const [rejectingId, setRejectingId] = useState<string>('');
  const [rejectReason, setRejectReason] = useState<string>('');
  const [approvingId, setApprovingId] = useState<string>('');
  const [notifyDept, setNotifyDept] = useState<string>('清江浦区分局');
  const [notifyRole, setNotifyRole] = useState<string>('值班处置岗');

  const toggleAttach = (id: string) => {
    setExpandedAttachIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderItem = (item: ApprovalItem) => {
    const isPending = item.status === 'PENDING';
    const isAttachOpen = !!expandedAttachIds[item.id];
    const isRejecting = rejectingId === item.id;
    const isApproving = approvingId === item.id;

    return (
      <div
        key={item.id}
        className="rounded-lg border border-[#E5E7EB] bg-white p-4 space-y-2.5"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[15px] font-bold text-[#222]">
                {item.eventTitle}
              </span>
              <Tag
                color={
                  item.riskLevel === '红色'
                    ? 'red'
                    : item.riskLevel === '橙色'
                    ? 'orange'
                    : 'blue'
                }
                className="!m-0"
              >
                {item.riskLevel}预警
              </Tag>
              <Tag
                color={
                  item.status === 'PENDING'
                    ? 'gold'
                    : item.status === 'APPROVED'
                    ? 'success'
                    : 'error'
                }
                className="!m-0"
              >
                {item.status === 'PENDING'
                  ? '待审批'
                  : item.status === 'APPROVED'
                  ? '审批通过'
                  : '已驳回'}
              </Tag>
            </div>
            <div className="text-[12px] text-[#666] mt-1 flex items-center gap-4 flex-wrap">
              <span>上报人：{item.reporter}</span>
              <span>上报单位：{item.reportDept}</span>
              <span>上报时间：{item.reportTime}</span>
              <span>主责属地：{item.dutyArea}</span>
            </div>
          </div>

          {isPending && !isRejecting && !isApproving && (
            <div className="flex items-center gap-2 shrink-0">
              <Button
                danger
                size="small"
                icon={<XCircle className="w-3.5 h-3.5" />}
                onClick={() => {
                  setRejectingId(item.id);
                  setApprovingId('');
                  setRejectReason('');
                }}
              >
                驳回
              </Button>
              <Button
                type="primary"
                size="small"
                icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                onClick={() => {
                  setApprovingId(item.id);
                  setRejectingId('');
                  setNotifyDept(item.reportDept);
                }}
              >
                审批通过
              </Button>
            </div>
          )}
        </div>

        <div className="text-[13px] text-[#333] bg-[#F9FAFB] rounded p-2.5 border border-[#F0F0F0] leading-relaxed">
          <span className="font-semibold text-[#222]">事件概述：</span>
          {item.eventSummary}
        </div>

        {/* 现场附件折叠区 */}
        {item.sceneFiles.length > 0 && (
          <div className="border-t border-[#F0F2F5] pt-2">
            <button
              type="button"
              onClick={() => toggleAttach(item.id)}
              className="inline-flex items-center gap-1.5 text-[12px] text-[#075EFF] cursor-pointer hover:underline"
            >
              <span>现场情况（共 {item.sceneFiles.length} 个文件）</span>
              {isAttachOpen ? (
                <>
                  <span>收起</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>展开查看</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
            {isAttachOpen && (
              <div className="mt-2 w-[180px]">
                <SceneThumbnailCell files={item.sceneFiles} />
              </div>
            )}
          </div>
        )}

        {/* 驳回输入面板 */}
        {isRejecting && (
          <div className="p-3 rounded-md bg-[#FFF5F5] border border-[#FECACA] space-y-2">
            <div className="text-[12px] font-semibold text-[#B91C1C]">
              请填写驳回原因
            </div>
            <Input.TextArea
              rows={2}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请说明需补充核实的信息或驳回依据..."
            />
            <div className="flex justify-end gap-2">
              <Button size="small" onClick={() => setRejectingId('')}>
                取消
              </Button>
              <Button
                danger
                type="primary"
                size="small"
                onClick={() => {
                  auditApproval(item.id, 'REJECTED', { rejectReason });
                  setRejectingId('');
                }}
              >
                确认驳回
              </Button>
            </div>
          </div>
        )}

        {/* 审批通过通知单位与岗位选择面板 */}
        {isApproving && (
          <div className="p-3 rounded-md bg-[#F0F7FF] border border-[#BFDBFE] space-y-2.5">
            <div className="text-[12px] font-semibold text-[#1E40AF]">
              审批通过后通知单位与岗位
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="text-[12px] text-[#555] mb-1">通知单位</div>
                <Select
                  style={{ width: '100%' }}
                  value={notifyDept}
                  onChange={setNotifyDept}
                  options={DEPARTMENT_OPTIONS.map((d) => ({
                    label: d.label,
                    value: d.label,
                  }))}
                />
              </div>
              <div>
                <div className="text-[12px] text-[#555] mb-1">通知岗位</div>
                <Select
                  style={{ width: '100%' }}
                  value={notifyRole}
                  onChange={setNotifyRole}
                  options={[
                    { label: '值班处置岗', value: '值班处置岗' },
                    { label: '网安研判岗', value: '网安研判岗' },
                    { label: '指挥调度岗', value: '指挥调度岗' },
                  ]}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button size="small" onClick={() => setApprovingId('')}>
                取消
              </Button>
              <Button
                type="primary"
                size="small"
                onClick={() => {
                  auditApproval(item.id, 'APPROVED', { notifyDept, notifyRole });
                  setApprovingId('');
                }}
              >
                确认审批通过
              </Button>
            </div>
          </div>
        )}

        {item.status !== 'PENDING' && (
          <div className="text-[12px] text-[#666] pt-1 border-t border-[#F5F5F5]">
            {item.status === 'APPROVED'
              ? `已审批通过 · 通知单位：${item.notifyDept || item.reportDept}（${
                  item.notifyRole || '值班处置岗'
                }）`
              : `驳回原因：${item.rejectReason || '材料不足'}`}
          </div>
        )}
      </div>
    );
  };

  return (
    <Modal
      open={approvalDialogOpen}
      onCancel={() => setApprovalDialogOpen(false)}
      width={920}
      footer={[
        <Button key="close" onClick={() => setApprovalDialogOpen(false)}>
          关闭
        </Button>,
      ]}
      title={
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-[#075EFF]/10 text-[#075EFF] flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <span className="text-[16px] font-semibold text-[#222]">审批中心</span>
          {pendingApprovalCount > 0 && (
            <Tag color="red" className="!m-0 font-semibold">
              {pendingApprovalCount} 待审批
            </Tag>
          )}
        </div>
      }
    >
      <div className="max-h-[580px] overflow-y-auto space-y-3 py-2 pr-1 jytc-scroll">
        {approvals.length > 0 ? (
          approvals.map(renderItem)
        ) : (
          <Empty description="暂无审批上报记录" />
        )}
      </div>
    </Modal>
  );
};
