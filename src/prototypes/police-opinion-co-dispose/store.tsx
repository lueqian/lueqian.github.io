import React, { createContext, useContext, useMemo, useState } from 'react';
import { App } from 'antd';
import {
  DEPT_LABEL_MAP,
  INITIAL_APPROVALS,
  INITIAL_COMMAND_TEMPLATES,
  INITIAL_EVENTS,
  INITIAL_INTRANET_ALERTS,
  INITIAL_MESSAGES,
  MESSAGE_TYPE_CONFIG,
  ROLE_PRESETS,
} from './mock-data';
import {
  ApprovalItem,
  CommandTemplate,
  CurrentUser,
  EventItem,
  GroupDisposalItem,
  IntranetAlertRecord,
  KeyPersonSource,
  MessageItem,
  MessageType,
  NetworkControlConfig,
  NetworkEnv,
  OnlineDisposalItem,
  PermissionKey,
  ReviewSummaryData,
  RiskLevel,
  RolePreset,
  SceneCommandRecord,
  StageReportItem,
  WsStatus,
} from './types';

export type DetailStepKey = 'detail' | 'control' | 'dispose' | 'report' | 'review';
export type ControlSubTabKey = 'network' | 'scene' | 'person';
export type DisposalSubTabKey = 'online' | 'group';
export type AppViewKey = 'overview' | 'detail' | 'rolePermissions';

export interface CreateDialogContext {
  open: boolean;
  mode: 'create' | 'control';
  approvalItem?: ApprovalItem;
  prefillMessage?: MessageItem;
}

export interface BindModalState {
  open: boolean;
  mode: 'alertToEvent' | 'eventToAlert';
  alertId?: string;
  eventId?: string;
}

export interface DesktopNoticeState {
  id: string;
  title: string;
  body: string;
  type: MessageType;
}

function nowTimeStr(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(
    d.getHours()
  )}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

interface StoreContextValue {
  networkEnv: NetworkEnv;
  setNetworkEnv: (env: NetworkEnv) => void;
  roles: RolePreset[];
  currentUser: CurrentUser;
  switchRole: (roleId: string) => void;
  togglePermission: (key: PermissionKey) => void;
  updateRolePermission: (roleId: string, key: PermissionKey, value: boolean) => void;
  batchUpdateRolePermissions: (
    roleId: string,
    patch: Partial<Record<PermissionKey, boolean>>
  ) => void;
  hasPermission: (key: PermissionKey) => boolean;
  hasModuleEntryAccess: (env?: NetworkEnv) => boolean;
  getAllowedDetailSteps: (env?: NetworkEnv) => DetailStepKey[];

  view: AppViewKey;
  setView: (view: AppViewKey) => void;
  activeEventId: string;
  activeEvent: EventItem | null;
  detailStep: DetailStepKey;
  controlSubTab: ControlSubTabKey;
  disposalSubTab: DisposalSubTabKey;
  highlightedPersonId: string;
  setDetailStep: (step: DetailStepKey) => void;
  setControlSubTab: (tab: ControlSubTabKey) => void;
  setDisposalSubTab: (tab: DisposalSubTabKey) => void;
  openEventDetail: (
    eventId: string,
    step?: DetailStepKey,
    subTab?: string,
    personId?: string
  ) => void;
  backToOverview: () => void;

  events: EventItem[];
  visibleEvents: EventItem[];
  intranetAlerts: IntranetAlertRecord[];
  unlinkedAlertCount: number;
  getLinkedAlertByEvent: (event: EventItem) => IntranetAlertRecord | null;
  getLinkedEventByAlert: (alert: IntranetAlertRecord) => EventItem | null;
  approvals: ApprovalItem[];
  pendingApprovalCount: number;
  commandTemplates: CommandTemplate[];

  messages: MessageItem[];
  visibleMessages: MessageItem[];
  unreadDialogOpen: boolean;
  setUnreadDialogOpen: (open: boolean) => void;
  wsStatus: WsStatus;
  setWsStatus: (status: WsStatus) => void;
  retryWsConnection: () => void;
  desktopNotice: DesktopNoticeState | null;
  dismissDesktopNotice: () => void;
  markMessageRead: (messageId: string) => void;
  markAllMessagesRead: () => void;
  handleMessageAction: (msg: MessageItem) => void;
  pushSimulatedMessage: (type: MessageType) => void;

  // 全局弹窗控制
  createDialog: CreateDialogContext;
  openCreateEventDialog: (
    mode?: 'create' | 'control',
    extra?: Partial<CreateDialogContext>
  ) => void;
  closeCreateEventDialog: () => void;
  alertDetailModalAlert: IntranetAlertRecord | null;
  setAlertDetailModalAlert: (alert: IntranetAlertRecord | null) => void;
  bindModal: BindModalState;
  openBindAlertToEventModal: (alertZldbh: string) => void;
  openBindEventToAlertModal: (eventId: string) => void;
  closeBindModal: () => void;
  bindAlertToEvent: (alertZldbh: string, eventId: string) => void;
  unbindAlertFromEvent: (alertZldbh: string, eventId: string) => void;
  approvalDialogOpen: boolean;
  setApprovalDialogOpen: (open: boolean) => void;
  commandDialogOpen: boolean;
  setCommandDialogOpen: (open: boolean) => void;
  intranetSyncDialogOpen: boolean;
  setIntranetSyncDialogOpen: (open: boolean) => void;
  dutyScheduleModalOpen: boolean;
  setDutyScheduleModalOpen: (open: boolean) => void;
  workStatsModalOpen: boolean;
  setWorkStatsModalOpen: (open: boolean) => void;
  refreshIntranetAlerts: () => void;

  // 业务写操作
  submitCreateEvent: (payload: {
    title: string;
    summary: string;
    opinionType: string[];
    dutyArea: string;
    visibleDeptCodes: string[];
    riskLevel: RiskLevel;
    occurTime: string;
    reporter: string;
    address: string;
    networkConfig: NetworkControlConfig;
    aiJudgement: EventItem['aiJudgement'];
    sourceType: EventItem['sourceType'];
  }) => EventItem;
  updateEventConfig: (
    eventId: string,
    patch: {
      dutyArea?: string;
      visibleDeptCodes?: string[];
      networkConfig?: NetworkControlConfig;
    }
  ) => void;
  auditApproval: (
    approvalId: string,
    action: 'APPROVED' | 'REJECTED',
    extra: { rejectReason?: string; notifyDept?: string; notifyRole?: string }
  ) => void;
  saveCommandTemplate: (tpl: Omit<CommandTemplate, 'id' | 'updateTime' | 'type'> & { id?: string }) => void;
  deleteCommandTemplate: (id: string) => void;

  // 详情 5 阶段操作
  submitArticlesToDisposal: (eventId: string, articleIds: string[]) => void;
  submitPersonPostsToDisposal: (eventId: string, userId: string, postIds: string[]) => void;
  addPersonSource: (eventId: string, person: KeyPersonSource) => void;
  issueSceneCommand: (
    eventId: string,
    payload: {
      template: CommandTemplate;
      receiverDept: string;
      receiverUser: string;
      signTimeoutHours: number;
    }
  ) => void;
  toggleSceneChecklist: (eventId: string, commandId: string, checkId: string) => void;
  submitSceneFeedback: (eventId: string, commandId: string, content: string) => void;
  syncAiReportToStageReport: (eventId: string, title: string, content: string, silentToast?: boolean) => void;
  addOnlineDisposalLink: (
    eventId: string,
    payload: Omit<OnlineDisposalItem, 'id' | 'status' | 'commands'>
  ) => void;
  dispatchOnlineCommand: (
    eventId: string,
    disposalIds: string[],
    payload: { commandName: string; content: string; receiverDept: string; receiverUser: string }
  ) => void;
  saveGroupDisposal: (eventId: string, group: Omit<GroupDisposalItem, 'id'> & { id?: string }) => void;
  deleteGroupDisposal: (eventId: string, groupId: string) => void;
  importGroupDisposals: (eventId: string, items: Omit<GroupDisposalItem, 'id'>[]) => void;
  saveStageReport: (eventId: string, report: Omit<StageReportItem, 'id' | 'createTime' | 'author'> & { id?: string }) => void;
  saveReviewSummary: (eventId: string, review: ReviewSummaryData) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { message } = App.useApp();

  const [networkEnv, setNetworkEnvState] = useState<NetworkEnv>('police');
  const [roles, setRoles] = useState<RolePreset[]>(() =>
    ROLE_PRESETS.map((r) => ({ ...r, permissions: { ...r.permissions } }))
  );

  const [currentUser, setCurrentUser] = useState<CurrentUser>(() => ({
    id: ROLE_PRESETS[0].id,
    name: ROLE_PRESETS[0].name,
    roleName: ROLE_PRESETS[0].roleName,
    deptCode: ROLE_PRESETS[0].deptCode,
    deptName: ROLE_PRESETS[0].deptName,
    permissions: { ...ROLE_PRESETS[0].permissions },
  }));

  const [view, setView] = useState<AppViewKey>('overview');
  const [activeEventId, setActiveEventId] = useState<string>('');
  const [detailStep, setDetailStep] = useState<DetailStepKey>('detail');
  const [controlSubTab, setControlSubTab] = useState<ControlSubTabKey>('scene');
  const [disposalSubTab, setDisposalSubTab] = useState<DisposalSubTabKey>('online');
  const [highlightedPersonId, setHighlightedPersonId] = useState<string>('');

  const [events, setEvents] = useState<EventItem[]>(INITIAL_EVENTS);
  const [intranetAlerts, setIntranetAlerts] = useState<IntranetAlertRecord[]>(INITIAL_INTRANET_ALERTS);
  const [approvals, setApprovals] = useState<ApprovalItem[]>(INITIAL_APPROVALS);
  const [commandTemplates, setCommandTemplates] = useState<CommandTemplate[]>(INITIAL_COMMAND_TEMPLATES);
  const [messages, setMessages] = useState<MessageItem[]>(INITIAL_MESSAGES);

  const [unreadDialogOpen, setUnreadDialogOpen] = useState(false);
  const [wsStatus, setWsStatus] = useState<WsStatus>('open');
  const [desktopNotice, setDesktopNotice] = useState<DesktopNoticeState | null>(null);

  const [createDialog, setCreateDialog] = useState<CreateDialogContext>({
    open: false,
    mode: 'create',
  });
  const [alertDetailModalAlert, setAlertDetailModalAlert] = useState<IntranetAlertRecord | null>(null);
  const [bindModal, setBindModal] = useState<BindModalState>({
    open: false,
    mode: 'alertToEvent',
  });
  const [approvalDialogOpen, setApprovalDialogOpen] = useState(false);
  const [commandDialogOpen, setCommandDialogOpen] = useState(false);
  const [intranetSyncDialogOpen, setIntranetSyncDialogOpen] = useState(false);
  const [dutyScheduleModalOpen, setDutyScheduleModalOpen] = useState(false);
  const [workStatsModalOpen, setWorkStatsModalOpen] = useState(false);

  const hasPermission = (key: PermissionKey) => !!currentUser.permissions[key];

  const getAllowedDetailStepsFor = (
    perms: Record<PermissionKey, boolean>,
    env: NetworkEnv
  ): DetailStepKey[] => {
    if (env === 'internet') {
      const steps: DetailStepKey[] = [];
      if (perms['eagle:system:PPOIC:detail:internet:view']) steps.push('detail');
      if (perms['eagle:system:PPOIC:monitor:internet:view']) steps.push('control');
      return steps;
    }
    const steps: DetailStepKey[] = [];
    if (perms['eagle:system:PPOIC:detail:police:view']) steps.push('detail');
    if (perms['eagle:system:PPOIC:disposal:police:view']) steps.push('dispose');
    if (perms['eagle:system:PPOIC:report:police:view']) steps.push('report');
    if (perms['eagle:system:PPOIC:review:police:view']) steps.push('review');
    return steps;
  };

  const hasModuleEntryAccess = (env: NetworkEnv = networkEnv) => {
    return env === 'internet'
      ? hasPermission('eagle:system:PPOIC:detail:internet:view')
      : hasPermission('eagle:system:PPOIC:detail:police:view');
  };

  const getAllowedDetailSteps = (env: NetworkEnv = networkEnv) =>
    getAllowedDetailStepsFor(currentUser.permissions, env);

  const setNetworkEnv = (env: NetworkEnv) => {
    if (env === networkEnv) return;
    setNetworkEnvState(env);
    setUnreadDialogOpen(false);
    setDesktopNotice(null);
    setAlertDetailModalAlert(null);
    setBindModal({ open: false, mode: 'alertToEvent' });
    setIntranetSyncDialogOpen(false);
    setCreateDialog({ open: false, mode: 'create' });
    setApprovalDialogOpen(false);
    setCommandDialogOpen(false);

    if (view === 'detail') {
      const hasEntry =
        env === 'internet'
          ? !!currentUser.permissions['eagle:system:PPOIC:detail:internet:view']
          : !!currentUser.permissions['eagle:system:PPOIC:detail:police:view'];
      if (!hasEntry) {
        setView('overview');
        setActiveEventId('');
      } else {
        const allowed = getAllowedDetailStepsFor(currentUser.permissions, env);
        if (!allowed.includes(detailStep)) {
          setDetailStep(allowed[0] || 'detail');
        }
      }
    }

    message.info(
      env === 'internet'
        ? '已切换至【互联网端】（物理隔离：不接收内网警情，仅支持事件详情与线上布控）'
        : '已切换至【公安网端（专网）】（支持警情接收、1:1绑定与处置/报告/复盘全操作）'
    );
  };

  // 按当前登录用户所属部门进行可见事件过滤（双端沿用同一套规则）
  const visibleEvents = useMemo(() => {
    return events.filter((ev) => ev.visibleDeptCodes.includes(currentUser.deptCode));
  }, [events, currentUser.deptCode]);

  const activeEvent = useMemo(() => {
    return events.find((ev) => ev.id === activeEventId) || null;
  }, [events, activeEventId]);

  const getLinkedAlertByEvent = (event: EventItem): IntranetAlertRecord | null => {
    if (!event.linkedAlertId) return null;
    return intranetAlerts.find((a) => a.ZLDBH === event.linkedAlertId) || null;
  };

  const getLinkedEventByAlert = (alert: IntranetAlertRecord): EventItem | null => {
    if (!alert.linkedEventId) return null;
    return events.find((e) => e.id === alert.linkedEventId) || null;
  };

  // 严格按当前网络端与权限过滤可见消息
  const visibleMessages = useMemo(() => {
    return messages.filter((msg) => {
      if (networkEnv === 'police') {
        if (msg.type === 'JYTC_INTRANET_ALERT') {
          return hasPermission('eagle:system:PPOIC:intranetAlertNotify');
        }
        return (
          msg.type === 'EXECUTE_LOG_TIMEOUT' ||
          msg.type === 'EXECUTE_LOG' ||
          msg.type === 'SCHEDULE_NOTICE'
        );
      }
      // 互联网端：不展示内网警情提醒与公安网处置超时指令
      return (
        msg.type === 'JYTC_REPORT_AUDIT' ||
        msg.type === 'JYTC_KEY_SOURCE_POST' ||
        msg.type === 'SCHEDULE_NOTICE'
      );
    });
  }, [messages, networkEnv, currentUser.permissions]);

  const unlinkedAlertCount = useMemo(
    () => intranetAlerts.filter((a) => a.linkStatus === 'UNLINKED').length,
    [intranetAlerts]
  );

  const pendingApprovalCount = useMemo(
    () => approvals.filter((a) => a.status === 'PENDING').length,
    [approvals]
  );

  const syncActiveViewForPerms = (
    nextPerms: Record<PermissionKey, boolean>,
    targetDeptCode: string
  ) => {
    if (view !== 'detail' || !activeEventId) return;
    const targetEvent = events.find((e) => e.id === activeEventId);
    if (targetEvent && !targetEvent.visibleDeptCodes.includes(targetDeptCode)) {
      setView('overview');
      setActiveEventId('');
      message.warning(`当前部门无权查看该事件，已返回列表`);
      return;
    }
    const hasEntry =
      networkEnv === 'internet'
        ? !!nextPerms['eagle:system:PPOIC:detail:internet:view']
        : !!nextPerms['eagle:system:PPOIC:detail:police:view'];
    if (!hasEntry) {
      setView('overview');
      setActiveEventId('');
      return;
    }
    const allowed = getAllowedDetailStepsFor(nextPerms, networkEnv);
    if (!allowed.includes(detailStep)) {
      setDetailStep(allowed[0] || 'detail');
    }
  };

  const switchRole = (roleId: string) => {
    const target = roles.find((r) => r.id === roleId);
    if (!target) return;
    const nextPerms = { ...target.permissions };
    setCurrentUser({
      id: target.id,
      name: target.name,
      roleName: target.roleName,
      deptCode: target.deptCode,
      deptName: target.deptName,
      permissions: nextPerms,
    });
    syncActiveViewForPerms(nextPerms, target.deptCode);
    message.success(`已切换角色：${target.name}（${target.deptName}）`);
  };

  const updateRolePermission = (
    roleId: string,
    key: PermissionKey,
    value: boolean
  ) => {
    setRoles((prev) =>
      prev.map((r) =>
        r.id === roleId
          ? { ...r, permissions: { ...r.permissions, [key]: value } }
          : r
      )
    );
    if (currentUser.id === roleId) {
      const nextPerms = { ...currentUser.permissions, [key]: value };
      setCurrentUser((prev) => ({ ...prev, permissions: nextPerms }));
      syncActiveViewForPerms(nextPerms, currentUser.deptCode);
    }
  };

  const batchUpdateRolePermissions = (
    roleId: string,
    patch: Partial<Record<PermissionKey, boolean>>
  ) => {
    setRoles((prev) =>
      prev.map((r) =>
        r.id === roleId
          ? { ...r, permissions: { ...r.permissions, ...patch } }
          : r
      )
    );
    if (currentUser.id === roleId) {
      const nextPerms = { ...currentUser.permissions, ...patch };
      setCurrentUser((prev) => ({ ...prev, permissions: nextPerms }));
      syncActiveViewForPerms(nextPerms, currentUser.deptCode);
    }
  };

  const togglePermission = (key: PermissionKey) => {
    const nextVal = !currentUser.permissions[key];
    updateRolePermission(currentUser.id, key, nextVal);
  };

  const openEventDetail = (
    eventId: string,
    step: DetailStepKey = 'detail',
    subTab?: string,
    personId?: string
  ) => {
    if (!hasModuleEntryAccess(networkEnv)) {
      message.warning(
        networkEnv === 'internet'
          ? '当前角色未开通【警舆同处-事件详情-互联网查看】权限，无法查看详情'
          : '当前角色未开通【警舆同处-事件详情-公安网查看】权限，无法查看详情'
      );
      return;
    }
    const target = events.find((e) => e.id === eventId);
    if (!target) {
      message.warning('未找到对应事件记录');
      return;
    }
    if (!target.visibleDeptCodes.includes(currentUser.deptCode)) {
      message.warning(`当前所在部门（${currentUser.deptName}）未在该事件的可见部门范围内，无法查看`);
      return;
    }

    const allowedSteps = getAllowedDetailSteps(networkEnv);
    const resolvedStep = allowedSteps.includes(step)
      ? step
      : allowedSteps[0] || 'detail';

    setActiveEventId(eventId);
    setDetailStep(resolvedStep);
    if (
      resolvedStep === 'control' &&
      (subTab === 'network' || subTab === 'scene' || subTab === 'person')
    ) {
      setControlSubTab(subTab);
    } else if (resolvedStep === 'control') {
      setControlSubTab('scene');
    }
    if (
      resolvedStep === 'dispose' &&
      (subTab === 'online' || subTab === 'group')
    ) {
      setDisposalSubTab(subTab);
    } else if (resolvedStep === 'dispose') {
      setDisposalSubTab('online');
    }
    setHighlightedPersonId(personId || '');
    setView('detail');
  };

  const backToOverview = () => {
    setView('overview');
    setHighlightedPersonId('');
  };

  const retryWsConnection = () => {
    setWsStatus('connecting');
    window.setTimeout(() => {
      setWsStatus('open');
      message.success('消息服务器重连成功');
    }, 900);
  };

  const dismissDesktopNotice = () => setDesktopNotice(null);

  const markMessageRead = (messageId: string) => {
    setMessages((prev) => prev.filter((m) => m.messageId !== messageId));
  };

  const markAllMessagesRead = () => {
    const visibleIds = new Set(visibleMessages.map((m) => m.messageId));
    setMessages((prev) => prev.filter((m) => !visibleIds.has(m.messageId)));
    message.success('已清空未读消息');
  };

  const openCreateEventDialog = (
    mode: 'create' | 'control' = 'create',
    extra: Partial<CreateDialogContext> = {}
  ) => {
    setCreateDialog({
      open: true,
      mode,
      ...extra,
    });
  };

  const closeCreateEventDialog = () => {
    setCreateDialog({ open: false, mode: 'create' });
  };

  const openBindAlertToEventModal = (alertZldbh: string) => {
    setBindModal({ open: true, mode: 'alertToEvent', alertId: alertZldbh });
  };

  const openBindEventToAlertModal = (eventId: string) => {
    setBindModal({ open: true, mode: 'eventToAlert', eventId });
  };

  const closeBindModal = () => {
    setBindModal({ open: false, mode: 'alertToEvent' });
  };

  const bindAlertToEvent = (alertZldbh: string, eventId: string) => {
    const targetAlert = intranetAlerts.find((a) => a.ZLDBH === alertZldbh);
    const targetEvent = events.find((e) => e.id === eventId);
    if (!targetAlert || !targetEvent) {
      message.warning('未找到对应的内网警情或互联网事件');
      return;
    }
    if (targetAlert.linkStatus === 'LINKED' && targetAlert.linkedEventId) {
      message.warning('该内网警情已绑定其他事件，请先解绑后再重新关联');
      return;
    }
    if (targetEvent.linkedAlertId) {
      message.warning('该警舆同处事件已绑定内网警情，请先解绑后再重新关联');
      return;
    }

    const time = nowTimeStr();
    setIntranetAlerts((prev) =>
      prev.map((a) =>
        a.ZLDBH === alertZldbh
          ? {
              ...a,
              linkStatus: 'LINKED',
              linkedEventId: eventId,
              linkedBy: currentUser.name,
              linkedAt: time,
            }
          : a
      )
    );
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              linkedAlertId: alertZldbh,
              linkedBy: currentUser.name,
              linkedAt: time,
            }
          : ev
      )
    );
    setAlertDetailModalAlert((prev) =>
      prev && prev.ZLDBH === alertZldbh
        ? {
            ...prev,
            linkStatus: 'LINKED',
            linkedEventId: eventId,
            linkedBy: currentUser.name,
            linkedAt: time,
          }
        : prev
    );
    closeBindModal();
    message.success(`已完成 1:1 关联绑定：事件「${targetEvent.title}」↔ 工单 …${alertZldbh.slice(-8)}`);
  };

  const unbindAlertFromEvent = (alertZldbh: string, eventId: string) => {
    setIntranetAlerts((prev) =>
      prev.map((a) =>
        a.ZLDBH === alertZldbh
          ? {
              ...a,
              linkStatus: 'UNLINKED',
              linkedEventId: undefined,
              linkedBy: undefined,
              linkedAt: undefined,
            }
          : a
      )
    );
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              linkedAlertId: undefined,
              linkedBy: undefined,
              linkedAt: undefined,
            }
          : ev
      )
    );
    setAlertDetailModalAlert((prev) =>
      prev && prev.ZLDBH === alertZldbh
        ? {
            ...prev,
            linkStatus: 'UNLINKED',
            linkedEventId: undefined,
            linkedBy: undefined,
            linkedAt: undefined,
          }
        : prev
    );
    message.success('已解除内网警情与互联网事件的 1:1 关联，可重新选择绑定');
  };

  const handleMessageAction = (msg: MessageItem) => {
    markMessageRead(msg.messageId);
    setUnreadDialogOpen(false);

    if (msg.type === 'JYTC_INTRANET_ALERT' && msg.intranetAlert) {
      const latest =
        intranetAlerts.find((a) => a.ZLDBH === msg.intranetAlert?.ZLDBH) ||
        msg.intranetAlert;
      if (latest.linkStatus === 'LINKED' && latest.linkedEventId) {
        openEventDetail(latest.linkedEventId, 'detail');
      } else {
        setAlertDetailModalAlert(latest);
      }
      return;
    }

    if (msg.type === 'JYTC_KEY_SOURCE_POST') {
      if (!msg.eventId) {
        message.warning('消息缺少事件标识');
        return;
      }
      if (!hasPermission('eagle:system:PPOIC:monitor:internet:view')) {
        message.warning('当前角色未开启【警舆同处-布控-互联网查看】权限，无法跳转人员管控');
        return;
      }
      const userId = msg.authors?.[0]?.userId;
      openEventDetail(msg.eventId, 'control', 'person', userId);
      return;
    }

    if (msg.type === 'JYTC_REPORT_AUDIT') {
      if (msg.auditStatus === 'PENDING' || msg.auditStatus === 'REJECTED') {
        setView('overview');
        setApprovalDialogOpen(true);
        return;
      }
      // 审批通过：在互联网端启动网上舆情预警布控
      openCreateEventDialog('control', { prefillMessage: msg });
      return;
    }

    if (msg.type === 'EXECUTE_LOG_TIMEOUT' || msg.type === 'EXECUTE_LOG') {
      if (!hasPermission('eagle:system:PPOIC:disposal:police:view')) {
        message.warning('当前角色未开启【警舆同处-处置-公安网查看】权限，无法进入处置台账');
        return;
      }
      const targetEventId = msg.eventId || events[0]?.id;
      if (targetEventId) {
        openEventDetail(targetEventId, 'dispose', 'online');
      }
      return;
    }

    if (msg.type === 'SCHEDULE_NOTICE') {
      setWorkStatsModalOpen(true);
    }
  };

  const pushSimulatedMessage = (type: MessageType) => {
    const id = `sim_${Date.now()}`;
    const time = nowTimeStr();
    let newMsg: MessageItem;

    if (type === 'JYTC_INTRANET_ALERT') {
      const newAlert: IntranetAlertRecord = {
        ZLDBH: `20261218${String(Date.now()).slice(-6)}99cd12`,
        XZQH: '320804',
        SJDBH: `20261218${String(Date.now()).slice(-6)}0000`,
        CJDBH: `20261218${String(Date.now()).slice(-6)}000000`,
        ZLXDSJ: Date.now(),
        SCBJSJ: Date.now() - 180000,
        BJR: '陈先生（现场保安）',
        LXDH: '13815427710',
        SFDZ: '淮安市淮阴区承德北路银泰城西门广场',
        SJXQ: '群众报警称：淮阴区银泰城西门广场有20余名健身房会员因门店突然停业聚集维权，现场有人开启抖音直播控诉“卷款跑路”，围观人数持续增加。',
        GXDWDM: 'wazd',
        GXDWMC: '网安支队',
        AYDM: '110209',
        AYMC: '消费维权聚集警情',
        JJYXM: 'Ds王磊',
        CJYXM: '张强（王营派出所）',
        CJCS: '王营派出所已出动4名警力到场劝导登记诉求，建议网安支队在互联网端手动建单对“银泰城健身房跑路”启动线上舆情布控。',
        GXSJC: Date.now(),
        linkStatus: 'UNLINKED',
      };
      setIntranetAlerts((prev) => [newAlert, ...prev]);

      newMsg = {
        messageId: id,
        type,
        title: '专网警情同步通知提醒',
        time,
        body: `${newAlert.SFDZ}：${newAlert.AYMC}，请值班人员切至互联网端手动建单开启舆情布控。`,
        intranetAlert: newAlert,
      };

      if (networkEnv !== 'police') {
        setMessages((prev) => [newMsg, ...prev]);
        message.info(
          '内网警情仅推送至【公安网端】，当前为互联网端已拦截弹窗；请切换顶栏至「公安网端」查看'
        );
        return;
      }

      if (!hasPermission('eagle:system:PPOIC:intranetAlertNotify')) {
        setMessages((prev) => [newMsg, ...prev]);
        message.info(
          '内网警情已入库至同步台账；当前角色未开启「内网警情协同提醒通知权限」，已静默拦截消息提醒'
        );
        return;
      }
    } else if (type === 'JYTC_REPORT_AUDIT') {
      const newAprId = `apr_${Date.now()}`;
      const newApproval: ApprovalItem = {
        id: newAprId,
        eventTitle: '淮阴区某物流园货车司机结算纠纷聚集上报',
        eventSummary: '约15名货车司机在园区大门停放车辆反映运费结算延迟，现场已有视频上传快手。',
        opinionType: ['社会安全', '劳资纠纷'],
        opinionTypeLabel: '劳资纠纷',
        dutyArea: '淮阴区',
        riskLevel: '橙色',
        occurTime: time,
        reporter: '马超',
        reportDept: '淮阴区分局',
        reportTime: time,
        address: '淮安市淮阴区淮高物流园区东门',
        status: 'PENDING',
        sceneFiles: [
          {
            id: `sf_${Date.now()}`,
            name: '物流园东门现场照片.jpg',
            type: 'image',
            sizeText: '2.0 MB',
            sceneTag: '园区门口',
            toneText: '现场图片',
            labels: ['车辆聚集'],
            accentColor: '#ea580c',
          },
        ],
        aiJudgement: {
          riskLevelSuggestion: '橙色',
          summary: '货运司机群体在短视频平台传播力强，建议审批通过后立即上线监测。',
          keyObservations: ['重点排查快手同城卡友账号。'],
        },
      };
      setApprovals((prev) => [newApproval, ...prev]);
      newMsg = {
        messageId: id,
        type,
        title: newApproval.eventTitle,
        time,
        body: '淮阴区分局提交新的警舆同处上报，请及时审批。',
        auditStatus: 'PENDING',
        eventTitle: newApproval.eventTitle,
        approvalId: newAprId,
      };
      if (networkEnv !== 'internet') {
        setMessages((prev) => [newMsg, ...prev]);
        message.info('该审批消息属于【互联网端】，已入库，请切至互联网端查看处理');
        return;
      }
    } else if (type === 'JYTC_KEY_SOURCE_POST') {
      newMsg = {
        messageId: id,
        type,
        title: '重点源新帖提醒',
        time,
        body: '重点监控账号新增转发动态，请前往人员管控查看。',
        eventId: 'evt-101',
        eventTitle: '淮安市清江浦区万达广场商户聚集维权网络传播',
        riskLevel: '红色',
        postCount: 3,
        authors: [{ userId: 'dy_992817', userName: '淮安热点追踪', siteName: '抖音', count: 3 }],
      };
      if (networkEnv !== 'internet') {
        setMessages((prev) => [newMsg, ...prev]);
        message.info('重点源新帖提醒属于【互联网端】布控消息，请切至互联网端查看');
        return;
      }
    } else if (type === 'EXECUTE_LOG_TIMEOUT') {
      newMsg = {
        messageId: id,
        type,
        title: '清江浦万达广场不实谣言核查指令即将超时',
        time,
        body: '您的指令还剩5分钟超时，请尽快在公安网处置台账处理。',
        instructionName: '紧急核查反馈',
        actualRequirement: '请立即在公安网处置台账补充平台删帖回执截图并确认反馈。',
        eventId: 'evt-101',
      };
      if (networkEnv !== 'police') {
        setMessages((prev) => [newMsg, ...prev]);
        message.info('处置指令超时提醒属于【公安网端】，请切至公安网端查看');
        return;
      }
    } else {
      newMsg = {
        messageId: id,
        type: 'SCHEDULE_NOTICE',
        title: '晚班值守排班变更通知',
        time,
        body: '今晚20:00-次日08:00由网安支队联合指挥中心开展重点时段舆情值守，请按时签到。',
        taskType: 'duty_night',
        taskId: `task_${Date.now()}`,
      };
    }

    setMessages((prev) => [newMsg, ...prev]);
    const cfg = MESSAGE_TYPE_CONFIG[type];
    setDesktopNotice({
      id,
      title:
        cfg.notification === 'timeout'
          ? '指令即将超时提醒'
          : cfg.notification === 'schedule'
          ? newMsg.title
          : '警舆同处消息提醒',
      body: newMsg.body,
      type,
    });
    if (cfg.hasSound) {
      message.info(`新消息提醒（提示音）：${newMsg.title}`);
    } else {
      message.info(`收到新消息：${newMsg.title}`);
    }
    if (cfg.autoDialog) {
      setUnreadDialogOpen(true);
    }
  };

  const refreshIntranetAlerts = () => {
    message.success(
      `已刷新专网警情视图 dsecs.view_jqxx_wazj 最新数据，共 ${intranetAlerts.length} 条记录（${unlinkedAlertCount} 条待绑定关联）`
    );
  };

  const submitCreateEvent: StoreContextValue['submitCreateEvent'] = (payload) => {
    const newId = `evt-${Date.now()}`;
    const time = nowTimeStr();
    const visibleDepts = payload.visibleDeptCodes.length
      ? payload.visibleDeptCodes
      : ['wazd', payload.dutyArea];

    const newEvent: EventItem = {
      id: newId,
      title: payload.title,
      summary: payload.summary,
      opinionType: payload.opinionType,
      opinionTypeLabel: payload.opinionType[payload.opinionType.length - 1] || '综合舆情',
      dutyArea: payload.dutyArea,
      visibleDeptCodes: visibleDepts,
      riskLevel: payload.riskLevel,
      occurTime: payload.occurTime || time,
      reportTime: time,
      reporter: payload.reporter || currentUser.name,
      address: payload.address || `淮安市${payload.dutyArea}`,
      sourceType: payload.sourceType,
      syncedToPoliceAt: time,
      volume: 6400,
      spreadRate24: 18.4,
      originalCount: 46,
      commentCount: 312,
      trend: '持续上升',
      growthRatePerHour: 14.5,
      predict4hTotal: 21500,
      predictionReasoning: '布控专题刚启动，系统已根据设定关键词抓取首轮本地短视频与论坛讨论，热度呈上升趋势。',
      trendSeries: [12, 18, 24, 33, 45, 58],
      status: 'pendingControl',
      sceneFiles: [
        {
          id: `f-${newId}-1`,
          name: '上报现场回传画面.jpg',
          type: 'image',
          sizeText: '1.7 MB',
          sceneTag: '现场核查',
          toneText: '现场图片',
          labels: ['初步稳控'],
          accentColor: '#075eff',
        },
      ],
      networkConfig: payload.networkConfig,
      aiJudgement: payload.aiJudgement,
      auditLogs: [],
      networkArticles: [
        {
          id: `art-${newId}-1`,
          title: `${payload.dutyArea}现场突发情况网传讨论帖`,
          content: `相关关键词已在抖音和微博出现首批讨论帖文，请及时研判核查。`,
          authorName: '本地热点观察',
          authorId: 'dy_init01',
          siteName: '抖音',
          publishTime: time,
          url: 'https://www.douyin.com/video/init01',
          sentiment: '负面',
          riskLevel: payload.riskLevel,
          repostCount: 128,
          commentCount: 64,
          disposed: false,
        },
      ],
      sceneCommands: [],
      personSources: [],
      onlineDisposals: [],
      groupDisposals: [],
      stageReports: [],
      reviewSummary: {
        overallScore: 90,
        updateTime: time,
        metrics: [
          { id: 'speed', label: '响应速度', score: 92, desc: '接报后迅速启动线上布控' },
          { id: 'effect', label: '处置效果', score: 88, desc: '正在持续监测跟踪中' },
          { id: 'accuracy', label: '信息准确性', score: 90, desc: '布控关键词覆盖精准' },
          { id: 'coordination', label: '协同配合', score: 90, desc: '已授权多部门协同可见处置' },
        ],
        sections: [
          { id: 'highlights', title: '处置亮点', content: '多部门协同开启迅速，基础要素和关键词布控一次到位。' },
          { id: 'improvement', title: '改进建议', content: '继续跟进后续现场反馈与网上传播走势。' },
          { id: 'experience', title: '经验沉淀', content: '可结合本次关键词逻辑完善同类警情自动化模板。' },
        ],
      },
    };

    setEvents((prev) => [newEvent, ...prev]);

    const visibleNow = visibleDepts.includes(currentUser.deptCode);
    if (visibleNow) {
      message.success(
        `已创建事件「${newEvent.title}」并单向同步至公安网端，请前往公安网关联内网警情`
      );
    } else {
      message.info(
        `事件已创建并授权给：${visibleDepts.map((c) => DEPT_LABEL_MAP[c] || c).join('、')}（当前部门未在可见范围内，列表已自动隔离隐藏）`
      );
    }
    return newEvent;
  };

  const updateEventConfig: StoreContextValue['updateEventConfig'] = (eventId, patch) => {
    const time = nowTimeStr();
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        return {
          ...ev,
          dutyArea: patch.dutyArea ?? ev.dutyArea,
          visibleDeptCodes: patch.visibleDeptCodes ?? ev.visibleDeptCodes,
          networkConfig: patch.networkConfig ?? ev.networkConfig,
          syncedToPoliceAt: time,
        };
      })
    );
    message.success('事件协同部门与布控配置已保存并单向同步至公安网端');
  };

  const auditApproval: StoreContextValue['auditApproval'] = (approvalId, action, extra) => {
    const target = approvals.find((a) => a.id === approvalId);
    if (!target) return;

    setApprovals((prev) =>
      prev.map((a) =>
        a.id === approvalId
          ? {
              ...a,
              status: action,
              rejectReason: extra.rejectReason,
              notifyDept: extra.notifyDept,
              notifyRole: extra.notifyRole,
            }
          : a
      )
    );

    const time = nowTimeStr();
    const auditMsg: MessageItem = {
      messageId: `msg_audit_res_${Date.now()}`,
      type: 'JYTC_REPORT_AUDIT',
      title: target.eventTitle,
      time,
      body:
        action === 'APPROVED'
          ? `上报已审批通过（通知：${extra.notifyDept || target.reportDept}），请点击启动网上舆情预警。`
          : `上报已被驳回：${extra.rejectReason || '请补充现场材料后重报'}`,
      auditStatus: action,
      eventTitle: target.eventTitle,
      approvalId,
    };

    setMessages((prev) => [auditMsg, ...prev]);
    message.success(action === 'APPROVED' ? '审批已通过，已推送启动布控通知' : '已驳回该上报');
  };

  const saveCommandTemplate: StoreContextValue['saveCommandTemplate'] = (tpl) => {
    const time = nowTimeStr();
    if (tpl.id) {
      setCommandTemplates((prev) =>
        prev.map((item) =>
          item.id === tpl.id
            ? { ...item, name: tpl.name, requirement: tpl.requirement, checklist: tpl.checklist, updateTime: time }
            : item
        )
      );
      message.success('防控提示模板已更新');
      return;
    }
    const created: CommandTemplate = {
      id: `tpl-${Date.now()}`,
      name: tpl.name,
      type: '现场指令',
      requirement: tpl.requirement,
      checklist: tpl.checklist,
      updateTime: time,
    };
    setCommandTemplates((prev) => [created, ...prev]);
    message.success('已创建防控提示模板');
  };

  const deleteCommandTemplate = (id: string) => {
    setCommandTemplates((prev) => prev.filter((t) => t.id !== id));
    message.success('已删除防控提示模板');
  };

  const submitArticlesToDisposal = (eventId: string, articleIds: string[]) => {
    if (!articleIds.length) return;
    const time = nowTimeStr();
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        const selected = ev.networkArticles.filter((a) => articleIds.includes(a.id));
        const existingUrls = new Set(ev.onlineDisposals.map((d) => d.url));
        const appended: OnlineDisposalItem[] = selected
          .filter((a) => !existingUrls.has(a.url))
          .map((a) => ({
            id: `od-${Date.now()}-${a.id}`,
            title: a.title,
            content: a.content,
            authorName: a.authorName,
            authorId: a.authorId,
            siteName: a.siteName,
            publishTime: a.publishTime,
            url: a.url,
            status: 'NOT_DISPATCHED',
            commands: [],
          }));
        return {
          ...ev,
          syncedToPoliceAt: time,
          networkArticles: ev.networkArticles.map((a) =>
            articleIds.includes(a.id) ? { ...a, disposed: true } : a
          ),
          onlineDisposals: [...appended, ...ev.onlineDisposals],
        };
      })
    );
    message.success(`已将 ${articleIds.length} 条预警数据单向同步至公安网端【处置 - 网上处置】`);
  };

  const submitPersonPostsToDisposal = (eventId: string, userId: string, postIds: string[]) => {
    if (!postIds.length) return;
    const time = nowTimeStr();
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        const person = ev.personSources.find((p) => p.userId === userId);
        if (!person) return ev;
        const selectedPosts = person.posts.filter((p) => postIds.includes(p.id));
        const existingUrls = new Set(ev.onlineDisposals.map((d) => d.url));
        const appended: OnlineDisposalItem[] = selectedPosts
          .filter((p) => !existingUrls.has(p.url))
          .map((p) => ({
            id: `od-${Date.now()}-${p.id}`,
            title: p.title,
            content: p.content,
            authorName: person.userName,
            authorId: person.userId,
            siteName: p.siteName,
            publishTime: p.publishTime,
            url: p.url,
            status: 'NOT_DISPATCHED',
            commands: [],
          }));
        return {
          ...ev,
          syncedToPoliceAt: time,
          personSources: ev.personSources.map((ps) =>
            ps.userId === userId
              ? {
                  ...ps,
                  posts: ps.posts.map((p) =>
                    postIds.includes(p.id) ? { ...p, disposed: true } : p
                  ),
                }
              : ps
          ),
          onlineDisposals: [...appended, ...ev.onlineDisposals],
        };
      })
    );
    message.success(`已将 ${postIds.length} 条重点源贴文单向同步至公安网端【处置 - 网上处置】`);
  };

  const addPersonSource = (eventId: string, person: KeyPersonSource) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        if (ev.personSources.some((p) => p.userId === person.userId)) return ev;
        return {
          ...ev,
          personSources: [person, ...ev.personSources],
        };
      })
    );
    message.success(`已关联重点管控账号「${person.userName}」`);
  };

  const issueSceneCommand: StoreContextValue['issueSceneCommand'] = (eventId, payload) => {
    const newCmd: SceneCommandRecord = {
      id: `sc-${Date.now()}`,
      templateId: payload.template.id,
      name: payload.template.name,
      requirement: payload.template.requirement,
      checklist: payload.template.checklist.map((text, idx) => ({
        id: `ck-${Date.now()}-${idx}`,
        text,
        checked: false,
      })),
      receiverDept: payload.receiverDept,
      receiverUser: payload.receiverUser,
      signTimeoutHours: payload.signTimeoutHours,
      status: '待签收',
      issuedTime: nowTimeStr(),
      feedbacks: [],
    };
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId ? { ...ev, sceneCommands: [newCmd, ...ev.sceneCommands] } : ev
      )
    );
    message.success(`已向 ${payload.receiverDept}（${payload.receiverUser}）下达防控提示`);
  };

  const toggleSceneChecklist = (eventId: string, commandId: string, checkId: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        return {
          ...ev,
          sceneCommands: ev.sceneCommands.map((cmd) => {
            if (cmd.id !== commandId) return cmd;
            const nextChecklist = cmd.checklist.map((c) =>
              c.id === checkId ? { ...c, checked: !c.checked } : c
            );
            const allChecked = nextChecklist.length > 0 && nextChecklist.every((c) => c.checked);
            return {
              ...cmd,
              checklist: nextChecklist,
              status: allChecked ? '已完成' : cmd.status === '待签收' ? '已签收' : cmd.status,
              signedTime: cmd.signedTime || nowTimeStr(),
            };
          }),
        };
      })
    );
  };

  const submitSceneFeedback = (eventId: string, commandId: string, content: string) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        return {
          ...ev,
          sceneCommands: ev.sceneCommands.map((cmd) =>
            cmd.id === commandId
              ? {
                  ...cmd,
                  status: '已完成',
                  signedTime: cmd.signedTime || nowTimeStr(),
                  feedbacks: [
                    ...cmd.feedbacks,
                    {
                      id: `fb-${Date.now()}`,
                      author: currentUser.name,
                      time: nowTimeStr(),
                      content,
                    },
                  ],
                }
              : cmd
          ),
        };
      })
    );
    message.success('处置反馈已提交');
  };

  const syncAiReportToStageReport = (
    eventId: string,
    title: string,
    content: string,
    silentToast?: boolean
  ) => {
    const time = nowTimeStr();
    const item: StageReportItem = {
      id: `sr-${Date.now()}`,
      title: title || '布控AI分析报告',
      sourceTag: '布控AI报告',
      createTime: time,
      author: `${currentUser.name} · AI生成`,
      content,
    };
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, syncedToPoliceAt: time, stageReports: [item, ...ev.stageReports] }
          : ev
      )
    );
    if (!silentToast) {
      message.success('已单向同步至公安网端【报告】模块时间轴');
    }
  };

  const addOnlineDisposalLink: StoreContextValue['addOnlineDisposalLink'] = (eventId, payload) => {
    const item: OnlineDisposalItem = {
      ...payload,
      id: `od-${Date.now()}`,
      status: 'NOT_DISPATCHED',
      commands: [],
    };
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId ? { ...ev, onlineDisposals: [item, ...ev.onlineDisposals] } : ev
      )
    );
    message.success('已新增处置链接');
  };

  const dispatchOnlineCommand: StoreContextValue['dispatchOnlineCommand'] = (
    eventId,
    disposalIds,
    payload
  ) => {
    const time = nowTimeStr();
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        return {
          ...ev,
          onlineDisposals: ev.onlineDisposals.map((item) => {
            if (!disposalIds.includes(item.id)) return item;
            return {
              ...item,
              status: 'DISPATCHED',
              commands: [
                {
                  id: `ocmd-${Date.now()}-${item.id}`,
                  commandName: payload.commandName,
                  content: payload.content,
                  receiverDept: payload.receiverDept,
                  receiverUser: payload.receiverUser,
                  dispatchTime: time,
                  status: '执行中',
                },
                ...item.commands,
              ],
            };
          }),
        };
      })
    );
    message.success(`已向 ${disposalIds.length} 条链接下达处置指令`);
  };

  const saveGroupDisposal: StoreContextValue['saveGroupDisposal'] = (eventId, group) => {
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        if (group.id) {
          return {
            ...ev,
            groupDisposals: ev.groupDisposals.map((g) =>
              g.id === group.id ? { ...group, id: group.id } : g
            ),
          };
        }
        const created: GroupDisposalItem = {
          ...group,
          id: `gd-${Date.now()}`,
        };
        return {
          ...ev,
          groupDisposals: [created, ...ev.groupDisposals],
        };
      })
    );
    message.success(group.id ? '群组信息已保存' : '已新增两群处置记录');
  };

  const deleteGroupDisposal = (eventId: string, groupId: string) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, groupDisposals: ev.groupDisposals.filter((g) => g.id !== groupId) }
          : ev
      )
    );
    message.success('已删除该群组记录');
  };

  const importGroupDisposals = (eventId: string, items: Omit<GroupDisposalItem, 'id'>[]) => {
    const mapped: GroupDisposalItem[] = items.map((g, idx) => ({
      ...g,
      id: `gd-imp-${Date.now()}-${idx}`,
    }));
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId ? { ...ev, groupDisposals: [...mapped, ...ev.groupDisposals] } : ev
      )
    );
  };

  const saveStageReport: StoreContextValue['saveStageReport'] = (eventId, report) => {
    const time = nowTimeStr();
    setEvents((prev) =>
      prev.map((ev) => {
        if (ev.id !== eventId) return ev;
        if (report.id) {
          return {
            ...ev,
            stageReports: ev.stageReports.map((r) =>
              r.id === report.id ? { ...r, title: report.title, content: report.content } : r
            ),
          };
        }
        const created: StageReportItem = {
          id: `sr-${Date.now()}`,
          title: report.title,
          sourceTag: report.sourceTag,
          createTime: time,
          author: currentUser.name,
          content: report.content,
        };
        return {
          ...ev,
          stageReports: [created, ...ev.stageReports],
        };
      })
    );
    message.success('阶段报告已保存');
  };

  const saveReviewSummary = (eventId: string, review: ReviewSummaryData) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? { ...ev, reviewSummary: { ...review, updateTime: nowTimeStr() } }
          : ev
      )
    );
    message.success('复盘评估总结已保存');
  };

  return (
    <StoreContext.Provider
      value={{
        networkEnv,
        setNetworkEnv,
        roles,
        currentUser,
        switchRole,
        togglePermission,
        updateRolePermission,
        batchUpdateRolePermissions,
        hasPermission,
        hasModuleEntryAccess,
        getAllowedDetailSteps,
        view,
        setView,
        activeEventId,
        activeEvent,
        detailStep,
        controlSubTab,
        disposalSubTab,
        highlightedPersonId,
        setDetailStep,
        setControlSubTab,
        setDisposalSubTab,
        openEventDetail,
        backToOverview,
        events,
        visibleEvents,
        intranetAlerts,
        unlinkedAlertCount,
        getLinkedAlertByEvent,
        getLinkedEventByAlert,
        approvals,
        pendingApprovalCount,
        commandTemplates,
        messages,
        visibleMessages,
        unreadDialogOpen,
        setUnreadDialogOpen,
        wsStatus,
        setWsStatus,
        retryWsConnection,
        desktopNotice,
        dismissDesktopNotice,
        markMessageRead,
        markAllMessagesRead,
        handleMessageAction,
        pushSimulatedMessage,
        createDialog,
        openCreateEventDialog,
        closeCreateEventDialog,
        alertDetailModalAlert,
        setAlertDetailModalAlert,
        bindModal,
        openBindAlertToEventModal,
        openBindEventToAlertModal,
        closeBindModal,
        bindAlertToEvent,
        unbindAlertFromEvent,
        approvalDialogOpen,
        setApprovalDialogOpen,
        commandDialogOpen,
        setCommandDialogOpen,
        intranetSyncDialogOpen,
        setIntranetSyncDialogOpen,
        dutyScheduleModalOpen,
        setDutyScheduleModalOpen,
        workStatsModalOpen,
        setWorkStatsModalOpen,
        refreshIntranetAlerts,
        submitCreateEvent,
        updateEventConfig,
        auditApproval,
        saveCommandTemplate,
        deleteCommandTemplate,
        submitArticlesToDisposal,
        submitPersonPostsToDisposal,
        addPersonSource,
        issueSceneCommand,
        toggleSceneChecklist,
        submitSceneFeedback,
        syncAiReportToStageReport,
        addOnlineDisposalLink,
        dispatchOnlineCommand,
        saveGroupDisposal,
        deleteGroupDisposal,
        importGroupDisposals,
        saveStageReport,
        saveReviewSummary,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useAppStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useAppStore must be used inside StoreProvider');
  return ctx;
}
