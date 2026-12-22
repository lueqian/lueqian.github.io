import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  App,
  Button,
  DatePicker,
  Input,
  Modal,
  Progress,
  Select,
  Switch,
} from 'antd';
import dayjs from 'dayjs';
import {
  AlertTriangle,
  CheckCircle2,
  Link2,
  ShieldCheck,
} from 'lucide-react';
import {
  buildQuotaExceedMessage,
  evaluateTaskQuota,
  getSourceKindByTaskType,
} from '../quota';
import { useAppStore } from '../store';
import {
  EMERGENCY_MODE_OPTIONS,
  EmergencyMode,
  SourceControlTask,
  TASK_TYPE_OPTIONS,
  TaskType,
} from '../types';
import { SourcePickerModal } from './SourcePickerModal';

const SITE_RANGE_OPTIONS = ['微博', '抖音', '小红书', '快手', '微信公众号', '今日头条', '新闻客户端', '论坛贴吧'];

export const TaskAssignModal: React.FC = () => {
  const {
    taskModal,
    closeTaskModal,
    tasks,
    departments,
    currentUser,
    currentDept,
    simulateConcurrencyConflict,
    addTask,
    updateTask,
  } = useAppStore();
  const { message } = App.useApp();

  const isDetail = taskModal.mode === 'detail';
  const isEdit = taskModal.mode === 'edit';
  const editingTask = taskModal.task ?? null;

  const [taskName, setTaskName] = useState('');
  const [taskType, setTaskType] = useState<TaskType>('L2');
  const [emergencyMode, setEmergencyMode] = useState<EmergencyMode>('常态');
  const [taskRequire, setTaskRequire] = useState('');
  const [isLongTerm, setIsLongTerm] = useState<0 | 1>(1);
  const [longTermStart, setLongTermStart] = useState<dayjs.Dayjs>(dayjs());
  const [rangeDate, setRangeDate] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs(),
    dayjs().add(14, 'day'),
  ]);
  const [taskDeptIds, setTaskDeptIds] = useState<string[]>([]);

  // 专题配置 (L1/L4/L6)
  const [includeWords, setIncludeWords] = useState('');
  const [optionalWords, setOptionalWords] = useState('');
  const [excludeWords, setExcludeWords] = useState('');
  const [siteRanges, setSiteRanges] = useState<string[]>(['微博', '抖音', '小红书']);

  // 信源配置 (L2/L3)
  const [accountIds, setAccountIds] = useState<string[]>([]);
  const [siteDomains, setSiteDomains] = useState<string[]>([]);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [submitError, setSubmitError] = useState<{ title: string; detail: string } | null>(null);

  useEffect(() => {
    if (!taskModal.open) return;
    setSubmitError(null);
    if (editingTask) {
      setTaskName(editingTask.taskName);
      setTaskType(editingTask.taskType);
      setEmergencyMode(editingTask.emergencyMode);
      setTaskRequire(editingTask.taskRequire);
      setIsLongTerm(editingTask.isLongTerm);
      setLongTermStart(editingTask.startTime ? dayjs(editingTask.startTime) : dayjs());
      setRangeDate([
        editingTask.startTime ? dayjs(editingTask.startTime) : dayjs(),
        editingTask.endTime ? dayjs(editingTask.endTime) : dayjs().add(14, 'day'),
      ]);
      setTaskDeptIds(editingTask.taskDeptIds);
      setIncludeWords(editingTask.columnConfig?.includeWords ?? '');
      setOptionalWords(editingTask.columnConfig?.optionalWords ?? '');
      setExcludeWords(editingTask.columnConfig?.excludeWords ?? '');
      setSiteRanges(editingTask.columnConfig?.siteRanges ?? ['微博', '抖音']);
      setAccountIds(editingTask.accountIds ?? []);
      setSiteDomains(editingTask.siteDomains ?? []);
    } else {
      setTaskName('');
      setTaskType(taskModal.defaultTaskType ?? 'L2');
      setEmergencyMode('常态');
      setTaskRequire('');
      setIsLongTerm(1);
      setLongTermStart(dayjs());
      setRangeDate([dayjs(), dayjs().add(14, 'day')]);
      setTaskDeptIds([currentDept.id]);
      setIncludeWords('');
      setOptionalWords('');
      setExcludeWords('');
      setSiteRanges(['微博', '抖音', '小红书']);
      setAccountIds([]);
      setSiteDomains([]);
    }
  }, [taskModal.open, editingTask, taskModal.defaultTaskType, currentDept.id]);

  // 校验归属部门：编辑已有任务按任务原创建部门，新增按当前登录人所属部门
  const ownerDept = useMemo(() => {
    if (editingTask) {
      return (
        departments.find((d) => d.id === editingTask.createdByDeptId) ?? currentDept
      );
    }
    return currentDept;
  }, [editingTask, departments, currentDept]);

  const sourceKind = getSourceKindByTaskType(taskType);
  const isColumnType = ['L1', 'L4', 'L6'].includes(taskType);
  const currentSelectedKeys =
    sourceKind === 'account' ? accountIds : sourceKind === 'site' ? siteDomains : [];

  const quota = useMemo(() => {
    if (!sourceKind) return null;
    return evaluateTaskQuota({
      dept: ownerDept,
      tasks,
      sourceKind,
      selectedKeys: currentSelectedKeys,
      excludeTaskId: editingTask?.taskId,
    });
  }, [sourceKind, ownerDept, tasks, currentSelectedKeys, editingTask?.taskId]);

  const handleSave = () => {
    setSubmitError(null);
    if (!taskName.trim()) {
      message.warning('请输入任务名称');
      return;
    }
    if (!taskDeptIds.length) {
      message.warning('请选择责任单位');
      return;
    }
    if (sourceKind && currentSelectedKeys.length === 0) {
      const tip = sourceKind === 'account' ? '请至少关联 1 个重点账号' : '请至少关联 1 个重点站点';
      message.warning(tip);
      return;
    }

    // 最终保存阶段兜底配额校验（含模拟并发冲突）
    if (sourceKind && quota) {
      if (quota.isExceeded) {
        const title = buildQuotaExceedMessage(sourceKind);
        setSubmitError({
          title,
          detail: `本单位（${ownerDept.name}）${quota.unitLabel}限额为 ${quota.limit} 个，保存后预计占用 ${quota.projectedTotal} 个，超出 ${quota.exceedCount} 个。请减少需要监测的范围。`,
        });
        message.error(title);
        return;
      }

      if (simulateConcurrencyConflict && quota.enabled && quota.netNewCount > 0) {
        const title = buildQuotaExceedMessage(sourceKind);
        setSubmitError({
          title: `${title}（保存兜底拦截）`,
          detail: `模拟并发场景：就在您提交前，同单位其他同事刚刚保存了同类任务，当前单位剩余可用${quota.unitLabel}已不足以容纳本任务净新增的 ${quota.netNewCount} 个${quota.unitLabel}，系统已阻断本次保存。`,
        });
        message.error(title);
        return;
      }
    }

    const deptNames = taskDeptIds
      .map((id) => departments.find((d) => d.id === id)?.name)
      .filter(Boolean)
      .join('、');

    const startTimeStr = (isLongTerm === 1 ? longTermStart : rangeDate[0]).format(
      'YYYY-MM-DD HH:mm:ss'
    );
    const endTimeStr =
      isLongTerm === 1 ? '' : rangeDate[1].format('YYYY-MM-DD HH:mm:ss');

    if (isEdit && editingTask) {
      updateTask(editingTask.taskId, {
        taskName: taskName.trim(),
        emergencyMode,
        taskRequire: taskRequire.trim(),
        isLongTerm,
        startTime: startTimeStr,
        endTime: endTimeStr,
        taskDeptIds,
        deptNames,
        columnConfig: isColumnType
          ? {
              includeWords,
              optionalWords,
              excludeWords,
              siteRanges,
              assignDomains: editingTask.columnConfig?.assignDomains ?? [],
              assignAuthors: editingTask.columnConfig?.assignAuthors ?? [],
            }
          : editingTask.columnConfig,
        accountIds: sourceKind === 'account' ? accountIds : undefined,
        siteDomains: sourceKind === 'site' ? siteDomains : undefined,
      });
      message.success('任务更新成功，单位额度已实时重算');
    } else {
      const newTask: SourceControlTask = {
        taskId: `task-${Date.now()}`,
        taskName: taskName.trim(),
        taskType,
        emergencyMode,
        taskRequire: taskRequire.trim() || `针对「${taskName.trim()}」开展常态化源头防控监测。`,
        isLongTerm,
        startTime: startTimeStr,
        endTime: endTimeStr,
        createdByDeptId: ownerDept.id,
        createdByDeptName: ownerDept.name,
        createdByUserName: currentUser.name,
        taskDeptIds,
        deptNames,
        taskUserIds: [],
        total: 0,
        near24ColumnTotal: 0,
        rate24ColumnTotal: '0%',
        todayDutyCount: 0,
        columnConfig: isColumnType
          ? {
              includeWords,
              optionalWords,
              excludeWords,
              siteRanges,
              assignDomains: [],
              assignAuthors: [],
            }
          : undefined,
        accountIds: sourceKind === 'account' ? accountIds : undefined,
        siteDomains: sourceKind === 'site' ? siteDomains : undefined,
        trackingEnabled: false,
      };
      addTask(newTask);
      message.success('任务创建成功');
    }

    closeTaskModal();
  };

  const progressPercent =
    quota && quota.enabled && quota.limit > 0
      ? Math.min(100, Math.round((quota.projectedTotal / quota.limit) * 100))
      : 0;

  return (
    <>
      <Modal
        open={taskModal.open}
        onCancel={closeTaskModal}
        width={960}
        centered
        title={
          isDetail
            ? '任务布控详情'
            : isEdit
              ? `编辑任务 · ${editingTask?.taskName ?? ''}`
              : '任务布控'
        }
        styles={{ body: { padding: '24px 32px 32px' } }}
        footer={null}
      >
        <div className="max-h-[72vh] overflow-y-auto sc2-scroll pr-1">
          {/* 12 列严格栅格：仅 col-12 与 col-6 + col-6，Top-aligned Label 6px，垂直间距 20px */}
          <div className="grid grid-cols-12 gap-x-5 gap-y-5">
            {/* 任务名称 (col-6) + 任务类型 (col-6) */}
            <div className="col-span-6">
              <label className="sc2-form-label sc2-form-label-required">任务名称</label>
              <Input
                className="sc2-form-input"
                disabled={isDetail}
                value={taskName}
                onChange={(e) => setTaskName(e.target.value)}
                placeholder="请输入任务名称"
              />
            </div>

            <div className="col-span-6">
              <label className="sc2-form-label sc2-form-label-required">任务类型</label>
              <Select
                className="sc2-form-input w-full"
                disabled={isEdit || isDetail}
                value={taskType}
                onChange={(val: TaskType) => {
                  setTaskType(val);
                  setSubmitError(null);
                }}
                options={TASK_TYPE_OPTIONS.map((t) => ({
                  value: t.value,
                  label: t.label,
                }))}
              />
            </div>

            {/* 应急处置模式 (col-6) + 长期监测开关 (col-6) */}
            <div className="col-span-6">
              <label className="sc2-form-label">应急处置模式</label>
              <Select
                className="sc2-form-input w-full"
                disabled={isDetail}
                value={emergencyMode}
                onChange={(val: EmergencyMode) => setEmergencyMode(val)}
                options={EMERGENCY_MODE_OPTIONS.map((m) => ({
                  value: m.value,
                  label: m.label,
                }))}
              />
            </div>

            <div className="col-span-6">
              <label className="sc2-form-label">长期监测</label>
              <div className="h-[40px] flex items-center gap-3">
                <Switch
                  disabled={isDetail}
                  checked={isLongTerm === 1}
                  onChange={(checked) => setIsLongTerm(checked ? 1 : 0)}
                />
                <span className="text-[14px] text-slate-600">
                  {isLongTerm === 1 ? '长期生效（持续计入额度）' : '按指定时间段生效'}
                </span>
              </div>
            </div>

            {/* 执行时间 (col-6) + 责任单位 (col-6) */}
            <div className="col-span-6">
              <label className="sc2-form-label sc2-form-label-required">
                {isLongTerm === 1 ? '开始时间' : '执行时间段'}
              </label>
              {isLongTerm === 1 ? (
                <DatePicker
                  showTime
                  disabled={isDetail}
                  className="sc2-form-input w-full"
                  value={longTermStart}
                  onChange={(d) => d && setLongTermStart(d)}
                />
              ) : (
                <DatePicker.RangePicker
                  disabled={isDetail}
                  className="sc2-form-input w-full"
                  value={rangeDate}
                  onChange={(dates) => {
                    if (dates && dates[0] && dates[1]) {
                      setRangeDate([dates[0], dates[1]]);
                    }
                  }}
                />
              )}
            </div>

            <div className="col-span-6">
              <label className="sc2-form-label sc2-form-label-required">责任单位</label>
              <Select
                mode="multiple"
                disabled={isDetail}
                className="sc2-form-input w-full"
                maxTagCount="responsive"
                placeholder="请选择责任单位"
                value={taskDeptIds}
                onChange={setTaskDeptIds}
                options={departments.map((d) => ({ value: d.id, label: d.name }))}
              />
            </div>

            {/* L2 / L3：单位监测额度与关联信源区域（无虚线框，纯净平面容器） */}
            {sourceKind && quota && (
              <div className="col-span-12">
                <label className="sc2-form-label sc2-form-label-required">
                  关联{quota.unitLabel}（校验归属：{ownerDept.name}）
                </label>

                <div
                  className={`rounded-lg border p-4 ${
                    !quota.enabled
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : quota.isExceeded
                        ? 'bg-rose-50 border-rose-200'
                        : quota.remainingAfterCurrent <= 5
                          ? 'bg-amber-50/70 border-amber-200'
                          : 'bg-[#EFF6FF] border-blue-200'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[14px] font-medium text-slate-800">
                      {!quota.enabled ? (
                        <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      ) : quota.isExceeded ? (
                        <AlertTriangle className="w-4 h-4 text-rose-600" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
                      )}
                      {quota.enabled ? (
                        <span>
                          本单位{quota.unitLabel}监测额度：预计{' '}
                          <strong
                            className={
                              quota.isExceeded ? 'text-rose-600' : 'text-[#2563EB]'
                            }
                          >
                            {quota.projectedTotal}
                          </strong>{' '}
                          / {quota.limit}
                        </span>
                      ) : (
                        <span className="text-emerald-800">
                          {ownerDept.name}未开启{quota.unitLabel}数量限制，无需校验
                        </span>
                      )}
                    </div>

                    {!isDetail && (
                      <Button
                        type="primary"
                        icon={<Link2 className="w-4 h-4" />}
                        onClick={() => setPickerOpen(true)}
                      >
                        关联{quota.unitLabel}（已选 {currentSelectedKeys.length}）
                      </Button>
                    )}
                  </div>

                  {quota.enabled && (
                    <>
                      <Progress
                        className="mt-2.5 mb-2"
                        percent={progressPercent}
                        showInfo={false}
                        strokeColor={
                          quota.isExceeded
                            ? '#DC2626'
                            : quota.remainingAfterCurrent <= 5
                              ? '#D97706'
                              : '#2563EB'
                        }
                      />
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-slate-600">
                        <span>其他生效任务已用：{quota.otherTasksUsed} 个</span>
                        <span className="text-slate-300">·</span>
                        <span>本任务已选：{quota.currentSelectedCount} 个</span>
                        <span className="text-slate-300">·</span>
                        <span>净新增占用：{quota.netNewCount} 个</span>
                        <span className="text-slate-300">·</span>
                        <span className="text-emerald-700">
                          跨任务去重复用：{quota.reusedInCurrentCount} 个
                        </span>
                        <span className="text-slate-300">·</span>
                        <span className="font-semibold text-slate-800">
                          剩余可添加：{quota.remainingAfterCurrent} 个
                        </span>
                      </div>
                    </>
                  )}
                </div>

                {submitError && (
                  <Alert
                    type="error"
                    showIcon
                    className="mt-3"
                    title={<span className="font-semibold">{submitError.title}</span>}
                    description={<span className="text-[12.5px]">{submitError.detail}</span>}
                  />
                )}
              </div>
            )}

            {/* L1 / L4 / L6：专题监测关键词配置 */}
            {isColumnType && (
              <>
                <div className="col-span-6">
                  <label className="sc2-form-label">包含词（事件核心词）</label>
                  <Input
                    className="sc2-form-input"
                    disabled={isDetail}
                    value={includeWords}
                    onChange={(e) => setIncludeWords(e.target.value)}
                    placeholder="如：商圈+消防+隐患"
                  />
                </div>
                <div className="col-span-6">
                  <label className="sc2-form-label">排除词</label>
                  <Input
                    className="sc2-form-input"
                    disabled={isDetail}
                    value={excludeWords}
                    onChange={(e) => setExcludeWords(e.target.value)}
                    placeholder="如：广告|招聘"
                  />
                </div>
                <div className="col-span-6">
                  <label className="sc2-form-label">任意词</label>
                  <Input
                    className="sc2-form-input"
                    disabled={isDetail}
                    value={optionalWords}
                    onChange={(e) => setOptionalWords(e.target.value)}
                    placeholder="如：整改|演练|通报"
                  />
                </div>
                <div className="col-span-6">
                  <label className="sc2-form-label">信源范围</label>
                  <Select
                    mode="multiple"
                    disabled={isDetail}
                    className="sc2-form-input w-full"
                    maxTagCount="responsive"
                    value={siteRanges}
                    onChange={setSiteRanges}
                    options={SITE_RANGE_OPTIONS.map((s) => ({ value: s, label: s }))}
                  />
                </div>
              </>
            )}

            {/* 任务要求 (col-12) */}
            <div className="col-span-12">
              <label className="sc2-form-label">任务要求</label>
              <Input.TextArea
                className="sc2-form-textarea"
                disabled={isDetail}
                rows={4}
                value={taskRequire}
                onChange={(e) => setTaskRequire(e.target.value)}
                placeholder="请输入任务要求、盯控重点及反馈时限"
              />
            </div>
          </div>

          {/* 底部操作区：margin-top 32px 居右排列 */}
          <div className="mt-8 flex items-center justify-end gap-3">
            <Button size="large" onClick={closeTaskModal}>
              {isDetail ? '关闭' : '取消'}
            </Button>
            {!isDetail && (
              <Button size="large" type="primary" onClick={handleSave}>
                {isEdit ? '保存修改' : '保存任务'}
              </Button>
            )}
          </div>
        </div>
      </Modal>

      {/* 关联账号/站点选择器弹窗 */}
      {sourceKind && (
        <SourcePickerModal
          open={pickerOpen}
          sourceKind={sourceKind}
          dept={ownerDept}
          excludeTaskId={editingTask?.taskId}
          initialKeys={currentSelectedKeys}
          onCancel={() => setPickerOpen(false)}
          onConfirm={(keys) => {
            if (sourceKind === 'account') setAccountIds(keys);
            else setSiteDomains(keys);
            setPickerOpen(false);
            setSubmitError(null);
          }}
        />
      )}
    </>
  );
};
