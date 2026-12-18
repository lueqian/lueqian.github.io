import React from 'react';
import { Alert, App, Button, Empty, Modal, Tag } from 'antd';
import {
  AlertTriangle,
  BellRing,
  CalendarClock,
  CheckCircle2,
  Copy,
  ExternalLink,
  Link2,
  Radio,
  ShieldAlert,
  Tag as TagIcon,
  X,
} from 'lucide-react';
import { formatTimestamp } from '../../mock-data';
import { useAppStore } from '../../store';
import { IntranetAlertRecord, MessageItem } from '../../types';
import { IntranetAlertCard } from '../overview/IntranetAlertCard';

export const MessageBoxModal: React.FC = () => {
  const { message } = App.useApp();
  const {
    visibleMessages,
    unreadDialogOpen,
    setUnreadDialogOpen,
    markAllMessagesRead,
    markMessageRead,
    handleMessageAction,
    wsStatus,
    retryWsConnection,
    desktopNotice,
    dismissDesktopNotice,
    intranetAlerts,
    alertDetailModalAlert,
    setAlertDetailModalAlert,
    openBindAlertToEventModal,
    openEventDetail,
    setDutyScheduleModalOpen,
    dutyScheduleModalOpen,
    workStatsModalOpen,
    setWorkStatsModalOpen,
  } = useAppStore();

  const copyAlertPoints = (alert: IntranetAlertRecord) => {
    const txt = `【警情摘要】\n案由：${alert.AYMC}\n事发地址：${alert.SFDZ}\n报警时间：${formatTimestamp(
      alert.SCBJSJ
    )}\n事件内容：${alert.SJXQ}${alert.CJCS ? `\n处警措施：${alert.CJCS}` : ''}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(txt).catch(() => {});
    }
    message.success('已复制警情要点，请切换至互联网端粘贴建单');
  };

  const renderMessageCard = (item: MessageItem, index: number) => {
    const seq = `${index + 1}. `;

    // 1. 专网警情同步通知提醒
    if (item.type === 'JYTC_INTRANET_ALERT') {
      const alertData = item.intranetAlert;
      const latestAlert = alertData
        ? intranetAlerts.find((a) => a.ZLDBH === alertData.ZLDBH) || alertData
        : undefined;
      const isLinked = latestAlert?.linkStatus === 'LINKED';

      return (
        <div
          key={item.messageId}
          className="bg-[#F5F8FF] border border-[#C7DAFF] rounded-md p-3 mb-3 transition-shadow hover:shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center min-w-0">
              <span className="text-[#075EFF] font-semibold mr-1.5">{seq}</span>
              <Tag color="geekblue" className="!mr-2 text-[11px] font-semibold shrink-0">
                专网警情通知
              </Tag>
              <span className="font-bold text-[14px] text-[#222] truncate">
                {item.title}
              </span>
            </div>
            <span className="text-[12px] text-[#666] shrink-0">{item.time}</span>
          </div>

          {latestAlert && (
            <div className="mt-2 bg-white/80 rounded px-2.5 py-2 border border-[#E5EEFF] text-[12px] space-y-1">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-medium text-[#222]">
                  案由：{latestAlert.AYMC}（{latestAlert.AYDM}）
                </span>
                <span className="text-[#666]">
                  指令单：…{latestAlert.ZLDBH.slice(-8)} · 接警：{latestAlert.JJYXM}
                </span>
              </div>
              <div className="text-[#444] truncate">
                事发地址：{latestAlert.SFDZ}
              </div>
              <div className="text-[#666] line-clamp-2 leading-relaxed">
                {latestAlert.SJXQ}
              </div>
            </div>
          )}

          <div className="mt-2 px-2.5 py-1.5 rounded bg-[#FFFBEB] border border-[#FDE68A] text-[11.5px] text-[#92400E]">
            {isLinked
              ? '已完成 1:1 绑定关联，可直达查看互联网回传的布控与处置闭环情况。'
              : '内网警情无法同步至互联网，请先在互联网端手动建单，事件回传后可在此 1:1 绑定关联。'}
          </div>

          <div className="flex items-center justify-end mt-2.5 gap-2 flex-wrap">
            {latestAlert && (
              <Button
                size="small"
                onClick={() => {
                  markMessageRead(item.messageId);
                  setUnreadDialogOpen(false);
                  setAlertDetailModalAlert(latestAlert);
                }}
              >
                查看警情详情
              </Button>
            )}
            {isLinked && latestAlert?.linkedEventId ? (
              <Button
                type="primary"
                size="small"
                icon={<ExternalLink className="w-3 h-3" />}
                onClick={() => handleMessageAction(item)}
              >
                查看关联事件
              </Button>
            ) : (
              latestAlert && (
                <Button
                  type="primary"
                  size="small"
                  icon={<Link2 className="w-3 h-3" />}
                  onClick={() => {
                    markMessageRead(item.messageId);
                    setUnreadDialogOpen(false);
                    openBindAlertToEventModal(latestAlert.ZLDBH);
                  }}
                >
                  绑定事件
                </Button>
              )
            )}
          </div>
        </div>
      );
    }

    // 2. 警舆同处审批消息
    if (item.type === 'JYTC_REPORT_AUDIT') {
      const statusText =
        item.auditStatus === 'PENDING'
          ? '上报待审批'
          : item.auditStatus === 'REJECTED'
          ? '审批驳回'
          : '审批通过';
      const actionText =
        item.auditStatus === 'PENDING'
          ? '点击前往审批'
          : item.auditStatus === 'REJECTED'
          ? '查看详情'
          : '点击启动网上舆情预警';

      return (
        <div
          key={item.messageId}
          className="bg-[#F9F9F9] border border-[#EEEEEE] rounded p-3 mb-3 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center min-w-0">
              <span className="text-[#075EFF] font-semibold mr-1.5">{seq}</span>
              <span className="font-bold text-[14px] text-[#222] truncate">
                {item.eventTitle || item.title}
              </span>
            </div>
            <span className="text-[12px] text-[#666] shrink-0">{item.time}</span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span
                className={`audit-tag shrink-0 ${
                  item.auditStatus === 'PENDING'
                    ? 'pending'
                    : item.auditStatus === 'REJECTED'
                    ? 'rejected'
                    : ''
                }`}
              >
                <TagIcon className="w-3 h-3" />
                {statusText}
              </span>
              <span className="text-[13px] text-[#666] truncate">{item.body}</span>
            </div>
            <Button
              type="primary"
              size="small"
              onClick={() => handleMessageAction(item)}
            >
              {actionText}
            </Button>
          </div>
        </div>
      );
    }

    // 3. 重点源新帖提醒
    if (item.type === 'JYTC_KEY_SOURCE_POST') {
      const authorsText =
        item.authors
          ?.map((a) => `${a.userName}（${a.siteName}）${a.count}条`)
          .join('、') || '--';

      return (
        <div
          key={item.messageId}
          className="bg-[#F9F9F9] border border-[#EEEEEE] rounded p-3 mb-3 flex flex-col gap-1.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center min-w-0">
              <span className="text-[#075EFF] font-semibold mr-1.5">{seq}</span>
              <span className="font-bold text-[14px] text-[#222]">重点源新帖提醒</span>
            </div>
            <span className="text-[12px] text-[#666] shrink-0">{item.time}</span>
          </div>

          <div className="text-[13px] space-y-0.5 pl-4">
            <div className="flex items-center gap-1.5">
              <span className="text-[#777] shrink-0">风险等级：</span>
              <span className="font-medium text-[#F5222D]">{item.riskLevel || '红色'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[#777] shrink-0">事件标题：</span>
              <span className="text-[#222] truncate">{item.eventTitle || '--'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[#777] shrink-0">监控账号：</span>
              <span className="text-[#222] truncate">{authorsText}</span>
            </div>
          </div>

          <div className="flex items-center justify-between mt-1 pl-4">
            <div className="text-[13px] text-[#666]">
              共 <span className="text-[#075EFF] font-bold">{item.postCount || 0}</span> 条新内容
            </div>
            <Button
              type="primary"
              size="small"
              onClick={() => handleMessageAction(item)}
            >
              查看详情
            </Button>
          </div>
        </div>
      );
    }

    // 4. 值班/排班通知
    if (item.type === 'SCHEDULE_NOTICE') {
      return (
        <div
          key={item.messageId}
          className="bg-[#F9F9F9] border border-[#EEEEEE] rounded p-3 mb-3 flex flex-col gap-2"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center min-w-0">
              <span className="text-[#075EFF] font-semibold mr-1.5">{seq}</span>
              <span className="font-bold text-[14px] text-[#222] truncate">
                {item.title}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                size="small"
                onClick={() => {
                  markMessageRead(item.messageId);
                  setUnreadDialogOpen(false);
                  setDutyScheduleModalOpen(true);
                }}
              >
                查看排班
              </Button>
              <Button
                type="primary"
                size="small"
                onClick={() => handleMessageAction(item)}
              >
                进入任务
              </Button>
            </div>
          </div>
          <div className="text-[13px] text-[#666]">{item.body}</div>
        </div>
      );
    }

    // 5. 指令到期提醒 / 普通待办指令
    const isTimeout = item.type === 'EXECUTE_LOG_TIMEOUT';
    return (
      <div
        key={item.messageId}
        className="bg-[#F9F9F9] border border-[#EEEEEE] rounded p-3 mb-3 flex flex-col gap-2"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center min-w-0">
            <span className="text-[#075EFF] font-semibold mr-1.5">{seq}</span>
            <span className="font-bold text-[14px] text-[#222] truncate">
              {item.title}
            </span>
          </div>
          {isTimeout ? (
            <span className="px-2 py-0.5 text-[11px] font-medium text-white bg-[#f56c6c] rounded shrink-0">
              即将超时
            </span>
          ) : (
            <span className="text-[12px] text-[#666] shrink-0">{item.time}</span>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="todo-instruction-tag shrink-0">
            <span>{item.instructionName || '线上处置指令'}</span>
          </div>
          <div className="text-[13px] text-[#666] truncate flex-1">
            {item.actualRequirement || item.body}
          </div>
          <Button
            type="primary"
            size="small"
            onClick={() => handleMessageAction(item)}
          >
            查看详情
          </Button>
        </div>
      </div>
    );
  };

  return (
    <>
      {/* 顶部居中 WS 连接状态悬浮条 */}
      {wsStatus !== 'open' && (
        <div className="fixed top-[62px] left-1/2 -translate-x-1/2 z-50 w-[340px] shadow-md">
          <Alert
            type={wsStatus === 'connecting' ? 'warning' : 'error'}
            showIcon
            banner
            className="rounded-md border"
            message={
              <div className="flex items-center justify-between gap-2 text-[13px]">
                <span>
                  {wsStatus === 'connecting'
                    ? '正在连接消息服务器...'
                    : '无法连接至消息服务器'}
                </span>
                {wsStatus === 'closed' && (
                  <Button
                    type="link"
                    size="small"
                    className="!p-0 !h-auto font-semibold"
                    onClick={retryWsConnection}
                  >
                    重试
                  </Button>
                )}
              </div>
            }
          />
        </div>
      )}

      {/* 模拟浏览器桌面通知卡片 */}
      {desktopNotice && (
        <div
          onClick={() => {
            dismissDesktopNotice();
            setUnreadDialogOpen(true);
          }}
          className="fixed top-[66px] right-5 z-50 w-[330px] bg-white border border-[#D8E2FF] rounded-lg shadow-xl p-3.5 cursor-pointer hover:border-[#075EFF] transition-all"
        >
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#075EFF]/10 text-[#075EFF] flex items-center justify-center shrink-0 mt-0.5">
              {desktopNotice.type === 'EXECUTE_LOG_TIMEOUT' ? (
                <AlertTriangle className="w-4 h-4 text-[#f56c6c]" />
              ) : (
                <BellRing className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[13px] font-bold text-[#222] truncate">
                  {desktopNotice.title}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    dismissDesktopNotice();
                  }}
                  className="text-[#999] hover:text-[#333] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[12px] text-[#666] mt-1 line-clamp-2 leading-snug">
                {desktopNotice.body}
              </p>
              <div className="text-[11px] text-[#075EFF] mt-1.5 font-medium">
                点击查看未读消息详情 →
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 未读消息弹窗（宽 650px） */}
      <Modal
        open={unreadDialogOpen}
        onCancel={() => setUnreadDialogOpen(false)}
        width={650}
        footer={null}
        title={
          <div className="flex items-center gap-2">
            <BellRing className="w-4 h-4 text-[#075EFF]" />
            <span>未读消息</span>
            {visibleMessages.length > 0 && (
              <Tag color="blue" className="!m-0 text-[11px]">
                {visibleMessages.length} 条待处理
              </Tag>
            )}
          </div>
        }
      >
        <div className="relative flex flex-col h-[560px]">
          {visibleMessages.length > 0 ? (
            <div className="flex-1 overflow-y-auto pr-1 jytc-scroll pb-10">
              {visibleMessages.map((msg, idx) => renderMessageCard(msg, idx))}
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <Empty description="暂无未读消息" />
            </div>
          )}

          {visibleMessages.length > 0 && (
            <div className="pt-2.5 border-t border-[#EEEEEE] flex justify-center bg-white">
              <Button type="link" onClick={markAllMessagesRead}>
                设为全部已读
              </Button>
            </div>
          )}
        </div>
      </Modal>

      {/* 模拟排班弹窗 */}
      <Modal
        open={dutyScheduleModalOpen}
        onCancel={() => setDutyScheduleModalOpen(false)}
        width={640}
        footer={[
          <Button key="close" type="primary" onClick={() => setDutyScheduleModalOpen(false)}>
            关闭
          </Button>,
        ]}
        title={
          <div className="flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-[#075EFF]" />
            <span>联合值班排班表（今日）</span>
          </div>
        }
      >
        <div className="space-y-3 py-2">
          <div className="grid grid-cols-3 gap-3">
            {[
              { shift: '早班 (08:00-14:00)', unit: '网安支队 + 指挥中心', person: '陈志远 / 周文博' },
              { shift: '中班 (14:00-20:00)', unit: '网安支队 + 清江浦分局', person: '李明辉 / 赵敏' },
              { shift: '夜班 (20:00-08:00)', unit: '市局值班合成席', person: '孙浩然 / 王强' },
            ].map((row) => (
              <div key={row.shift} className="p-3 rounded-lg bg-[#F6F7FB] border border-[#E5E7EB]">
                <div className="text-[12px] text-[#075EFF] font-semibold">{row.shift}</div>
                <div className="text-[13px] font-bold text-[#222] mt-1">{row.person}</div>
                <div className="text-[11px] text-[#666] mt-0.5">{row.unit}</div>
              </div>
            ))}
          </div>
        </div>
      </Modal>

      {/* 模拟任务工作情况统计弹窗 */}
      <Modal
        open={workStatsModalOpen}
        onCancel={() => setWorkStatsModalOpen(false)}
        width={680}
        footer={[
          <Button key="close" type="primary" onClick={() => setWorkStatsModalOpen(false)}>
            确认已阅
          </Button>,
        ]}
        title={
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#009966]" />
            <span>值班任务工作情况统计</span>
          </div>
        }
      >
        <div className="grid grid-cols-3 gap-3 py-2">
          <div className="p-3.5 rounded-lg bg-[#F5F8FF] border border-[#D8E2FF]">
            <div className="text-[12px] text-[#666]">今日签收指令</div>
            <div className="text-[22px] font-bold text-[#075EFF] mt-1">18 条</div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0]">
            <div className="text-[12px] text-[#666]">按时反馈率</div>
            <div className="text-[22px] font-bold text-[#009966] mt-1">94.4%</div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#FFF7E6] border border-[#FFD8BF]">
            <div className="text-[12px] text-[#666]">待关联内网警情</div>
            <div className="text-[22px] font-bold text-[#FA6A00] mt-1">
              <span className="inline-flex items-center gap-1">
                <ShieldAlert className="w-4 h-4" />
                {intranetAlerts.filter((a) => a.linkStatus === 'UNLINKED').length} 起
              </span>
            </div>
          </div>
        </div>
      </Modal>

      {/* 专网警情详情弹窗（支持跨网手动建单复制要点与 1:1 绑定） */}
      <Modal
        open={!!alertDetailModalAlert}
        onCancel={() => setAlertDetailModalAlert(null)}
        width={820}
        style={{ top: 44 }}
        title={
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#075EFF]" />
            <span>专网警情详情（公安网端）</span>
            <Tag color="geekblue" className="!m-0 text-[11px]">
              数据物理隔离，不可自动同步至互联网
            </Tag>
          </div>
        }
        footer={
          alertDetailModalAlert
            ? [
                <Button key="close" onClick={() => setAlertDetailModalAlert(null)}>
                  关闭
                </Button>,
                <Button
                  key="copy"
                  icon={<Copy className="w-3.5 h-3.5" />}
                  onClick={() => copyAlertPoints(alertDetailModalAlert)}
                >
                  复制警情要点
                </Button>,
                alertDetailModalAlert.linkStatus === 'LINKED' &&
                alertDetailModalAlert.linkedEventId ? (
                  <Button
                    key="view"
                    type="primary"
                    icon={<ExternalLink className="w-3.5 h-3.5" />}
                    onClick={() => {
                      const eid = alertDetailModalAlert.linkedEventId!;
                      setAlertDetailModalAlert(null);
                      openEventDetail(eid, 'detail');
                    }}
                  >
                    查看关联事件
                  </Button>
                ) : (
                  <Button
                    key="bind"
                    type="primary"
                    icon={<Link2 className="w-3.5 h-3.5" />}
                    onClick={() => {
                      const zldbh = alertDetailModalAlert.ZLDBH;
                      setAlertDetailModalAlert(null);
                      openBindAlertToEventModal(zldbh);
                    }}
                  >
                    绑定已回传事件
                  </Button>
                ),
              ]
            : null
        }
      >
        {alertDetailModalAlert && (
          <div className="space-y-3 pt-1">
            <Alert
              type="info"
              showIcon
              message="跨网协同指引：先点击「复制警情要点」并切换至互联网端手动新建事件与可见范围；互联网事件回传至公安网后，再点击「绑定已回传事件」完成 1:1 闭环关联。"
            />
            <IntranetAlertCard alert={alertDetailModalAlert} />
          </div>
        )}
      </Modal>
    </>
  );
};
