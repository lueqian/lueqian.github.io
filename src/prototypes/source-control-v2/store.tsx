import React, { createContext, useContext, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  DEMO_USERS,
  INITIAL_ACCOUNTS,
  INITIAL_AI_REPORTS,
  INITIAL_ARTICLES,
  INITIAL_DEPARTMENTS,
  INITIAL_DUTY_RECORDS,
  INITIAL_LEDGER_ITEMS,
  INITIAL_NODES,
  INITIAL_SITES,
  INITIAL_TASKS,
} from './mock-data';
import {
  AiSummaryReport,
  ArticlePost,
  DemoUser,
  Department,
  DisplayView,
  DisposalLedgerItem,
  DutyRecord,
  MediaAccount,
  MediaSite,
  SensitiveNode,
  SourceControlTask,
  TaskType,
} from './types';

export interface TaskAssignModalState {
  open: boolean;
  mode: 'create' | 'edit' | 'detail';
  task?: SourceControlTask | null;
  defaultTaskType?: TaskType;
}

export interface NodeModalState {
  open: boolean;
  mode: 'create' | 'edit' | 'detail';
  node?: SensitiveNode | null;
}

interface AppContextValue {
  // 页面路由
  pageMode: 'workbench' | 'detail';
  displayView: DisplayView;
  setDisplayView: (v: DisplayView) => void;
  activeDetailTaskType: TaskType;
  activeDetailTaskId: string;
  openTaskDetail: (taskType: TaskType, taskId?: string) => void;
  backToWorkbench: () => void;

  // 当前登录身份与演示开关
  currentUser: DemoUser;
  currentDept: Department;
  switchDemoUser: (userId: string) => void;
  simulateConcurrencyConflict: boolean;
  setSimulateConcurrencyConflict: (v: boolean) => void;

  // 部门配额管理
  departments: Department[];
  updateDepartmentQuota: (
    deptId: string,
    patch: Partial<Pick<Department, 'limitEnabled' | 'accountLimit' | 'siteLimit'>>
  ) => void;

  // 工作台筛选条件
  selectedDeptFilter: string;
  setSelectedDeptFilter: (deptId: string) => void;
  calendarTypes: string[];
  setCalendarTypes: (vals: string[]) => void;
  dutyFilter: {
    taskTypes: TaskType[];
    keyword: string;
    deptIds: string[];
    dateRange: [string, string];
  };
  setDutyFilter: React.Dispatch<
    React.SetStateAction<{
      taskTypes: TaskType[];
      keyword: string;
      deptIds: string[];
      dateRange: [string, string];
    }>
  >;

  // 业务数据
  tasks: SourceControlTask[];
  addTask: (task: SourceControlTask) => void;
  updateTask: (taskId: string, patch: Partial<SourceControlTask>) => void;
  deleteTask: (taskId: string) => void;

  nodes: SensitiveNode[];
  saveNode: (node: SensitiveNode) => void;
  deleteNode: (nodeId: string) => void;

  accounts: MediaAccount[];
  addManualAccount: (account: MediaAccount) => void;
  sites: MediaSite[];
  addManualSite: (site: MediaSite) => void;

  dutyRecords: DutyRecord[];
  upsertDutyRecords: (records: DutyRecord[]) => void;
  deleteDutyRecord: (id: string) => void;

  articles: ArticlePost[];
  toggleArticleDisposed: (id: string, instructionText?: string) => void;
  batchDisposeArticles: (ids: string[], instructionText: string) => void;
  toggleArticleChecked: (id: string) => void;

  aiReports: AiSummaryReport[];
  generateAiReport: (task: SourceControlTask) => void;

  ledgerItems: DisposalLedgerItem[];
  addLedgerItem: (item: DisposalLedgerItem) => void;
  updateLedgerStatus: (id: string, status: DisposalLedgerItem['status']) => void;

  // 弹窗状态
  taskModal: TaskAssignModalState;
  openTaskModal: (state: Omit<TaskAssignModalState, 'open'>) => void;
  closeTaskModal: () => void;

  nodeModal: NodeModalState;
  openNodeModal: (state: Omit<NodeModalState, 'open'>) => void;
  closeNodeModal: () => void;

  allTasksModalOpen: boolean;
  setAllTasksModalOpen: (open: boolean) => void;

  quotaAdminModalOpen: boolean;
  setQuotaAdminModalOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pageMode, setPageMode] = useState<'workbench' | 'detail'>('workbench');
  const [displayView, setDisplayView] = useState<DisplayView>('today');
  const [activeDetailTaskType, setActiveDetailTaskType] = useState<TaskType>('L1');
  const [activeDetailTaskId, setActiveDetailTaskId] = useState<string>('');

  const [departments, setDepartments] = useState<Department[]>(INITIAL_DEPARTMENTS);
  const [currentUserId, setCurrentUserId] = useState<string>(DEMO_USERS[0].id); // 默认渝中区分局（临近满额）
  const [simulateConcurrencyConflict, setSimulateConcurrencyConflict] = useState<boolean>(false);

  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('');
  const [calendarTypes, setCalendarTypes] = useState<string[]>([]);
  const [dutyFilter, setDutyFilter] = useState<{
    taskTypes: TaskType[];
    keyword: string;
    deptIds: string[];
    dateRange: [string, string];
  }>({
    taskTypes: [],
    keyword: '',
    deptIds: [],
    dateRange: [
      dayjs().subtract(1, 'day').format('YYYY-MM-DD'),
      dayjs().add(13, 'day').format('YYYY-MM-DD'),
    ],
  });

  const [tasks, setTasks] = useState<SourceControlTask[]>(INITIAL_TASKS);
  const [nodes, setNodes] = useState<SensitiveNode[]>(INITIAL_NODES);
  const [accounts, setAccounts] = useState<MediaAccount[]>(INITIAL_ACCOUNTS);
  const [sites, setSites] = useState<MediaSite[]>(INITIAL_SITES);
  const [dutyRecords, setDutyRecords] = useState<DutyRecord[]>(INITIAL_DUTY_RECORDS);
  const [articles, setArticles] = useState<ArticlePost[]>(INITIAL_ARTICLES);
  const [aiReports, setAiReports] = useState<AiSummaryReport[]>(INITIAL_AI_REPORTS);
  const [ledgerItems, setLedgerItems] = useState<DisposalLedgerItem[]>(INITIAL_LEDGER_ITEMS);

  const [taskModal, setTaskModal] = useState<TaskAssignModalState>({
    open: false,
    mode: 'create',
    task: null,
  });
  const [nodeModal, setNodeModal] = useState<NodeModalState>({
    open: false,
    mode: 'create',
    node: null,
  });
  const [allTasksModalOpen, setAllTasksModalOpen] = useState(false);
  const [quotaAdminModalOpen, setQuotaAdminModalOpen] = useState(false);

  const currentUser = useMemo(
    () => DEMO_USERS.find((u) => u.id === currentUserId) ?? DEMO_USERS[0],
    [currentUserId]
  );

  const currentDept = useMemo(
    () => departments.find((d) => d.id === currentUser.deptId) ?? departments[0],
    [departments, currentUser.deptId]
  );

  const switchDemoUser = (userId: string) => {
    setCurrentUserId(userId);
  };

  const updateDepartmentQuota = (
    deptId: string,
    patch: Partial<Pick<Department, 'limitEnabled' | 'accountLimit' | 'siteLimit'>>
  ) => {
    setDepartments((prev) =>
      prev.map((d) => (d.id === deptId ? { ...d, ...patch } : d))
    );
  };

  const openTaskDetail = (taskType: TaskType, taskId?: string) => {
    setActiveDetailTaskType(taskType);
    if (taskId) {
      setActiveDetailTaskId(taskId);
    } else {
      const firstMatch = tasks.find((t) => t.taskType === taskType);
      setActiveDetailTaskId(firstMatch?.taskId ?? '');
    }
    setPageMode('detail');
  };

  const backToWorkbench = () => {
    setPageMode('workbench');
  };

  const addTask = (task: SourceControlTask) => {
    setTasks((prev) => [task, ...prev]);
  };

  const updateTask = (taskId: string, patch: Partial<SourceControlTask>) => {
    setTasks((prev) =>
      prev.map((t) => (t.taskId === taskId ? { ...t, ...patch } : t))
    );
  };

  const deleteTask = (taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.taskId !== taskId));
  };

  const saveNode = (node: SensitiveNode) => {
    setNodes((prev) => {
      const idx = prev.findIndex((n) => n.id === node.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = node;
        return next;
      }
      return [node, ...prev];
    });
  };

  const deleteNode = (nodeId: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
  };

  const addManualAccount = (account: MediaAccount) => {
    setAccounts((prev) => {
      if (prev.some((a) => a.id === account.id)) return prev;
      return [account, ...prev];
    });
  };

  const addManualSite = (site: MediaSite) => {
    setSites((prev) => {
      if (prev.some((s) => s.domain === site.domain)) return prev;
      return [site, ...prev];
    });
  };

  const upsertDutyRecords = (incoming: DutyRecord[]) => {
    setDutyRecords((prev) => {
      const next = [...prev];
      incoming.forEach((rec) => {
        const idx = next.findIndex(
          (item) =>
            item.id === rec.id ||
            (item.taskId === rec.taskId &&
              item.date === rec.date &&
              item.deptId === rec.deptId)
        );
        if (idx >= 0) {
          next[idx] = rec;
        } else {
          next.push(rec);
        }
      });
      return next;
    });
  };

  const deleteDutyRecord = (id: string) => {
    setDutyRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const toggleArticleDisposed = (id: string, instructionText?: string) => {
    setArticles((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              disposed: !a.disposed,
              instructionText: !a.disposed ? instructionText ?? '已下达核查指令' : undefined,
            }
          : a
      )
    );
  };

  const batchDisposeArticles = (ids: string[], instructionText: string) => {
    const idSet = new Set(ids);
    setArticles((prev) =>
      prev.map((a) =>
        idSet.has(a.id) ? { ...a, disposed: true, instructionText } : a
      )
    );
  };

  const toggleArticleChecked = (id: string) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === id ? { ...a, checked: !a.checked } : a))
    );
  };

  const generateAiReport = (task: SourceControlTask) => {
    const id = `rep-${Date.now()}`;
    const newReport: AiSummaryReport = {
      id,
      taskId: task.taskId,
      title: `${task.taskName} · 即时态势简报`,
      generatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      rangeLabel: `${dayjs().subtract(24, 'hour').format('YYYY-MM-DD HH:mm')} 至 ${dayjs().format('YYYY-MM-DD HH:mm')}`,
      status: 'generating',
      highlights: [],
      contentMarkdown: '',
    };
    setAiReports((prev) => [newReport, ...prev]);

    window.setTimeout(() => {
      setAiReports((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                status: 'success',
                highlights: [
                  `围绕「${task.taskName}」共汇总声量 ${task.total.toLocaleString()} 条，近 24 小时新增 ${task.near24ColumnTotal} 条（${task.rate24ColumnTotal}）。`,
                  '主流渠道情绪整体平稳，少量局部抱怨集中于服务响应与信息公示透明度。',
                  '建议保持常态值守频次，对负面高互动贴文同步录入处置台账闭环跟进。',
                ],
                contentMarkdown: `### 一、态势综述\n系统已完成对「${task.taskName}」的即时研判聚合，未发现跨区域扩散突发风险。\n\n### 二、后续建议\n1. 持续跟踪重点节点讨论走向；\n2. 做好属地部门协同反馈。`,
              }
            : r
        )
      );
    }, 1100);
  };

  const addLedgerItem = (item: DisposalLedgerItem) => {
    setLedgerItems((prev) => [item, ...prev]);
  };

  const updateLedgerStatus = (id: string, status: DisposalLedgerItem['status']) => {
    setLedgerItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status, updatedAt: dayjs().format('YYYY-MM-DD HH:mm:ss') }
          : item
      )
    );
  };

  return (
    <AppContext.Provider
      value={{
        pageMode,
        displayView,
        setDisplayView,
        activeDetailTaskType,
        activeDetailTaskId,
        openTaskDetail,
        backToWorkbench,
        currentUser,
        currentDept,
        switchDemoUser,
        simulateConcurrencyConflict,
        setSimulateConcurrencyConflict,
        departments,
        updateDepartmentQuota,
        selectedDeptFilter,
        setSelectedDeptFilter,
        calendarTypes,
        setCalendarTypes,
        dutyFilter,
        setDutyFilter,
        tasks,
        addTask,
        updateTask,
        deleteTask,
        nodes,
        saveNode,
        deleteNode,
        accounts,
        addManualAccount,
        sites,
        addManualSite,
        dutyRecords,
        upsertDutyRecords,
        deleteDutyRecord,
        articles,
        toggleArticleDisposed,
        batchDisposeArticles,
        toggleArticleChecked,
        aiReports,
        generateAiReport,
        ledgerItems,
        addLedgerItem,
        updateLedgerStatus,
        taskModal,
        openTaskModal: (state) => setTaskModal({ open: true, ...state }),
        closeTaskModal: () => setTaskModal((prev) => ({ ...prev, open: false })),
        nodeModal,
        openNodeModal: (state) => setNodeModal({ open: true, ...state }),
        closeNodeModal: () => setNodeModal((prev) => ({ ...prev, open: false })),
        allTasksModalOpen,
        setAllTasksModalOpen,
        quotaAdminModalOpen,
        setQuotaAdminModalOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppStore(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppStore must be used inside StoreProvider');
  return ctx;
}
