import React, { useState, useEffect, useMemo } from 'react';
import {
  Table,
  Tag,
  Button,
  Modal,
  Space,
  Alert,
  Drawer,
  Input,
  DatePicker,
  Popconfirm,
  Badge,
  message,
  Tooltip,
  Select,
  Pagination,
  Radio,
  Card,
  Timeline,
  notification,
  Progress,
} from 'antd';
import {
  SafetyCertificateOutlined,
  RadarChartOutlined,
  SecurityScanOutlined,
  CheckCircleOutlined,
  CloseOutlined,
  CheckOutlined,
  ArrowRightOutlined,
  LeftOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
  ThunderboltOutlined,
  GlobalOutlined,
  ApartmentOutlined,
  SettingOutlined,
  TrophyOutlined,
  ReloadOutlined,
  PlusOutlined,
  EyeOutlined,
  DownloadOutlined,
  WarningOutlined,
  SearchOutlined,
  BellOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useScenarioContext } from '../components/ScenarioLayout';

const { RangePicker } = DatePicker;

// 警情数据模型 (与落地警舆同处 1:1)
interface TopDownScenarioItem {
  id: string;
  title: string;
  receiveTime: string;
  location: string;
  district: string;
  description: string;
  riskLevel: '红色' | '橙色' | '黄色' | '蓝色';
  status: 'pending_dispatch' | 'pending_control' | 'monitoring' | 'ended';
  isMerged?: boolean;
  mergedTitle?: string;
  keywords?: string[];
  type?: string;
  volume?: string;
  volumeTrend?: 'up' | 'down' | 'flat';
  disposalProgress?: number;
}

export const ScenarioJointTopDown: React.FC = () => {
  const { currentStep, setCurrentStep, setActionButton, openDrawerWithAnchor } = useScenarioContext();

  // 当前端侧视角：'police'（公安网情指） | 'internet'（互联网网安）
  const [currentEnv, setCurrentEnv] = useState<'police' | 'internet'>('police');

  // 场景内警情数据
  const [scenarioTasks, setScenarioTasks] = useState<TopDownScenarioItem[]>([
    {
      id: 'JJ202611160002',
      title: '清河路与北京北路交叉口渣土车碰撞侧翻封路事故',
      receiveTime: '2026-11-16 15:05:12',
      location: '淮安市淮阴区清河路与北京北路交叉口',
      district: '淮阴区',
      description: '重型渣土车碰撞后侧翻，柴油发生大面积溢流路面并实行交通管制。同城微信群已出现“多死多伤并引发二次起火”的夸大谣言，急需全网布控溯源。',
      riskLevel: '红色',
      status: 'pending_dispatch', // 初始：待情指免审直派
      keywords: ['渣土车侧翻', '柴油泄漏', '清河路事故', '多死多伤谣言'],
      type: '公共安全事故',
      volume: '18.6k',
      volumeTrend: 'up',
      disposalProgress: 75,
    },
    {
      id: 'JJ202611140009',
      title: '淮阴区清河路重型渣土运输车辆扰民与路损舆情',
      receiveTime: '2026-11-14 16:30:00',
      location: '淮安市淮阴区清河路沿线',
      district: '淮阴区',
      description: '沿街居民反映深夜夜间渣土车车速过快噪音扰民，目前正处于持续巡查监测中。',
      riskLevel: '黄色',
      status: 'monitoring',
      keywords: ['渣土车扰民', '清河路夜间', '车辆路损'],
      type: '市容交通治理',
      volume: '2.4k',
      volumeTrend: 'flat',
      disposalProgress: 45,
    },
    {
      id: 'JJ202611140012',
      title: '开发区某化工厂管道蒸汽带压排气异味警情',
      receiveTime: '2026-11-14 08:30:00',
      location: '淮安市开发区盐化新材料产业园',
      district: '开发区',
      description: '网民反映清晨空气中出现刺鼻白烟异味，查明为正常水蒸气调试排气，官方通报已发布。',
      riskLevel: '蓝色',
      status: 'ended',
      keywords: ['化工厂白烟', '异味扰民', '管道排气'],
      type: '涉企环保投诉',
      volume: '560',
      volumeTrend: 'down',
      disposalProgress: 100,
    },
  ]);

  // 选中的事件详情
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [detailStep, setDetailStep] = useState<string>('detail');

  // 处置阶段 Tab 与详情抽屉状态 (不左右分栏，顺畅 Tab 切换)
  const [disposalTab, setDisposalTab] = useState<'online' | 'groups'>('online');
  const [disposalDrawerOpen, setDisposalDrawerOpen] = useState(false);
  const [selectedDisposalItem, setSelectedDisposalItem] = useState<any>(null);

  // AI 辅助布控与相似任务合并抽屉控制（步骤 3）
  const [controlDrawerOpen, setControlDrawerOpen] = useState(false);
  const [mergeOption, setMergeOption] = useState<'independent' | 'merge'>('merge');
  const [keywordTags, setKeywordTags] = useState<string[]>(['渣土车侧翻', '柴油泄漏', '清河路事故', '多死多伤谣言']);
  const [newTagInput, setNewTagInput] = useState('');
  const [monitorTimeRange, setMonitorTimeRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs(),
    dayjs().add(3, 'day'),
  ]);

  // 铃铛未读计数
  const [unreadBellCount, setUnreadBellCount] = useState(1);

  // 触发铃铛通知弹窗浮窗
  const showBellNotice = (title: string, desc: string, btnText: string, onAction: () => void) => {
    notification.open({
      message: (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, color: '#1e3a8a' }}>
          <BellOutlined style={{ color: '#faad14', fontSize: 16 }} />
          <span>{title}</span>
        </div>
      ),
      description: desc,
      placement: 'topRight',
      duration: 7,
      btn: (
        <Button
          type="primary"
          size="small"
          onClick={() => {
            notification.destroy();
            onAction();
          }}
        >
          {btnText}
        </Button>
      ),
    });
  };

  // 当前主突发任务
  const mainTask = scenarioTasks.find((t) => t.id === 'JJ202611160002')!;

  // 关联相似任务
  const similarTask = scenarioTasks.find((t) => t.id === 'JJ202611140009')!;

  // 动态根据当前端侧视角适配 Stepper：
  // 1. 公安网端展示：详情、处置、报告、复盘（共 4 步，彻底隐藏布控）
  // 2. 互联网端展示：详情、布控（共 2 步，聚焦线上监测）
  const stepperList = useMemo(() => {
    if (currentEnv === 'police') {
      return [
        { id: 'detail', title: '警情详情', desc: '元数据与AI态势', icon: <FileTextOutlined /> },
        { id: 'handle', title: '处置', desc: '辟谣发声处置流水', icon: <SettingOutlined /> },
        { id: 'report', title: '报告', desc: '清河路事故研判专报', icon: <FileTextOutlined /> },
        { id: 'review', title: '复盘', desc: '跨部门协同总结档案', icon: <TrophyOutlined /> },
      ];
    }
    return [
      { id: 'detail', title: '警情详情', desc: '元数据与AI态势', icon: <FileTextOutlined /> },
      { id: 'control', title: '布控', desc: '合并线索与全网监测', icon: <RadarChartOutlined /> },
    ];
  }, [currentEnv]);

  // 端侧切换时校正当前选中的详情页签
  useEffect(() => {
    const validIds = stepperList.map((s) => s.id);
    if (!validIds.includes(detailStep)) {
      setDetailStep('detail');
    }
  }, [currentEnv, stepperList, detailStep]);

  // 联动 ScenarioLayout 右侧导引与动作按钮
  useEffect(() => {
    if (currentStep === 1) {
      setCurrentEnv('police');
      // 步骤 1：110 接报警情待派发，调用铃铛通知消息
      const timer = setTimeout(() => {
        showBellNotice(
          '🔔 【情指中心重大警情直派提醒】',
          '收到 110 接报警情：清河路渣土车碰撞侧翻重大事故（红色等级），网络已出现夸大谣言，情指中心可免审一键直派网安布控！',
          '立即查看警情并直派',
          () => {
            setCurrentStep(2);
          }
        );
      }, 500);

      setActionButton({
        label: '进入步骤 2：情指中心免审一键直派网安',
        icon: <ArrowRightOutlined />,
        onClick: () => {
          setCurrentStep(2);
        },
      });
      return () => clearTimeout(timer);
    } else if (currentStep === 2) {
      setCurrentEnv('police');
      setActionButton({
        label: mainTask.status !== 'pending_dispatch' ? '进入步骤 3：切换至互联网网安执行 AI 相似检测' : '点击操作列【直派网安布控】',
        icon: <ArrowRightOutlined />,
        disabled: mainTask.status === 'pending_dispatch',
        onClick: () => {
          setCurrentStep(3);
          setCurrentEnv('internet');
          setControlDrawerOpen(true);
        },
      });
    } else if (currentStep === 3) {
      setCurrentEnv('internet');
      setActionButton({
        label: mainTask.status === 'monitoring' ? '进入步骤 4：查看双轨详情与公安网专报调阅' : '在抽屉中点击【确认开启监测】',
        icon: <ArrowRightOutlined />,
        disabled: mainTask.status !== 'monitoring',
        onClick: () => {
          setCurrentStep(4);
          setSelectedEventId('JJ202611160002');
          setDetailStep('detail');
        },
      });
    } else if (currentStep === 4) {
      setActionButton({
        label: '演示完成：重置场景体验',
        icon: <ReloadOutlined />,
        onClick: () => {
          setScenarioTasks((prev) =>
            prev.map((t) => (t.id === 'JJ202611160002' ? { ...t, status: 'pending_dispatch', isMerged: false } : t))
          );
          setSelectedEventId(null);
          setCurrentStep(1);
          setCurrentEnv('police');
          setMergeOption('merge');
          message.info('场景已重置至初始状态');
        },
      });
    }
  }, [currentStep, mainTask.status, setActionButton, setCurrentStep]);

  // 情指免审一键直派操作 (提交跨网布控申请流程，先调用铃铛通知消息)
  const handleDirectDispatch = () => {
    setScenarioTasks((prev) =>
      prev.map((t) => (t.id === 'JJ202611160002' ? { ...t, status: 'pending_control' } : t))
    );
    setCurrentStep(3);
    setCurrentEnv('internet');
    setControlDrawerOpen(true);
    message.success('【免审直派成功】重大警情已直接跨网摆渡至互联网网安部门！已自动唤起 AI 相似检测抽屉。');

    // 弹出网安端接收待办铃铛通知浮窗
    showBellNotice(
      '🔔 【网安重大舆情布控待办提醒】',
      '收到公安网情指中枢免审直派重大警情（清河路事故），请网安部门立即执行 AI 相似检测与全网布控！',
      '立即进入 AI 辅助布控',
      () => setControlDrawerOpen(true)
    );
  };

  // 确认布控（合并或独立）
  const handleConfirmStartMonitor = () => {
    setScenarioTasks((prev) =>
      prev.map((t) =>
        t.id === 'JJ202611160002'
          ? {
              ...t,
              status: 'monitoring',
              isMerged: mergeOption === 'merge',
              mergedTitle: mergeOption === 'merge' ? similarTask.title : undefined,
              keywords: keywordTags,
            }
          : t
      )
    );
    setControlDrawerOpen(false);
    setCurrentStep(4);
    setSelectedEventId('JJ202611160002');
    setDetailStep('detail');
    message.success(
      mergeOption === 'merge'
        ? '已成功合并至在办关联任务，共享舆情线索！'
        : '已作为独立事件开启 72 小时全网监测！'
    );
  };

  // 状态 Tag 映射
  const renderStatusTag = (status: TopDownScenarioItem['status'], isMerged?: boolean) => {
    switch (status) {
      case 'pending_dispatch':
        return <Tag color="error" icon={<WarningOutlined />}>待情指直派</Tag>;
      case 'pending_control':
        return <Tag color="warning" icon={<ClockCircleOutlined />}>待网安布控</Tag>;
      case 'monitoring':
        return (
          <Tag color="processing" icon={<RadarChartOutlined spin />}>
            {isMerged ? '监测中 (已合并)' : '监测中'}
          </Tag>
        );
      case 'ended':
        return <Tag color="default">已结束</Tag>;
      default:
        return <Tag>未知</Tag>;
    }
  };

  // 表格列定义 (精简复合 8 组列)
  const columns = [
    {
      title: '警情与事件标题',
      key: 'title_combined',
      render: (_: any, record: TopDownScenarioItem) => (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
            <span
              style={{ color: '#1677ff', fontWeight: 600, cursor: 'pointer', fontSize: 13 }}
              onClick={() => {
                setSelectedEventId(record.id);
                setDetailStep('detail');
              }}
            >
              {record.id}
            </span>
            {record.isMerged && (
              <Tag color="cyan" style={{ fontSize: 11, padding: '0 4px', lineHeight: '18px' }}>已合并在办</Tag>
            )}
          </div>
          <div
            style={{ fontWeight: 600, color: '#1e293b', fontSize: 13, cursor: 'pointer', marginBottom: 2 }}
            onClick={() => {
              setSelectedEventId(record.id);
              setDetailStep('detail');
            }}
          >
            {record.title}
          </div>
          <div style={{ fontSize: 12, color: '#64748b', maxWidth: 360, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {record.description}
          </div>
        </div>
      ),
    },
    {
      title: '舆情类型',
      dataIndex: 'type',
      key: 'type',
      width: 120,
      render: (type: string) => (
        <span style={{ fontSize: 13, color: '#475569' }}>{type || '综合治安'}</span>
      ),
    },
    {
      title: '责任属地',
      dataIndex: 'district',
      key: 'district',
      width: 100,
      render: (district: string) => (
        <span style={{ fontSize: 13, color: '#334155' }}>{district}</span>
      ),
    },
    {
      title: '风险等级',
      dataIndex: 'riskLevel',
      key: 'riskLevel',
      width: 90,
      render: (risk: string) => {
        const color = risk === '红色' ? '#ef4444' : risk === '橙色' ? '#f97316' : risk === '黄色' ? '#eab308' : '#3b82f6';
        return (
          <span
            style={{
              display: 'inline-block',
              padding: '2px 8px',
              borderRadius: 4,
              fontSize: 12,
              fontWeight: 500,
              color: '#fff',
              background: color,
            }}
          >
            {risk}
          </span>
        );
      },
    },
    {
      title: '接警时间',
      dataIndex: 'receiveTime',
      key: 'receiveTime',
      width: 140,
      render: (time: string) => (
        <span style={{ fontSize: 12, color: '#64748b' }}>{time}</span>
      ),
    },
    {
      title: '全网声量与走势',
      key: 'volume_trend',
      width: 150,
      render: (_: any, record: TopDownScenarioItem) => (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontWeight: 700, fontSize: 13, color: '#1e293b' }}>{record.volume || '1.2k'}</span>
            {record.volumeTrend === 'up' && (
              <span style={{ fontSize: 11, color: '#ef4444', display: 'flex', alignItems: 'center' }}>
                <ArrowUpOutlined /> +48%
              </span>
            )}
            {record.volumeTrend === 'down' && (
              <span style={{ fontSize: 11, color: '#22c55e', display: 'flex', alignItems: 'center' }}>
                <ArrowDownOutlined /> -18%
              </span>
            )}
            {record.volumeTrend === 'flat' && (
              <span style={{ fontSize: 11, color: '#64748b' }}>持平</span>
            )}
          </div>
          {/* 迷你 SVG 趋势图 */}
          <div style={{ marginTop: 2 }}>
            <svg width="100" height="16" viewBox="0 0 100 16" style={{ display: 'block' }}>
              <path
                d={
                  record.volumeTrend === 'up'
                    ? 'M 0 14 Q 25 12, 50 8 T 100 2'
                    : record.volumeTrend === 'down'
                    ? 'M 0 3 Q 30 5, 60 11 T 100 14'
                    : 'M 0 8 Q 25 6, 50 9 T 100 8'
                }
                fill="none"
                stroke={record.volumeTrend === 'up' ? '#ef4444' : record.volumeTrend === 'down' ? '#22c55e' : '#3b82f6'}
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>
      ),
    },
    {
      title: '协同处置态势',
      key: 'disposal_status',
      width: 140,
      render: (_: any, record: TopDownScenarioItem) => (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 }}>
            <span style={{ fontSize: 11, color: '#64748b' }}>处置进度</span>
            <span style={{ fontSize: 11, fontWeight: 600, color: '#1e293b' }}>{record.disposalProgress || 60}%</span>
          </div>
          <Progress
            percent={record.disposalProgress || 60}
            size="small"
            showInfo={false}
            status={record.status === 'ended' ? 'normal' : 'active'}
            strokeColor={record.status === 'ended' ? '#22c55e' : '#1677ff'}
          />
          <div style={{ marginTop: 3 }}>
            {renderStatusTag(record.status, record.isMerged)}
          </div>
        </div>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_: any, record: TopDownScenarioItem) => {
        // 公安网端
        if (currentEnv === 'police') {
          if (record.id === 'JJ202611160002' && record.status === 'pending_dispatch') {
            return (
              <Button
                type="primary"
                danger
                size="small"
                icon={<ThunderboltOutlined />}
                onClick={handleDirectDispatch}
              >
                直派网安布控
              </Button>
            );
          }
          return (
            <Space size={4}>
              <Button
                type="link"
                size="small"
                onClick={() => {
                  setSelectedEventId(record.id);
                  setDetailStep('report');
                }}
              >
                调阅专报
              </Button>
              <Button
                type="link"
                size="small"
                onClick={() => {
                  setSelectedEventId(record.id);
                  setDetailStep('detail');
                }}
              >
                详情
              </Button>
            </Space>
          );
        }

        // 互联网网安端
        if (record.id === 'JJ202611160002' && record.status === 'pending_control') {
          return (
            <Button
              type="primary"
              size="small"
              icon={<RadarChartOutlined />}
              onClick={() => setControlDrawerOpen(true)}
              style={{ background: '#1677ff' }}
            >
              AI 相似合并布控
            </Button>
          );
        }

        return (
          <Button
            type="link"
            size="small"
            onClick={() => {
              setSelectedEventId(record.id);
              setDetailStep('detail');
            }}
          >
            查看详情
          </Button>
        );
      },
    },
  ];

  return (
    <div className="police-opinion-joint-container" style={{ padding: '16px 20px', background: '#f5f7fa', minHeight: '100vh' }}>
      {/* 顶部多端环境视角切换器 */}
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
          <span style={{ fontSize: 13, fontWeight: 600, color: '#1e3a8a' }}>
            🖥️ 场景 9 演练视角：
          </span>
          <Radio.Group
            value={currentEnv}
            onChange={(e) => {
              setCurrentEnv(e.target.value);
              setDetailStep('detail');
              message.info(`已切换至【${e.target.value === 'police' ? '🛡️ 公安网端·情指中枢' : '🌐 互联网端·网安工作台'}】`);
            }}
            buttonStyle="solid"
          >
            <Radio.Button value="police">
              <SecurityScanOutlined style={{ marginRight: 4 }} />
              🛡️ 公安网端 (详情/处置/报告/复盘)
            </Radio.Button>
            <Radio.Button value="internet">
              <GlobalOutlined style={{ marginRight: 4 }} />
              🌐 互联网端 (详情/布控)
            </Radio.Button>
          </Radio.Group>
        </div>

        <Space>
          <Badge count={unreadBellCount} offset={[-2, 4]}>
            <Button
              size="small"
              icon={<BellOutlined />}
              onClick={() => {
                setUnreadBellCount(0);
                if (mainTask.status === 'pending_dispatch') {
                  showBellNotice(
                    '🔔 【情指中心重大警情直派待办】',
                    '收到 110 接报警情：清河路渣土车碰撞侧翻重大事故（红色等级），网络已出现夸大谣言，情指中心可免审一键直派互联网网安布控！',
                    '立即查看警情并直派',
                    () => handleDirectDispatch()
                  );
                } else if (mainTask.status === 'pending_control') {
                  showBellNotice(
                    '🔔 【网安重大舆情布控待办提醒】',
                    '收到公安网情指中枢免审直派重大警情（清河路事故），请网安部门立即执行 AI 相似检测与全网布控！',
                    '立即进入 AI 辅助布控',
                    () => setControlDrawerOpen(true)
                  );
                } else {
                  message.info('当前暂无待办通知');
                }
              }}
              style={{ borderColor: '#faad14', color: '#d97706' }}
            >
              待办通知
            </Button>
          </Badge>
          <Tag color={currentEnv === 'police' ? 'blue' : 'purple'}>
            {currentEnv === 'police' ? '公安网端: 4步流转 (详情/处置/报告/复盘)' : '互联网端: 2步精简 (详情/布控)'}
          </Tag>
          <Button size="small" type="link" onClick={() => openDrawerWithAnchor(1)}>
            查看本场景说明
          </Button>
        </Space>
      </div>

      {!selectedEventId ? (
        /* ==================== 1. 主列表视图 (真实警舆同处 1:1 框架) ==================== */
        <div>
          {/* 状态看板 Tabs */}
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
                { label: '全部警情', count: scenarioTasks.length, active: true },
                {
                  label: currentEnv === 'police' ? '待直派网安' : '待网安布控',
                  count: scenarioTasks.filter((t) =>
                    currentEnv === 'police' ? t.status === 'pending_dispatch' : t.status === 'pending_control'
                  ).length,
                  color: '#ff4d4f',
                },
                {
                  label: '监测中',
                  count: scenarioTasks.filter((t) => t.status === 'monitoring').length,
                  color: '#1677ff',
                },
                {
                  label: '已结束',
                  count: scenarioTasks.filter((t) => t.status === 'ended').length,
                  color: '#8c8c8c',
                },
              ].map((tab, idx) => (
                <div
                  key={idx}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 6,
                    fontSize: 13,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    background: tab.active ? '#e6f4ff' : '#f8fafc',
                    color: tab.active ? '#1677ff' : '#4b5563',
                    fontWeight: tab.active ? 600 : 'normal',
                    border: tab.active ? '1px solid #91caff' : '1px solid #e2e8f0',
                  }}
                >
                  <span>{tab.label}</span>
                  <span
                    style={{
                      padding: '0 6px',
                      borderRadius: 10,
                      fontSize: 11,
                      background: tab.active ? '#1677ff' : tab.color,
                      color: '#fff',
                    }}
                  >
                    {tab.count}
                  </span>
                </div>
              ))}
            </div>

            <Space>
              <Button icon={<DownloadOutlined />}>导出 Excel</Button>
            </Space>
          </div>

          {/* AI 智能态势快报 */}
          <div className="ai-briefing-card" style={{ background: '#f0f7ff', border: '1px solid #bae0ff', borderRadius: 8, padding: '12px 16px', margin: '12px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ background: '#1677ff', color: '#fff', fontSize: 11, padding: '1px 6px', borderRadius: 3, fontWeight: 600 }}>
                  AI 智能研判
                </span>
                <span style={{ fontWeight: 600, fontSize: 13, color: '#1e3a8a' }}>
                  近 72 小时突发重大警情态势走势与免审直派处置建议
                </span>
              </div>
              <Tag color="red">高危警情 1 起待直派</Tag>
            </div>
            <div style={{ fontSize: 12, color: '#334155', lineHeight: '1.6' }}>
              <strong>当前研判：</strong> 当前【清河路与北京北路交叉口渣土车侧翻封路】为突发红色等级公共安全警情，涉及柴油泄漏与同城多死多伤谣言扩散。情指中枢已启动免审直派机制，建议网安迅速启动 AI 相似在办任务合并布控，优先对夸大不实帖文打标限流，防止次生涉警负面炒作。
            </div>
          </div>

          {/* 筛选卡片 */}
          <div
            style={{
              background: '#fff',
              padding: '14px 16px',
              border: '1px solid #f0f0f0',
              borderTop: 'none',
              marginBottom: 16,
              display: 'flex',
              gap: 14,
              alignItems: 'center',
            }}
          >
            <span style={{ fontSize: 13, color: '#64748b' }}>责任属地:</span>
            <Select defaultValue="全部" style={{ width: 120 }} options={[{ value: '全部', label: '全部属地' }, { value: '淮阴区', label: '淮阴区' }]} />
            <span style={{ fontSize: 13, color: '#64748b' }}>风险等级:</span>
            <Select defaultValue="全部" style={{ width: 110 }} options={[{ value: '全部', label: '全部等级' }, { value: '红色', label: '红色预警' }]} />
            <Input placeholder="输入警情编号或事故描述检索" style={{ width: 280 }} prefix={<SearchOutlined />} />
            <Button onClick={() => message.info('筛选已重置')}>重置</Button>
          </div>

          {/* 表格容器 */}
          <div style={{ background: '#fff', borderRadius: 8, padding: 16, border: '1px solid #f0f0f0' }}>
            <Table
              dataSource={scenarioTasks}
              columns={columns}
              rowKey="id"
              pagination={false}
            />
          </div>
        </div>
      ) : (
        /* ==================== 2. 真实双轨详情页 (彻底隐藏视频区，1:1 复刻自落地详情) ==================== */
        <div>
          {/* 面包屑导航栏 */}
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
                onClick={() => setSelectedEventId(null)}
                size="small"
              >
                返回列表
              </Button>
              <span style={{ color: '#cbd5e1' }}>|</span>
              <span style={{ fontWeight: 600, fontSize: 15, color: '#1e293b' }}>
                {mainTask.title}
              </span>
              <Tag color="red">{mainTask.riskLevel}</Tag>
              {renderStatusTag(mainTask.status, mainTask.isMerged)}
            </div>
            <Tag color={currentEnv === 'police' ? 'blue' : 'purple'}>
              {currentEnv === 'police' ? '公安网端：展示详情、处置、报告、复盘' : '互联网端：展示详情、布控'}
            </Tag>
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
            }}
          >
            {stepperList.map((step) => (
              <div
                key={step.id}
                onClick={() => setDetailStep(step.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  cursor: 'pointer',
                  opacity: detailStep === step.id ? 1 : 0.65,
                  flex: 1,
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: '50%',
                    background: detailStep === step.id ? '#1677ff' : '#f1f5f9',
                    color: detailStep === step.id ? '#fff' : '#64748b',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                  }}
                >
                  {step.icon}
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: detailStep === step.id ? 600 : 500, color: detailStep === step.id ? '#1677ff' : '#1e293b' }}>
                    {step.title}
                  </div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>{step.desc}</div>
                </div>
              </div>
            ))}
          </div>

          {/* 步骤 1: 详情 (双轨自适应：彻底隐藏现场视频，凸显警情卡片与传播预测) */}
          {detailStep === 'detail' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* 双轨提示 */}
              <Alert
                message="双轨制自适应降噪"
                description="该警情由公安网情指中心直接发起直派，系统已自适应彻底隐藏现场视频播放卡片与版本转码比对区域，聚焦重大突发事故元数据与 AI 舆情扩散预测。"
                type="info"
                showIcon
              />

              {/* 警情要素卡片 (只读防篡改) */}
              <Card
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <SecurityScanOutlined style={{ color: '#ff4d4f' }} />
                    <span>公安网 110 接处警突发重大警情要素 (情指已脱敏)</span>
                  </div>
                }
                bordered={false}
                style={{ borderRadius: 8 }}
              >
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 14 }}>
                  <div>
                    <span style={{ color: '#64748b', fontSize: 13 }}>警情编号：</span>
                    <span style={{ fontWeight: 600, color: '#1e293b' }}>{mainTask.id}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', fontSize: 13 }}>接警时间：</span>
                    <span style={{ color: '#1e293b' }}>{mainTask.receiveTime}</span>
                  </div>
                  <div>
                    <span style={{ color: '#64748b', fontSize: 13 }}>责任属地：</span>
                    <span style={{ color: '#1e293b' }}>{mainTask.district}</span>
                  </div>
                  <div style={{ gridColumn: 'span 3' }}>
                    <span style={{ color: '#64748b', fontSize: 13 }}>事发地点：</span>
                    <span style={{ color: '#1e293b' }}>{mainTask.location}</span>
                  </div>
                  <div style={{ gridColumn: 'span 3', background: '#f8fafc', padding: 12, borderRadius: 6, border: '1px solid #e2e8f0' }}>
                    <strong style={{ color: '#1e293b' }}>报警内容原文：</strong>
                    <span style={{ color: '#334155', lineHeight: '1.6' }}>{mainTask.description}</span>
                  </div>
                </div>

                {mainTask.isMerged && (
                  <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: 10, borderRadius: 6, color: '#166534', fontSize: 13 }}>
                    💡 <strong>AI 归纳协同提示：</strong> 本警情已与在办关联任务【{mainTask.mergedTitle}】成功合并，共享爬虫关键词与线索监测池。
                  </div>
                )}
              </Card>

              {/* AI 传播趋势预测 */}
              <Card
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <ThunderboltOutlined style={{ color: '#faad14' }} />
                    <span>AI 突发重大事件网络扩散风险态势研判</span>
                  </div>
                }
                bordered={false}
                style={{ borderRadius: 8 }}
              >
                <div style={{ background: '#fff1f0', border: '1px solid #ffa39e', padding: 12, borderRadius: 6, marginBottom: 12, color: '#cf1322', fontSize: 13, lineHeight: '1.6' }}>
                  <strong>高危预警研判：</strong> 柴油大面积泄漏引发道路封路，同城微信群已出现“多死多伤并引发起火”夸大谣言。预判 1 小时内将成为同城网络热搜焦点，建议网安部门迅速对同城平台谣言帖文执行辟谣标签与限流。
                </div>
                <div>
                  <span style={{ fontSize: 13, color: '#64748b', marginRight: 8 }}>生效关键词：</span>
                  {keywordTags.map((kw, i) => (
                    <Tag color="red" key={i}>{kw}</Tag>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* 互联网端专属：布控 (展示详情、全网预警卡片与 OCR 抽屉化查看) */}
          {detailStep === 'control' && currentEnv === 'internet' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                style={{
                  background: '#fff',
                  padding: '12px 16px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <RadarChartOutlined style={{ color: '#1677ff', fontSize: 18 }} />
                  <div>
                    <span style={{ fontWeight: 600, color: '#1e293b', fontSize: 14 }}>
                      全网线索池与预警卡片 (已合并关联渣土车任务线索)
                    </span>
                    <span style={{ fontSize: 12, color: '#64748b', marginLeft: 8 }}>
                      全网爬虫每 5 分钟轮询一次同城短视频、微博及微信群组
                    </span>
                  </div>
                </div>
                <Space>
                  <Button icon={<ReloadOutlined />} size="small">刷新线索</Button>
                  <Button type="primary" size="small" icon={<PlusOutlined />}>新增布控规则</Button>
                </Space>
              </div>

              {/* 预警帖文卡片 1 */}
              <div
                style={{
                  background: '#fff',
                  padding: '16px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ background: '#fee2e2', color: '#ef4444', fontSize: 11, fontWeight: 700, padding: '2px 6px', borderRadius: 4 }}>
                      1 · 重点谣言预警
                    </span>
                    <span style={{ fontWeight: 600, color: '#1e293b', fontSize: 14 }}>
                      【今日头条自媒体】突发！清河路与北京北路交叉口大车侧翻起火，多死多伤封路中！
                    </span>
                  </div>
                  <Tag color="red">严重失实</Tag>
                </div>

                <div style={{ fontSize: 13, color: '#475569', lineHeight: '1.6', marginBottom: 12 }}>
                  刚刚清河路重大车祸，一辆大渣土车撞了之后直接翻倒，柴油漏了一地起大火，据说压了小车死了好几个人，现场浓烟滚滚全面封路了，千万别过去...
                </div>

                {/* OCR 图文识别抽屉化/Tooltip 降噪查看 */}
                <div style={{ background: '#f8fafc', padding: '8px 12px', borderRadius: 6, border: '1px solid #e2e8f0', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#475569' }}>
                    <EyeOutlined style={{ color: '#1677ff' }} />
                    <span>📷 AI 现场配图已研判 (共 2 张)：识别出“重型自卸货车”、“柴油溢流路面”标签，未检测到起火爆炸及人员伤亡体征。</span>
                  </div>
                  <Tooltip
                    title={
                      <div style={{ maxWidth: 360, fontSize: 12 }}>
                        <div style={{ fontWeight: 600, marginBottom: 4 }}>AI 深度图文 OCR 抽取全文：</div>
                        <div>1. 车辆号牌：苏H·87*** 绿皮自卸车；</div>
                        <div>2. 现场路面：沥青路面有深色液体漫延，已拉起警用隔离警戒带；</div>
                        <div>3. 虚假要素识别：网帖所附起火浓烟配图系外省旧图拼接，属于恶意夸大事实。</div>
                      </div>
                    }
                  >
                    <Button type="link" size="small" style={{ padding: 0 }}>
                      [查看完整 OCR 抽取]
                    </Button>
                  </Tooltip>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: 10 }}>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>
                    发布账号：淮安身边爆料 · 发布时间：2026-11-16 15:18:22 · 全网转评赞：4.2k
                  </div>
                  <Space>
                    <Button size="small" onClick={() => message.info('已加入 AI 研判池')}>加入研判</Button>
                    <Button size="small" danger onClick={() => message.success('已下发网安涉警谣言限流处置指令')}>下发核处限流</Button>
                    <Button size="small" type="primary" onClick={() => message.success('已采纳并加入阶段专报素材')}>加入专报</Button>
                  </Space>
                </div>
              </div>

              {/* 预警帖文卡片 2 */}
              <div
                style={{
                  background: '#fff',
                  padding: '16px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ background: '#fef3c7', color: '#d97706', fontSize: 11, fontWeight: 700, padding: '2px 6px', borderRadius: 4 }}>
                      2 · 现场围观核查
                    </span>
                    <span style={{ fontWeight: 600, color: '#1e293b', fontSize: 14 }}>
                      【微信群朋友圈】清河路北京路口柴油漏一地封路，交警消防全到了
                    </span>
                  </div>
                  <Tag color="orange">事实核查中</Tag>
                </div>

                <div style={{ fontSize: 13, color: '#475569', lineHeight: '1.6', marginBottom: 12 }}>
                  路过清河路看到渣土车躺在路中间，味道特别大，交警在指挥掉头，环卫洒水车和沙土车也开过来了，大家下班注意绕行！
                </div>

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid #f1f5f9', paddingTop: 10 }}>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>
                    发布来源：淮阴同城群聊转发 · 截获时间：2026-11-16 15:24:05 · 传播受众：约 1,800 人
                  </div>
                  <Space>
                    <Button size="small" onClick={() => message.info('已加入研判池')}>加入研判</Button>
                    <Button size="small" type="primary" onClick={() => message.success('已采纳为现场实况证据')}>加入专报</Button>
                  </Space>
                </div>
              </div>
            </div>
          )}

          {/* 公安网端专属：处置 (不左右分栏，顺畅 Tab 切换与抽屉流转) */}
          {detailStep === 'handle' && currentEnv === 'police' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* 处置概览卡片 (不左右分栏，并排概览) */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div
                  style={{
                    background: '#fff',
                    padding: '14px 18px',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <GlobalOutlined style={{ color: '#1677ff' }} />
                      <span style={{ fontWeight: 600, color: '#1e293b', fontSize: 14 }}>网上处置态势</span>
                      <span style={{ fontSize: 12, color: '#64748b' }}>共 2 条</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      已打标辟谣 1 条 · 限流处置 1 条 · 待复核 0 条
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: 20, fontWeight: 700, color: '#1677ff' }}>100%</span>
                    <div style={{ fontSize: 11, color: '#52c41a' }}>处置完结率</div>
                  </div>
                </div>

                <div
                  style={{
                    background: '#fff',
                    padding: '14px 18px',
                    borderRadius: 8,
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <TeamOutlined style={{ color: '#8b5cf6' }} />
                      <span style={{ fontWeight: 600, color: '#1e293b', fontSize: 14 }}>两群处置态势</span>
                      <span style={{ fontSize: 12, color: '#64748b' }}>共 1 群</span>
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>
                      重点微信群辟谣通报已直发 · 涉警误解已消除
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontSize: 20, fontWeight: 700, color: '#8b5cf6' }}>已平息</span>
                    <div style={{ fontSize: 11, color: '#64748b' }}>同城群聊情绪</div>
                  </div>
                </div>
              </div>

              {/* 顺畅 Tab 切换 (不左右分栏，单一主轴聚焦) */}
              <div
                style={{
                  background: '#fff',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 16px',
                    background: '#f8fafc',
                    borderBottom: '1px solid #e2e8f0',
                  }}
                >
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button
                      type={disposalTab === 'online' ? 'primary' : 'default'}
                      size="small"
                      onClick={() => setDisposalTab('online')}
                    >
                      网上处置 (2条)
                    </Button>
                    <Button
                      type={disposalTab === 'groups' ? 'primary' : 'default'}
                      size="small"
                      onClick={() => setDisposalTab('groups')}
                    >
                      两群处置 (1群)
                    </Button>
                  </div>
                  <Button
                    type="primary"
                    size="small"
                    icon={<ThunderboltOutlined />}
                    onClick={() => message.success('指令已派发至淮阴网安与现场交警处置席')}
                  >
                    下发新指令
                  </Button>
                </div>

                {disposalTab === 'online' ? (
                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {/* 网上处置单 1 */}
                    <div
                      style={{
                        padding: 14,
                        border: '1px solid #e2e8f0',
                        borderRadius: 6,
                        background: '#fff',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Tag color="red">严重失实谣言</Tag>
                          <span style={{ fontWeight: 600, color: '#1e293b' }}>
                            【今日头条】清河路大车侧翻起火多人伤亡夸大虚假帖文
                          </span>
                        </div>
                        <Space>
                          <Tag color="green">已平台打标辟谣并降权</Tag>
                          <Button
                            size="small"
                            type="link"
                            onClick={() => {
                              setSelectedDisposalItem({
                                title: '清河路大车侧翻起火多人伤亡夸大帖文',
                                source: '今日头条自媒体',
                                status: '已打标辟谣并限流',
                                history: [
                                  { time: '15:18', text: '全网爬虫预警捕获失实网帖，AI 匹配谣言倾向度 92%' },
                                  { time: '15:22', text: '网安民警跨网接收情指直派，协同平台管理员启动应急核查' },
                                  { time: '15:35', text: '比对交警现场反馈，证实无人员死亡无起火，要求平台打标辟谣' },
                                  { time: '15:40', text: '平台执行同城降权与虚假信息标签挂载，热度迅速受控' },
                                ],
                              });
                              setDisposalDrawerOpen(true);
                            }}
                          >
                            查看处置流程
                          </Button>
                        </Space>
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
                        处置措施：联合平台下架虚假现场拼接图片，挂载公安官方通报辟谣标签，降低同城推荐权重 90%。
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: '#94a3b8' }}>
                        <span>责任民警：网安支队 · 钱警官</span>
                        <span>处置完结时间：2026-11-16 15:40:22</span>
                      </div>
                    </div>

                    {/* 网上处置单 2 */}
                    <div
                      style={{
                        padding: 14,
                        border: '1px solid #e2e8f0',
                        borderRadius: 6,
                        background: '#fff',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Tag color="blue">官方权威通报</Tag>
                          <span style={{ fontWeight: 600, color: '#1e293b' }}>
                            【淮安交警微博】关于清河路与北京北路交叉口突发交通事故的初查通报
                          </span>
                        </div>
                        <Tag color="cyan">已全网权威发声</Tag>
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
                        处置措施：第一手通报明确指出事故系转弯避让不当导致侧翻，驾驶人受轻微擦伤，无其他伤亡与起火；柴油已被消防沙土覆盖中。
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: '#94a3b8' }}>
                        <span>发布单位：淮安交警支队融媒体中心</span>
                        <span>发布时间：2026-11-16 15:38:00</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: '16px' }}>
                    <div
                      style={{
                        padding: 14,
                        border: '1px solid #e2e8f0',
                        borderRadius: 6,
                        background: '#fff',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <Tag color="purple">重点微信群</Tag>
                          <span style={{ fontWeight: 600, color: '#1e293b' }}>
                            【淮阴同城货运交流群】谣言溯源与群内辟谣
                          </span>
                        </div>
                        <Tag color="green">群主协同完成辟谣</Tag>
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
                        处置措施：淮阴分局社区网格警联络群主，将官方通报及现场清障视频转发至群内，群友主动撤回不实传言。
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: '#94a3b8' }}>
                        <span>协同警力：果林派出所 · 社区辅警小张</span>
                        <span>完成时间：2026-11-16 15:45:10</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 公安网端专属：报告 (呈批稿格式专报) */}
          {detailStep === 'report' && currentEnv === 'police' && (
            <Card
              title={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>《警舆同处专报 · 阶段性报告 (清河路重大警情特刊)》</span>
                  <Tag color="purple">公安网只读调阅</Tag>
                </div>
              }
              bordered={false}
              style={{ borderRadius: 8 }}
            >
              <div
                style={{
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  padding: 24,
                  borderRadius: 8,
                  maxWidth: 780,
                  margin: '0 auto 20px',
                }}
              >
                <div style={{ textAlign: 'center', borderBottom: '2px solid #1e293b', paddingBottom: 14, marginBottom: 16 }}>
                  <div style={{ fontSize: 12, color: '#dc2626', fontWeight: 600, letterSpacing: 2 }}>
                    ★ 内部呈批件 · 严禁外传 ★
                  </div>
                  <h2 style={{ fontSize: 20, fontWeight: 700, margin: '8px 0 4px', color: '#1e293b' }}>
                    《警舆同处专报 · 阶段性报告》
                  </h2>
                  <div style={{ fontSize: 13, color: '#64748b' }}>
                    清河路与北京北路交叉口突发交通事故辟谣核处与舆情导控专报 (第 02 期)
                  </div>
                </div>

                <div style={{ fontSize: 13, color: '#334155', lineHeight: '1.8' }}>
                  <p><strong>一、突发警情与核实情况：</strong>2026-11-16 15:05 110 接报警情称重型渣土车碰撞侧翻封路、柴油溢流。情指中枢值班长启动免审通道直派网安布控。网安 AI 系统快速关联近 3 天在办渣土车任务合并线索池，锁定涉警失实虚假信息。</p>
                  <p><strong>二、网络舆情演化走势：</strong>事发 15 分钟内，自媒体“淮安身边爆料”配发外地起火图片夸大声称“多死多伤起火”，声量一度蹿升至 4.2k。网安与交警协同在 25 分钟内发布权威初查通报，失实谣言被打标降权，舆情热度迅速回落 85%。</p>
                  <p><strong>三、跨部门同处成效：</strong>免审直派机制将过去 45 分钟跨网人工审批耗时缩减至 4.8 分钟；交警、消防、网安三方同步联动，成功将网络舆情控制在萌芽窗口期内。</p>
                  <p><strong>四、下步舆情研判建议：</strong>目前道路清障工作已基本完结，建议交警微发布跟进发布道路恢复通行提示；网安部门持续对重点同城群开展 24 小时巡查防范谣言二次反弹。</p>
                </div>

                <div style={{ textAlign: 'right', marginTop: 20, fontSize: 12, color: '#64748b' }}>
                  编制部门：市局指挥中心、网安支队 · 单向摆渡公安网存档
                </div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <Space size="middle">
                  <Button icon={<EyeOutlined />} onClick={() => message.success('已开启领导大屏在线预览模式')}>
                    在线全屏预览专报
                  </Button>
                  <Button type="primary" icon={<DownloadOutlined />} onClick={() => message.success('已下载脱敏加密 PDF 专报')}>
                    导出加密 PDF 归档
                  </Button>
                </Space>
              </div>
            </Card>
          )}

          {/* 公安网端专属：复盘 (四维评分与 6 阶段全周期闭环全景时间轴) */}
          {detailStep === 'review' && currentEnv === 'police' && (
            <Card
              title={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>跨部门情指协同处置复盘评估报告</span>
                  <Tag color="green">综合考评：94.0分 (优秀)</Tag>
                </div>
              }
              bordered={false}
              style={{ borderRadius: 8 }}
            >
              <Alert
                message="结案归档完成 · 典型免审直派跨网协同实战案例"
                description="本事件通过公安网情指免审一键直派与互联网网安 AI 相似合并，创下最快辟谣平息记录，各流转节点具备防篡改单向数据留痕。"
                type="success"
                showIcon
                style={{ marginBottom: 18 }}
              />

              {/* 四维量化评分 */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 20 }}>
                <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>响应速度</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#1677ff' }}>96 分</div>
                  <div style={{ fontSize: 11, color: '#52c41a', marginTop: 2 }}>免审直派耗时 4.8min</div>
                </div>
                <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>处置效果</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#52c41a' }}>95 分</div>
                  <div style={{ fontSize: 11, color: '#52c41a', marginTop: 2 }}>谣言 35min 彻底平息</div>
                </div>
                <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>信息准确性</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#fa8c16' }}>94 分</div>
                  <div style={{ fontSize: 11, color: '#fa8c16', marginTop: 2 }}>现场情况 100% 查实</div>
                </div>
                <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: 12, color: '#64748b', marginBottom: 2 }}>协同配合</div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: '#722ed1' }}>93 分</div>
                  <div style={{ fontSize: 11, color: '#722ed1', marginTop: 2 }}>交警/消防/网安三方联动</div>
                </div>
              </div>

              {/* 三大实战复盘模块 */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14, marginBottom: 20 }}>
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', padding: 14, borderRadius: 8 }}>
                  <div style={{ fontWeight: 600, color: '#166534', marginBottom: 6 }}>💡 处置亮点</div>
                  <div style={{ fontSize: 12, color: '#15803d', lineHeight: '1.6' }}>
                    1. 情指中枢红色高危免审一键直派，抢占辟谣黄金处置窗口期；<br />
                    2. AI 相似检测精准合并在办渣土车任务线索池，避免重复布控与人力浪费。
                  </div>
                </div>
                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: 14, borderRadius: 8 }}>
                  <div style={{ fontWeight: 600, color: '#1e40af', marginBottom: 6 }}>📈 改进建议</div>
                  <div style={{ fontSize: 12, color: '#1d4ed8', lineHeight: '1.6' }}>
                    1. 针对重点同城短视频平台应建立机器直连限流通道，压缩人工审核耗时；<br />
                    2. 强化夜间时段渣土车路损与超速隐患的常态化网格巡查。
                  </div>
                </div>
                <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', padding: 14, borderRadius: 8 }}>
                  <div style={{ fontWeight: 600, color: '#6b21a8', marginBottom: 6 }}>📚 经验沉淀</div>
                  <div style={{ fontSize: 12, color: '#7e22ce', lineHeight: '1.6' }}>
                    形成《重大交通事故警情免审直派与涉警谣言阻断标准化预案》，沉淀入蓝鹰处置策略专家知识库。
                  </div>
                </div>
              </div>

              {/* 6 阶段全生命周期闭环时间轴 */}
              <div style={{ background: '#f8fafc', padding: 16, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 14 }}>
                  全生命周期协同处置流水闭环 (单向数据防篡改留痕)
                </div>
                <Timeline
                  items={[
                    {
                      color: 'red',
                      children: (
                        <div>
                          <strong>15:05:12 接警中心立案</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>
                            110 报警台接报清河路重大侧翻封路警情，评定为红色高危事件。
                          </div>
                        </div>
                      ),
                    },
                    {
                      color: 'purple',
                      children: (
                        <div>
                          <strong>15:10:00 情指免审一键直派</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>
                            情指中心值班长启动免审通道，跨网直派互联网网安部门启动线上布控与谣言监控。
                          </div>
                        </div>
                      ),
                    },
                    {
                      color: 'blue',
                      children: (
                        <div>
                          <strong>15:25:30 网安 AI 相似合并与谣言截获</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>
                            网安系统自动匹配近 3 天在办渣土车任务合并线索池，截获失实谣言帖文。
                          </div>
                        </div>
                      ),
                    },
                    {
                      color: 'green',
                      children: (
                        <div>
                          <strong>15:40:00 权威辟谣发声与同城限流</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>
                            交警支队发布现场初查通报，网安协同平台对不实谣言帖文打标限流。
                          </div>
                        </div>
                      ),
                    },
                    {
                      color: 'orange',
                      children: (
                        <div>
                          <strong>16:15:00 阶段专报编制与单向同步</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>
                            自动生成《警舆同处专报 · 阶段性报告 (特刊)》单向回传公安网存档。
                          </div>
                        </div>
                      ),
                    },
                    {
                      color: 'gray',
                      children: (
                        <div>
                          <strong>16:30:00 现场清障恢复与结案复盘</strong>
                          <div style={{ fontSize: 12, color: '#64748b' }}>
                            柴油清理完毕解除交通管制，同城网络热度回落 85%，综合考评 94 分结案归档。
                          </div>
                        </div>
                      ),
                    },
                  ]}
                />
              </div>
            </Card>
          )}
        </div>
      )}

      {/* ==================== 抽屉：AI 相似任务合并与布控抽屉 (真实 1:1 风格) ==================== */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <RadarChartOutlined style={{ color: '#1677ff' }} />
            <span>AI 辅助布控与相似任务合并 (情指直派流)</span>
          </div>
        }
        open={controlDrawerOpen}
        onClose={() => setControlDrawerOpen(false)}
        width={650}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <Button onClick={() => setControlDrawerOpen(false)}>取消</Button>
            <Button
              type="primary"
              icon={<CheckOutlined />}
              onClick={handleConfirmStartMonitor}
              style={{ background: '#1677ff' }}
            >
              确认并开启监测 (72小时)
            </Button>
          </div>
        }
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* 1. 警情基础卡片 */}
          <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <span style={{ fontWeight: 600, color: '#1e293b' }}>
                【情指直派高危警情】清河路渣土车碰撞侧翻封路事故
              </span>
              <Tag color="red">红色预警</Tag>
            </div>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              编号：JJ202611160002 · 时间：2026-11-16 15:05:12 · 地点：淮阴区清河路与北京北路交叉口
            </div>
          </div>

          {/* 2. 💡 AI 相似事件预警 (扫描近 3 天在办任务) */}
          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: 14, borderRadius: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#1d4ed8', fontWeight: 600 }}>
                <ThunderboltOutlined />
                <span>AI 近 3 天在办关联任务研判</span>
              </div>
              <Tag color="blue">匹配相似度 89%</Tag>
            </div>
            <div style={{ fontSize: 12, color: '#3b82f6', marginBottom: 10 }}>
              AI 智能检测到近 3 天存在 1 起高度相关的在办舆情：
              <strong>【{similarTask.title}】</strong>
            </div>

            <Radio.Group
              value={mergeOption}
              onChange={(e) => setMergeOption(e.target.value)}
              style={{ width: '100%' }}
            >
              <Space direction="vertical" style={{ width: '100%' }}>
                <Radio value="merge">
                  <span style={{ fontSize: 13, color: '#1e293b', fontWeight: 600 }}>
                    一键合并至在办关联任务 (共享舆情线索池，无需重复配置爬虫)
                  </span>
                </Radio>
                <Radio value="independent">
                  <span style={{ fontSize: 13, color: '#1e293b' }}>作为独立事件单独开启布控</span>
                </Radio>
              </Space>
            </Radio.Group>
          </div>

          {/* 3. 关键词组合 */}
          <div>
            <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 6 }}>
              * 监测关键词 (AI 已自动从 110 报警描述中抽取)：
            </div>
            <div style={{ minHeight: 44, padding: 6, background: '#f8fafc', border: '1px solid #d9d9d9', borderRadius: 6, display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {keywordTags.map((tag) => (
                <Tag
                  key={tag}
                  closable
                  onClose={() => setKeywordTags(keywordTags.filter((t) => t !== tag))}
                  color="blue"
                >
                  {tag}
                </Tag>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <Input
                placeholder="添加自定义关键词"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                onPressEnter={() => {
                  const val = newTagInput.trim();
                  if (val && val.length >= 2 && !keywordTags.includes(val)) {
                    setKeywordTags([...keywordTags, val]);
                    setNewTagInput('');
                  }
                }}
                size="small"
              />
              <Button
                size="small"
                onClick={() => {
                  const val = newTagInput.trim();
                  if (val && val.length >= 2 && !keywordTags.includes(val)) {
                    setKeywordTags([...keywordTags, val]);
                    setNewTagInput('');
                  }
                }}
              >
                添加
              </Button>
            </div>
          </div>

          {/* 4. 时限设置 */}
          <div>
            <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 6 }}>
              * 监测时限区间 (默认 +72 小时)：
            </div>
            <RangePicker
              showTime
              value={monitorTimeRange}
              onChange={(val) => {
                if (val && val[0] && val[1]) setMonitorTimeRange([val[0], val[1]]);
              }}
              style={{ width: '100%' }}
            />
          </div>
        </div>
      </Drawer>

      {/* 处置详情流水抽屉 (右侧滑出查看，不挤占主屏) */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SettingOutlined style={{ color: '#1677ff' }} />
            <span>处置流转全息记录 · {selectedDisposalItem?.title || '处置详情'}</span>
          </div>
        }
        open={disposalDrawerOpen}
        onClose={() => setDisposalDrawerOpen(false)}
        width={560}
      >
        {selectedDisposalItem && (
          <div>
            <div style={{ background: '#f8fafc', padding: 12, borderRadius: 6, marginBottom: 16 }}>
              <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 4 }}>
                {selectedDisposalItem.title}
              </div>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                信息来源：{selectedDisposalItem.source} · 当前状态：
                <Tag color="green" style={{ marginLeft: 4 }}>{selectedDisposalItem.status}</Tag>
              </div>
            </div>

            <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 12 }}>
              协同处置时序追踪：
            </div>
            <Timeline
              items={selectedDisposalItem.history?.map((h: any, idx: number) => ({
                color: idx === selectedDisposalItem.history.length - 1 ? 'green' : 'blue',
                children: (
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: '#1e293b' }}>{h.time}</div>
                    <div style={{ fontSize: 12, color: '#475569' }}>{h.text}</div>
                  </div>
                ),
              })) || []}
            />
          </div>
        )}
      </Drawer>
    </div>
  );
};

export default ScenarioJointTopDown;
