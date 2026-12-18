import React, { useEffect, useState } from 'react';
import {
  App,
  Button,
  Cascader,
  Checkbox,
  DatePicker,
  Form,
  Input,
  Modal,
  Select,
  Tabs,
  Tag,
} from 'antd';
import dayjs from 'dayjs';
import {
  Bell,
  Briefcase,
  ChevronRight,
  Clock,
  Info,
  ShieldAlert,
  Sparkles,
  Users,
  Wand2,
} from 'lucide-react';
import {
  buildAiDesignFromIntranetAlert,
  DISTRICT_OPTIONS,
  OPINION_TYPE_TREE,
  RISK_LEVEL_OPTIONS,
  SITE_SOURCE_OPTIONS,
} from '../../mock-data';
import { useAppStore } from '../../store';
import { AiJudgement, RiskLevel, SimilarCase } from '../../types';
import { SceneThumbnailCell } from '../SceneMediaPreview';
import { DepartmentMultiSelect } from './DepartmentMultiSelect';
import { IntranetAlertCard } from './IntranetAlertCard';

const DEFAULT_SIMILAR_CASES: SimilarCase[] = [
  {
    id: 'def-sim-1',
    title: '2025年12月市区商业综合体商户租赁纠纷舆情处置',
    similarity: 91,
    occurTime: '2025-12-03 14:20',
    dutyArea: '清江浦区',
    riskPoints: '商户现场拉横幅视频易在抖音同城迅速放大，衍生不实冲突传言。',
    controlKeyPoints: '接报后15分钟内上线地标词+纠纷词全网预警，同步联合属地分局开展现场劝导。',
  },
  {
    id: 'def-sim-2',
    title: '2026年02月居民区停水停电引发群聊聚集预警事件',
    similarity: 83,
    occurTime: '2026-02-11 19:05',
    dutyArea: '洪泽区',
    riskPoints: '微信业主群串联号召线下聚集，跨平台扩散速度较快。',
    controlKeyPoints: '及时纳入“两群处置”台账，协调社区及责任单位第一时间发布抢修节点公告。',
  },
];

export const CreateEventDialog: React.FC = () => {
  const { message } = App.useApp();
  const {
    currentUser,
    createDialog,
    closeCreateEventDialog,
    submitCreateEvent,
    openEventDetail,
  } = useAppStore();

  const [form] = Form.useForm();
  const [rightTab, setRightTab] = useState<'analysis' | 'cases'>('analysis');
  const [aiKeywordLoading, setAiKeywordLoading] = useState(false);
  const [aiSourceFields, setAiSourceFields] = useState<string[]>([]);
  const [aiJudgement, setAiJudgement] = useState<AiJudgement>({
    riskLevelSuggestion: '橙色',
    summary: '填写事件概述或导入内网警情后，AI 将自动生成风险评估与处置建议。',
    keyObservations: ['核实事发地现场秩序情况。', '持续排查抖音、微博同城转发情况。'],
  });
  const [similarCases, setSimilarCases] = useState<SimilarCase[]>(DEFAULT_SIMILAR_CASES);
  const [expandedCaseId, setExpandedCaseId] = useState<string>('def-sim-1');

  const isIntranetMode = createDialog.mode === 'intranet' && !!createDialog.intranetAlert;
  const isControlMode = createDialog.mode === 'control';

  useEffect(() => {
    if (!createDialog.open) return;
    setRightTab('analysis');

    if (isIntranetMode && createDialog.intranetAlert) {
      const alert = createDialog.intranetAlert;
      const designed = buildAiDesignFromIntranetAlert(alert);

      form.setFieldsValue({
        eventTitle: designed.suggestedTitle,
        eventSummary: designed.suggestedSummary,
        eventType: designed.suggestedOpinionType,
        dutyArea: designed.matchedDistrict,
        visibleDeptCodes: designed.defaultVisibleDepts,
        riskLevel: designed.suggestedRiskLevel,
        occurredTime: dayjs(alert.SCBJSJ),
        reporter: `${alert.JJYXM}（内网派单）`,
        address: alert.SFDZ,
        keywords: designed.networkConfig.keywords,
        priorityPlaces: designed.networkConfig.priorityPlaces,
        excludeWords: designed.networkConfig.excludeWords,
        siteTypes: designed.networkConfig.siteTypes,
        matchMode: designed.networkConfig.matchMode,
        sentiment: designed.networkConfig.sentiment,
        itemType: designed.networkConfig.itemType,
      });
      setAiSourceFields(designed.networkConfig.aiSourceFields || []);
      setAiJudgement(designed.aiJudgement);
      setSimilarCases(designed.similarCases);
      setExpandedCaseId(designed.similarCases[0]?.id || '');
      return;
    }

    if (isControlMode) {
      const title =
        createDialog.prefillMessage?.eventTitle ||
        '淮安区城东医院门前就医停车排队纠纷事件';
      form.setFieldsValue({
        eventTitle: title,
        eventSummary:
          '接手机App现场上报：医院门前早高峰停车排队引发车主争执，现场拍照上传视频至抖音，辖区民警已到场疏导。',
        eventType: ['公共治理', '交通出行'],
        dutyArea: '淮安区',
        visibleDeptCodes: ['wazd', 'zhzx', '淮安区'],
        riskLevel: '橙色',
        occurredTime: dayjs(),
        reporter: '周建（手机App上报）',
        address: '淮安市淮安区城东医院北门',
        keywords: '(淮安区|城东医院) AND (停车|纠纷|排队|吵架)',
        priorityPlaces: '江苏省/淮安市/淮安区',
        excludeWords: '挂号指南、专家坐诊、招聘',
        siteTypes: ['抖音', '微博', '本地论坛', '小红书'],
        matchMode: ['标题', '正文'],
        sentiment: ['负面', '中性'],
        itemType: ['原帖', '转发', '评论'],
      });
      setAiSourceFields([]);
      setAiJudgement({
        riskLevelSuggestion: '橙色',
        sceneDescription: '手机 App 回传现场画面显示医院门前车辆排队较长，现场秩序经交警疏导正在恢复。',
        summary: '就医高峰停车矛盾易触发群众共鸣吐槽，建议立即上线区域关键词监测防止二次发酵。',
        keyObservations: ['重点排查医院定位同城短视频。', '及时对接院方与交警公布便民泊车引导方案。'],
      });
      setSimilarCases(DEFAULT_SIMILAR_CASES);
      return;
    }

    // create 模式默认值
    form.setFieldsValue({
      eventTitle: '',
      eventSummary: '',
      eventType: undefined,
      dutyArea: currentUser.deptCode !== 'wazd' && currentUser.deptCode !== 'zhzx' ? currentUser.deptCode : '清江浦区',
      visibleDeptCodes: Array.from(new Set(['wazd', currentUser.deptCode])),
      riskLevel: '橙色',
      occurredTime: dayjs(),
      reporter: currentUser.name,
      address: '',
      keywords: '',
      priorityPlaces: '江苏省/淮安市',
      excludeWords: '广告、促销、商业推广',
      siteTypes: ['抖音', '微博', '小红书', '今日头条'],
      matchMode: ['标题', '正文'],
      sentiment: ['负面', '中性'],
      itemType: ['原帖', '转发', '评论'],
    });
    setAiSourceFields([]);
    setAiJudgement({
      riskLevelSuggestion: '橙色',
      summary: '填写事件标题与概述后，点击「AI 推荐关键词」或提交后即可生成完整 AI 研判结果。',
      keyObservations: ['建议同步勾选市局指挥中心及属地分局以保障多部门协同处置。'],
    });
    setSimilarCases(DEFAULT_SIMILAR_CASES);
  }, [createDialog.open, createDialog.mode, createDialog.intranetAlert]);

  const handleRegenerateKeywords = () => {
    setAiKeywordLoading(true);
    window.setTimeout(() => {
      if (isIntranetMode && createDialog.intranetAlert) {
        const designed = buildAiDesignFromIntranetAlert(createDialog.intranetAlert);
        form.setFieldsValue({
          keywords: designed.networkConfig.keywords,
          priorityPlaces: designed.networkConfig.priorityPlaces,
          excludeWords: designed.networkConfig.excludeWords,
        });
        setAiSourceFields(designed.networkConfig.aiSourceFields || []);
        message.success('已结合内网警情全要素重新生成 AI 布控关键词');
      } else {
        const title = form.getFieldValue('eventTitle') || '突发事件';
        const area = form.getFieldValue('dutyArea') || '淮安';
        const shortWord = title.replace(/淮安市|事件|网上传播/g, '').slice(0, 6) || '现场';
        form.setFieldsValue({
          keywords: `(${area}|${shortWord}) AND (聚集|维权|冲突|视频|真相)`,
          priorityPlaces: `江苏省/淮安市/${area}`,
          excludeWords: '广告、推广、招商、商业活动',
        });
        message.success('AI 已根据事件标题与概述生成推荐关键词');
      }
      setAiKeywordLoading(false);
    }, 450);
  };

  const handleSubmit = async () => {
    try {
      const vals = await form.validateFields();
      const created = submitCreateEvent({
        title: vals.eventTitle,
        summary: vals.eventSummary,
        opinionType: vals.eventType || ['社会安全', '群体性事件'],
        dutyArea: vals.dutyArea,
        visibleDeptCodes: vals.visibleDeptCodes || [],
        riskLevel: vals.riskLevel as RiskLevel,
        occurTime: vals.occurredTime
          ? dayjs(vals.occurredTime).format('YYYY-MM-DD HH:mm:ss')
          : dayjs().format('YYYY-MM-DD HH:mm:ss'),
        reporter: vals.reporter,
        address: vals.address || `淮安市${vals.dutyArea}`,
        networkConfig: {
          keywords: vals.keywords,
          priorityPlaces: vals.priorityPlaces || '',
          excludeWords: vals.excludeWords || '',
          siteTypes: vals.siteTypes || [],
          matchMode: vals.matchMode || [],
          sentiment: vals.sentiment || [],
          itemType: vals.itemType || [],
          aiSourceFields,
        },
        aiJudgement,
        sourceType: isIntranetMode ? 'INTRANET' : isControlMode ? 'APP' : 'MANUAL',
        intranetAlert: createDialog.intranetAlert,
      });

      closeCreateEventDialog();
      if (created.visibleDeptCodes.includes(currentUser.deptCode)) {
        openEventDetail(created.id, 'control', 'network');
      }
    } catch {
      // 校验提示由 Form 自动展示
    }
  };

  const modeTitle = isIntranetMode
    ? '开启警舆同处'
    : isControlMode
    ? '启动网上舆情布控'
    : '新建警情事件';

  const confirmBtnText = isIntranetMode
    ? '确认开启同处并启动布控'
    : isControlMode
    ? '确认启动布控'
    : '确认创建并启动布控';

  return (
    <Modal
      open={createDialog.open}
      onCancel={closeCreateEventDialog}
      width={1260}
      style={{ maxWidth: '94vw', top: 32 }}
      footer={null}
      styles={{ body: { padding: 0 } }}
      title={
        <div className="flex items-center gap-2.5">
          <div
            className={`w-7 h-7 rounded-full flex items-center justify-center ${
              isIntranetMode
                ? 'bg-[#075EFF]/10 text-[#075EFF]'
                : isControlMode
                ? 'bg-[#075EFF]/10 text-[#075EFF]'
                : 'bg-[#ED1C24]/10 text-[#ED1C24]'
            }`}
          >
            {isIntranetMode ? (
              <ShieldAlert className="w-4 h-4" />
            ) : (
              <Bell className="w-4 h-4" />
            )}
          </div>
          <span className="text-[16px] font-semibold text-[#222]">{modeTitle}</span>
        </div>
      }
    >
      <div className="flex h-[700px] border-t border-[#EEEEEE]">
        {/* 左侧表单区域 */}
        <div className="flex-1 min-w-0 flex flex-col">
          <div className="flex-1 overflow-y-auto p-5 space-y-4 jytc-scroll">
            {/* 内网警情原始结构化卡片（单层直展，无外层Collapse嵌套） */}
            {isIntranetMode && createDialog.intranetAlert && (
              <IntranetAlertCard
                alert={createDialog.intranetAlert}
                compact
                collapsible
              />
            )}

            {/* 手机App上报附件 */}
            {isControlMode && (
              <div className="p-3 rounded-lg bg-[#F5F8FF] border border-[#D8E2FF]">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[#222]">
                    <span>现场情况</span>
                    <Tag color="blue" className="!m-0 text-[11px]">
                      手机App上报
                    </Tag>
                  </div>
                  <span className="text-[12px] text-[#666]">淮安区</span>
                </div>
                <div className="w-[220px]">
                  <SceneThumbnailCell
                    files={[
                      {
                        id: 'ctrl-v1',
                        name: '医院门口现场上报视频.mp4',
                        type: 'video',
                        sizeText: '11.2 MB',
                        sceneTag: '医院东门',
                        toneText: '视频 · 00:36',
                        accentColor: '#075eff',
                      },
                    ]}
                  />
                </div>
              </div>
            )}

            <Form form={form} layout="vertical" size="middle">
              {/* 区块1：基础信息与多部门可见配置 */}
              <div className="mb-3 flex items-center gap-2 pb-1.5 border-b border-[#F0F0F0]">
                <span className="w-1 h-4 rounded bg-[#075EFF]" />
                <span className="text-[14px] font-semibold text-[#222]">基础信息与协同归属</span>
                <span className="text-[12px] text-[#888]">标题、概述、主责属地与多部门可见范围</span>
              </div>

              <Form.Item
                label="事件标题"
                name="eventTitle"
                rules={[{ required: true, message: '请输入事件标题' }]}
              >
                <Input maxLength={80} placeholder="请输入事件标题，如：清江浦区某商场群众聚集事件" />
              </Form.Item>

              <Form.Item
                label="事件概述"
                name="eventSummary"
                rules={[{ required: true, message: '请输入事件概述' }]}
              >
                <Input.TextArea
                  rows={3}
                  maxLength={400}
                  placeholder="请简要描述警情事件的经过、现场情况及初步处置情况..."
                />
              </Form.Item>

              <div className="grid grid-cols-2 gap-x-4">
                <Form.Item
                  label="舆情类型"
                  name="eventType"
                  rules={[{ required: true, message: '请选择舆情类型' }]}
                >
                  <Cascader options={OPINION_TYPE_TREE} placeholder="请选择舆情类型" />
                </Form.Item>

                <Form.Item
                  label="主责属地（统计归口）"
                  name="dutyArea"
                  rules={[{ required: true, message: '请选择主责属地' }]}
                >
                  <Select showSearch options={DISTRICT_OPTIONS} placeholder="请选择主责属地" />
                </Form.Item>

                <Form.Item
                  label="风险等级"
                  name="riskLevel"
                  rules={[{ required: true, message: '请选择风险等级' }]}
                >
                  <Select options={RISK_LEVEL_OPTIONS} placeholder="请选择风险等级" />
                </Form.Item>

                <Form.Item
                  label="发生时间"
                  name="occurredTime"
                  rules={[{ required: true, message: '请选择发生时间' }]}
                >
                  <DatePicker showTime style={{ width: '100%' }} />
                </Form.Item>
              </div>

              {/* 方案A核心改造：可见/协同部门多选 */}
              <Form.Item
                label={
                  <div className="flex items-center gap-2">
                    <span>可见 / 协同部门（多选）</span>
                    <span className="text-[11px] font-normal text-[#075EFF] inline-flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      仅所选部门人员可在事件列表中查看与处置本事件
                    </span>
                  </div>
                }
                name="visibleDeptCodes"
                rules={[
                  {
                    required: true,
                    type: 'array',
                    min: 1,
                    message: '请至少选择一个可见部门',
                  },
                ]}
              >
                <DepartmentMultiSelect />
              </Form.Item>

              <div className="grid grid-cols-2 gap-x-4">
                <Form.Item
                  label="上报人 / 派单源"
                  name="reporter"
                  rules={[{ required: true, message: '请输入上报人' }]}
                >
                  <Input placeholder="请输入上报人姓名" />
                </Form.Item>
                <Form.Item label="事发地址" name="address">
                  <Input placeholder="请输入具体事发地点" />
                </Form.Item>
              </div>

              {/* 区块2：网上布控 */}
              <div className="mt-4 mb-3 flex items-center justify-between pb-1.5 border-b border-[#F0F0F0]">
                <div className="flex items-center gap-2">
                  <span className="w-1 h-4 rounded bg-[#009966]" />
                  <span className="text-[14px] font-semibold text-[#222]">网上布控配置</span>
                  <span className="text-[12px] text-[#888]">关键词、地域范围、排除词、信源</span>
                </div>
                <Button
                  size="small"
                  loading={aiKeywordLoading}
                  className="!text-[#075EFF] !border-[#075EFF] !bg-[#F5F8FF]"
                  icon={<Wand2 className="w-3.5 h-3.5" />}
                  onClick={handleRegenerateKeywords}
                >
                  {isIntranetMode ? 'AI 基于警情重新设计' : 'AI 推荐关键词'}
                </Button>
              </div>

              {/* AI 提取参考范围说明条 */}
              {aiSourceFields.length > 0 && (
                <div className="mb-3 px-3 py-2 rounded-md bg-[#F0F7FF] border border-[#C7E0FF] text-[12px] text-[#1E40AF] flex items-center gap-2 flex-wrap">
                  <Sparkles className="w-3.5 h-3.5 text-[#075EFF] shrink-0" />
                  <span className="font-medium">AI 自动关键词设计参考范围：</span>
                  {aiSourceFields.map((f) => (
                    <Tag key={f} color="blue" className="!m-0 text-[11px]">
                      {f}
                    </Tag>
                  ))}
                </div>
              )}

              <Form.Item
                label="布控关键词配置（支持与/或/括号逻辑）"
                name="keywords"
                rules={[{ required: true, message: '请输入布控关键词' }]}
              >
                <Input.TextArea
                  rows={2}
                  placeholder="点击「AI 推荐关键词」或手动输入，如：(清江浦|万达广场) AND (聚集|维权)"
                />
              </Form.Item>

              <div className="grid grid-cols-2 gap-x-4">
                <Form.Item label="地域范围" name="priorityPlaces">
                  <Input placeholder="例如：江苏省/淮安市/清江浦区" />
                </Form.Item>
                <Form.Item label="排除词配置" name="excludeWords">
                  <Input placeholder="多个用顿号或逗号分隔，如：广告、推广" />
                </Form.Item>
              </div>

              <div className="grid grid-cols-2 gap-x-4">
                <Form.Item label="信源配置" name="siteTypes">
                  <Select
                    mode="multiple"
                    placeholder="选择来源平台"
                    options={SITE_SOURCE_OPTIONS.map((s) => ({ label: s, value: s }))}
                  />
                </Form.Item>
                <Form.Item label="匹配方式" name="matchMode">
                  <Select
                    mode="multiple"
                    placeholder="选择命中字段"
                    options={[
                      { label: '标题', value: '标题' },
                      { label: '正文', value: '正文' },
                      { label: 'OCR图文识别', value: 'OCR图文识别' },
                      { label: '视频语音转写', value: '视频语音转写' },
                    ]}
                  />
                </Form.Item>
              </div>

              <div className="grid grid-cols-2 gap-x-4">
                <Form.Item label="情感倾向" name="sentiment">
                  <Checkbox.Group options={['正面', '中性', '负面']} />
                </Form.Item>
                <Form.Item label="信息类型" name="itemType">
                  <Checkbox.Group options={['原帖', '转发', '评论']} />
                </Form.Item>
              </div>

              <div className="px-3 py-2 rounded bg-[#F9FAFB] border border-[#EEEEEE] text-[12px] text-[#666] flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#075EFF] shrink-0" />
                <span>创建后将自动进入「布控」步骤，可立即开展互联网巡查和舆情监测。</span>
              </div>
            </Form>
          </div>

          {/* 左侧底部固定按钮栏 */}
          <div className="px-5 py-3 border-t border-[#EEEEEE] bg-white flex items-center justify-end gap-2.5">
            <Button onClick={closeCreateEventDialog}>取消</Button>
            <Button
              type="primary"
              className={
                createDialog.mode === 'create'
                  ? '!bg-[#ED1C24] !border-[#ED1C24] hover:!bg-[#F04A50]'
                  : ''
              }
              onClick={handleSubmit}
            >
              {confirmBtnText}
            </Button>
          </div>
        </div>

        {/* 右侧 AI 研判 & 相似案例面板 */}
        <aside className="w-[380px] shrink-0 border-l border-[#EEEEEE] bg-[#FAFBFF] flex flex-col">
          <Tabs
            activeKey={rightTab}
            onChange={(k) => setRightTab(k as 'analysis' | 'cases')}
            centered
            className="px-3 pt-1"
            items={[
              {
                key: 'analysis',
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5" />
                    AI 研判
                  </span>
                ),
              },
              {
                key: 'cases',
                label: (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    AI 相似历史案例
                  </span>
                ),
              },
            ]}
          />

          <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3 jytc-scroll">
            {rightTab === 'analysis' ? (
              <>
                {aiJudgement.sceneDescription && (
                  <div className="bg-white rounded-lg p-3 border border-[#E5E7EB]">
                    <div className="text-[12px] font-semibold text-[#075EFF] mb-1">
                      警情态势摘要
                    </div>
                    <p className="text-[12.5px] text-[#333] leading-relaxed">
                      {aiJudgement.sceneDescription}
                    </p>
                  </div>
                )}

                <div className="bg-white rounded-lg p-3 border border-[#E5E7EB] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-semibold text-[#222]">风险评估</span>
                    <Tag color="orange" className="!m-0">
                      建议等级：{aiJudgement.riskLevelSuggestion}
                    </Tag>
                  </div>
                  <p className="text-[12.5px] text-[#444] leading-relaxed">
                    {aiJudgement.summary}
                  </p>
                </div>

                <div className="bg-white rounded-lg p-3 border border-[#E5E7EB] space-y-2">
                  <div className="text-[13px] font-semibold text-[#222]">关键观察点</div>
                  <ul className="space-y-1.5 text-[12.5px] text-[#444] list-disc pl-4">
                    {aiJudgement.keyObservations.map((obs, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {obs}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="text-[11px] text-[#888] leading-snug pt-1">
                  以上内容由 AI 自动生成，仅供参考，最终处置策略以指挥中心与值班民警判断为准。
                </div>
              </>
            ) : (
              <div className="space-y-2.5">
                <div className="text-[12px] text-[#666]">
                  点击卡片展开查看风险点与布控要点，供本次布控参考
                </div>
                {similarCases.map((c) => {
                  const expanded = expandedCaseId === c.id;
                  return (
                    <div
                      key={c.id}
                      onClick={() => setExpandedCaseId(expanded ? '' : c.id)}
                      className="bg-white rounded-lg p-3 border border-[#E5E7EB] hover:border-[#075EFF] transition-colors cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="text-[13px] font-semibold text-[#222] leading-snug">
                          {c.title}
                        </div>
                        <Tag color="blue" className="!m-0 shrink-0 text-[11px]">
                          相似度 {c.similarity}%
                        </Tag>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-[#888] mt-1.5">
                        <span>
                          {c.dutyArea} · {c.occurTime}
                        </span>
                        <ChevronRight
                          className={`w-3.5 h-3.5 transition-transform ${
                            expanded ? 'rotate-90 text-[#075EFF]' : ''
                          }`}
                        />
                      </div>

                      {expanded && (
                        <div className="mt-2.5 pt-2.5 border-t border-[#F0F0F0] space-y-1.5 text-[12px]">
                          <div>
                            <span className="font-semibold text-[#F5222D]">风险点：</span>
                            <span className="text-[#444]">{c.riskPoints}</span>
                          </div>
                          <div>
                            <span className="font-semibold text-[#009966]">布控要点：</span>
                            <span className="text-[#444]">{c.controlKeyPoints}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>
    </Modal>
  );
};
