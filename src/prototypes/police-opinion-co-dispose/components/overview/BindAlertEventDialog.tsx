import React, { useEffect, useMemo, useState } from 'react';
import { Button, Empty, Input, Modal, Radio, Tag } from 'antd';
import { Link2, MapPin, Search, ShieldAlert } from 'lucide-react';
import { DEPT_LABEL_MAP, formatTimestamp } from '../../mock-data';
import { useAppStore } from '../../store';
import { EventItem, IntranetAlertRecord } from '../../types';

export const BindAlertEventDialog: React.FC = () => {
  const {
    bindModal,
    closeBindModal,
    intranetAlerts,
    visibleEvents,
    events,
    bindAlertToEvent,
  } = useAppStore();

  const [keyword, setKeyword] = useState('');
  const [selectedId, setSelectedId] = useState<string>('');

  const targetAlert = useMemo(
    () =>
      bindModal.mode === 'alertToEvent' && bindModal.alertId
        ? intranetAlerts.find((a) => a.ZLDBH === bindModal.alertId) || null
        : null,
    [bindModal, intranetAlerts]
  );

  const targetEvent = useMemo(
    () =>
      bindModal.mode === 'eventToAlert' && bindModal.eventId
        ? events.find((e) => e.id === bindModal.eventId) || null
        : null,
    [bindModal, events]
  );

  const candidateEvents = useMemo(() => {
    if (bindModal.mode !== 'alertToEvent' || !targetAlert) return [];
    const q = keyword.trim().toLowerCase();
    return visibleEvents
      .filter((ev) => !ev.linkedAlertId)
      .filter((ev) => {
        if (!q) return true;
        const hay = `${ev.title} ${ev.dutyArea} ${ev.address} ${ev.summary}`.toLowerCase();
        return hay.includes(q);
      });
  }, [bindModal.mode, targetAlert, visibleEvents, keyword]);

  const candidateAlerts = useMemo(() => {
    if (bindModal.mode !== 'eventToAlert' || !targetEvent) return [];
    const q = keyword.trim().toLowerCase();
    return intranetAlerts
      .filter((a) => a.linkStatus === 'UNLINKED')
      .filter((a) => {
        if (!q) return true;
        const hay = `${a.SFDZ} ${a.SJXQ} ${a.AYMC} ${a.ZLDBH}`.toLowerCase();
        return hay.includes(q);
      })
      .sort((a, b) => (b.GXSJC || 0) - (a.GXSJC || 0));
  }, [bindModal.mode, targetEvent, intranetAlerts, keyword]);

  useEffect(() => {
    if (!bindModal.open) return;
    setKeyword('');
    if (bindModal.mode === 'alertToEvent') {
      setSelectedId(candidateEvents[0]?.id || '');
    } else {
      setSelectedId(candidateAlerts[0]?.ZLDBH || '');
    }
  }, [bindModal.open, bindModal.mode, bindModal.alertId, bindModal.eventId]);

  const handleConfirm = () => {
    if (!selectedId) return;
    if (bindModal.mode === 'alertToEvent' && targetAlert) {
      bindAlertToEvent(targetAlert.ZLDBH, selectedId);
    } else if (bindModal.mode === 'eventToAlert' && targetEvent) {
      bindAlertToEvent(selectedId, targetEvent.id);
    }
  };

  return (
    <Modal
      open={bindModal.open}
      onCancel={closeBindModal}
      width={760}
      style={{ top: 48 }}
      title={
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-[#075EFF]/10 text-[#075EFF] flex items-center justify-center">
            <Link2 className="w-4 h-4" />
          </div>
          <span className="text-[16px] font-semibold text-[#222]">
            {bindModal.mode === 'alertToEvent' ? '关联事件' : '关联警情'}
          </span>
          <Tag color="blue" className="!m-0 text-[11px]">
            公安网端闭环绑定
          </Tag>
        </div>
      }
      footer={[
        <Button key="cancel" onClick={closeBindModal}>
          取消
        </Button>,
        <Button
          key="ok"
          type="primary"
          disabled={!selectedId}
          onClick={handleConfirm}
        >
          确认
        </Button>,
      ]}
    >
      <div className="space-y-3.5 pt-1">
        {/* 当前待绑定源对象摘要 */}
        {bindModal.mode === 'alertToEvent' && targetAlert && (
          <div className="p-3 rounded-lg bg-[#F5F8FF] border border-[#C7DAFF] space-y-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <Tag color="blue" className="!m-0 font-semibold">
                  待绑定内网警情
                </Tag>
                <span className="font-bold text-[13.5px] text-[#222]">
                  {targetAlert.AYMC}
                </span>
              </div>
              <span className="font-mono text-[11.5px] text-[#555]">
                指令单：{targetAlert.ZLDBH}
              </span>
            </div>
            <div className="text-[12.5px] text-[#333] flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#075EFF] shrink-0" />
              <span>{targetAlert.SFDZ}</span>
              <span className="text-[#888] ml-2">
                报警时间：{formatTimestamp(targetAlert.SCBJSJ)}
              </span>
            </div>
            <div className="text-[12px] text-[#555] line-clamp-2">{targetAlert.SJXQ}</div>
          </div>
        )}

        {bindModal.mode === 'eventToAlert' && targetEvent && (
          <div className="p-3 rounded-lg bg-[#F5F8FF] border border-[#C7DAFF] space-y-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 min-w-0">
                <Tag color="blue" className="!m-0 font-semibold shrink-0">
                  待绑定互联网回传事件
                </Tag>
                <span className="font-bold text-[13.5px] text-[#222] truncate">
                  {targetEvent.title}
                </span>
              </div>
              <Tag color="orange" className="!m-0 text-[11px] shrink-0">
                {targetEvent.riskLevel}预警
              </Tag>
            </div>
            <div className="text-[12px] text-[#555] flex items-center gap-3 flex-wrap">
              <span>主责属地：{DEPT_LABEL_MAP[targetEvent.dutyArea] || targetEvent.dutyArea}</span>
              <span>发生时间：{targetEvent.occurTime}</span>
              <span>回传公安网：{targetEvent.syncedToPoliceAt}</span>
            </div>
          </div>
        )}

        {/* 搜索框 */}
        <div className="flex items-center justify-between gap-3">
          <Input
            allowClear
            prefix={<Search className="w-3.5 h-3.5 text-[#999]" />}
            placeholder={
              bindModal.mode === 'alertToEvent'
                ? '搜索互联网回传事件标题、属地或概述...'
                : '搜索内网警情指令单号、事发地、案由或内容...'
            }
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
          <span className="text-[12px] text-[#666] whitespace-nowrap">
            {bindModal.mode === 'alertToEvent'
              ? `可选未绑定事件 ${candidateEvents.length} 条`
              : `可选未绑定警情 ${candidateAlerts.length} 条`}
          </span>
        </div>

        {/* 候选单选列表 */}
        <div className="max-h-[360px] overflow-y-auto space-y-2 pr-1 jytc-scroll">
          {bindModal.mode === 'alertToEvent' ? (
            candidateEvents.length > 0 ? (
              <Radio.Group
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="w-full space-y-2"
              >
                {candidateEvents.map((ev: EventItem) => {
                  const checked = selectedId === ev.id;
                  return (
                    <div
                      key={ev.id}
                      onClick={() => setSelectedId(ev.id)}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        checked
                          ? 'border-[#075EFF] bg-[#F5F8FF]'
                          : 'border-[#E5E7EB] bg-white hover:border-[#075EFF]/60'
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <Radio value={ev.id} className="mt-0.5" />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="font-semibold text-[13.5px] text-[#222] truncate min-w-0">
                              {ev.title}
                            </span>
                            <span className="text-[11.5px] text-[#666] shrink-0">
                              {ev.dutyArea} · {ev.riskLevel}
                            </span>
                          </div>
                          <div className="text-[12px] text-[#555] line-clamp-2">
                            {ev.summary}
                          </div>
                          <div className="text-[11.5px] text-[#888] flex items-center gap-3 flex-wrap">
                            <span>发生时间：{ev.occurTime}</span>
                            <span>
                              可见部门：
                              {ev.visibleDeptCodes
                                .map((c) => DEPT_LABEL_MAP[c] || c)
                                .join('、')}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </Radio.Group>
            ) : (
              <div className="py-10 text-center">
                <Empty description="暂无可绑定的未关联互联网回传事件，请先在互联网端手动建单" />
              </div>
            )
          ) : candidateAlerts.length > 0 ? (
            <Radio.Group
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full space-y-2"
            >
              {candidateAlerts.map((alert: IntranetAlertRecord) => {
                const checked = selectedId === alert.ZLDBH;
                return (
                  <div
                    key={alert.ZLDBH}
                    onClick={() => setSelectedId(alert.ZLDBH)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      checked
                        ? 'border-[#075EFF] bg-[#F5F8FF]'
                        : 'border-[#E5E7EB] bg-white hover:border-[#075EFF]/60'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <Radio value={alert.ZLDBH} className="mt-0.5" />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Tag color="blue" className="!m-0 text-[11px]">
                              {alert.AYMC}
                            </Tag>
                            <span className="font-semibold text-[13px] text-[#222]">
                              {alert.SFDZ}
                            </span>
                          </div>
                          <span className="font-mono text-[11px] text-[#777]">
                            …{alert.ZLDBH.slice(-8)}
                          </span>
                        </div>
                        <div className="text-[12px] text-[#555] line-clamp-2">
                          {alert.SJXQ}
                        </div>
                        <div className="text-[11.5px] text-[#888] flex items-center gap-3">
                          <span>报警时间：{formatTimestamp(alert.SCBJSJ)}</span>
                          <span>接警员：{alert.JJYXM}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </Radio.Group>
          ) : (
            <div className="py-10 text-center">
              <Empty description="暂无未绑定的内网警情记录" />
            </div>
          )}
        </div>

        <div className="px-3 py-2 rounded bg-[#FFFBEB] border border-[#FDE68A] text-[12px] text-[#92400E] flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
          <span>
            当前按 1:1 关联绑定，若后续发现绑定有误，可在「警情同步台账」或「事件详情页」随时解绑重选。
          </span>
        </div>
      </div>
    </Modal>
  );
};
