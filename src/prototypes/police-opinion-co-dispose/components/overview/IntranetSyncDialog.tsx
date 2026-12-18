import React, { useMemo, useState } from 'react';
import {
  Alert,
  App,
  Button,
  Empty,
  Input,
  Modal,
  Popconfirm,
  Segmented,
  Select,
  Table,
  Tag,
  Tooltip,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  ArrowRight,
  Copy,
  LayoutGrid,
  Link2,
  List,
  RefreshCw,
  Search,
  ShieldAlert,
  Unlink,
} from 'lucide-react';
import { formatTimestamp } from '../../mock-data';
import { useAppStore } from '../../store';
import { IntranetAlertRecord } from '../../types';
import { IntranetAlertCard } from './IntranetAlertCard';

export const IntranetSyncDialog: React.FC = () => {
  const { message } = App.useApp();
  const {
    intranetSyncDialogOpen,
    setIntranetSyncDialogOpen,
    intranetAlerts,
    unlinkedAlertCount,
    refreshIntranetAlerts,
    openBindAlertToEventModal,
    unbindAlertFromEvent,
    getLinkedEventByAlert,
    openEventDetail,
  } = useAppStore();

  const [viewMode, setViewMode] = useState<'table' | 'card'>('table');
  const [statusTab, setStatusTab] = useState<'ALL' | 'UNLINKED' | 'LINKED'>('ALL');
  const [keyword, setKeyword] = useState('');
  const [reasonFilter, setReasonFilter] = useState<string | undefined>(undefined);

  const reasonOptions = useMemo(() => {
    const unique = Array.from(new Set(intranetAlerts.map((a) => a.AYMC)));
    return unique.map((r) => ({ label: r, value: r }));
  }, [intranetAlerts]);

  // 按同步时间（GXSJC）从晚到早降序排列
  const filteredAlerts = useMemo(() => {
    return intranetAlerts
      .filter((item) => {
        if (statusTab !== 'ALL' && item.linkStatus !== statusTab) return false;
        if (reasonFilter && item.AYMC !== reasonFilter) return false;
        if (keyword.trim()) {
          const q = keyword.trim().toLowerCase();
          const hay = `${item.SFDZ} ${item.SJXQ} ${item.AYMC} ${item.ZLDBH} ${item.SJDBH} ${item.JJYXM} ${item.CJYXM}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (b.GXSJC || 0) - (a.GXSJC || 0));
  }, [intranetAlerts, statusTab, keyword, reasonFilter]);

  const copyOrderId = (e: React.MouseEvent, val: string) => {
    e.stopPropagation();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(val).catch(() => {});
    }
    message.success(`已复制工单编号：${val}`);
  };

  const columns: ColumnsType<IntranetAlertRecord> = [
    {
      title: '工单编号',
      dataIndex: 'ZLDBH',
      key: 'ZLDBH',
      width: 175,
      render: (zldbh: string, record) => (
        <Tooltip
          title={
            <div className="text-[12px] space-y-0.5">
              <div>指令单：{zldbh}</div>
              <div>事件单：{record.SJDBH}</div>
              <div>处警单：{record.CJDBH}</div>
            </div>
          }
        >
          <div className="flex items-center gap-1 min-w-0">
            <span className="font-mono text-[12px] text-[#222] truncate">
              {zldbh}
            </span>
            <button
              type="button"
              onClick={(e) => copyOrderId(e, zldbh)}
              className="text-[#075EFF] hover:opacity-75 shrink-0 cursor-pointer"
              title="复制工单编号"
            >
              <Copy className="w-3 h-3" />
            </button>
          </div>
        </Tooltip>
      ),
    },
    {
      title: '事发地',
      dataIndex: 'SFDZ',
      key: 'SFDZ',
      width: 210,
      render: (sfdz: string, record) => (
        <div className="space-y-0.5">
          <div className="text-[12.5px] font-medium text-[#222] leading-snug">
            {sfdz}
          </div>
          <div className="text-[11px] text-[#666]">
            {record.AYMC} · {record.GXDWMC}
          </div>
        </div>
      ),
    },
    {
      title: '事件描述',
      dataIndex: 'SJXQ',
      key: 'SJXQ',
      width: 280,
      render: (sjxq: string, record) => (
        <Tooltip
          title={
            <div className="max-w-[360px] text-[12px] space-y-1.5 leading-relaxed">
              <div>{sjxq}</div>
              {record.CJCS && (
                <div className="text-[#A7F3D0]">处警措施：{record.CJCS}</div>
              )}
            </div>
          }
        >
          <div className="text-[12.5px] text-[#444] line-clamp-2 leading-snug">
            {sjxq}
          </div>
        </Tooltip>
      ),
    },
    {
      title: '报警时间',
      dataIndex: 'SCBJSJ',
      key: 'SCBJSJ',
      width: 146,
      render: (ts: number) => (
        <span className="text-[12px] text-[#444] whitespace-nowrap">
          {formatTimestamp(ts)}
        </span>
      ),
    },
    {
      title: '派警时间',
      dataIndex: 'ZLXDSJ',
      key: 'ZLXDSJ',
      width: 146,
      render: (ts: number) => (
        <span className="text-[12px] text-[#444] whitespace-nowrap">
          {formatTimestamp(ts)}
        </span>
      ),
    },
    {
      title: '同步时间 ↓',
      dataIndex: 'GXSJC',
      key: 'GXSJC',
      width: 146,
      render: (ts: number) => (
        <span className="text-[12px] font-medium text-[#075EFF] whitespace-nowrap">
          {formatTimestamp(ts)}
        </span>
      ),
    },
    {
      title: '关联布控状态',
      dataIndex: 'linkStatus',
      key: 'linkStatus',
      width: 170,
      render: (status: IntranetAlertRecord['linkStatus'], record) => {
        if (status === 'LINKED') {
          const linkedEv = getLinkedEventByAlert(record);
          return (
            <div className="space-y-0.5">
              <Tag color="success" className="!m-0">
                已关联布控
              </Tag>
              {linkedEv && (
                <div className="text-[11px] text-[#009966] truncate max-w-[155px]" title={linkedEv.title}>
                  {linkedEv.title}
                </div>
              )}
            </div>
          );
        }
        return (
          <Tag color="warning" className="!m-0">
            待绑定
          </Tag>
        );
      },
    },
    {
      title: '操作',
      key: 'action',
      width: 150,
      align: 'center',
      fixed: 'right',
      render: (_, record) =>
        record.linkStatus === 'UNLINKED' ? (
          <Button
            type="primary"
            size="small"
            icon={<Link2 className="w-3.5 h-3.5" />}
            onClick={(e) => {
              e.stopPropagation();
              openBindAlertToEventModal(record.ZLDBH);
            }}
          >
            绑定事件
          </Button>
        ) : (
          <div className="flex items-center justify-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            <Button
              size="small"
              className="!text-[#009966] !border-[#009966]"
              icon={<ArrowRight className="w-3 h-3" />}
              onClick={() => {
                if (record.linkedEventId) {
                  setIntranetSyncDialogOpen(false);
                  openEventDetail(record.linkedEventId, 'detail');
                }
              }}
            >
              查看
            </Button>
            {record.linkedEventId && (
              <Popconfirm
                title="确认取消关联？"
                description="取消关联后可重新选择其他互联网回传事件"
                okText="确认"
                cancelText="取消"
                onConfirm={() => unbindAlertFromEvent(record.ZLDBH, record.linkedEventId!)}
              >
                <Button size="small" danger icon={<Unlink className="w-3 h-3" />}>
                  取消关联
                </Button>
              </Popconfirm>
            )}
          </div>
        ),
    },
  ];

  return (
    <Modal
      open={intranetSyncDialogOpen}
      onCancel={() => setIntranetSyncDialogOpen(false)}
      width={1220}
      style={{ maxWidth: '94vw', top: 36 }}
      footer={[
        <Button key="close" onClick={() => setIntranetSyncDialogOpen(false)}>
          关闭
        </Button>,
      ]}
      title={
        <div className="flex items-center justify-between pr-8 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#075EFF]/10 text-[#075EFF] flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <span className="text-[16px] font-semibold text-[#222]">
              专网警情同步台账（公安网端）
            </span>
            {unlinkedAlertCount > 0 && (
              <Tag color="red" className="!m-0 font-semibold">
                {unlinkedAlertCount} 条待绑定事件
              </Tag>
            )}
            <span className="text-[12px] font-normal text-[#666]">
              最近 7 天指挥中心派单记录 · 按同步时间从晚到早排列
            </span>
          </div>
          <Button
            size="small"
            icon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={refreshIntranetAlerts}
          >
            刷新同步
          </Button>
        </div>
      }
    >
      <div className="space-y-3 pt-1">
        <Alert
          type="info"
          showIcon
          message="内网警情不可直接同步至互联网端：请值班人员切换至互联网端手动建单布控，待互联网数据回传至公安网后，在此点击「绑定事件」完成 1:1 关联闭环。"
        />

        {/* 筛选与视图切换条 */}
        <div className="flex items-center justify-between gap-3 flex-wrap bg-[#F6F7FB] p-2.5 rounded-lg border border-[#EAECEF]">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Segmented
              value={statusTab}
              onChange={(val) => setStatusTab(val as 'ALL' | 'UNLINKED' | 'LINKED')}
              options={[
                { label: `全部 (${intranetAlerts.length})`, value: 'ALL' },
                { label: `待绑定 (${unlinkedAlertCount})`, value: 'UNLINKED' },
                {
                  label: `已关联布控 (${intranetAlerts.length - unlinkedAlertCount})`,
                  value: 'LINKED',
                },
              ]}
            />
            <Select
              allowClear
              placeholder="按案由筛选"
              style={{ width: 170 }}
              value={reasonFilter}
              onChange={setReasonFilter}
              options={reasonOptions}
            />
            <Input
              allowClear
              prefix={<Search className="w-3.5 h-3.5 text-[#999]" />}
              placeholder="搜索工单 / 事发地 / 事件描述"
              style={{ width: 240 }}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>

          <Segmented
            value={viewMode}
            onChange={(val) => setViewMode(val as 'table' | 'card')}
            options={[
              {
                label: (
                  <span className="inline-flex items-center gap-1">
                    <List className="w-3.5 h-3.5" />
                    列表视图
                  </span>
                ),
                value: 'table',
              },
              {
                label: (
                  <span className="inline-flex items-center gap-1">
                    <LayoutGrid className="w-3.5 h-3.5" />
                    卡片视图
                  </span>
                ),
                value: 'card',
              },
            ]}
          />
        </div>

        {/* 列表视图（默认） */}
        {viewMode === 'table' ? (
          <div className="border border-[#E5E7EB] rounded-lg overflow-hidden">
            <Table<IntranetAlertRecord>
              rowKey="ZLDBH"
              size="small"
              columns={columns}
              dataSource={filteredAlerts}
              scroll={{ x: 1120, y: 470 }}
              pagination={{
                pageSize: 8,
                showSizeChanger: true,
                showTotal: (t) => `共 ${t} 条同步警情`,
              }}
              expandable={{
                expandRowByClick: true,
                expandedRowRender: (record) => {
                  const linkedEv = getLinkedEventByAlert(record);
                  return (
                    <div className="py-1 px-2">
                      <IntranetAlertCard
                        alert={record}
                        compact
                        linkedEventTitle={linkedEv?.title}
                      />
                    </div>
                  );
                },
              }}
              locale={{
                emptyText: <Empty description="暂无匹配的专网同步警情记录" />,
              }}
            />
          </div>
        ) : (
          /* 卡片视图 */
          <div className="max-h-[540px] overflow-y-auto pr-1 space-y-3 jytc-scroll">
            {filteredAlerts.length > 0 ? (
              filteredAlerts.map((alert) => {
                const linkedEv = getLinkedEventByAlert(alert);
                return (
                  <IntranetAlertCard
                    key={alert.ZLDBH}
                    alert={alert}
                    linkedEventTitle={linkedEv?.title}
                    actionNode={
                      alert.linkStatus === 'UNLINKED' ? (
                        <Button
                          type="primary"
                          size="small"
                          icon={<Link2 className="w-3.5 h-3.5" />}
                          onClick={() => openBindAlertToEventModal(alert.ZLDBH)}
                        >
                          绑定互联网事件
                        </Button>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          <Button
                            size="small"
                            className="!text-[#009966] !border-[#009966]"
                            icon={<ArrowRight className="w-3.5 h-3.5" />}
                            onClick={() => {
                              if (alert.linkedEventId) {
                                setIntranetSyncDialogOpen(false);
                                openEventDetail(alert.linkedEventId, 'detail');
                              }
                            }}
                          >
                            查看关联事件
                          </Button>
                          {alert.linkedEventId && (
                            <Popconfirm
                              title="确认取消关联？"
                              okText="确认"
                              cancelText="取消"
                              onConfirm={() => unbindAlertFromEvent(alert.ZLDBH, alert.linkedEventId!)}
                            >
                              <Button size="small" danger icon={<Unlink className="w-3.5 h-3.5" />}>
                                取消关联
                              </Button>
                            </Popconfirm>
                          )}
                        </div>
                      )
                    }
                  />
                );
              })
            ) : (
              <div className="py-12">
                <Empty description="暂无匹配的专网同步警情记录" />
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
