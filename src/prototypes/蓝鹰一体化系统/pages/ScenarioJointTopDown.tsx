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
    },
  ]);

  // 选中的事件详情
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [detailStep, setDetailStep] = useState<string>('detail');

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

  // 表格列定义 (真实警舆同处 1:1 结构)
  const columns = [
    {
      title: '警情编号',
      dataIndex: 'id',
      key: 'id',
      width: 140,
      render: (id: string, record: TopDownScenarioItem) => (
        <span
          style={{ color: '#1677ff', fontWeight: 600, cursor: 'pointer' }}
          onClick={() => {
            setSelectedEventId(record.id);
            setDetailStep('detail');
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
      render: (title: string, record: TopDownScenarioItem) => (
        <div>
          <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 2 }}>
            {title}
            {record.isMerged && (
              <Tag color="cyan" style={{ marginLeft: 6, fontSize: 11 }}>已合并在办任务</Tag>
            )}
          </div>
          <div style={{ fontSize: 12, color: '#64748b', maxWidth: 430, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {record.description}
          </div>
        </div>
      ),
    },
    {
      title: '事发地点',
      dataIndex: 'location',
      key: 'location',
      width: 180,
      render: (loc: string, record: TopDownScenarioItem) => (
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
      render: (risk: string) => (
        <Tag color={risk === '红色' ? 'error' : risk === '橙色' ? 'warning' : 'gold'}>
          {risk}
        </Tag>
      ),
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
      width: 130,
      render: (status: TopDownScenarioItem['status'], record: TopDownScenarioItem) =>
        renderStatusTag(status, record.isMerged),
    },
    {
      title: '操作',
      key: 'action',
      width: 180,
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
            <Button
              type="link"
              size="small"
              onClick={() => {
                setSelectedEventId(record.id);
                setDetailStep('report');
              }}
            >
              调阅专报档案
            </Button>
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

          {/* 互联网端专属：布控 (展示详情、布控) */}
          {detailStep === 'control' && currentEnv === 'internet' && (
            <Card title="全网布控与线索池 (已合并关联施工任务线索)" bordered={false} style={{ borderRadius: 8 }}>
              <Alert
                message="当前全网轮询爬虫已处于【监测中】状态，每 5 分钟扫描一次同城短视频与微博群组。"
                type="info"
                style={{ marginBottom: 16 }}
              />
              <div style={{ textAlign: 'center', padding: '20px 0', color: '#64748b' }}>
                <RadarChartOutlined style={{ fontSize: 36, color: '#ff4d4f', marginBottom: 10 }} />
                <div style={{ fontSize: 15, fontWeight: 600 }}>已命中 3 条微信群与自媒体夸大虚假谣言帖文</div>
                <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                  针对“多死多伤引发火灾”虚假信息已协同平台标记为不实信息并实施限流
                </div>
              </div>
            </Card>
          )}

          {/* 公安网端专属：处置 */}
          {detailStep === 'handle' && currentEnv === 'police' && (
            <Card
              title={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>重大警情辟谣与多部门应急处置流水</span>
                  <Tag color="blue">单向回传公安网存档</Tag>
                </div>
              }
              bordered={false}
              style={{ borderRadius: 8 }}
            >
              <Alert
                message="情指中枢跨网处置进展"
                description="针对同城微信群出现的“多死多伤引发火灾”夸大谣言，网安支队已联合平台完成虚假信息标注与同城降权，现场交警通报已同步发布。"
                type="info"
                style={{ marginBottom: 20 }}
              />
              <Timeline
                items={[
                  {
                    color: 'red',
                    children: (
                      <div>
                        <strong>15:05:12 接警中心立案</strong>
                        <div style={{ fontSize: 12, color: '#64748b' }}>
                          110 报警台接报重型渣土车碰撞侧翻、柴油泄漏重大突发警情，评定为红色高危事件。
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
                          网安系统自动匹配近 3 天在办渣土车任务合并线索池，并在微信群发现 3 条夸大虚假帖文。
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
                          交警与淮阴分局发布现场初查通报（1人轻微伤无死亡、无二次起火），网安协同平台对不实谣言帖文打标限流。
                        </div>
                      </div>
                    ),
                  },
                  {
                    color: 'gray',
                    children: (
                      <div>
                        <strong>16:30:00 现场清障恢复与舆情降温</strong>
                        <div style={{ fontSize: 12, color: '#64748b' }}>
                          柴油清理完毕解除交通管制，同城网络热度回落 85%，事件进入复盘归档阶段。
                        </div>
                      </div>
                    ),
                  },
                ]}
              />
            </Card>
          )}

          {/* 公安网端专属：报告 (公安网只读调阅与下载专报) */}
          {detailStep === 'report' && currentEnv === 'police' && (
            <Card
              title={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>《警舆同处专报 · 第 02 期》</span>
                  <Tag color="purple">公安网只读权限: eagle:system:PPOIC:report:police:view</Tag>
                </div>
              }
              bordered={false}
              style={{ borderRadius: 8 }}
            >
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: 24, borderRadius: 8, maxWidth: 740, margin: '0 auto 20px' }}>
                <div style={{ textAlign: 'center', borderBottom: '2px solid #1e293b', paddingBottom: 14, marginBottom: 16 }}>
                  <div style={{ fontSize: 12, color: '#dc2626', fontWeight: 600, letterSpacing: 2 }}>
                    ★ 内部呈批件 · 严禁外传 ★
                  </div>
                  <h2 style={{ fontSize: 20, fontWeight: 700, margin: '8px 0 4px', color: '#1e293b' }}>
                    《警舆同处专报 · 第 02 期》
                  </h2>
                  <div style={{ fontSize: 13, color: '#64748b' }}>
                    淮阴区清河路渣土车碰撞侧翻封路突发事件舆情研判与处置成效专报
                  </div>
                </div>

                <div style={{ fontSize: 13, color: '#334155', lineHeight: '1.8' }}>
                  <p><strong>一、突发事件与警情概况：</strong>2026-11-16 15:05 110 接报清河路重大侧翻封路警情，情指中心免审直派网安布控。网安 AI 自动合并至在办渣土车关联任务，极速开启 72h 监测。</p>
                  <p><strong>二、处置成效：</strong>针对同城微信群出现的“多死多伤引发起火”夸大谣言，网警迅速发布第一手事实核查说明（经核实为轻微伤，无人员死亡与起火），谣言在 30 分钟内彻底压降平息。</p>
                  <p><strong>三、工作经验：</strong>免审直派通道将跨网审批等待时间由常规的 45 分钟缩短至 5 分钟内，赢得了黄金处置窗口期。</p>
                </div>

                <div style={{ textAlign: 'right', marginTop: 20, fontSize: 12, color: '#64748b' }}>
                  编制单位：淮安市公安局网安支队 · 单向同步至公安网情指中枢
                </div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <Space size="middle">
                  <Button icon={<EyeOutlined />} onClick={() => message.success('公安网端领导在线全屏预览专报')}>
                    在线全屏预览专报
                  </Button>
                  <Button type="primary" icon={<DownloadOutlined />} onClick={() => message.success('已下载脱敏 PDF 归档专报')}>
                    下载脱敏 PDF 专报
                  </Button>
                </Space>
              </div>
            </Card>
          )}

          {/* 公安网端专属：复盘 */}
          {detailStep === 'review' && currentEnv === 'police' && (
            <Card
              title={
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>跨部门情指协同处置复盘评估报告</span>
                  <Tag color="green">综合考评：98.5分 (优)</Tag>
                </div>
              }
              bordered={false}
              style={{ borderRadius: 8 }}
            >
              <Alert
                message="结案归档完成 · 免审直派高效协同典型案例"
                description="本事件通过公安网情指中枢免审直派与网安 AI 相似合并，创下最快辟谣平息记录，全流程可溯源留痕。"
                type="success"
                showIcon
                style={{ marginBottom: 18 }}
              />
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                <div style={{ background: '#f8fafc', padding: 16, borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>指令响应时效</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#1677ff' }}>4.8 分钟</div>
                  <div style={{ fontSize: 11, color: '#52c41a', marginTop: 4 }}>优于平均指标 89%</div>
                </div>
                <div style={{ background: '#f8fafc', padding: 16, borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>网络谣言压降耗时</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#52c41a' }}>35 分钟</div>
                  <div style={{ fontSize: 11, color: '#52c41a', marginTop: 4 }}>黄金窗口期压制</div>
                </div>
                <div style={{ background: '#f8fafc', padding: 16, borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' }}>
                  <div style={{ fontSize: 13, color: '#64748b', marginBottom: 4 }}>数据防篡改校验</div>
                  <div style={{ fontSize: 24, fontWeight: 700, color: '#722ed1' }}>100% 通过</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>单向网闸全流程留痕</div>
                </div>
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
    </div>
  );
};

export default ScenarioJointTopDown;
