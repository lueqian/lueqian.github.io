import React, { useEffect, useRef, useState } from 'react';
import {
  App,
  Button,
  Checkbox,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Tag,
} from 'antd';
import {
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  FileText,
  MessageSquarePlus,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { DEPARTMENT_OPTIONS, SITE_SOURCE_OPTIONS } from '../../mock-data';
import { ControlSubTabKey, useAppStore } from '../../store';
import { CommandTemplate, KeyPersonSource } from '../../types';

export const Stage2ControlDeploy: React.FC<{ onEdit: () => void }> = ({ onEdit }) => {
  const { message } = App.useApp();
  const {
    activeEvent,
    controlSubTab,
    setControlSubTab,
    highlightedPersonId,
    commandTemplates,
    submitArticlesToDisposal,
    submitPersonPostsToDisposal,
    addPersonSource,
    issueSceneCommand,
    toggleSceneChecklist,
    submitSceneFeedback,
    syncAiReportToStageReport,
    setDetailStep,
    setDisposalSubTab,
  } = useAppStore();

  const [selectedArticleIds, setSelectedArticleIds] = useState<string[]>([]);
  const [selectedPersonId, setSelectedPersonId] = useState<string>('');
  const [selectedPostIds, setSelectedPostIds] = useState<string[]>([]);
  const [personKeyword, setPersonKeyword] = useState('');

  // 关联账号弹窗
  const [addPersonModalOpen, setAddPersonModalOpen] = useState(false);
  const [personForm] = Form.useForm();

  // 下达防控提示弹窗
  const [issueCmdModalOpen, setIssueCmdModalOpen] = useState(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [receiverDept, setReceiverDept] = useState<string>('清江浦区分局');
  const [receiverUser, setReceiverUser] = useState<string>('李明辉');
  const [signTimeoutHours, setSignTimeoutHours] = useState<number>(2);

  // 提交处置反馈弹窗
  const [feedbackCmdId, setFeedbackCmdId] = useState<string>('');
  const [feedbackContent, setFeedbackContent] = useState<string>('');

  // AI 报告弹窗
  const [aiReportModalOpen, setAiReportModalOpen] = useState(false);
  const [aiReportTitle, setAiReportTitle] = useState('');
  const [aiReportContent, setAiReportContent] = useState('');
  const [aiReportEditing, setAiReportEditing] = useState(false);

  const personCardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    if (!activeEvent) return;
    if (highlightedPersonId) {
      setSelectedPersonId(highlightedPersonId);
      window.setTimeout(() => {
        personCardRefs.current[highlightedPersonId]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 150);
    } else if (activeEvent.personSources.length && !selectedPersonId) {
      setSelectedPersonId(activeEvent.personSources[0].userId);
    }
  }, [activeEvent?.id, highlightedPersonId]);

  if (!activeEvent) return null;

  const currentPerson =
    activeEvent.personSources.find((p) => p.userId === selectedPersonId) ||
    activeEvent.personSources[0] ||
    null;

  const filteredPersons = activeEvent.personSources.filter((p) => {
    if (!personKeyword.trim()) return true;
    const q = personKeyword.trim().toLowerCase();
    return p.userName.toLowerCase().includes(q) || p.userId.toLowerCase().includes(q);
  });

  const handleOpenAiReport = () => {
    setAiReportTitle(`${activeEvent.title} - 布控阶段AI研判报告`);
    if (!aiReportContent) {
      generateAiReportDraft();
    }
    setAiReportEditing(false);
    setAiReportModalOpen(true);
  };

  const generateAiReportDraft = () => {
    setAiReportContent(
      `# ${activeEvent.title} 布控AI研判报告\n\n### 一、全网布控态势\n专题关键词：\`${activeEvent.networkConfig.keywords}\`\n当前全网累计传播量约 **${activeEvent.volume.toLocaleString()}**，24小时趋势：**${activeEvent.trend}**（小时增长率 ${activeEvent.growthRatePerHour}%）。\n\n### 二、重点源与现场防控情况\n- 已纳管重点源监控账号 **${activeEvent.personSources.length} 个**，抓取预警贴文 **${activeEvent.networkArticles.length} 条**。\n- 现场已下达防控提示 **${activeEvent.sceneCommands.length} 条**。\n\n### 三、研判建议\n${activeEvent.aiJudgement.summary}`
    );
  };

  const subTabs: { key: ControlSubTabKey; label: string; count: number }[] = [
    { key: 'network', label: '全网预警', count: activeEvent.networkArticles.length },
    { key: 'scene', label: '现场防控', count: activeEvent.sceneCommands.length },
    { key: 'person', label: '人员管控', count: activeEvent.personSources.length },
  ];

  return (
    <div className="bg-white rounded-lg border border-[#EAECEF] p-5 space-y-4">
      {/* 头部子 Tab 与操作 */}
      <div className="flex items-center justify-between gap-3 flex-wrap pb-3 border-b border-[#F0F0F0]">
        <div className="flex items-center gap-2">
          {subTabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setControlSubTab(t.key)}
              className={`px-3.5 py-1.5 rounded-md text-[13.5px] font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                controlSubTab === t.key
                  ? 'bg-[#075EFF] text-white shadow-sm'
                  : 'bg-[#F5F7FA] text-[#555] hover:bg-[#EAEFF8]'
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[11px] ${
                  controlSubTab === t.key
                    ? 'bg-white/20 text-white'
                    : 'bg-white text-[#666]'
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Button size="small" icon={<Edit3 className="w-3.5 h-3.5" />} onClick={onEdit}>
            编辑
          </Button>
          <Button
            type="primary"
            size="small"
            icon={<FileText className="w-3.5 h-3.5" />}
            onClick={handleOpenAiReport}
          >
            AI 报告
          </Button>
        </div>
      </div>

      {/* 子 Tab 1：全网预警 */}
      {controlSubTab === 'network' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2 p-3 rounded-md bg-[#F6F8FC] border border-[#E5ECF6] text-[12.5px]">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-[#075EFF]">生效关键词：</span>
              <code className="px-2 py-0.5 rounded bg-white border border-[#D8E2FF] text-[#222]">
                {activeEvent.networkConfig.keywords}
              </code>
              <span className="text-[#666]">
                信源：{activeEvent.networkConfig.siteTypes.join('、')}
              </span>
            </div>
            {selectedArticleIds.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-[#075EFF] font-semibold">
                  已选中 {selectedArticleIds.length} 条数据
                </span>
                <Button size="small" onClick={() => setSelectedArticleIds([])}>
                  取消全选
                </Button>
                <Button
                  type="primary"
                  size="small"
                  onClick={() => {
                    submitArticlesToDisposal(activeEvent.id, selectedArticleIds);
                    setSelectedArticleIds([]);
                  }}
                >
                  提交处置
                </Button>
              </div>
            )}
          </div>

          {activeEvent.networkArticles.length > 0 ? (
            <div className="space-y-2.5">
              {activeEvent.networkArticles.map((art) => {
                const checked = selectedArticleIds.includes(art.id);
                return (
                  <div
                    key={art.id}
                    className={`p-3.5 rounded-lg border transition-colors ${
                      checked
                        ? 'border-[#075EFF] bg-[#F5F8FF]'
                        : 'border-[#E5E7EB] bg-white hover:border-[#C7D2FE]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={checked}
                        onChange={(e) => {
                          setSelectedArticleIds((prev) =>
                            e.target.checked
                              ? [...prev, art.id]
                              : prev.filter((id) => id !== art.id)
                          );
                        }}
                      />
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <div className="flex items-center gap-2 min-w-0">
                            <Tag color="blue" className="!m-0 text-[11px]">
                              {art.siteName}
                            </Tag>
                            <span className="font-bold text-[14px] text-[#222] truncate">
                              {art.title}
                            </span>
                            <Tag
                              color={art.riskLevel === '红色' ? 'red' : 'orange'}
                              className="!m-0 text-[11px]"
                            >
                              {art.riskLevel}
                            </Tag>
                          </div>
                          {art.disposed ? (
                            <Button
                              type="link"
                              size="small"
                              className="!p-0 text-[#009966]"
                              onClick={() => {
                                setDetailStep('dispose');
                                setDisposalSubTab('online');
                              }}
                            >
                              已进入网上处置 →
                            </Button>
                          ) : (
                            <Tag className="!m-0 text-[11px]">待研判处置</Tag>
                          )}
                        </div>
                        <p className="text-[13px] text-[#444] leading-relaxed">
                          {art.content}
                        </p>
                        <div className="flex items-center gap-4 text-[12px] text-[#666]">
                          <span>作者：{art.authorName}</span>
                          <span>发布时间：{art.publishTime}</span>
                          <span>转发：{art.repostCount}</span>
                          <span>评论：{art.commentCount}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <Empty description="当前专题暂未采集到新增全网预警数据" />
          )}
        </div>
      )}

      {/* 子 Tab 2：现场防控 */}
      {controlSubTab === 'scene' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-bold text-[#222]">
                区县指挥中心防控提示
              </span>
              <span className="text-[12px] text-[#666]">
                共 {activeEvent.sceneCommands.length} 条提示
              </span>
            </div>
            <Button
              type="primary"
              size="small"
              className="!bg-[#009966] !border-[#009966]"
              icon={<Send className="w-3.5 h-3.5" />}
              onClick={() => {
                setSelectedTemplateId(commandTemplates[0]?.id || '');
                setReceiverDept('清江浦区分局');
                setReceiverUser('李明辉');
                setIssueCmdModalOpen(true);
              }}
            >
              下达防控提示
            </Button>
          </div>

          {activeEvent.sceneCommands.length > 0 ? (
            <div className="space-y-3">
              {activeEvent.sceneCommands.map((cmd) => (
                <div
                  key={cmd.id}
                  className="rounded-lg border border-[#E5E7EB] bg-[#FBFDFC] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="text-[15px] font-bold text-[#222]">{cmd.name}</span>
                      <Tag
                        color={
                          cmd.status === '已完成'
                            ? 'success'
                            : cmd.status === '已超时'
                            ? 'error'
                            : cmd.status === '已签收'
                            ? 'processing'
                            : 'warning'
                        }
                        className="!m-0"
                      >
                        {cmd.status}
                      </Tag>
                    </div>
                    <div className="flex items-center gap-3 text-[12px] text-[#666]">
                      <span>
                        接收：{cmd.receiverDept}（{cmd.receiverUser}）
                      </span>
                      <span>下发：{cmd.issuedTime}</span>
                      {cmd.signedTime && <span>签收：{cmd.signedTime}</span>}
                      <Button
                        type="primary"
                        size="small"
                        onClick={() => {
                          setFeedbackCmdId(cmd.id);
                          setFeedbackContent('');
                        }}
                      >
                        提交反馈
                      </Button>
                    </div>
                  </div>

                  <div className="text-[13px] text-[#333] bg-white p-2.5 rounded border border-[#EEEEEE]">
                    <span className="font-semibold text-[#009966]">防控提示要求：</span>
                    {cmd.requirement}
                  </div>

                  <div>
                    <div className="text-[12px] font-semibold text-[#555] mb-1.5">
                      提示清单（点击勾选完成状态）
                    </div>
                    <div className="space-y-1.5">
                      {cmd.checklist.map((item) => (
                        <div key={item.id} className="flex items-center gap-2">
                          <Checkbox
                            checked={item.checked}
                            onChange={() =>
                              toggleSceneChecklist(activeEvent.id, cmd.id, item.id)
                            }
                          >
                            <span
                              className={`text-[13px] ${
                                item.checked ? 'line-through text-[#999]' : 'text-[#222]'
                              }`}
                            >
                              {item.text}
                            </span>
                          </Checkbox>
                        </div>
                      ))}
                    </div>
                  </div>

                  {cmd.feedbacks.length > 0 && (
                    <div className="pt-2 border-t border-[#EEEEEE] space-y-1.5">
                      <div className="text-[12px] font-semibold text-[#555]">反馈记录</div>
                      {cmd.feedbacks.map((fb) => (
                        <div
                          key={fb.id}
                          className="text-[12.5px] bg-white px-3 py-2 rounded border border-[#E5E7EB]"
                        >
                          <div className="flex items-center justify-between text-[11.5px] text-[#777] mb-0.5">
                            <span>{fb.author}</span>
                            <span>{fb.time}</span>
                          </div>
                          <div className="text-[#222]">{fb.content}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <Empty description="暂无现场防控指令，点击右上角「下达防控提示」快速派发" />
          )}
        </div>
      )}

      {/* 子 Tab 3：人员管控 */}
      {controlSubTab === 'person' && (
        <div className="grid grid-cols-12 gap-4 min-h-[420px]">
          {/* 左侧重点源账号列表 */}
          <div className="col-span-4 border border-[#EAECEF] rounded-lg p-3 bg-[#FAFBFD] flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13.5px] font-bold text-[#222]">
                重点人员管控（{activeEvent.personSources.length}）
              </span>
              <Button
                size="small"
                type="primary"
                ghost
                icon={<UserPlus className="w-3.5 h-3.5" />}
                onClick={() => {
                  personForm.resetFields();
                  setAddPersonModalOpen(true);
                }}
              >
                关联账号
              </Button>
            </div>
            <Input
              allowClear
              size="small"
              prefix={<Search className="w-3.5 h-3.5 text-[#999]" />}
              placeholder="请输入账号名或账号ID"
              value={personKeyword}
              onChange={(e) => setPersonKeyword(e.target.value)}
            />

            <div className="flex-1 overflow-y-auto space-y-2 jytc-scroll">
              {filteredPersons.length > 0 ? (
                filteredPersons.map((p) => {
                  const isActive = currentPerson?.userId === p.userId;
                  const isHighlighted = highlightedPersonId === p.userId;
                  return (
                    <div
                      key={p.userId}
                      ref={(el) => {
                        personCardRefs.current[p.userId] = el;
                      }}
                      onClick={() => {
                        setSelectedPersonId(p.userId);
                        setSelectedPostIds([]);
                      }}
                      className={`p-3 rounded-lg border cursor-pointer transition-all ${
                        isHighlighted
                          ? 'jytc-highlight-card'
                          : isActive
                          ? 'border-[#075EFF] bg-white shadow-sm'
                          : 'border-[#E5E7EB] bg-white hover:border-[#075EFF]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[13.5px] text-[#222] truncate">
                          {p.userName}
                        </span>
                        <Tag color="blue" className="!m-0 text-[11px]">
                          {p.siteName}
                        </Tag>
                      </div>
                      <div className="text-[11.5px] text-[#666] mt-1 flex items-center justify-between">
                        <span>发文 {p.postCnt}</span>
                        <span>粉丝 {p.fansCount.toLocaleString()}</span>
                      </div>
                      <div className="mt-1.5 flex items-center justify-between">
                        <Tag color="red" className="!m-0 text-[10px]">
                          {p.riskTag}
                        </Tag>
                        <span className="inline-flex items-center gap-0.5 text-[11px] text-[#075EFF]">
                          查看主页 <ExternalLink className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  );
                })
              ) : (
                <Empty description="暂无已添加人员" />
              )}
            </div>
          </div>

          {/* 右侧账号发帖流 */}
          <div className="col-span-8 border border-[#EAECEF] rounded-lg p-4 flex flex-col gap-3">
            {currentPerson ? (
              <>
                <div className="flex items-center justify-between pb-2 border-b border-[#F0F0F0]">
                  <div>
                    <span className="text-[14px] font-bold text-[#222]">
                      {currentPerson.userName} · 最新监控动态
                    </span>
                    <span className="text-[12px] text-[#666] ml-2">
                      账号ID：{currentPerson.userId}
                    </span>
                  </div>
                  {selectedPostIds.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] text-[#075EFF] font-semibold">
                        已选中 {selectedPostIds.length} 条数据
                      </span>
                      <Button size="small" onClick={() => setSelectedPostIds([])}>
                        取消全选
                      </Button>
                      <Button
                        type="primary"
                        size="small"
                        onClick={() => {
                          submitPersonPostsToDisposal(
                            activeEvent.id,
                            currentPerson.userId,
                            selectedPostIds
                          );
                          setSelectedPostIds([]);
                        }}
                      >
                        提交处置
                      </Button>
                    </div>
                  )}
                </div>

                {currentPerson.posts.length > 0 ? (
                  <div className="space-y-2.5">
                    {currentPerson.posts.map((post) => {
                      const checked = selectedPostIds.includes(post.id);
                      return (
                        <div
                          key={post.id}
                          className={`p-3 rounded-lg border ${
                            checked
                              ? 'border-[#075EFF] bg-[#F5F8FF]'
                              : 'border-[#E5E7EB] bg-white'
                          }`}
                        >
                          <div className="flex items-start gap-2.5">
                            <Checkbox
                              checked={checked}
                              onChange={(e) =>
                                setSelectedPostIds((prev) =>
                                  e.target.checked
                                    ? [...prev, post.id]
                                    : prev.filter((id) => id !== post.id)
                                )
                              }
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-[13.5px] text-[#222]">
                                  {post.title}
                                </span>
                                {post.disposed && (
                                  <Tag color="success" className="!m-0 text-[11px]">
                                    已提交处置
                                  </Tag>
                                )}
                              </div>
                              <p className="text-[12.5px] text-[#444]">{post.content}</p>
                              <div className="text-[11.5px] text-[#777] flex items-center gap-4">
                                <span>平台：{post.siteName}</span>
                                <span>发布时间：{post.publishTime}</span>
                                <span>互动量：{post.interactCount}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <Empty description="该监控账号暂无新增贴文" />
                )}
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <Empty description="请先在左侧选择或关联重点监控账号" />
              </div>
            )}
          </div>
        </div>
      )}

      {/* 关联账号弹窗 */}
      <Modal
        open={addPersonModalOpen}
        onCancel={() => setAddPersonModalOpen(false)}
        width={480}
        okText="确认关联"
        cancelText="取消"
        title="新增关联管控账号"
        onOk={async () => {
          const vals = await personForm.validateFields();
          const newPerson: KeyPersonSource = {
            userId: vals.userId,
            userName: vals.userName,
            siteName: vals.siteName,
            postCnt: 68,
            fansCount: 12400,
            riskTag: vals.riskTag || '重点关注账号',
            homeUrl: `https://example.com/${vals.userId}`,
            posts: [
              {
                id: `kp-${Date.now()}`,
                title: `${activeEvent.dutyArea}事件最新现场关注贴`,
                content: '新增监控账号抓取到的首条事件关联贴文。',
                publishTime: '2026-12-18 11:15:00',
                siteName: vals.siteName,
                url: `https://example.com/post/${Date.now()}`,
                interactCount: 320,
                disposed: false,
              },
            ],
          };
          addPersonSource(activeEvent.id, newPerson);
          setSelectedPersonId(newPerson.userId);
          setAddPersonModalOpen(false);
        }}
      >
        <Form form={personForm} layout="vertical" className="pt-2">
          <Form.Item
            label="账号昵称"
            name="userName"
            rules={[{ required: true, message: '请输入账号昵称' }]}
          >
            <Input placeholder="例如：淮安身边事" />
          </Form.Item>
          <Form.Item
            label="账号ID"
            name="userId"
            rules={[{ required: true, message: '请输入账号ID' }]}
          >
            <Input placeholder="例如：dy_881203" />
          </Form.Item>
          <Form.Item
            label="所属平台"
            name="siteName"
            initialValue="抖音"
            rules={[{ required: true }]}
          >
            <Select options={SITE_SOURCE_OPTIONS.map((s) => ({ label: s, value: s }))} />
          </Form.Item>
          <Form.Item label="风险标签" name="riskTag" initialValue="重点传播源">
            <Input />
          </Form.Item>
        </Form>
      </Modal>

      {/* 下达防控提示弹窗 */}
      <Modal
        open={issueCmdModalOpen}
        onCancel={() => setIssueCmdModalOpen(false)}
        width={640}
        okText="确认下达"
        cancelText="取消"
        title="选择防控提示下达"
        onOk={() => {
          const tpl = commandTemplates.find((t) => t.id === selectedTemplateId);
          if (!tpl) {
            message.warning('请选择防控提示模板');
            return;
          }
          issueSceneCommand(activeEvent.id, {
            template: tpl,
            receiverDept,
            receiverUser,
            signTimeoutHours,
          });
          setIssueCmdModalOpen(false);
        }}
      >
        <div className="space-y-3 pt-2">
          <div>
            <div className="text-[13px] font-semibold text-[#222] mb-1.5">选择防控提示模板</div>
            <div className="space-y-2 max-h-[220px] overflow-y-auto jytc-scroll">
              {commandTemplates.map((tpl: CommandTemplate) => (
                <div
                  key={tpl.id}
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`p-3 rounded-lg border cursor-pointer ${
                    selectedTemplateId === tpl.id
                      ? 'border-[#009966] bg-[#ECFDF5]/60'
                      : 'border-[#E5E7EB] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[13.5px] text-[#222]">{tpl.name}</span>
                    <span className="text-[11px] text-[#009966]">{tpl.checklist.length} 项清单</span>
                  </div>
                  <div className="text-[12px] text-[#666] mt-1">{tpl.requirement}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <div className="text-[12.5px] text-[#555] mb-1">接收单位</div>
              <Select
                style={{ width: '100%' }}
                value={receiverDept}
                onChange={setReceiverDept}
                options={DEPARTMENT_OPTIONS.map((d) => ({ label: d.label, value: d.label }))}
              />
            </div>
            <div>
              <div className="text-[12.5px] text-[#555] mb-1">接收人</div>
              <Input value={receiverUser} onChange={(e) => setReceiverUser(e.target.value)} />
            </div>
            <div>
              <div className="text-[12.5px] text-[#555] mb-1">签收超时时间（小时）</div>
              <InputNumber
                min={1}
                max={48}
                style={{ width: '100%' }}
                value={signTimeoutHours}
                onChange={(v) => setSignTimeoutHours(v || 2)}
              />
            </div>
          </div>
        </div>
      </Modal>

      {/* 提交处置反馈弹窗 */}
      <Modal
        open={!!feedbackCmdId}
        onCancel={() => setFeedbackCmdId('')}
        width={520}
        okText="确认反馈"
        cancelText="取消"
        title="提交处置反馈"
        onOk={() => {
          if (!feedbackContent.trim()) {
            message.warning('请输入处置反馈内容');
            return;
          }
          submitSceneFeedback(activeEvent.id, feedbackCmdId, feedbackContent.trim());
          setFeedbackCmdId('');
        }}
      >
        <div className="py-2 space-y-2">
          <div className="text-[13px] text-[#555]">反馈内容</div>
          <Input.TextArea
            rows={4}
            value={feedbackContent}
            onChange={(e) => setFeedbackContent(e.target.value)}
            placeholder="请输入处置反馈内容，包括已采取的措施、处置结果等"
          />
        </div>
      </Modal>

      {/* AI 报告弹窗 */}
      <Modal
        open={aiReportModalOpen}
        onCancel={() => setAiReportModalOpen(false)}
        width={780}
        title={
          <div className="flex items-center justify-between pr-8">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#075EFF]" />
              <span>布控 AI 舆情处置报告</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="small"
                icon={<RefreshCw className="w-3.5 h-3.5" />}
                onClick={() => {
                  generateAiReportDraft();
                  message.success('已重新生成 AI 报告草稿');
                }}
              >
                重新生成
              </Button>
              <Button
                size="small"
                icon={<Edit3 className="w-3.5 h-3.5" />}
                onClick={() => setAiReportEditing((v) => !v)}
              >
                {aiReportEditing ? '完成编辑' : '编辑内容'}
              </Button>
            </div>
          </div>
        }
        footer={[
          <Button
            key="copy"
            icon={<Copy className="w-3.5 h-3.5" />}
            onClick={() => {
              if (navigator.clipboard?.writeText) {
                navigator.clipboard.writeText(aiReportContent).catch(() => {});
              }
              message.success('已复制报告正文');
            }}
          >
            复制内容
          </Button>,
          <Button
            key="draft"
            onClick={() => {
              message.success('已暂存报告草稿');
            }}
          >
            暂存
          </Button>,
          <Button
            key="sync"
            type="primary"
            icon={<CheckCircle2 className="w-3.5 h-3.5" />}
            onClick={() => {
              syncAiReportToStageReport(activeEvent.id, aiReportTitle, aiReportContent);
              setAiReportModalOpen(false);
            }}
          >
            同步至阶段报告
          </Button>,
        ]}
      >
        <div className="space-y-3 py-2">
          <Input
            value={aiReportTitle}
            onChange={(e) => setAiReportTitle(e.target.value)}
            prefix={<span className="text-[#888] text-[12px]">报告标题：</span>}
          />
          {aiReportEditing ? (
            <Input.TextArea
              rows={13}
              value={aiReportContent}
              onChange={(e) => setAiReportContent(e.target.value)}
            />
          ) : (
            <div className="p-4 rounded-lg bg-[#F9FAFB] border border-[#E5E7EB] max-h-[380px] overflow-y-auto whitespace-pre-wrap text-[13.5px] leading-relaxed text-[#222] jytc-scroll">
              {aiReportContent}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
