import React, { useState } from 'react';
import { App, Button, Tag } from 'antd';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  EyeOff,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { DEPT_LABEL_MAP, formatTimestamp, XZQH_MAP } from '../../mock-data';
import { IntranetAlertRecord } from '../../types';

interface IntranetAlertCardProps {
  alert: IntranetAlertRecord;
  compact?: boolean;
  collapsible?: boolean;
  actionNode?: React.ReactNode;
}

export const IntranetAlertCard: React.FC<IntranetAlertCardProps> = ({
  alert,
  compact = false,
  collapsible = false,
  actionNode,
}) => {
  const { message } = App.useApp();
  const [bodyCollapsed, setBodyCollapsed] = useState(false);
  const [showOrderIds, setShowOrderIds] = useState(false);
  const [showFullPhone, setShowFullPhone] = useState(false);

  const cityRegion = XZQH_MAP[alert.XZQH] || `区划 ${alert.XZQH}`;
  const isOpened = alert.coDisposeStatus === 'OPENED';

  const maskedPhone =
    alert.LXDH && alert.LXDH.length >= 8
      ? `${alert.LXDH.slice(0, 3)}****${alert.LXDH.slice(-4)}`
      : alert.LXDH || '--';

  const copyOrderId = (label: string, val: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(val).catch(() => {});
    }
    message.success(`已复制${label}：${val}`);
  };

  return (
    <div
      className={`rounded-lg border transition-all ${
        isOpened
          ? 'bg-white border-[#E5E7EB]'
          : 'bg-white border-[#D6E4FF] shadow-[0_2px_8px_rgba(7,94,255,0.05)]'
      }`}
    >
      {/* ① 顶部状态与标识区 */}
      <div className="px-3.5 py-2 border-b border-[#F0F2F5] bg-[#F8FAFF] rounded-t-lg flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <Tag
            color={isOpened ? 'success' : 'processing'}
            className="!m-0 font-semibold"
          >
            {isOpened ? '已开启' : '待开启'}
          </Tag>
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[12px] font-medium bg-[#EFF6FF] text-[#075EFF] border border-[#BFDBFE]">
            {alert.AYMC}
          </span>
          <span className="text-[12px] text-[#666]">
            {cityRegion} · {alert.GXDWMC}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {actionNode}
          {collapsible && (
            <button
              type="button"
              onClick={() => setBodyCollapsed((v) => !v)}
              className="inline-flex items-center gap-1 text-[12px] text-[#075EFF] hover:underline cursor-pointer"
            >
              {bodyCollapsed ? (
                <>
                  <span>展开警情</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  <span>收起警情</span>
                  <ChevronUp className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* ② 主体内容区 */}
      {!bodyCollapsed && (
        <div className={compact ? 'p-3.5 space-y-2.5' : 'p-4 space-y-3'}>
          <div className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-[#075EFF] shrink-0 mt-0.5" />
            <div className="text-[14px] font-semibold text-[#222] leading-snug">
              {alert.SFDZ}
            </div>
          </div>

          <div className="bg-[#F9FAFB] rounded-md px-3 py-2 border border-[#F0F0F0] text-[13px] text-[#333] leading-relaxed">
            {alert.SJXQ}
          </div>

          {alert.CJCS ? (
            <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-md px-3 py-2 text-[12.5px] text-[#065F46] leading-relaxed flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#009966] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">处警措施：</span>
                {alert.CJCS}
              </div>
            </div>
          ) : (
            <div className="bg-[#FAFAFA] border border-dashed border-[#E5E7EB] rounded-md px-3 py-1.5 text-[12px] text-[#888]">
              暂未反馈处警措施
            </div>
          )}

          {/* ③ 两行双列结构化信息区（杜绝折字） */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 pt-0.5 text-[12.5px]">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-[#888] shrink-0">派警时间：</span>
              <span className="text-[#222] font-medium">
                {formatTimestamp(alert.ZLXDSJ)}
              </span>
            </div>
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="text-[#888] shrink-0">接警时间：</span>
              <span className="text-[#222] font-medium">
                {formatTimestamp(alert.SCBJSJ)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 whitespace-nowrap min-w-0">
              <User className="w-3.5 h-3.5 text-[#999] shrink-0" />
              <span className="text-[#888] shrink-0">接警员：</span>
              <span className="text-[#222] truncate">
                {alert.JJYXM}
                {alert.CJYXM && alert.CJYXM !== alert.JJYXM
                  ? ` · 处警员：${alert.CJYXM}`
                  : ''}
              </span>
            </div>
            <div className="flex items-center gap-1.5 whitespace-nowrap min-w-0">
              <Phone className="w-3.5 h-3.5 text-[#999] shrink-0" />
              <span className="text-[#888] shrink-0">报警人：</span>
              <span
                className={`truncate ${
                  alert.BJR === '未提供' ? 'text-[#999]' : 'text-[#222] font-medium'
                }`}
              >
                {alert.BJR}
              </span>
              <span className="text-[#555] shrink-0">
                {showFullPhone ? alert.LXDH : maskedPhone}
              </span>
              <button
                type="button"
                onClick={() => setShowFullPhone((v) => !v)}
                className="text-[#075EFF] hover:opacity-75 cursor-pointer shrink-0"
                title={showFullPhone ? '隐藏号码' : '查看完整号码'}
              >
                {showFullPhone ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* 已开启信息补充条 */}
          {isOpened && (
            <div className="flex items-center justify-between gap-2 flex-wrap px-3 py-1.5 rounded bg-[#F0FDF4] border border-[#BBF7D0] text-[12px]">
              <div className="text-[#166534]">
                由 <span className="font-semibold">{alert.openedBy}</span> 于{' '}
                {alert.openedAt} 开启
              </div>
              {alert.openedVisibleDepts && alert.openedVisibleDepts.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="text-[#166534]">可见部门：</span>
                  {alert.openedVisibleDepts.map((code) => (
                    <Tag key={code} color="green" className="!m-0 text-[11px]">
                      {DEPT_LABEL_MAP[code] || code}
                    </Tag>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ④ 工单溯源编号区（默认折叠） */}
          <div className="border-t border-[#F0F2F5] pt-2">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setShowOrderIds((v) => !v)}
                className="inline-flex items-center gap-1 text-[12px] text-[#075EFF] hover:underline cursor-pointer"
              >
                {showOrderIds ? (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    收起完整工单编号
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    完整工单编号（{alert.ZLDBH}）
                  </>
                )}
              </button>
              <span className="text-[11px] text-[#999] whitespace-nowrap">
                同步时间：{formatTimestamp(alert.GXSJC)}
              </span>
            </div>

            {showOrderIds && (
              <div className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-2 p-2.5 rounded bg-[#F8FAFC] border border-[#E5E7EB] text-[12px]">
                {[
                  { label: '指令单编号', value: alert.ZLDBH },
                  { label: '事件单编号', value: alert.SJDBH },
                  { label: '处警单编号', value: alert.CJDBH },
                  { label: '管辖单位', value: `${alert.GXDWMC}（${alert.GXDWDM}）` },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-[#666] shrink-0">{row.label}：</span>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-mono text-[#222] truncate">{row.value}</span>
                      <Button
                        type="text"
                        size="small"
                        className="!p-0 !h-auto text-[#075EFF]"
                        icon={<Copy className="w-3 h-3" />}
                        onClick={() => copyOrderId(row.label, row.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
