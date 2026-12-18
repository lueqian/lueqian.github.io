import React, { useState } from 'react';
import { Button, Form, Input, Modal, Select, Tag, Tooltip } from 'antd';
import {
  ArrowLeft,
  BarChart3,
  CopyCheck,
  Crosshair,
  FileText,
  Globe,
  Link2,
  Lock,
  Settings,
  Shield,
  Users,
} from 'lucide-react';
import { DEPT_LABEL_MAP, DISTRICT_OPTIONS, SITE_SOURCE_OPTIONS } from '../../mock-data';
import { DetailStepKey, useAppStore } from '../../store';
import { EventItem } from '../../types';
import { DepartmentMultiSelect } from '../overview/DepartmentMultiSelect';
import { Stage1EventDetail } from './Stage1EventDetail';
import { Stage2ControlDeploy } from './Stage2ControlDeploy';
import { Stage3EventDisposal } from './Stage3EventDisposal';
import { Stage4StageReport } from './Stage4StageReport';
import { Stage5ReviewSummary } from './Stage5ReviewSummary';

const STEPS: {
  value: DetailStepKey;
  title: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    value: 'detail',
    title: '事件详情',
    desc: '上报与审批信息',
    icon: <FileText className="w-4 h-4" />,
  },
  {
    value: 'control',
    title: '布控',
    desc: '现场及网上布控',
    icon: <Crosshair className="w-4 h-4" />,
  },
  {
    value: 'dispose',
    title: '处置',
    desc: '网上及两群处置',
    icon: <Settings className="w-4 h-4" />,
  },
  {
    value: 'report',
    title: '报告',
    desc: '形成阶段性报告',
    icon: <CopyCheck className="w-4 h-4" />,
  },
  {
    value: 'review',
    title: '复盘',
    desc: '复盘评估总结',
    icon: <BarChart3 className="w-4 h-4" />,
  },
];

export const EventDetailPage: React.FC = () => {
  const {
    networkEnv,
    hasModuleEntryAccess,
    getAllowedDetailSteps,
    getLinkedAlertByEvent,
    activeEvent,
    detailStep,
    setDetailStep,
    backToOverview,
    updateEventConfig,
  } = useAppStore();

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [form] = Form.useForm();

  if (!activeEvent) return null;

  const isPolice = networkEnv === 'police';
  if (!hasModuleEntryAccess(networkEnv)) {
    return (
      <div className="p-6 max-w-[900px] mx-auto">
        <div className="bg-white rounded-xl border border-[#EAECEF] p-10 flex flex-col items-center text-center gap-3 shadow-sm">
          <Lock className="w-8 h-8 text-[#64748B]" />
          <div className="text-[16px] font-bold text-[#222]">
            暂无当前网络端事件详情访问权限
          </div>
          <Button type="primary" onClick={backToOverview}>
            返回列表
          </Button>
        </div>
      </div>
    );
  }

  const allowedStepKeys = getAllowedDetailSteps(networkEnv);
  const visibleSteps = STEPS.filter((s) => allowedStepKeys.includes(s.value));
  const currentStep = allowedStepKeys.includes(detailStep)
    ? detailStep
    : visibleSteps[0]?.value || 'detail';
  const linkedAlert = getLinkedAlertByEvent(activeEvent);

  const openEditModal = () => {
    form.setFieldsValue({
      dutyArea: activeEvent.dutyArea,
      visibleDeptCodes: activeEvent.visibleDeptCodes,
      keywords: activeEvent.networkConfig.keywords,
      priorityPlaces: activeEvent.networkConfig.priorityPlaces,
      excludeWords: activeEvent.networkConfig.excludeWords,
      siteTypes: activeEvent.networkConfig.siteTypes,
    });
    setEditModalOpen(true);
  };

  const handleSaveEdit = async () => {
    const vals = await form.validateFields();
    updateEventConfig(activeEvent.id, {
      dutyArea: vals.dutyArea,
      visibleDeptCodes: vals.visibleDeptCodes,
      networkConfig: {
        ...activeEvent.networkConfig,
        keywords: vals.keywords,
        priorityPlaces: vals.priorityPlaces || '',
        excludeWords: vals.excludeWords || '',
        siteTypes: vals.siteTypes || [],
      },
    });
    setEditModalOpen(false);
  };

  const statusMap: Record<EventItem['status'], { label: string; cls: string }> = {
    processing: { label: '处置中', cls: 'status-processing' },
    pendingControl: { label: '布控中', cls: 'status-control' },
    done: { label: '已完成', cls: 'status-done' },
  };

  const riskClassMap = {
    红色: 'risk-red',
    橙色: 'risk-orange',
    黄色: 'risk-yellow',
    蓝色: 'risk-blue',
  };

  const activeIdx = visibleSteps.findIndex((s) => s.value === currentStep);

  return (
    <div className="p-4 max-w-[1640px] mx-auto space-y-3.5">
      {/* 顶部返回与标题栏 */}
      <header className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2.5 flex-wrap min-w-0">
          <button
            type="button"
            onClick={backToOverview}
            className="inline-flex items-center gap-1.5 text-[14px] text-[#555] hover:text-[#075EFF] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>返回列表</span>
          </button>
          <span className="text-[#CCCCCC]">/</span>
          <h2 className="text-[16px] font-bold text-[#222] truncate max-w-[520px]">
            {activeEvent.title}
          </h2>
          <span className={`risk-tag ${riskClassMap[activeEvent.riskLevel]}`}>
            {activeEvent.riskLevel}
          </span>
          <span className={`status-tag ${statusMap[activeEvent.status].cls}`}>
            {statusMap[activeEvent.status].label}
          </span>
          <Tag color={activeEvent.sourceType === 'APP' ? 'blue' : 'default'} className="!m-0">
            {activeEvent.sourceType === 'APP' ? '手机App上报' : '互联网建单'}
          </Tag>

          {isPolice ? (
            <Tag
              color={linkedAlert ? 'success' : 'warning'}
              className="!m-0 !inline-flex !items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Link2 className="w-3 h-3 shrink-0" />
              <span>
                {linkedAlert
                  ? `已绑定警情 …${linkedAlert.ZLDBH.slice(-6)}`
                  : '未关联内网警情'}
              </span>
            </Tag>
          ) : (
            <Tag
              color="cyan"
              className="!m-0 !inline-flex !items-center gap-1 whitespace-nowrap shrink-0"
            >
              <Globe className="w-3 h-3 shrink-0" />
              <span>已单向回传公安网</span>
            </Tag>
          )}
        </div>

        <Tooltip
          title={`当前可见部门：${activeEvent.visibleDeptCodes
            .map((c) => DEPT_LABEL_MAP[c] || c)
            .join('、')}`}
        >
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-[#E5E7EB] text-[12px] text-[#555]">
            <Users className="w-3.5 h-3.5 text-[#075EFF]" />
            <span>
              协同可见部门（{activeEvent.visibleDeptCodes.length}）：
              {activeEvent.visibleDeptCodes
                .slice(0, 3)
                .map((c) => DEPT_LABEL_MAP[c] || c)
                .join('、')}
              {activeEvent.visibleDeptCodes.length > 3 ? ' 等' : ''}
            </span>
          </div>
        </Tooltip>
      </header>

      {/* 动态端侧横向步骤条 */}
      <section className="bg-white rounded-lg border border-[#EAECEF] px-6 py-4 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-3">
        <div
          className={`flex items-center gap-2 flex-wrap ${
            visibleSteps.length <= 3 ? 'justify-start' : 'justify-between'
          }`}
        >
          {visibleSteps.map((step, idx) => {
            const isActive = step.value === currentStep;
            const isFinished = idx <= activeIdx;
            const lineFinished = idx < activeIdx;

            return (
              <React.Fragment key={step.value}>
                <button
                  type="button"
                  onClick={() => setDetailStep(step.value)}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-all cursor-pointer shrink-0 ${
                    isActive
                      ? 'bg-[#075EFF]/8'
                      : 'hover:bg-[#F5F7FA]'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center border transition-colors ${
                      isActive
                        ? 'bg-[#075EFF] text-white border-[#075EFF] shadow-sm'
                        : isFinished
                        ? 'bg-[#EFF6FF] text-[#075EFF] border-[#BFDBFE]'
                        : 'bg-[#F5F6F8] text-[#888] border-[#E5E7EB]'
                    }`}
                  >
                    {step.icon}
                  </div>
                  <div className="text-left">
                    <div
                      className={`text-[14px] font-semibold leading-tight ${
                        isActive ? 'text-[#075EFF]' : 'text-[#222]'
                      }`}
                    >
                      {idx + 1}. {step.title}
                    </div>
                    <div className="text-[12px] text-[#777] mt-0.5">{step.desc}</div>
                  </div>
                </button>

                {idx < visibleSteps.length - 1 && (
                  <div
                    className={`${
                      visibleSteps.length <= 3
                        ? 'w-[120px] shrink-0'
                        : 'flex-1 min-w-[20px]'
                    } h-[2px] rounded transition-colors ${
                      lineFinished ? 'bg-[#075EFF]' : 'bg-[#E5E7EB]'
                    }`}
                  />
                )}
              </React.Fragment>
            );
          })}
          {visibleSteps.length <= 3 && (
            <div className="flex-1 h-[2px] min-w-[40px] rounded bg-[#F0F2F5]" />
          )}
        </div>

        <div className="pt-2 border-t border-[#F3F4F6] flex items-center justify-between gap-2 text-[12px] text-[#666] flex-wrap">
          <span className="inline-flex items-center gap-1.5">
            {isPolice ? (
              <Shield className="w-3.5 h-3.5 text-[#1E3A8A]" />
            ) : (
              <Globe className="w-3.5 h-3.5 text-[#075EFF]" />
            )}
            {isPolice
              ? '当前为【公安网端】：展示互联网单向回传数据，支持绑定内网警情及授权子模块全部操作（不含布控）'
              : '当前为【互联网端】：仅开放「事件详情」与「布控」，严禁在互联网端操作处置、报告与复盘'}
          </span>
          <span className="text-[11.5px] text-[#888]">
            最近回传公安网时间：{activeEvent.syncedToPoliceAt}
          </span>
        </div>
      </section>

      {/* 当前阶段主内容 */}
      <main>
        {currentStep === 'detail' && <Stage1EventDetail onEdit={openEditModal} />}
        {currentStep === 'control' && !isPolice && <Stage2ControlDeploy onEdit={openEditModal} />}
        {currentStep === 'dispose' && isPolice && <Stage3EventDisposal />}
        {currentStep === 'report' && isPolice && <Stage4StageReport />}
        {currentStep === 'review' && isPolice && <Stage5ReviewSummary />}
      </main>

      {/* 编辑事件协同部门与布控信息弹窗 */}
      <Modal
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        width={680}
        onOk={handleSaveEdit}
        okText="保存修改"
        cancelText="取消"
        title="编辑事件协同部门与布控信息"
      >
        <Form form={form} layout="vertical" className="pt-2">
          <div className="grid grid-cols-2 gap-x-4">
            <Form.Item
              label="主责属地"
              name="dutyArea"
              rules={[{ required: true, message: '请选择主责属地' }]}
            >
              <Select options={DISTRICT_OPTIONS} />
            </Form.Item>
            <Form.Item label="地域范围" name="priorityPlaces">
              <Input placeholder="例如：江苏省/淮安市/清江浦区" />
            </Form.Item>
          </div>

          <Form.Item
            label="可见 / 协同部门（多选）"
            name="visibleDeptCodes"
            rules={[
              {
                required: true,
                type: 'array',
                min: 1,
                message: '请至少保留一个可见部门',
              },
            ]}
          >
            <DepartmentMultiSelect />
          </Form.Item>

          <Form.Item
            label="布控关键词配置"
            name="keywords"
            rules={[{ required: true, message: '请输入布控关键词' }]}
          >
            <Input.TextArea rows={2} />
          </Form.Item>

          <Form.Item label="排除词配置" name="excludeWords">
            <Input />
          </Form.Item>

          <Form.Item label="信源配置" name="siteTypes">
            <Select
              mode="multiple"
              options={SITE_SOURCE_OPTIONS.map((s) => ({ label: s, value: s }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};
