import React, { useState, useMemo, useEffect } from 'react';
import {
  Table,
  Tag,
  Input,
  Select,
  DatePicker,
  Button,
  Pagination,
  Modal,
  Badge,
  Empty,
  Drawer,
  message,
  Tooltip,
  Popconfirm,
  Radio,
  Space,
  Alert,
  Card,
  Timeline,
  notification,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  DownloadOutlined,
  CheckOutlined,
  CloseOutlined,
  RadarChartOutlined,
  SecurityScanOutlined,
  LeftOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  PlusOutlined,
  ApartmentOutlined,
  ThunderboltOutlined,
  EyeOutlined,
  FileTextOutlined,
  SettingOutlined,
  TrophyOutlined,
  GlobalOutlined,
  CheckCircleOutlined,
  BellOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

// 警情任务接口定义
export interface CommandPoliceTask {
  id: string; // 警情编号
  source: 'command_center' | 'app_report'; // 来源：情指指令推送 或 手机App上报
  title: string;
  receiveTime: string; // 接警时间
  location: string; // 事发地点
  district: string; // 责任属地
  description: string; // 警情描述（脱敏）
  riskLevel: '红色' | '橙色' | '黄色' | '蓝色' | string;
  status: 'pending' | 'monitoring' | 'ended' | 'ignored'; // 待布控 | 监测中 | 已结束 | 已忽略
  keywords?: string[]; // 监测关键词
  monitorStartTime?: string;
  monitorEndTime?: string;
  hitCount?: number; // 命中舆情数
  mergedToId?: string; // 若合并，则记录目标任务ID
}

// 模拟初始警情数据（公安网推送至互联网）
const initialCommandTasks: CommandPoliceTask[] = [
  {
    id: 'JJ202611160001',
    source: 'command_center',
    title: '清雅苑商场主入口群体性聚集推搡纠纷',
    receiveTime: '2026-11-16 14:20:00',
    location: '淮安市清江浦区淮海东路某大型商厦正门',
    district: '清江浦区',
    description: '接110指挥中心指令：商厦正门有十余名退租商户与物业安保人员发生肢体冲突推搡，现场引发大量群众驻足围观并举起手机拍摄录像，已有网民在短视频平台发布现场零碎片段，请网安部门立即对相关短视频及社群信息进行网上舆情布控，防范事态扩大炒作。',
    riskLevel: '橙色',
    status: 'pending',
    keywords: ['商场聚集', '商户物业推搡', '清江浦商厦', '拍摄围观'],
    monitorStartTime: '2026-11-16 14:20:00',
    monitorEndTime: '2026-11-19 14:20:00',
    hitCount: 0,
  },
  {
    id: 'JJ202611160002',
    source: 'command_center',
    title: '清河路与北京北路交叉口渣土车碰撞侧翻封路警情',
    receiveTime: '2026-11-16 15:05:12',
    location: '淮安市淮阴区清河路与北京北路交叉口',
    district: '淮阴区',
    description: '重型渣土车与电动车发生碰撞后侧翻，柴油发生大面积溢流路面，辖区交警已实行局部道路交通管制。同城微信群中出现“多死多伤并引发二次起火”的夸大谣言，急需开展全网舆情走势监测与谣言溯源。',
    riskLevel: '红色',
    status: 'pending',
    keywords: ['渣土车侧翻', '柴油泄漏', '清河路事故', '多死多伤谣言'],
    monitorStartTime: '2026-11-16 15:05:00',
    monitorEndTime: '2026-11-19 15:05:00',
    hitCount: 0,
  },
  {
    id: 'JJ202611150008',
    source: 'command_center',
    title: '淮海大学城周边流动摊贩与综合行政执法纠纷',
    receiveTime: '2026-11-15 10:00:00',
    location: '淮安市大学城商业步行街南侧',
    district: '新城区',
    description: '多名大学生在微博超话发帖反映夜市城管执法掀摊，舆论对执法文明程度产生质疑，目前网安部门正持续开展线上舆情追踪与情绪引导。',
    riskLevel: '黄色',
    status: 'monitoring',
    keywords: ['大学城夜市', '城管掀摊', '执法文明', '大学生声援'],
    monitorStartTime: '2026-11-15 10:00:00',
    monitorEndTime: '2026-11-18 10:00:00',
    hitCount: 26,
  },
  {
    id: 'JJ202611140012',
    source: 'command_center',
    title: '开发区某化工厂管道蒸汽带压排气异味警情',
    receiveTime: '2026-11-14 08:30:00',
    location: '淮安市开发区盐化新材料产业园',
    district: '开发区',
    description: '网民反映清晨空气中出现刺鼻白烟异味，环保与公安已联合查明为正常水蒸气调试排气，官方通报已发布，舆情平息。',
    riskLevel: '蓝色',
    status: 'ended',
    keywords: ['化工厂白烟', '异味扰民', '管道排气', '环保通报'],
    monitorStartTime: '2026-11-14 08:30:00',
    monitorEndTime: '2026-11-17 08:30:00',
    hitCount: 41,
  },
  {
    id: 'JJ202611130005',
    source: 'command_center',
    title: '居民小区夜间犬吠引发邻里纠纷治安警情',
    receiveTime: '2026-11-13 22:15:00',
    location: '淮安市淮安区翔宇花园小区3栋',
    district: '淮安区',
    description: '两户业主因未拴绳宠物狗狂吠引发口角争执，属地派出所现场调解化解。经网安研判判定为寻常民事纠纷，无网络舆论发酵点，不予启动全网监测。',
    riskLevel: '常规',
    status: 'ignored',
    keywords: ['犬吠纠纷', '未拴绳口角'],
    hitCount: 0,
  },
];

// 近 3 天高相似度在办任务（用于抽屉中 AI 对比预警演示）
const mockActiveSimilarEvent = {
  id: 'JJ202611150003',
  title: '清江浦商厦周边退租商户群体聚集诉求事件',
  status: 'monitoring',
  district: '清江浦区',
  keywords: ['商厦退租', '商户维权', '清江浦商厦', '聚集拍照'],
  similarity: '86%',
};

// 模拟命中的舆情帖文（布控页签）
const mockHitOpinions = [
  {
    id: 'op-1',
    author: '淮安同城新鲜事',
    platform: '微博',
    time: '2026-11-16 15:10:22',
    fans: '18.6万',
    content: '今天下午淮海东路某商场门口怎么这么多人围着？好像是商户跟保安推搡起来了，现场有民警在维持秩序，有人知道啥情况吗？',
    sentiment: '中性',
    status: '监测中',
  },
  {
    id: 'op-2',
    author: '老淮安打工人小李',
    platform: '抖音app',
    time: '2026-11-16 15:28:45',
    fans: '2,400',
    content: '刚刚路过现场，现场火药味好浓，好多大爷大妈在拍视频发抖音，据说是租金纠纷...[视频/15秒]',
    sentiment: '负面',
    status: '已协同限流',
  },
  {
    id: 'op-3',
    author: '清江浦便民交流群',
    platform: '微信群',
    time: '2026-11-16 15:40:11',
    fans: '480人群',
    content: '【群转发】商场门口打起来了，封路了，建议大伙绕行！',
    sentiment: '负面',
    status: '网警已辟谣',
  },
];

export const PoliceOpinionCommandJoint: React.FC = () => {
  // 数据源状态
  const [tasks, setTasks] = useState<CommandPoliceTask[]>(initialCommandTasks);

  // 端侧环境视角：'police'（公安网端） | 'internet'（互联网端）
  const [currentEnv, setCurrentEnv] = useState<'police' | 'internet'>('police');

  // 列表筛选状态
  const [activeStatusTab, setActiveStatusTab] = useState<'all' | 'pending' | 'monitoring' | 'ended' | 'ignored'>('all');
  const [responsibilityArea, setResponsibilityArea] = useState('全部');
  const [riskLevelFilter, setRiskLevelFilter] = useState('全部');
  const [searchText, setSearchText] = useState('');
  const [timeRange, setTimeRange] = useState<any>(null);

  // 详情页选中状态
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<string>('detail');

  // AI 辅助布控抽屉状态
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentDrawerTask, setCurrentDrawerTask] = useState<CommandPoliceTask | null>(null);
  const [keywordTags, setKeywordTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [aiExtractLoading, setAiExtractLoading] = useState(false);
  const [monitorTimeRange, setMonitorTimeRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs(),
    dayjs().add(3, 'day'),
  ]);
  const [mergeOption, setMergeOption] = useState<'independent' | 'merge'>('independent');

  // 处置记录状态
  const [disposalLogs] = useState<Array<{ time: string; operator: string; action: string; content: string }>>([
    {
      time: '2026-11-16 15:35:00',
      operator: '网安支队值班员 (李警官)',
      action: '平台协调限流',
      content: '针对抖音平台点赞量超 500 的现场推搡零碎视频，已通过警企直通专线申请平台打标签并降低同城算法推荐权重。',
    },
    {
      time: '2026-11-16 16:10:00',
      operator: '情指联动中心',
      action: '事实通报下达',
      content: '属地派出所已成功劝解双方至调解室，第一份简要事实说明通报底稿已同步上传至内网平台。',
    },
    {
      time: '2026-11-16 16:45:00',
      operator: '网安支队舆情研判岗',
      action: '正面引导发声',
      content: '组织淮安网警同城官方号在微博热门讨论帖文下跟帖澄清事实真相，呼吁理性看待，舆论情绪平稳回落。',
    },
  ]);

  // 审批中心 Modal 状态
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);
  const [pendingApprovalCount, setPendingApprovalCount] = useState(1);
  const [unreadBellCount, setUnreadBellCount] = useState(2);

  // 铃铛通知弹窗
  const showBellNotice = (title: string, desc: string, onAction?: () => void) => {
    notification.open({
      message: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, color: '#1e3a8a' }}>
          <BellOutlined style={{ color: '#faad14', fontSize: 16 }} />
          <span>{title}</span>
        </div>
      ),
      description: desc,
      placement: 'topRight',
      duration: 6,
      btn: onAction ? (
        <Button type="primary" size="small" onClick={onAction}>
          立即处理
        </Button>
      ) : undefined,
    });
  };

  // 初始化提示待办
  useEffect(() => {
    const timer = setTimeout(() => {
      showBellNotice(
        '🔔 【情指协同待办提醒】',
        '公安网情指中心已推送 2 起待布控重大突发警情，请网安部门及时核对关键词开启线上监测！',
        () => setActiveStatusTab('pending')
      );
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  // 统计各状态角标数
  const statusCounts = useMemo(() => {
    return {
      pending: tasks.filter((t) => t.status === 'pending').length,
      monitoring: tasks.filter((t) => t.status === 'monitoring').length,
      ended: tasks.filter((t) => t.status === 'ended').length,
      ignored: tasks.filter((t) => t.status === 'ignored').length,
    };
  }, [tasks]);

  // 过滤后的数据
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (activeStatusTab !== 'all' && t.status !== activeStatusTab) {
        return false;
      }
      if (responsibilityArea !== '全部' && t.district !== responsibilityArea) {
        return false;
      }
      if (riskLevelFilter !== '全部' && t.riskLevel !== riskLevelFilter) {
        return false;
      }
      if (searchText) {
        const matchTitle = t.title.toLowerCase().includes(searchText.toLowerCase());
        const matchId = t.id.toLowerCase().includes(searchText.toLowerCase());
        const matchDesc = t.description.toLowerCase().includes(searchText.toLowerCase());
        if (!matchTitle && !matchId && !matchDesc) return false;
      }
      return true;
    });
  }, [tasks, activeStatusTab, responsibilityArea, riskLevelFilter, searchText]);

  // 选中的任务
  const activeTask = useMemo(() => {
    return tasks.find((t) => t.id === selectedTaskId) || null;
  }, [tasks, selectedTaskId]);

  // 双端差异化 Stepper 页签定义：
  // 1. 公安网端展示：详情、处置、报告、复盘（共 4 步，彻底隐藏布控）
  // 2. 互联网端展示：详情、布控（共 2 步，聚焦线上全网监测）
  const currentStepperList = useMemo(() => {
    if (currentEnv === 'police') {
      return [
        { id: 'detail', title: '警情详情', desc: '元数据与事态态势', icon: <FileTextOutlined /> },
        { id: 'handle', title: '处置', desc: '单向回传处置流水', icon: <SettingOutlined /> },
        { id: 'report', title: '报告', desc: '研判分析专报预览', icon: <FileTextOutlined /> },
        { id: 'review', title: '复盘', desc: '协同复盘总结档案', icon: <TrophyOutlined /> },
      ];
    }
    return [
      { id: 'detail', title: '警情详情', desc: '元数据与AI态势', icon: <FileTextOutlined /> },
      { id: 'control', title: '布控', desc: '关键词与全网监测', icon: <RadarChartOutlined /> },
    ];
  }, [currentEnv]);

  // 打开 AI 辅助布控抽屉
  const handleOpenControlDrawer = (task: CommandPoliceTask) => {
    setCurrentDrawerTask(task);
    setKeywordTags(task.keywords || ['突发警情', '网上巡查', task.district]);
    setMonitorTimeRange([dayjs(), dayjs().add(3, 'day')]);
    setMergeOption('independent');
    setDrawerOpen(true);
  };

  // 重新 AI 提取关键词
  const handleAiReExtract = () => {
    if (!currentDrawerTask) return;
    setAiExtractLoading(true);
    setTimeout(() => {
      const simulatedKeywords = [
        currentDrawerTask.district,
        currentDrawerTask.title.slice(0, 6),
        '聚集拍摄',
        '网络发酵',
      ];
      setKeywordTags(simulatedKeywords);
      setAiExtractLoading(false);
      message.success('AI 已重新提取核心实体关键词');
    }, 600);
  };

  // 添加关键词 Tag
  const handleAddKeyword = () => {
    const trimmed = newTagInput.trim();
    if (!trimmed) {
      message.warning('关键词不能为空');
      return;
    }
    if (trimmed.length < 2) {
      message.warning('单个关键词不得少于 2 个字符');
      return;
    }
    if (keywordTags.includes(trimmed)) {
      message.warning('关键词已存在');
      return;
    }
    setKeywordTags([...keywordTags, trimmed]);
    setNewTagInput('');
  };

  // 抽屉内确认开启监测
  const handleConfirmStartMonitor = () => {
    if (!currentDrawerTask) return;
    if (keywordTags.length === 0) {
      message.error('请至少配置 1 个有效监测关键词');
      return;
    }

    if (mergeOption === 'merge') {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === currentDrawerTask.id
            ? {
                ...t,
                status: 'monitoring',
                mergedToId: mockActiveSimilarEvent.id,
                keywords: keywordTags,
              }
            : t
        )
      );
      message.success(`已成功合并至已有在办任务【${mockActiveSimilarEvent.title}】，开始协同监测！`);
    } else {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === currentDrawerTask.id
            ? {
                ...t,
                status: 'monitoring',
                keywords: keywordTags,
                monitorStartTime: monitorTimeRange[0].format('YYYY-MM-DD HH:mm:ss'),
                monitorEndTime: monitorTimeRange[1].format('YYYY-MM-DD HH:mm:ss'),
              }
            : t
        )
      );
      message.success(`已为警情 ${currentDrawerTask.id} 开启全网舆情监测（时效72小时）`);
    }
    setDrawerOpen(false);
  };

  // 忽略单据
  const handleIgnoreTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: 'ignored' } : t))
    );
    message.info('该警情已标记为【已忽略】，已移出待办队列');
  };

  // 风险等级标签映射
  const renderRiskTag = (risk: string) => {
    let color = 'default';
    if (risk === '红色') color = 'error';
    else if (risk === '橙色') color = 'warning';
    else if (risk === '黄色') color = 'gold';
    else if (risk === '蓝色') color = 'processing';
    return <Tag color={color}>{risk || '常规'}</Tag>;
  };

  // 状态标签映射
  const renderStatusTag = (status: CommandPoliceTask['status']) => {
    switch (status) {
      case 'pending':
        return <Tag color="warning" icon={<ClockCircleOutlined />}>待布控</Tag>;
      case 'monitoring':
        return <Tag color="processing" icon={<RadarChartOutlined spin />}>监测中</Tag>;
      case 'ended':
        return <Tag color="default">已结束</Tag>;
      case 'ignored':
        return <Tag color="default" style={{ color: '#8c8c8c' }}>已忽略</Tag>;
      default:
        return <Tag>未知</Tag>;
    }
  };

  // 表格列定义
  const columns = [
    {
      title: '警情编号',
      dataIndex: 'id',
      key: 'id',
      width: 140,
      render: (id: string, record: CommandPoliceTask) => (
        <span
          style={{ color: '#1677ff', fontWeight: 600, cursor: 'pointer' }}
          onClick={() => {
            setSelectedTaskId(record.id);
            setCurrentStep('detail');
          }}
        >
          {id}
        </span>
      ),
    },
    {
      title: '事件标题与报警描述',
      dataIndex: 'title',
      key: 'title',
      render: (title: string, record: CommandPoliceTask) => (
        <div>
          <div style={{ fontWeight: 600, color: '#262626', marginBottom: 2 }}>
            {title}
            {record.mergedToId && (
              <Tag color="cyan" style={{ marginLeft: 6, fontSize: 11 }}>已合并监测</Tag>
            )}
          </div>
          <Tooltip title={record.description}>
            <div style={{ fontSize: 12, color: '#8c8c8c', maxWidth: 460, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {record.description}
            </div>
          </Tooltip>
        </div>
      ),
    },
    {
      title: '事发地点',
      dataIndex: 'location',
      key: 'location',
      width: 180,
      render: (loc: string, record: CommandPoliceTask) => (
        <span style={{ fontSize: 13, color: '#4b5563' }}>
          <Tag style={{ marginRight: 4 }}>{record.district}</Tag>
          {loc.replace(/^.*区/, '')}
        </span>
      ),
    },
    {
      title: '风险等级',
      dataIndex: 'riskLevel',
      key: 'riskLevel',
      width: 100,
      render: (risk: string) => renderRiskTag(risk),
    },
    {
      title: '接警时间',
      dataIndex: 'receiveTime',
      key: 'receiveTime',
      width: 160,
      render: (time: string) => (
        <span style={{ fontSize: 12, color: '#64748b' }}>{time}</span>
      ),
    },
    {
      title: '任务状态',
      dataIndex: 'status',
      key: 'status',
      width: 110,
      render: (status: CommandPoliceTask['status']) => renderStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
      render: (_: any, record: CommandPoliceTask) => {
        if (record.status === 'pending') {
          return (
            <Space size="middle">
              <Button
                type="primary"
                size="small"
                icon={<RadarChartOutlined />}
                onClick={() => handleOpenControlDrawer(record)}
                style={{ background: '#1677ff' }}
              >
                布控
              </Button>
              <Popconfirm
                title="确定忽略此警情？"
                description="高层管理推送的重点警情，确认无网络舆情发酵风险后方可忽略。"
                onConfirm={() => handleIgnoreTask(record.id)}
                okText="确认忽略"
                cancelText="取消"
              >
                <Button type="link" size="small" danger>
                  忽略
                </Button>
              </Popconfirm>
            </Space>
          );
        }

        if (record.status === 'monitoring') {
          return (
            <Button
              type="link"
              size="small"
              onClick={() => {
                setSelectedTaskId(record.id);
                setCurrentStep('detail');
              }}
            >
              {currentEnv === 'police' ? '调阅内网专报' : '查看布控进展'}
            </Button>
          );
        }

        return (
          <Button
            type="link"
            size="small"
            onClick={() => {
              setSelectedTaskId(record.id);
              setCurrentStep('detail');
            }}
          >
            查看档案
          </Button>
        );
      },
    },
  ];

  return (
    <div className="police-opinion-joint-container" style={{ padding: '16px 20px', background: '#f5f7fa', minHeight: '100vh' }}>
      {/* 顶部环境视角与铃铛通知条 */}
      <div
        style={{
          background: '#fff',
          padding: '10px 16px',
          borderRadius: 8,
          marginBottom: 14,
          border: '1px solid #bfdbfe',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SecurityScanOutlined style={{ color: '#1677ff', fontSize: 16 }} />
          <span style={{ fontWeight: 600, color: '#1e3a8a' }}>
            警舆同处 · 情指协同指令布控中心
          </span>
          <Radio.Group
            value={currentEnv}
            onChange={(e) => {
              setCurrentEnv(e.target.value);
              setCurrentStep('detail');
              message.info(`已切换至【${e.target.value === 'police' ? '🛡️ 公安网端' : '🌐 互联网端'}】视角`);
            }}
            buttonStyle="solid"
            size="small"
          >
            <Radio.Button value="police">🛡️ 公安网端 (详情/处置/报告/复盘)</Radio.Button>
            <Radio.Button value="internet">🌐 互联网端 (详情/布控)</Radio.Button>
          </Radio.Group>
        </div>

        <Space>
          <Badge count={unreadBellCount} offset={[-2, 4]}>
            <Button
              size="small"
              icon={<BellOutlined />}
              onClick={() => {
                setUnreadBellCount(0);
                showBellNotice(
                  '🔔 【待办任务提醒】',
                  currentEnv === 'police'
                    ? '收到 1 起基层现场视频上报待审批，已同步至情指审批中心！'
                    : '收到公安网直派高危警情待布控，请网安部门立即配置关键词开启采集！'
                );
              }}
              style={{ borderColor: '#faad14', color: '#d97706' }}
            >
              铃铛待办消息
            </Button>
          </Badge>
          <Tag color={currentEnv === 'police' ? 'blue' : 'purple'}>
            {currentEnv === 'police' ? '公安网视图: 4步流转' : '互联网视图: 2步精简'}
          </Tag>
        </Space>
      </div>

      {!selectedTaskId ? (
        /* ==================== 1. 列表主视图 ==================== */
        <div className="command-joint-main-view">
          {/* 状态过滤看板 Tabs */}
          <div
            className="status-kanban-tabs"
            style={{
              background: '#fff',
              padding: '12px 16px',
              borderRadius: '8px 8px 0 0',
              borderBottom: '1px solid #f0f0f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {[
                { key: 'all', label: '全部警情', count: tasks.length },
                { key: 'pending', label: '待布控', count: statusCounts.pending, color: '#fa8c16' },
                { key: 'monitoring', label: '监测中', count: statusCounts.monitoring, color: '#1677ff' },
                { key: 'ended', label: '已结束', count: statusCounts.ended, color: '#8c8c8c' },
                { key: 'ignored', label: '已忽略', count: statusCounts.ignored, color: '#bfbfbf' },
              ].map((tab) => {
                const isActive = activeStatusTab === tab.key;
                return (
                  <div
                    key={tab.key}
                    onClick={() => setActiveStatusTab(tab.key as any)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 6,
                      cursor: 'pointer',
                      fontSize: 13,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      background: isActive ? '#e6f4ff' : '#f8fafc',
                      color: isActive ? '#1677ff' : '#4b5563',
                      fontWeight: isActive ? 600 : 'normal',
                      border: isActive ? '1px solid #91caff' : '1px solid #e2e8f0',
                    }}
                  >
                    <span>{tab.label}</span>
                    <span
                      style={{
                        padding: '0 6px',
                        borderRadius: 10,
                        fontSize: 11,
                        background: isActive ? '#1677ff' : (tab.color || '#94a3b8'),
                        color: '#fff',
                      }}
                    >
                      {tab.count}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 右侧操作按钮 */}
            <Space>
              <Badge count={pendingApprovalCount} offset={[-6, 6]}>
                <Button
                  icon={<CheckOutlined />}
                  onClick={() => setApprovalModalOpen(true)}
                  style={{ borderColor: '#722ed1', color: '#722ed1' }}
                >
                  审批中心 (预留二期)
                </Button>
              </Badge>
              <Button icon={<DownloadOutlined />}>导出 Excel</Button>
              <Button
                icon={<ReloadOutlined />}
                onClick={() => {
                  setTasks([...initialCommandTasks]);
                  message.success('已同步刷新最新警情数据');
                }}
              >
                刷新
              </Button>
            </Space>
          </div>

          {/* 筛选与检索卡片 */}
          <div
            className="filter-card"
            style={{
              background: '#fff',
              padding: '16px',
              borderRadius: '0 0 8px 8px',
              marginBottom: 16,
              border: '1px solid #f0f0f0',
              borderTop: 'none',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, color: '#64748b' }}>责任属地:</span>
                <Select
                  value={responsibilityArea}
                  onChange={setResponsibilityArea}
                  style={{ width: 130 }}
                  options={[
                    { value: '全部', label: '全部属地' },
                    { value: '清江浦区', label: '清江浦区' },
                    { value: '淮阴区', label: '淮阴区' },
                    { value: '淮安区', label: '淮安区' },
                    { value: '新城区', label: '新城区' },
                    { value: '开发区', label: '开发区' },
                  ]}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, color: '#64748b' }}>风险等级:</span>
                <Select
                  value={riskLevelFilter}
                  onChange={setRiskLevelFilter}
                  style={{ width: 110 }}
                  options={[
                    { value: '全部', label: '全部等级' },
                    { value: '红色', label: '红色预警' },
                    { value: '橙色', label: '橙色预警' },
                    { value: '黄色', label: '黄色预警' },
                    { value: '蓝色', label: '蓝色预警' },
                  ]}
                />
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 13, color: '#64748b' }}>接警时间:</span>
                <RangePicker style={{ width: 240 }} onChange={(val) => setTimeRange(val)} />
              </div>

              <Input
                placeholder="搜索警情编号、标题或报警内容"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                style={{ width: 280 }}
                allowClear
              />

              <Button
                onClick={() => {
                  setResponsibilityArea('全部');
                  setRiskLevelFilter('全部');
                  setSearchText('');
                  setTimeRange(null);
                  setActiveStatusTab('all');
                }}
              >
                重置
              </Button>
            </div>
          </div>

          {/* 表格容器 */}
          <div style={{ background: '#fff', borderRadius: 8, padding: 16, border: '1px solid #f0f0f0' }}>
            <Table
              dataSource={filteredTasks}
              columns={columns}
              rowKey="id"
              pagination={false}
              locale={{
                emptyText: <Empty description="暂无匹配的警情记录" style={{ padding: '30px 0' }} />,
              }}
            />
          </div>
        </div>
      ) : (
        /* ==================== 2. 双轨制事件详情页 (按公安网/互联网严格过滤页签) ==================== */
        <div className="command-joint-detail-view">
          {/* 顶部面包屑与返回 */}
          <div
            style={{
              background: '#fff',
              padding: '12px 18px',
              borderRadius: 8,
              marginBottom: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              border: '1px solid #e2e8f0',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Button
                icon={<LeftOutlined />}
                onClick={() => setSelectedTaskId(null)}
                size="small"
              >
                返回警情列表
              </Button>
              <span style={{ color: '#cbd5e1' }}>|</span>
              <span style={{ fontWeight: 600, fontSize: 15, color: '#1e293b' }}>
                {activeTask?.title}
              </span>
              <Tag color="blue">{activeTask?.id}</Tag>
              {activeTask && renderRiskTag(activeTask.riskLevel)}
              {activeTask && renderStatusTag(activeTask.status)}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Tag color={currentEnv === 'police' ? 'blue' : 'purple'}>
                {currentEnv === 'police' ? '公安网端：展示详情、处置、报告、复盘' : '互联网端：展示详情、布控'}
              </Tag>
            </div>
          </div>

          {/* 动态 Stepper：公安网 4 步 vs 互联网 2 步 */}
          <div
            style={{
              background: '#fff',
              padding: '16px 20px',
              borderRadius: 8,
              marginBottom: 16,
              border: '1px solid #e2e8f0',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            {currentStepperList.map((step, idx) => {
              const isActive = currentStep === step.id;
              return (
                <div
                  key={step.id}
                  onClick={() => setCurrentStep(step.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    cursor: 'pointer',
                    opacity: isActive ? 1 : 0.65,
                    flex: 1,
                  }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: isActive ? '#1677ff' : '#f1f5f9',
                      color: isActive ? '#fff' : '#64748b',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 600,
                    }}
                  >
                    {step.icon}
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: isActive ? 600 : 500, color: isActive ? '#1677ff' : '#1e293b' }}>
                      {step.title}
                    </div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>{step.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 详情页签内容 */}
          {currentStep === 'detail' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <Card
                title="公安网推送警情元数据 (情指已脱敏)"
                bordered={false}
                style={{ borderRadius: 8 }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 16 }}>
                  <div>
                    <span style={{ color: '#64748b', fontSize: 13 }}>警情编号：</span>
                    <span style={{ fontWeight: 600, color: '#1e293b' }}>{activeTask?.id}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', fontSize: 13 }}>接警时间：</span>
                    <span style={{ color: '#1e293b' }}>{activeTask?.receiveTime}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', fontSize: 13 }}>责任辖区：</span>
                    <span style={{ color: '#1e293b' }}>{activeTask?.district}</span>
                  </div>
                  <div style={{ gridColumn: 'span 3', background: '#f8fafc', padding: 12, borderRadius: 6, border: '1px solid #e2e8f0' }}>
                    <span style={{ color: '#64748b', fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                      报警描述 (情指已脱敏)：
                    </span>
                    <span style={{ color: '#334155', lineHeight: '1.6', fontSize: 13 }}>
                      {activeTask?.description}
                    </span>
                  </div>
                </div>
              </Card>
            </div>
          )}

          {/* 互联网端专属：布控 */}
          {currentStep === 'control' && (
            <Card title="全网舆情布控状态与实时线索池 (互联网端专属)" bordered={false} style={{ borderRadius: 8 }}>
              {activeTask?.status === 'pending' ? (
                <Empty description="任务处于【待布控】状态，尚未开启全网爬虫监测">
                  <Button type="primary" onClick={() => handleOpenControlDrawer(activeTask)}>
                    开启监测
                  </Button>
                </Empty>
              ) : (
                <div>
                  <Alert
                    message={`当前已处于【${activeTask?.status === 'monitoring' ? '监测中' : '已结束'}】状态，监测周期：${activeTask?.monitorStartTime || '--'} 至 ${activeTask?.monitorEndTime || '--'}`}
                    type="info"
                    style={{ marginBottom: 16 }}
                  />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {mockHitOpinions.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          padding: 14,
                          borderRadius: 8,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: 16,
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                            <Tag color="geekblue">{item.platform}</Tag>
                            <span style={{ fontWeight: 600, color: '#1e293b' }}>{item.author}</span>
                            <span style={{ fontSize: 11, color: '#94a3b8' }}>粉丝: {item.fans}</span>
                            <Tag color={item.sentiment === '负面' ? 'volcano' : 'blue'}>{item.sentiment}</Tag>
                          </div>
                          <div style={{ fontSize: 13, color: '#334155' }}>{item.content}</div>
                        </div>
                        <Tag color="green">{item.status}</Tag>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          )}

          {/* 公安网端专属：处置 */}
          {currentStep === 'handle' && (
            <Card title="网上处置档案 (单向回传公安网流水)" bordered={false} style={{ borderRadius: 8 }}>
              <Timeline
                items={disposalLogs.map((log) => ({
                  color: 'blue',
                  children: (
                    <div style={{ marginBottom: 10 }}>
                      <span style={{ fontWeight: 600, color: '#1e293b', marginRight: 8 }}>{log.action}</span>
                      <Tag color="blue">{log.operator}</Tag>
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>{log.time}</span>
                      <div style={{ fontSize: 13, color: '#475569', marginTop: 4 }}>{log.content}</div>
                    </div>
                  ),
                }))}
              />
            </Card>
          )}

          {/* 公安网端专属：报告 */}
          {currentStep === 'report' && (
            <Card title="阶段研判专报单向回传调阅" bordered={false} style={{ borderRadius: 8, textAlign: 'center' }}>
              <div style={{ background: '#f8fafc', padding: 20, borderRadius: 8, maxWidth: 680, margin: '0 auto 16px', border: '1px solid #e2e8f0' }}>
                <h3 style={{ margin: '0 0 8px 0' }}>《警舆同处专报 · 第 01 期》</h3>
                <p style={{ color: '#64748b', fontSize: 13 }}>公安网情指领导凭【eagle:system:PPOIC:report:police:view】只读预览与下载</p>
              </div>
              <Space>
                <Button icon={<EyeOutlined />} onClick={() => message.success('在线全屏预览专报')}>在线全屏预览</Button>
                <Button type="primary" icon={<DownloadOutlined />} onClick={() => message.success('下载脱敏 PDF 专报')}>下载脱敏 PDF 专报</Button>
              </Space>
            </Card>
          )}

          {/* 公安网端专属：复盘 */}
          {currentStep === 'review' && (
            <Card title="协同复盘评估总结档案" bordered={false} style={{ borderRadius: 8 }}>
              <Alert message="结案归档完成" description="全流程档案已单向沉淀至公安网指挥中枢，跨部门协同满意度评定为【甲级优秀】。" type="success" showIcon />
            </Card>
          )}
        </div>
      )}

      {/* AI 辅助布控抽屉 */}
      <Drawer
        title="开启舆情监测配置与 AI 辅助布控"
        width={640}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        destroyOnClose
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => setDrawerOpen(false)}>取消</Button>
            <Button type="primary" icon={<CheckOutlined />} onClick={handleConfirmStartMonitor}>
              确认开启监测 (72小时)
            </Button>
          </div>
        }
      >
        {currentDrawerTask && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <div style={{ fontWeight: 600 }}>【公安网推送】{currentDrawerTask.title}</div>
              <div style={{ fontSize: 12, color: '#64748b' }}>编号：{currentDrawerTask.id} · 地点：{currentDrawerTask.location}</div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontWeight: 600 }}>* 监测关键词 (AI 自动抽取)：</span>
                <Button size="small" type="link" onClick={handleAiReExtract} loading={aiExtractLoading}>重新 AI 提取</Button>
              </div>
              <div style={{ minHeight: 44, padding: 6, background: '#f8fafc', border: '1px solid #d9d9d9', borderRadius: 6, display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {keywordTags.map((tag) => (
                  <Tag key={tag} closable onClose={() => setKeywordTags(keywordTags.filter((t) => t !== tag))} color="blue">
                    {tag}
                  </Tag>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Input placeholder="输入关键词 (不少于2字符)" value={newTagInput} onChange={(e) => setNewTagInput(e.target.value)} onPressEnter={handleAddKeyword} size="small" />
                <Button size="small" onClick={handleAddKeyword}>添加</Button>
              </div>
            </div>

            <div>
              <div style={{ fontWeight: 600, marginBottom: 6 }}>* 监测时间范围：</div>
              <RangePicker showTime value={monitorTimeRange} onChange={(val) => { if (val && val[0] && val[1]) setMonitorTimeRange([val[0], val[1]]); }} style={{ width: '100%' }} />
            </div>
          </div>
        )}
      </Drawer>

      {/* 审批中心 Modal */}
      <Modal
        title="审批中心 (二期跨网审批预留通道)"
        open={approvalModalOpen}
        onCancel={() => setApprovalModalOpen(false)}
        footer={null}
        width={650}
      >
        <div style={{ padding: '24px 0', textAlign: 'center' }}>
          <ApartmentOutlined style={{ fontSize: 36, color: '#722ed1', marginBottom: 10 }} />
          <div style={{ fontWeight: 600 }}>当前暂无待跨网审批的基层上报警情</div>
          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>一期情指指令前置免审，二期双向审批通道已预留就绪</div>
        </div>
      </Modal>
    </div>
  );
};

export default PoliceOpinionCommandJoint;
