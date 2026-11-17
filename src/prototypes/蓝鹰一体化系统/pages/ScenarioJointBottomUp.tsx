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
  Timeline,
  Card,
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
  PlayCircleOutlined,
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
  MobileOutlined,
  EyeOutlined,
  DownloadOutlined,
  PhoneOutlined,
  SearchOutlined,
  BellOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { useScenarioContext } from '../components/ScenarioLayout';

const { RangePicker } = DatePicker;

// 警情数据项接口
interface JointScenarioItem {
  id: string;
  title: string;
  receiveTime: string;
  location: string;
  district: string;
  description: string;
  riskLevel: '红色' | '橙色' | '黄色' | '蓝色';
  status: 'pending_approval' | 'pending_dispatch' | 'pending_control' | 'monitoring' | 'ended';
  reporter: string;
  hasVideo: boolean;
  videoTitle?: string;
  keywords?: string[];
}

export const ScenarioJointBottomUp: React.FC = () => {
  const { currentStep, setCurrentStep, setActionButton, openDrawerWithAnchor } = useScenarioContext();

  // 当前端侧视角：'police'（公安网端·情指中枢） | 'internet'（互联网端·网安工作台）
  const [currentEnv, setCurrentEnv] = useState<'police' | 'internet'>('police');

  // 场景内核心数据列表
  const [scenarioTasks, setScenarioTasks] = useState<JointScenarioItem[]>([
    {
      id: 'JJ202611160001',
      title: '清雅苑商厦主入口群体性聚集推搡纠纷',
      receiveTime: '2026-11-16 14:15:22',
      location: '淮安市清江浦区淮海东路某大型商厦正门',
      district: '清江浦区',
      description: '退租商户与物业安保人员发生推搡肢体冲突，现场引发约80名路人围观拍摄并有上传抖音/快手苗头，存在舆情发酵风险。',
      riskLevel: '橙色',
      status: 'pending_approval', // 初始：待情指审批立案
      reporter: '河下派出所-唐子阳 (现场App上报)',
      hasVideo: true,
      videoTitle: '现场推搡与围观人群取证视频 (version_01.mp4)',
      keywords: ['清雅苑商厦', '退租商户推搡', '围观拍摄', '清江浦'],
    },
    {
      id: 'JJ202611150008',
      title: '淮海大学城周边流动摊贩与综合行政执法纠纷',
      receiveTime: '2026-11-15 10:00:00',
      location: '淮安市大学城商业步行街南侧',
      district: '新城区',
      description: '多名大学生在微博超话发帖反映夜市城管执法掀摊，目前持续开展线上舆情追踪。',
      riskLevel: '黄色',
      status: 'monitoring',
      reporter: '指挥中心-110派单',
      hasVideo: false,
      keywords: ['大学城夜市', '城管掀摊', '执法文明'],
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
      reporter: '开发区分局-王队长',
      hasVideo: false,
      keywords: ['化工厂白烟', '异味扰民', '管道排气'],
    },
  ]);

  // 选中的事件详情
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [detailStep, setDetailStep] = useState<string>('detail');

  // 审批中心 Modal 控制
  const [approvalModalOpen, setApprovalModalOpen] = useState(false);

  // AI 辅助布控抽屉控制
  const [controlDrawerOpen, setControlDrawerOpen] = useState(false);
  const [keywordTags, setKeywordTags] = useState<string[]>(['清雅苑商厦', '退租推搡', '拍摄围观', '清江浦']);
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

  // 当前主任务
  const mainTask = scenarioTasks.find((t) => t.id === 'JJ202611160001')!;

  // 动态根据当前端侧视角适配 Stepper：
  // 1. 公安网端展示：详情、处置、报告、复盘（共 4 步，彻底隐藏布控）
  // 2. 互联网端展示：详情、布控（共 2 步，聚焦线上监测）
  const stepperList = useMemo(() => {
    if (currentEnv === 'police') {
      return [
        { id: 'detail', title: '事件详情', desc: '现场视频与上报核验', icon: <FileTextOutlined /> },
        { id: 'handle', title: '处置', desc: '网上处置进展回传', icon: <SettingOutlined /> },
        { id: 'report', title: '报告', desc: '阶段研判专报单向调阅', icon: <FileTextOutlined /> },
        { id: 'review', title: '复盘', desc: '跨部门协同总结档案', icon: <TrophyOutlined /> },
      ];
    }
    return [
      { id: 'detail', title: '事件详情', desc: '现场视频与上报核验', icon: <FileTextOutlined /> },
      { id: 'control', title: '布控', desc: '关键词与全网监测', icon: <RadarChartOutlined /> },
    ];
  }, [currentEnv]);

  // 联动 ScenarioLayout 右侧导引与动作按钮
  useEffect(() => {
    if (currentStep === 1) {
      setCurrentEnv('police');
      // 步骤 1：基层民警提交现场拍摄后，先调用铃铛通知消息通知指挥中心
      const timer = setTimeout(() => {
        showBellNotice(
          '🔔 【情指审批待办提醒】',
          '收到河下派出所唐子阳提交的清雅苑商厦现场警情音视频材料，请指挥中心及时调阅并审批立案！',
          '立即进入审批中心',
          () => setApprovalModalOpen(true)
        );
      }, 500);

      setActionButton({
        label: '进入步骤 2：情指中心打开审批中心立项',
        icon: <ArrowRightOutlined />,
        onClick: () => {
          setCurrentStep(2);
          setApprovalModalOpen(true);
        },
      });
      return () => clearTimeout(timer);
    } else if (currentStep === 2) {
      setCurrentEnv('police');
      setActionButton({
        label: mainTask.status !== 'pending_approval' ? '进入步骤 3：跨网下达协查指令' : '请先点击右上角【审批中心】通过审批',
        icon: <ArrowRightOutlined />,
        disabled: mainTask.status === 'pending_approval',
        onClick: () => {
          setCurrentStep(3);
        },
      });
    } else if (currentStep === 3) {
      setCurrentEnv('police');
      setActionButton({
        label: mainTask.status === 'pending_control' ? '进入步骤 4：切换至互联网网安启动布控' : '点击表格操作列【申请网安布控】',
        icon: <ArrowRightOutlined />,
        disabled: mainTask.status !== 'pending_control',
        onClick: () => {
          setCurrentStep(4);
          setCurrentEnv('internet');
          setControlDrawerOpen(true);
        },
      });
    } else if (currentStep === 4) {
      setCurrentEnv('internet');
      setActionButton({
        label: mainTask.status === 'monitoring' ? '演示完成：重置场景体验' : '在抽屉中点击【确认开启监测】',
        icon: mainTask.status === 'monitoring' ? <ReloadOutlined /> : <CheckCircleOutlined />,
        onClick: () => {
          if (mainTask.status === 'monitoring') {
            setScenarioTasks((prev) =>
              prev.map((t) => (t.id === 'JJ202611160001' ? { ...t, status: 'pending_approval' } : t))
            );
            setSelectedEventId(null);
            setCurrentStep(1);
            setCurrentEnv('police');
            message.info('场景已重置至初始状态');
          } else {
            setControlDrawerOpen(true);
          }
        },
      });
    }
  }, [currentStep, mainTask.status, setActionButton, setCurrentStep]);

  // 审批通过操作
  const handleApproveEvent = () => {
    setScenarioTasks((prev) =>
      prev.map((t) => (t.id === 'JJ202611160001' ? { ...t, status: 'pending_dispatch' } : t))
    );
    setApprovalModalOpen(false);
    setCurrentStep(3);
    message.success('【情指审批通过】该现场警情已正式立项开启，请派发网安协助布控！');
  };

  // 跨网派发网安操作（提交申请流程，先调用铃铛通知）
  const handleDispatchToInternet = () => {
    setScenarioTasks((prev) =>
      prev.map((t) => (t.id === 'JJ202611160001' ? { ...t, status: 'pending_control' } : t))
    );
    setCurrentStep(4);
    setCurrentEnv('internet');
    setControlDrawerOpen(true);

    // 弹出网安端接收待办铃铛通知浮窗
    showBellNotice(
      '🔔 【网安布控待办提醒】',
      '收到公安网情指中心推送的清雅苑商厦突发警情协查指令（已立案免审），请网安部门立即启动全网舆情布控！',
      '立即开启布控',
      () => setControlDrawerOpen(true)
    );
  };

  // 确认开启监测
  const handleConfirmStartMonitor = () => {
    setScenarioTasks((prev) =>
      prev.map((t) => (t.id === 'JJ202611160001' ? { ...t, status: 'monitoring', keywords: keywordTags } : t))
    );
    setControlDrawerOpen(false);
    message.success('已开启 72 小时全网舆情布控，处置与专报档案已单向回传至公安网！');
  };

  // 状态 Tag 映射
  const renderStatusTag = (status: JointScenarioItem['status']) => {
    switch (status) {
      case 'pending_approval':
        return <Tag color="magenta" icon={<ClockCircleOutlined />}>待情指审批</Tag>;
      case 'pending_dispatch':
        return <Tag color="purple" icon={<ExclamationCircleOutlined />}>已立项待派发</Tag>;
      case 'pending_control':
        return <Tag color="warning" icon={<ClockCircleOutlined />}>待网安布控</Tag>;
      case 'monitoring':
        return <Tag color="processing" icon={<RadarChartOutlined spin />}>监测中</Tag>;
      case 'ended':
        return <Tag color="default">已结束</Tag>;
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
      render: (id: string, record: JointScenarioItem) => (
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
      render: (title: string, record: JointScenarioItem) => (
        <div>
          <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 2 }}>
            {title}
            {record.hasVideo && (
              <Tag color="cyan" style={{ marginLeft: 6, fontSize: 11 }}>含现场视频</Tag>
            )}
          </div>
          <div style={{ fontSize: 12, color: '#64748b', maxWidth: 420, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {record.description}
          </div>
        </div>
      ),
    },
    {
      title: '事发地点',
      dataIndex: 'location',
      key: 'location',
      width: 170,
      render: (loc: string, record: JointScenarioItem) => (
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
      width: 120,
      render: (status: JointScenarioItem['status']) => renderStatusTag(status),
    },
    {
      title: '操作',
      key: 'action',
      width: 190,
      render: (_: any, record: JointScenarioItem) => {
        if (currentEnv === 'police') {
          if (record.id === 'JJ202611160001') {
            if (record.status === 'pending_approval') {
              return (
                <Button
                  type="primary"
                  size="small"
                  onClick={() => setApprovalModalOpen(true)}
                  style={{ background: '#722ed1', borderColor: '#722ed1' }}
                >
                  审批立项
                </Button>
              );
            }
            if (record.status === 'pending_dispatch') {
              return (
                <Button
                  type="primary"
                  size="small"
                  icon={<ThunderboltOutlined />}
                  onClick={handleDispatchToInternet}
                  style={{ background: '#1677ff' }}
                >
                  申请网安布控
                </Button>
              );
            }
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
              调阅内网专报
            </Button>
          );
        }

        if (record.id === 'JJ202611160001' && record.status === 'pending_control') {
          return (
            <Button
              type="primary"
              size="small"
              icon={<RadarChartOutlined />}
              onClick={() => setControlDrawerOpen(true)}
              style={{ background: '#1677ff' }}
            >
              AI 辅助布控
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
      {/* 顶部多端环境视角与铃铛通知入口 */}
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
            🖥️ 场景 8 演练视角：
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
                if (mainTask.status === 'pending_approval') {
                  showBellNotice(
                    '🔔 【情指审批待办提醒】',
                    '河下派出所唐子阳提交了现场推搡视频，请指挥中心及时审批立案！',
                    '打开审批中心',
                    () => setApprovalModalOpen(true)
                  );
                } else if (mainTask.status === 'pending_control') {
                  showBellNotice(
                    '🔔 【网安布控待办提醒】',
                    '情指中心推送协查指令已送达，请网安部门立即启动全网布控！',
                    '打开布控抽屉',
                    () => setControlDrawerOpen(true)
                  );
                } else {
                  message.info('当前暂无待办通知');
                }
              }}
              style={{ borderColor: '#faad14', color: '#d97706' }}
            >
              铃铛待办通知
            </Button>
          </Badge>
          <Tag color={currentEnv === 'police' ? 'blue' : 'purple'}>
            {currentEnv === 'police' ? '公安网端: 4步流转' : '互联网端: 2步精简'}
          </Tag>
          <Button size="small" type="link" onClick={() => openDrawerWithAnchor(1)}>
            查看流程说明
          </Button>
        </Space>
      </div>

      {!selectedEventId ? (
        /* ==================== 1. 主列表视图 ==================== */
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
                  label: currentEnv === 'police' ? '待情指审批' : '待网安布控',
                  count: scenarioTasks.filter((t) =>
                    currentEnv === 'police' ? t.status === 'pending_approval' : t.status === 'pending_control'
                  ).length,
                  color: '#fa8c16',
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
              {currentEnv === 'police' && (
                <Badge count={mainTask.status === 'pending_approval' ? 1 : 0} offset={[-6, 6]}>
                  <Button
                    icon={<CheckOutlined />}
                    onClick={() => setApprovalModalOpen(true)}
                    style={{ borderColor: '#722ed1', color: '#722ed1', fontWeight: 600 }}
                  >
                    审批中心 (1件待办)
                  </Button>
                </Badge>
              )}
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
            <Select defaultValue="全部" style={{ width: 120 }} options={[{ value: '全部', label: '全部属地' }, { value: '清江浦区', label: '清江浦区' }]} />
            <span style={{ fontSize: 13, color: '#64748b' }}>风险等级:</span>
            <Select defaultValue="全部" style={{ width: 110 }} options={[{ value: '全部', label: '全部等级' }, { value: '橙色', label: '橙色预警' }]} />
            <Input placeholder="输入警情编号或标题检索" style={{ width: 260 }} prefix={<SearchOutlined />} />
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
        /* ==================== 2. 双轨详情页 (按公安网/互联网严格过滤页签) ==================== */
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
              <Tag color="orange">{mainTask.riskLevel}</Tag>
              {renderStatusTag(mainTask.status)}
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

          {/* 详情页签内容 */}
          {detailStep === 'detail' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* 手机 App 上报紫色横幅 */}
              <div
                style={{
                  background: 'linear-gradient(90deg, #f5f3ff 0%, #ede9fe 100%)',
                  border: '1px solid #ddd6fe',
                  padding: '12px 18px',
                  borderRadius: 8,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <PhoneOutlined style={{ fontSize: 18, color: '#7c3aed' }} />
                  <div>
                    <span style={{ fontWeight: 600, color: '#5b21b6', marginRight: 8 }}>
                      手机 App 现场直报
                    </span>
                    <span style={{ fontSize: 12, color: '#6d28d9' }}>
                      上报民警：{mainTask.reporter} · 经安全网闸已完成单向音视频安全转码入库
                    </span>
                  </div>
                </div>
                {mainTask.status === 'pending_approval' && currentEnv === 'police' && (
                  <Button
                    type="primary"
                    size="small"
                    onClick={() => setApprovalModalOpen(true)}
                    style={{ background: '#7c3aed', borderColor: '#7c3aed' }}
                  >
                    立即打开审批中心立项
                  </Button>
                )}
              </div>

              {/* 现场视频核验卡片 */}
              <div style={{ background: '#fff', borderRadius: 8, padding: 18, border: '1px solid #e2e8f0' }}>
                <h4 style={{ margin: '0 0 12px 0', fontSize: 15, fontWeight: 600, color: '#1e293b' }}>
                  现场回传执法视频与封面帧识别
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 18 }}>
                  <div style={{ background: '#0f172a', borderRadius: 8, padding: 20, color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
                    <PlayCircleOutlined style={{ fontSize: 48, color: '#38bdf8', marginBottom: 12 }} />
                    <div style={{ fontWeight: 600, fontSize: 15 }}>清雅苑商厦正门冲突现场.mp4</div>
                    <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                      时长: 00:45 · 来源: 唐子阳警务通录制 · 格式: H.264 / 1080P
                    </div>
                  </div>

                  <div style={{ background: '#f8fafc', padding: 14, borderRadius: 8, border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 13 }}>AI 封面关键帧与实体抽帧识别：</div>
                    <Tag color="magenta">帧 1: 两人拉扯推搡动作</Tag>
                    <Tag color="volcano">帧 2: 现场聚集围观人员 &gt; 80人</Tag>
                    <Tag color="purple">帧 3: 4名路人举起手机横屏拍摄</Tag>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 'auto', lineHeight: '1.6', background: '#fff', padding: 8, borderRadius: 4 }}>
                      <strong>AI 研判建议：</strong> 现场存在多人拍摄并在短视频平台发酵苗头，建议情指中心立即立案并通知网安部启动关键词监测。
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 互联网端专属：布控 */}
          {detailStep === 'control' && currentEnv === 'internet' && (
            <div style={{ background: '#fff', padding: 20, borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <Alert
                message={`当前处于【${mainTask.status === 'monitoring' ? '全网布控监测中' : '待网安确认布控'}】`}
                description={`生效关键词：${keywordTags.join(' / ')}`}
                type="info"
                style={{ marginBottom: 16 }}
              />
              <div style={{ textAlign: 'center', padding: '30px 0', color: '#64748b' }}>
                <RadarChartOutlined style={{ fontSize: 40, color: '#1677ff', marginBottom: 12 }} />
                <div style={{ fontSize: 15, fontWeight: 600 }}>
                  {mainTask.status === 'monitoring' ? '正在全网社交媒体与短视频平台进行轮询监测' : '等待网安开启布控'}
                </div>
              </div>
            </div>
          )}

          {/* 公安网端专属：处置 */}
          {detailStep === 'handle' && currentEnv === 'police' && (
            <div style={{ background: '#fff', padding: 20, borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <Alert message="处置流水 (单向回传公安网)" description="网安部门已联动平台打标签降低同城推荐权重，属地民警已劝导双方至调解室。" type="info" style={{ marginBottom: 16 }} />
              <Timeline items={[{ color: 'blue', children: '15:35 网安申请抖音降权限流' }, { color: 'blue', children: '16:10 事实说明底稿上传内网' }, { color: 'green', children: '16:45 淮安网警跟帖澄清' }]} />
            </div>
          )}

          {/* 公安网端专属：报告 */}
          {detailStep === 'report' && currentEnv === 'police' && (
            <div style={{ background: '#fff', padding: 30, borderRadius: 8, border: '1px solid #e2e8f0', textAlign: 'center' }}>
              <div style={{ background: '#f8fafc', padding: 20, borderRadius: 8, maxWidth: 680, margin: '0 auto 16px', border: '1px solid #e2e8f0' }}>
                <h3 style={{ margin: '0 0 8px 0' }}>《警舆同处专报 · 清雅苑商厦警情第 01 期》</h3>
                <p style={{ color: '#64748b', fontSize: 13 }}>公安网情指领导凭【eagle:system:PPOIC:report:police:view】只读在线预览与下载</p>
              </div>
              <Space>
                <Button icon={<EyeOutlined />} onClick={() => message.success('在线全屏预览专报')}>在线全屏预览</Button>
                <Button type="primary" icon={<DownloadOutlined />} onClick={() => message.success('下载脱敏 PDF 专报')}>下载脱敏 PDF 专报</Button>
              </Space>
            </div>
          )}

          {/* 公安网端专属：复盘 */}
          {detailStep === 'review' && currentEnv === 'police' && (
            <div style={{ background: '#fff', padding: 20, borderRadius: 8, border: '1px solid #e2e8f0' }}>
              <Alert message="结案归档完成" description="指令响应耗时 14 分钟，处置完成度 100%，跨部门协同满意度【甲级优秀】。" type="success" showIcon />
            </div>
          )}
        </div>
      )}

      {/* 弹窗：情指中心【审批中心】 */}
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <SecurityScanOutlined style={{ color: '#722ed1' }} />
            <span style={{ fontWeight: 600 }}>指挥中心审批立案中心 (待处理 1 件)</span>
          </div>
        }
        open={approvalModalOpen}
        onCancel={() => setApprovalModalOpen(false)}
        width={720}
        footer={[
          <Button key="reject" danger onClick={() => message.info('已驳回该上报')}>
            驳回/暂不立案
          </Button>,
          <Button
            key="approve"
            type="primary"
            icon={<CheckOutlined />}
            style={{ background: '#722ed1', borderColor: '#722ed1' }}
            onClick={handleApproveEvent}
          >
            审批通过并正式立案
          </Button>,
        ]}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Alert
            message="现场回传要素待核验"
            description="河下派出所唐子阳提交现场视频。经指挥中心评估，现场推搡已引发人群聚集拍摄，存在同城舆情扩散风险。"
            type="warning"
            showIcon
          />

          <div style={{ background: '#f8fafc', padding: 12, borderRadius: 6, border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 6 }}>
              【现场视频多版本比对与抽帧】
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#0f172a', padding: 10, borderRadius: 6, color: '#fff' }}>
              <PlayCircleOutlined style={{ fontSize: 24, color: '#38bdf8' }} />
              <span style={{ fontSize: 13 }}>清雅苑商厦正门冲突现场.mp4</span>
              <Tag color="cyan" style={{ marginLeft: 'auto' }}>帧识别: 肢体冲突 / 手机拍摄</Tag>
            </div>
          </div>

          <div style={{ fontSize: 13, color: '#475569', lineHeight: '1.6' }}>
            <strong>指挥中心批示建议：</strong> 核心商圈敏感地点，同意正式立案开启协同事件，并由情指中心向互联网端网安部门申请启动全网舆情线上布控。
          </div>
        </div>
      </Modal>

      {/* 抽屉：网安端 AI 辅助布控抽屉 */}
      <Drawer
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <RadarChartOutlined style={{ color: '#1677ff' }} />
            <span>开启舆情监测配置与 AI 辅助布控 (网安工作台)</span>
          </div>
        }
        open={controlDrawerOpen}
        onClose={() => setControlDrawerOpen(false)}
        width={640}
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
          <Alert
            message="前置审批已通过 · 免审直接执行"
            description="公安网情指中心已完成事件立项并下发协查指令。网安部门免二次审批，确认 AI 关键词与时限后即刻开启全网采集。"
            type="info"
            showIcon
          />

          <div style={{ background: '#f8fafc', padding: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}>
            <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 4 }}>
              【情指推送】清雅苑商厦主入口群体性聚集推搡纠纷
            </div>
            <div style={{ fontSize: 12, color: '#64748b' }}>
              编号：JJ202611160001 · 地点：清江浦区淮海东路某大型商厦正门 · 风险等级：橙色预警
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 6 }}>
              * 监测关键词 (AI 自动从警情内容中提取，支持微调)：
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
                placeholder="添加自定义关键词 (不少于2字符)"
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

          <div>
            <div style={{ fontWeight: 600, color: '#1e293b', marginBottom: 6 }}>
              * 监测时限区间设置：
            </div>
            <RangePicker
              showTime
              value={monitorTimeRange}
              onChange={(val) => {
                if (val && val[0] && val[1]) setMonitorTimeRange([val[0], val[1]]);
              }}
              style={{ width: '100%' }}
            />
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>
              系统默认自动填充：当前时间 至 当前时间 + 72小时 (3天)
            </div>
          </div>
        </div>
      </Drawer>
    </div>
  );
};

export default ScenarioJointBottomUp;
