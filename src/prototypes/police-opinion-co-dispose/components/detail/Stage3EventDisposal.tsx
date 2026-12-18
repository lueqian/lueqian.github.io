import React, { useMemo, useState } from 'react';
import {
  App,
  Button,
  Drawer,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Progress,
  Segmented,
  Select,
  Tag,
  Timeline,
} from 'antd';
import {
  Download,
  Globe,
  Link2,
  Plus,
  Send,
  Shield,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
  Wand2,
} from 'lucide-react';
import { DEPARTMENT_OPTIONS } from '../../mock-data';
import { DisposalSubTabKey, useAppStore } from '../../store';
import { GroupDisposalItem, GroupPersonItem, OnlineDisposalItem } from '../../types';

export const Stage3EventDisposal: React.FC = () => {
  const { message } = App.useApp();
  const {
    activeEvent,
    disposalSubTab,
    setDisposalSubTab,
    addOnlineDisposalLink,
    dispatchOnlineCommand,
    saveGroupDisposal,
    deleteGroupDisposal,
    importGroupDisposals,
  } = useAppStore();

  // 网上处置弹窗与抽屉
  const [addLinkOpen, setAddLinkOpen] = useState(false);
  const [linkForm] = Form.useForm();
  const [dispatchOpen, setDispatchOpen] = useState(false);
  const [dispatchTargetIds, setDispatchTargetIds] = useState<string[]>([]);
  const [dispatchForm] = Form.useForm();
  const [detailDrawerItem, setDetailDrawerItem] = useState<OnlineDisposalItem | null>(null);

  // 两群处置状态与弹窗
  const [groupFilter, setGroupFilter] = useState<'全部' | '待处置' | '已封堵' | '已解散'>('全部');
  const [groupDetailDrawer, setGroupDetailDrawer] = useState<GroupDisposalItem | null>(null);
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<GroupDisposalItem | null>(null);
  const [groupForm] = Form.useForm();
  const [persons, setPersons] = useState<GroupPersonItem[]>([]);
  const [rawRecognitionText, setRawRecognitionText] = useState('');

  // 批量导入弹窗
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [importUploaded, setImportUploaded] = useState(false);
  const [importResult, setImportResult] = useState<{
    successCount: number;
    failCount: number;
    failRows: { rowNo: number; reason: string }[];
  } | null>(null);

  if (!activeEvent) return null;

  // 统计卡数据
  const dispatchedCount = activeEvent.onlineDisposals.filter(
    (d) => d.status === 'DISPATCHED'
  ).length;
  const notDispatchedCount = activeEvent.onlineDisposals.length - dispatchedCount;
  const onlineTotal = activeEvent.onlineDisposals.length;
  const onlinePercent = onlineTotal > 0 ? Math.round((dispatchedCount / onlineTotal) * 100) : 0;

  const blockedCount = activeEvent.groupDisposals.filter((g) => g.status === '已封堵').length;
  const dissolvedCount = activeEvent.groupDisposals.filter((g) => g.status === '已解散').length;
  const pendingGroupCount = activeEvent.groupDisposals.filter(
    (g) => g.status === '待处置'
  ).length;
  const groupTotal = activeEvent.groupDisposals.length;
  const groupDone = blockedCount + dissolvedCount;
  const groupPercent = groupTotal > 0 ? Math.round((groupDone / groupTotal) * 100) : 0;

  const filteredGroups = useMemo(() => {
    if (groupFilter === '全部') return activeEvent.groupDisposals;
    return activeEvent.groupDisposals.filter((g) => g.status === groupFilter);
  }, [activeEvent.groupDisposals, groupFilter]);

  const currentOnlineDrawerItem = detailDrawerItem
    ? activeEvent.onlineDisposals.find((d) => d.id === detailDrawerItem.id) || detailDrawerItem
    : null;

  const openNewGroupDialog = (group?: GroupDisposalItem) => {
    setEditingGroup(group || null);
    setRawRecognitionText('');
    if (group) {
      groupForm.setFieldsValue(group);
      setPersons(group.persons || []);
    } else {
      groupForm.setFieldsValue({
        groupName: '',
        groupNo: '',
        platform: '微信群',
        groupType: '传播视频',
        memberCount: 50,
        riskLevel: '高风险',
        status: '待处置',
        opinion: '',
      });
      setPersons([]);
    }
    setGroupDialogOpen(true);
  };

  const handleRecognizeText = () => {
    const txt = rawRecognitionText.trim();
    if (!txt) {
      message.warning('请先粘贴需要识别的聊天记录或通报文本');
      return;
    }
    const nameMatch = txt.match(/群名[称称]?[：:]\s*([^\n，,]+)/);
    const noMatch = txt.match(/群号[：:]\s*([A-Za-z0-9_-]+)/);
    const countMatch = txt.match(/(\d+)\s*人/);
    const phoneMatch = txt.match(/1[3-9]\d{9}/);

    groupForm.setFieldsValue({
      groupName: nameMatch?.[1]?.trim() || '万达周边居民动态交流2群',
      groupNo: noMatch?.[1]?.trim() || 'wx_9918273',
      platform: txt.includes('QQ') ? 'QQ群' : '微信群',
      groupType: txt.includes('视频') ? '传播视频' : '文字讨论',
      memberCount: countMatch ? Number(countMatch[1]) : 128,
      riskLevel: txt.includes('聚集') || txt.includes('串联') ? '高风险' : '中风险',
      opinion: `智能识别要点：${txt.slice(0, 90)}${txt.length > 90 ? '...' : ''}`,
    });

    setPersons([
      {
        id: `gp-rec-${Date.now()}`,
        account: 'wx_user_0821',
        name: '王建军',
        memberType: '群主或管理员',
        idCard: '320802198605121014',
        phone: phoneMatch?.[0] || '13952309912',
        hometown: '江苏省淮安市清江浦区',
        postContent: txt.slice(0, 80),
      },
    ]);
    message.success('文本智能识别完成，已自动回填群组信息与发帖人档案');
  };

  return (
    <div className="space-y-4">
      {/* 顶部双统计概览卡 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-[#EAECEF] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-[15px] text-[#222]">
              <Globe className="w-4 h-4 text-[#075EFF]" />
              <span>网上处置</span>
            </div>
            <div className="text-[13px] text-[#555]">
              共 {onlineTotal} 条 <strong className="text-[#075EFF] ml-1">{onlinePercent}%</strong>
            </div>
          </div>
          <Progress percent={onlinePercent} showInfo={false} strokeColor="#075EFF" size="small" />
          <div className="flex items-center justify-between text-[12px] text-[#666]">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <i className="w-2 h-2 rounded-full bg-[#075EFF]" /> 已处置 {dispatchedCount}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="w-2 h-2 rounded-full bg-[#D9D9D9]" /> 未处置 {notDispatchedCount}
              </span>
            </div>
            <span>
              {dispatchedCount}/{onlineTotal}
            </span>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-[#EAECEF] p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-[15px] text-[#222]">
              <Users className="w-4 h-4 text-[#009966]" />
              <span>两群处置</span>
            </div>
            <div className="text-[13px] text-[#555]">
              共 {groupTotal} 个 <strong className="text-[#009966] ml-1">{groupPercent}%</strong>
            </div>
          </div>
          <Progress percent={groupPercent} showInfo={false} strokeColor="#009966" size="small" />
          <div className="flex items-center justify-between text-[12px] text-[#666]">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <i className="w-2 h-2 rounded-full bg-[#009966]" /> 已封堵 {blockedCount}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="w-2 h-2 rounded-full bg-[#1677FF]" /> 已解散 {dissolvedCount}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="w-2 h-2 rounded-full bg-[#FA6A00]" /> 待处置 {pendingGroupCount}
              </span>
            </div>
            <span>
              {groupDone}/{groupTotal}
            </span>
          </div>
        </div>
      </div>

      {/* 主处置区卡片 */}
      <section className="bg-white rounded-lg border border-[#EAECEF] p-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3 pb-3 border-b border-[#F0F0F0]">
          <div className="flex items-center gap-2.5 flex-wrap">
            <Segmented
              value={disposalSubTab}
              onChange={(val) => setDisposalSubTab(val as DisposalSubTabKey)}
              options={[
                { label: `网上处置 (${onlineTotal})`, value: 'online' },
                { label: `两群处置 (${groupTotal})`, value: 'group' },
              ]}
            />
            <Tag
              color="geekblue"
              className="!m-0 text-[11px] !inline-flex !items-center gap-1 whitespace-nowrap"
            >
              <Shield className="w-3 h-3 shrink-0" />
              <span>公安网端 · 已同步互联网回传数据</span>
            </Tag>
          </div>

          {disposalSubTab === 'online' ? (
            <Button
              type="primary"
              size="small"
              icon={<Link2 className="w-3.5 h-3.5" />}
              onClick={() => {
                linkForm.resetFields();
                setAddLinkOpen(true);
              }}
            >
              新建处置链接
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                size="small"
                icon={<Upload className="w-3.5 h-3.5" />}
                onClick={() => {
                  setImportUploaded(false);
                  setImportResult(null);
                  setImportModalOpen(true);
                }}
              >
                批量导入
              </Button>
              <Button
                type="primary"
                size="small"
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => openNewGroupDialog()}
              >
                新建群组
              </Button>
            </div>
          )}
        </div>

        {/* 网上处置列表 */}
        {disposalSubTab === 'online' && (
          <div className="space-y-3">
            <div className="text-[12.5px] text-[#666]">
              共 {onlineTotal} 条数据进入处置流程 · 点击「查看处置流程」可在右侧抽屉中查看时间轴并追加指令
            </div>

            {activeEvent.onlineDisposals.length > 0 ? (
              <div className="space-y-2.5">
                {activeEvent.onlineDisposals.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-lg border border-[#E5E7EB] bg-[#FAFBFD] flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Tag color="blue" className="!m-0 text-[11px]">
                          {item.siteName}
                        </Tag>
                        <span className="font-bold text-[14px] text-[#222]">{item.title}</span>
                        <Tag
                          color={item.status === 'DISPATCHED' ? 'success' : 'warning'}
                          className="!m-0 text-[11px]"
                        >
                          {item.status === 'DISPATCHED'
                            ? `已派发 (${item.commands.length}条指令)`
                            : '未下发指令'}
                        </Tag>
                      </div>
                      <div className="text-[13px] text-[#444]">{item.content}</div>
                      <div className="text-[12px] text-[#777] flex items-center gap-4 flex-wrap">
                        <span>作者：{item.authorName}</span>
                        <span>发布时间：{item.publishTime}</span>
                        <span className="text-[#075EFF] truncate max-w-[320px]">{item.url}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="small"
                        onClick={() => setDetailDrawerItem(item)}
                      >
                        查看处置流程
                      </Button>
                      <Button
                        type="primary"
                        size="small"
                        icon={<Send className="w-3 h-3" />}
                        onClick={() => {
                          setDispatchTargetIds([item.id]);
                          dispatchForm.setFieldsValue({
                            commandName: '平台限流核查与删帖',
                            content: `请核实账号「${item.authorName}」发布内容事实，依法依规开展处置并反馈回执。`,
                            receiverDept: '清江浦区分局',
                            receiverUser: '李明辉',
                          });
                          setDispatchOpen(true);
                        }}
                      >
                        下达指令
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty description="暂无网上处置链接，可从「布控」勾选或点击右上角「新建处置链接」" />
            )}
          </div>
        )}

        {/* 两群处置列表 */}
        {disposalSubTab === 'group' && (
          <div className="space-y-3">
            <Segmented
              size="small"
              value={groupFilter}
              onChange={(val) => setGroupFilter(val as typeof groupFilter)}
              options={[
                { label: `全部 (${activeEvent.groupDisposals.length})`, value: '全部' },
                { label: `待处置 (${pendingGroupCount})`, value: '待处置' },
                { label: `已封堵 (${blockedCount})`, value: '已封堵' },
                { label: `已解散 (${dissolvedCount})`, value: '已解散' },
              ]}
            />

            {filteredGroups.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredGroups.map((g) => (
                  <div
                    key={g.id}
                    className="p-4 rounded-lg border border-[#E5E7EB] bg-white space-y-2.5 hover:border-[#075EFF]/60 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-[14.5px] text-[#222]">
                            {g.groupName}
                          </span>
                          <Tag color="blue" className="!m-0 text-[11px]">
                            {g.platform}
                          </Tag>
                          <Tag
                            color={
                              g.riskLevel === '高风险'
                                ? 'red'
                                : g.riskLevel === '中风险'
                                ? 'orange'
                                : 'blue'
                            }
                            className="!m-0 text-[11px]"
                          >
                            {g.riskLevel}
                          </Tag>
                        </div>
                        <div className="text-[12px] text-[#666] mt-1">
                          群号 {g.groupNo} · {g.memberCount} 人 · {g.groupType}
                        </div>
                      </div>
                      <Tag
                        color={
                          g.status === '已封堵'
                            ? 'success'
                            : g.status === '已解散'
                            ? 'processing'
                            : 'warning'
                        }
                        className="!m-0"
                      >
                        {g.status}
                      </Tag>
                    </div>

                    <div className="text-[12.5px] text-[#444] bg-[#F9FAFB] p-2.5 rounded border border-[#F0F0F0] line-clamp-2">
                      {g.opinion || '暂无研判意见'}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[12px] text-[#777]">
                        已登记人员 {g.persons.length} 人 · 附件 {g.attachments.length} 份
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button size="small" onClick={() => setGroupDetailDrawer(g)}>
                          查看详情
                        </Button>
                        <Button size="small" onClick={() => openNewGroupDialog(g)}>
                          编辑
                        </Button>
                        <Popconfirm
                          title="确定删除该群组吗？"
                          okText="确定"
                          cancelText="取消"
                          onConfirm={() => deleteGroupDisposal(activeEvent.id, g.id)}
                        >
                          <Button danger size="small" icon={<Trash2 className="w-3 h-3" />} />
                        </Popconfirm>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty description="暂无符合筛选条件的群组记录" />
            )}
          </div>
        )}
      </section>

      {/* 新建处置链接弹窗 */}
      <Modal
        open={addLinkOpen}
        onCancel={() => setAddLinkOpen(false)}
        width={560}
        okText="确认"
        cancelText="取消"
        title="新建处置链接"
        onOk={async () => {
          const vals = await linkForm.validateFields();
          addOnlineDisposalLink(activeEvent.id, {
            title: vals.title,
            content: vals.content,
            authorName: vals.authorName,
            authorId: vals.authorId || `uid_${Date.now().toString().slice(-4)}`,
            siteName: vals.siteName || '抖音',
            publishTime: vals.publishTime || '2026-12-18 11:20:00',
            url: vals.url,
          });
          setAddLinkOpen(false);
        }}
      >
        <Form form={linkForm} layout="vertical" className="pt-2">
          <div className="text-[12px] text-[#666] mb-3">
            手工录入处置链接信息，确认后将加入网上处置列表
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              label="作者昵称"
              name="authorName"
              rules={[{ required: true, message: '请输入作者昵称' }]}
            >
              <Input placeholder="请输入作者昵称" />
            </Form.Item>
            <Form.Item label="作者ID" name="authorId">
              <Input placeholder="请输入作者ID" />
            </Form.Item>
          </div>
          <Form.Item
            label="标题"
            name="title"
            rules={[{ required: true, message: '请输入标题' }]}
          >
            <Input placeholder="请输入标题" />
          </Form.Item>
          <Form.Item
            label="正文"
            name="content"
            rules={[{ required: true, message: '请输入正文' }]}
          >
            <Input.TextArea rows={3} placeholder="请输入正文" />
          </Form.Item>
          <Form.Item
            label="链接"
            name="url"
            rules={[{ required: true, message: '请输入链接' }]}
          >
            <Input placeholder="https://..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* 发起处置指令弹窗 */}
      <Modal
        open={dispatchOpen}
        onCancel={() => setDispatchOpen(false)}
        width={560}
        okText="一键下达"
        cancelText="取消"
        title="发起处置指令"
        onOk={async () => {
          const vals = await dispatchForm.validateFields();
          dispatchOnlineCommand(activeEvent.id, dispatchTargetIds, vals);
          setDispatchOpen(false);
        }}
      >
        <Form form={dispatchForm} layout="vertical" className="pt-2">
          <Form.Item
            label="请选择要下达的指令"
            name="commandName"
            rules={[{ required: true }]}
          >
            <Select
              options={[
                { label: '平台限流核查与删帖', value: '平台限流核查与删帖' },
                { label: '属地落地核查与稳控', value: '属地落地核查与稳控' },
                { label: '网评正面引导回应', value: '网评正面引导回应' },
              ]}
            />
          </Form.Item>
          <Form.Item
            label="补充指令内容"
            name="content"
            rules={[{ required: true, message: '请输入补充指令内容' }]}
          >
            <Input.TextArea rows={3} placeholder="请输入指令具体要求与完成时限" />
          </Form.Item>
          <div className="grid grid-cols-2 gap-3">
            <Form.Item
              label="接收单位"
              name="receiverDept"
              rules={[{ required: true }]}
            >
              <Select
                options={DEPARTMENT_OPTIONS.map((d) => ({ label: d.label, value: d.label }))}
              />
            </Form.Item>
            <Form.Item
              label="接收人"
              name="receiverUser"
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      {/* 网上处置详情抽屉 */}
      <Drawer
        open={!!currentOnlineDrawerItem}
        onClose={() => setDetailDrawerItem(null)}
        width={540}
        title="处置详情"
        extra={
          currentOnlineDrawerItem && (
            <Button
              type="primary"
              size="small"
              onClick={() => {
                setDispatchTargetIds([currentOnlineDrawerItem.id]);
                dispatchForm.setFieldsValue({
                  commandName: '属地落地核查与稳控',
                  content: '请补充反馈当前最新跟进结果。',
                  receiverDept: '清江浦区分局',
                  receiverUser: '李明辉',
                });
                setDispatchOpen(true);
              }}
            >
              追加下达指令
            </Button>
          )
        }
      >
        {currentOnlineDrawerItem && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] space-y-1.5">
              <div className="font-bold text-[14.5px] text-[#222]">
                {currentOnlineDrawerItem.title}
              </div>
              <div className="text-[12.5px] text-[#555]">{currentOnlineDrawerItem.content}</div>
              <div className="text-[12px] text-[#777]">
                {currentOnlineDrawerItem.siteName} · {currentOnlineDrawerItem.authorName} ·{' '}
                {currentOnlineDrawerItem.publishTime}
              </div>
            </div>

            <div>
              <div className="text-[14px] font-bold text-[#222] mb-3">指令处置时间轴</div>
              {currentOnlineDrawerItem.commands.length > 0 ? (
                <Timeline
                  items={currentOnlineDrawerItem.commands.map((c) => ({
                    color: c.status === '已完成' ? 'green' : 'blue',
                    children: (
                      <div className="space-y-1 pb-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#222]">{c.commandName}</span>
                          <Tag color={c.status === '已完成' ? 'success' : 'processing'}>
                            {c.status}
                          </Tag>
                        </div>
                        <div className="text-[12.5px] text-[#444]">{c.content}</div>
                        <div className="text-[11.5px] text-[#777]">
                          {c.receiverDept}（{c.receiverUser}） · {c.dispatchTime}
                        </div>
                      </div>
                    ),
                  }))}
                />
              ) : (
                <Empty description="暂未下达处置指令，点击右上角即可派发" />
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* 两群详情抽屉 */}
      <Drawer
        open={!!groupDetailDrawer}
        onClose={() => setGroupDetailDrawer(null)}
        width={580}
        title="群组详情"
        extra={
          groupDetailDrawer && (
            <Button
              type="primary"
              size="small"
              onClick={() => {
                const target = groupDetailDrawer;
                setGroupDetailDrawer(null);
                openNewGroupDialog(target);
              }}
            >
              编辑信息
            </Button>
          )
        }
      >
        {groupDetailDrawer && (
          <div className="space-y-4">
            <div className="p-4 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] space-y-2 text-[13px]">
              <div className="font-bold text-[15px] text-[#222]">基础信息</div>
              <div className="grid grid-cols-2 gap-2">
                <div>群组名称：{groupDetailDrawer.groupName}</div>
                <div>群号：{groupDetailDrawer.groupNo}</div>
                <div>群类型：{groupDetailDrawer.platform}</div>
                <div>群组类型：{groupDetailDrawer.groupType}</div>
                <div>成员数：{groupDetailDrawer.memberCount}</div>
                <div>风险等级：{groupDetailDrawer.riskLevel}</div>
                <div>处置状态：{groupDetailDrawer.status}</div>
              </div>
              <div className="pt-1 border-t border-[#EEEEEE]">
                研判意见：{groupDetailDrawer.opinion}
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-bold text-[14px] text-[#222]">
                人员信息登记（{groupDetailDrawer.persons.length}）
              </div>
              {groupDetailDrawer.persons.length > 0 ? (
                groupDetailDrawer.persons.map((p, idx) => (
                  <div
                    key={p.id}
                    className="p-3 rounded-lg border border-[#E5E7EB] bg-white text-[12.5px] space-y-1"
                  >
                    <div className="font-semibold text-[#075EFF]">
                      人员 {idx + 1} · {p.name}（{p.memberType}）
                    </div>
                    <div>
                      发帖人账号：{p.account} · 手机号：{p.phone}
                    </div>
                    <div>
                      身份证号：{p.idCard} · 户籍地：{p.hometown}
                    </div>
                    <div className="text-[#444] bg-[#F9FAFB] p-2 rounded">
                      发帖内容：{p.postContent}
                    </div>
                  </div>
                ))
              ) : (
                <Empty description="暂无人员登记信息" />
              )}
            </div>
          </div>
        )}
      </Drawer>

      {/* 新增 / 编辑两群处置弹窗（含右侧文本识别面板） */}
      <Modal
        open={groupDialogOpen}
        onCancel={() => setGroupDialogOpen(false)}
        width={980}
        okText={editingGroup ? '确认保存' : '确认新增'}
        cancelText="取消"
        title={editingGroup ? '编辑两群处置' : '新增两群处置'}
        onOk={async () => {
          const vals = await groupForm.validateFields();
          saveGroupDisposal(activeEvent.id, {
            id: editingGroup?.id,
            groupName: vals.groupName,
            groupNo: vals.groupNo,
            platform: vals.platform,
            groupType: vals.groupType,
            memberCount: vals.memberCount || 0,
            riskLevel: vals.riskLevel,
            status: vals.status,
            opinion: vals.opinion || '',
            attachments: editingGroup?.attachments || ['群聊截图.png'],
            persons,
          });
          setGroupDialogOpen(false);
        }}
      >
        <div className="grid grid-cols-12 gap-4 pt-2">
          <div className="col-span-7 max-h-[540px] overflow-y-auto pr-2 jytc-scroll">
            <Form form={groupForm} layout="vertical" size="small">
              <div className="grid grid-cols-2 gap-3">
                <Form.Item
                  label="群组名称"
                  name="groupName"
                  rules={[{ required: true, message: '请输入群组名称' }]}
                >
                  <Input placeholder="请输入群组名称" />
                </Form.Item>
                <Form.Item
                  label="群号"
                  name="groupNo"
                  rules={[{ required: true, message: '请输入群号' }]}
                >
                  <Input placeholder="请输入群号" />
                </Form.Item>
                <Form.Item label="群类型" name="platform" rules={[{ required: true }]}>
                  <Select
                    options={['微信群', 'QQ群', '钉钉群', '其他'].map((v) => ({
                      label: v,
                      value: v,
                    }))}
                  />
                </Form.Item>
                <Form.Item label="群组类型" name="groupType" rules={[{ required: true }]}>
                  <Select
                    options={['传播图片', '传播视频', '文字讨论', '细节讨论', '涉事家属'].map(
                      (v) => ({ label: v, value: v })
                    )}
                  />
                </Form.Item>
                <Form.Item label="成员数" name="memberCount">
                  <InputNumber min={1} style={{ width: '100%' }} />
                </Form.Item>
                <Form.Item label="风险等级" name="riskLevel">
                  <Select
                    options={['高风险', '中风险', '低风险'].map((v) => ({
                      label: v,
                      value: v,
                    }))}
                  />
                </Form.Item>
                <Form.Item label="处置状态" name="status">
                  <Select
                    options={['待处置', '已封堵', '已解散'].map((v) => ({
                      label: v,
                      value: v,
                    }))}
                  />
                </Form.Item>
              </div>
              <Form.Item label="研判意见" name="opinion">
                <Input.TextArea rows={2} placeholder="请输入对该群的研判意见和情况说明..." />
              </Form.Item>
            </Form>

            <div className="mt-2 pt-3 border-t border-[#EEEEEE] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-bold text-[#222]">
                  人员信息登记（{persons.length}）
                </span>
                <Button
                  size="small"
                  icon={<UserPlus className="w-3.5 h-3.5" />}
                  onClick={() =>
                    setPersons((prev) => [
                      ...prev,
                      {
                        id: `gp-${Date.now()}`,
                        account: '',
                        name: '',
                        memberType: '群成员',
                        idCard: '',
                        phone: '',
                        hometown: '',
                        postContent: '',
                      },
                    ])
                  }
                >
                  添加人员
                </Button>
              </div>

              {persons.map((p, idx) => (
                <div
                  key={p.id}
                  className="p-2.5 rounded border border-[#E5E7EB] bg-[#FAFAFA] space-y-2 text-[12px]"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#075EFF]">人员 {idx + 1}</span>
                    <Button
                      danger
                      type="text"
                      size="small"
                      onClick={() => setPersons((prev) => prev.filter((x) => x.id !== p.id))}
                    >
                      删除
                    </Button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Input
                      size="small"
                      placeholder="发帖人账号"
                      value={p.account}
                      onChange={(e) =>
                        setPersons((prev) =>
                          prev.map((x) =>
                            x.id === p.id ? { ...x, account: e.target.value } : x
                          )
                        )
                      }
                    />
                    <Input
                      size="small"
                      placeholder="姓名"
                      value={p.name}
                      onChange={(e) =>
                        setPersons((prev) =>
                          prev.map((x) => (x.id === p.id ? { ...x, name: e.target.value } : x))
                        )
                      }
                    />
                    <Input
                      size="small"
                      placeholder="手机号"
                      value={p.phone}
                      onChange={(e) =>
                        setPersons((prev) =>
                          prev.map((x) => (x.id === p.id ? { ...x, phone: e.target.value } : x))
                        )
                      }
                    />
                  </div>
                  <Input
                    size="small"
                    placeholder="发帖内容"
                    value={p.postContent}
                    onChange={(e) =>
                      setPersons((prev) =>
                        prev.map((x) =>
                          x.id === p.id ? { ...x, postContent: e.target.value } : x
                        )
                      )
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          {/* 右侧文本智能识别面板 */}
          <div className="col-span-5 bg-[#F5F8FF] border border-[#D8E2FF] rounded-lg p-4 flex flex-col gap-3">
            <div className="flex items-center gap-2 text-[14px] font-bold text-[#075EFF]">
              <Sparkles className="w-4 h-4" />
              <span>文本智能识别</span>
            </div>
            <div className="text-[12px] text-[#555] leading-relaxed">
              粘贴聊天记录、通报文本等原始信息，系统将自动识别群组信息与发帖人档案并回填至左侧表单。
            </div>
            <Input.TextArea
              rows={9}
              value={rawRecognitionText}
              onChange={(e) => setRawRecognitionText(e.target.value)}
              placeholder="示例：群名：万达商户诉求2群，群号：wx_88120，成员128人。管理员王建军 13952309912 在群内转发现场聚集视频..."
            />
            <div className="flex items-center justify-between gap-2">
              <Button
                size="small"
                onClick={() =>
                  setRawRecognitionText(
                    '群名：万达广场商户诉求交流2群，群号：wx_881204，共136人。群主王建军（手机13952309912）转发聚集现场视频号召下午集中讨论。'
                  )
                }
              >
                填入示例文本
              </Button>
              <Button
                type="primary"
                icon={<Wand2 className="w-3.5 h-3.5" />}
                onClick={handleRecognizeText}
              >
                一键识别
              </Button>
            </div>
          </div>
        </div>
      </Modal>

      {/* 两群批量导入弹窗 */}
      <Modal
        open={importModalOpen}
        onCancel={() => setImportModalOpen(false)}
        width={520}
        title="导入两群处置群组"
        footer={[
          <Button key="close" onClick={() => setImportModalOpen(false)}>
            关闭
          </Button>,
          <Button
            key="upload"
            type="primary"
            disabled={!importUploaded}
            onClick={() => {
              importGroupDisposals(activeEvent.id, [
                {
                  groupName: '导入群组：清江浦商圈商户互通群',
                  groupNo: 'wx_imp_301',
                  platform: '微信群',
                  groupType: '文字讨论',
                  memberCount: 92,
                  riskLevel: '中风险',
                  status: '待处置',
                  opinion: 'Excel 批量导入纳管群组',
                  attachments: [],
                  persons: [],
                },
              ]);
              setImportResult({
                successCount: 1,
                failCount: 1,
                failRows: [{ rowNo: 3, reason: '群号为空或格式不正确' }],
              });
              message.warning('导入完成：成功 1 条，失败 1 条');
            }}
          >
            上传并解析
          </Button>,
        ]}
      >
        <div className="space-y-3 py-2">
          <div className="flex items-center justify-between text-[12.5px] text-[#555]">
            <span>请上传 .xlsx 或 .xls 格式的 Excel 文件</span>
            <Button
              type="link"
              size="small"
              icon={<Download className="w-3.5 h-3.5" />}
              onClick={() => message.success('已下载「两群处置导入模板.xlsx」')}
            >
              下载模板
            </Button>
          </div>

          <div
            onClick={() => setImportUploaded(true)}
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
              importUploaded
                ? 'border-[#009966] bg-[#ECFDF5]/60'
                : 'border-[#D1D5DB] hover:border-[#075EFF] bg-[#FAFAFA]'
            }`}
          >
            <Upload className="w-7 h-7 mx-auto text-[#075EFF] mb-2" />
            <div className="text-[13px] font-medium text-[#222]">
              {importUploaded
                ? '已选择文件：两群处置排查表_1218.xlsx（点击可更换）'
                : '点击此处模拟选择 Excel 文件上传'}
            </div>
          </div>

          {importResult && (
            <div className="p-3 rounded bg-[#F9FAFB] border border-[#E5E7EB] space-y-2 text-[12.5px]">
              <div className="font-semibold text-[#222]">导入结果</div>
              <div className="flex items-center gap-4">
                <span className="text-[#009966]">
                  成功：<strong>{importResult.successCount}</strong> 条
                </span>
                <span className="text-[#F5222D]">
                  失败：<strong>{importResult.failCount}</strong> 条
                </span>
              </div>
              {importResult.failRows.map((r) => (
                <div
                  key={r.rowNo}
                  className="flex justify-between text-[12px] text-[#B91C1C] bg-[#FFF1F0] px-2.5 py-1 rounded"
                >
                  <span>第 {r.rowNo} 行</span>
                  <span>{r.reason}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
