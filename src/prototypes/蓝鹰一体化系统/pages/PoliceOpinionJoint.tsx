/**
 * @name 警舆同处
 *
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Table,
  Tag,
  Input,
  Select,
  DatePicker,
  Button,
  Pagination,
  Checkbox,
  message,
  Tooltip,
  Modal,
  Badge,
  Empty,
  Radio,
  Drawer,
  Progress,
  Timeline,
} from 'antd';
import {
  SearchOutlined,
  ReloadOutlined,
  DownloadOutlined,
  CheckOutlined,
  CopyOutlined,
  RedoOutlined,
  PlayCircleOutlined,
  CalendarOutlined,
  EditOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  ExclamationCircleOutlined,
  LeftOutlined,
  EllipsisOutlined,
  PhoneOutlined,
  PushpinOutlined,
  EnvironmentOutlined,
  FileTextOutlined,
  TeamOutlined,
  RadarChartOutlined,
  SettingOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  CloseOutlined,
  ShareAltOutlined,
  CheckCircleOutlined,
  UserOutlined,
  MessageOutlined,
  PlusOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import * as echarts from 'echarts';
import UnifiedOpinionCard from '../components/UnifiedOpinionCard';
import AddToPublicationModal from '../components/AddToPublicationModal';
import crowdOnlookersImg from '../assets/crowd_onlookers.png';
import vehiclePassingImg from '../assets/vehicle_passing.png';
import obscuredShootingImg from '../assets/obscured_shooting.png';

const { RangePicker } = DatePicker;

// ==================== MiniTrendChart Component ====================
interface MiniTrendChartProps {
  trend: 'up' | 'down' | 'flat';
  data: number[];
}

const MiniTrendChart: React.FC<MiniTrendChartProps> = ({ trend, data }) => {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartRef.current) return;
    const chart = echarts.init(chartRef.current);

    let lineColor = '#1677ff'; // flat
    if (trend === 'up') {
      lineColor = '#ff4d4f'; // up
    } else if (trend === 'down') {
      lineColor = '#52c41a'; // down
    }

    const option = {
      grid: {
        left: 0,
        right: 0,
        top: 2,
        bottom: 2,
      },
      xAxis: {
        type: 'category',
        show: false,
      },
      yAxis: {
        type: 'value',
        show: false,
        min: 'dataMin',
        max: 'dataMax',
      },
      series: [
        {
          data: data,
          type: 'line',
          showSymbol: false,
          smooth: true,
          lineStyle: {
            color: lineColor,
            width: 1.5,
          },
        },
      ],
    };

    chart.setOption(option);

    const handleResize = () => {
      chart.resize();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      chart.dispose();
      window.removeEventListener('resize', handleResize);
    };
  }, [trend, data]);

  return <div ref={chartRef} style={{ width: '80px', height: '20px', display: 'inline-block' }} />;
};

// ==================== Types ====================
interface EventItem {
  id: string;
  policeCaseNo?: string;
  status?: 'pending' | 'monitoring' | 'completed';
  disposalProgress?: number;
  title: string;
  type: string;
  area: string;
  risk: '红色' | '橙色' | '黄色' | '蓝色';
  time: string;
  volume: string;
  volumeTrend: 'up' | 'down' | 'flat';
  originalCount: string;
  commentCount: string;
  hasAttachment: boolean;
  attachmentType?: 'video' | 'none';
  aiTrendText: string;
  aiTrendRate: string;
  aiTrendPredict: string;
  trendData: number[];
  hasAlertIcon?: boolean;
  videoStatus?: 'no_video' | 'dispatched' | 'returned' | 'overtime';
  dispatchedTo?: string;
  deadlineText?: string;
  videoVersions?: {
    filename: string;
    filesize: string;
    videoThumbnail: string;
    keyframes: { name: string; thumbnail: string; seq: number; hash: string }[];
    aiReport: {
      scene: string;
      riskNature: string;
      riskScale: string;
      observations: string[];
    };
    description: string;
  }[];
}

interface PostItem {
  id: string;
  seq: number;
  author: string;
  avatar: string;
  fans: string;
  time: string;
  platform: string;
  location: string;
  content: string;
  hasVideo: boolean;
  videoThumbnail?: string;
  hasImage: boolean;
  imageThumbnail?: string;
  frameRecognition?: string;
  simCount: number;
}

// ==================== Mock Data ====================
const mockEvents: EventItem[] = [
  {
    id: 'ev-8',
    policeCaseNo: 'JJ202607160082',
    status: 'monitoring',
    disposalProgress: 65,
    title: '清雅苑入口道路群众聚集',
    type: '业主物业纠纷',
    area: '河下派出所',
    risk: '黄色',
    time: '2026-07-16 16:40:38',
    volume: '12.5k',
    volumeTrend: 'up',
    originalCount: '8.2k',
    commentCount: '4.3k',
    hasAttachment: true,
    attachmentType: 'video',
    aiTrendText: '平稳',
    aiTrendRate: '0.0%/h',
    aiTrendPredict: '12.5k',
    trendData: [10, 20, 15, 30, 45, 40, 50],
    videoStatus: 'returned',
    videoVersions: [
      {
        filename: 'VID_20260716_164010.mp4',
        filesize: '9.45 MB',
        videoThumbnail: vehiclePassingImg,
        keyframes: [
          { name: '现场人员聚集', thumbnail: crowdOnlookersImg, seq: 1, hash: 'keyframe_ev8_001...' },
          { name: '劝导警力就位', thumbnail: vehiclePassingImg, seq: 2, hash: 'keyframe_ev8_002...' },
          { name: '聚集商讨对话', thumbnail: obscuredShootingImg, seq: 3, hash: 'keyframe_ev8_003...' }
        ],
        aiReport: {
          scene: '小区入口通道，约有十余名业主聚集在清雅苑门前通道。现场停有一辆黑色轿车，周边有部分群众围观，人员情绪平稳，未见肢体冲突。',
          riskNature: '物业矛盾/聚集',
          riskScale: '小规模 (15人左右)',
          observations: [
            '业主代表正在现场与物业负责人进行面对面交涉沟通。',
            '通道未被封死，非涉事车辆仍能缓慢进出。',
            '现场有民警在场开展秩序维护，防范矛盾升级。',
            '舆情声量呈上升趋势，主要讨论点集中在物业服务收费合理性。'
          ]
        },
        description: '视频显示清雅苑入口旁道路聚集了约十余名群众站立协商，部分人员持手机记录，现场秩序平稳，未见拥堵和冲突。'
      }
    ]
  },
  {
    id: 'ev-1',
    policeCaseNo: 'JJ202606230014',
    status: 'pending',
    disposalProgress: 0,
    title: '苏HP9516车辆拉"冤"字横幅',
    type: '违背公序良俗严重冲击道德底线',
    area: '新城区',
    risk: '黄色',
    time: '2026-06-23 07:05:54',
    volume: '0.95k',
    volumeTrend: 'up',
    originalCount: '0.88k',
    commentCount: '55',
    hasAttachment: false,
    aiTrendText: '缓慢上升',
    aiTrendRate: '+2.0%/h',
    aiTrendPredict: '0.96k',
    trendData: [10, 15, 12, 18, 22, 28, 35],
    videoStatus: 'no_video',
    videoVersions: []
  },
  {
    id: 'ev-2',
    policeCaseNo: 'JJ202606210037',
    status: 'completed',
    disposalProgress: 100,
    title: '网民举报群众赌博',
    type: '涉黄赌毒线索',
    area: '开发区',
    risk: '蓝色',
    time: '2026-06-21 15:40:00',
    volume: '24.06w',
    volumeTrend: 'down',
    originalCount: '13.09w',
    commentCount: '9.78w',
    hasAttachment: false,
    aiTrendText: '下降',
    aiTrendRate: '-3.0%/h',
    aiTrendPredict: '24.06w',
    trendData: [85, 76, 68, 62, 55, 48, 40],
    videoStatus: 'no_video',
    videoVersions: []
  },
  {
    id: 'ev-3',
    policeCaseNo: 'JJ202606200055',
    status: 'pending',
    disposalProgress: 20,
    title: '网民反映空中房屋遭遇强拆',
    type: '生态环保',
    area: '淮阴区',
    risk: '橙色',
    time: '2026-06-20 12:40:54',
    volume: '3',
    volumeTrend: 'down',
    originalCount: '3',
    commentCount: '0',
    hasAttachment: false,
    aiTrendText: '下降',
    aiTrendRate: '-25.0%/h',
    aiTrendPredict: '3',
    trendData: [100, 80, 50, 30, 10, 5, 3],
    videoStatus: 'no_video',
    videoVersions: []
  },
  {
    id: 'ev-4',
    policeCaseNo: 'JJ202606150012',
    status: 'completed',
    disposalProgress: 100,
    title: '媒体报道淮安一面馆有顾客使用公共...',
    type: '食药安全',
    area: '开发区',
    risk: '蓝色',
    time: '2026-06-15 00:00:00',
    volume: '1.22k',
    volumeTrend: 'flat',
    originalCount: '89',
    commentCount: '1.12k',
    hasAttachment: false,
    aiTrendText: '平稳',
    aiTrendRate: '0.0%/h',
    aiTrendPredict: '1.22k',
    trendData: [20, 20, 21, 20, 20, 20, 20],
    videoStatus: 'no_video',
    videoVersions: []
  },
  {
    id: 'ev-5',
    policeCaseNo: 'JJ202606180029',
    status: 'monitoring',
    disposalProgress: 80,
    title: '十字路口摩托车交通事故',
    type: '违背公序良俗严重冲击道德底线',
    area: '清江浦区',
    risk: '红色',
    time: '2026-06-18 10:16:18',
    volume: '5',
    volumeTrend: 'down',
    originalCount: '5',
    commentCount: '0',
    hasAttachment: true,
    attachmentType: 'video',
    aiTrendText: '平稳',
    aiTrendRate: '0.0%/h',
    aiTrendPredict: '5',
    trendData: [15, 10, 8, 5, 5, 5, 5],
    hasAlertIcon: true,
    videoStatus: 'returned',
    videoVersions: [
      {
        filename: 'VID_20260618_101618.mp4',
        filesize: '4.88 MB',
        videoThumbnail: vehiclePassingImg,
        keyframes: [
          { name: '摩托车避让不及', thumbnail: vehiclePassingImg, seq: 1, hash: 'keyframe_ev5_001...' }
        ],
        aiReport: {
          scene: '十字路口，摩托车发生碰擦倾倒，周边行人上前围观。',
          riskNature: '交通事故/围观舆情',
          riskScale: '极微规模',
          observations: [
            '事故发生瞬间被路人行车记录仪录下并上传网络。',
            '现场交警已快速到场清障，未造成大范围道路拥堵。'
          ]
        },
        description: '十字路口摩托车刮擦交通事故现场，无人员严重受伤，事故已处理完毕，现场秩序正常。'
      }
    ]
  },
  {
    id: 'ev-6',
    policeCaseNo: 'JJ202606170068',
    status: 'monitoring',
    disposalProgress: 50,
    title: '电子设备操作现场',
    type: '违背公序良俗严重冲击道德底线',
    area: '清江浦区',
    risk: '红色',
    time: '2026-06-17 11:07:37',
    volume: '1356.64w',
    volumeTrend: 'down',
    originalCount: '625.66w',
    commentCount: '430.41w',
    hasAttachment: true,
    attachmentType: 'video',
    aiTrendText: '下降',
    aiTrendRate: '-0.2%/h',
    aiTrendPredict: '1356.64w',
    trendData: [90, 88, 86, 85, 84, 83, 81],
    hasAlertIcon: true,
    videoStatus: 'returned',
    videoVersions: [
      {
        filename: 'VID_20260617_110737.mp4',
        filesize: '14.50 MB',
        videoThumbnail: vehiclePassingImg,
        keyframes: [
          { name: '违规设备录像', thumbnail: vehiclePassingImg, seq: 1, hash: 'keyframe_ev6_001...' }
        ],
        aiReport: {
          scene: '室内某机房或电子设备操作柜台前。',
          riskNature: '违规操作曝光',
          riskScale: '线上大声量传播',
          observations: [
            '该曝光引起极高声量关注，线上情绪较为对立，急需官方发声澄清。'
          ]
        },
        description: '网民上传的某电子设备违规运行画面，传播量极大，已开启线上紧急管控。'
      }
    ]
  },
  {
    id: 'ev-7',
    policeCaseNo: 'JJ202606090019',
    status: 'pending',
    disposalProgress: 0,
    title: '三轮车车人资混装行驶',
    type: '个人极端行为',
    area: '淮安区',
    risk: '橙色',
    time: '2026-06-09 14:44:11',
    volume: '38',
    volumeTrend: 'up',
    originalCount: '38',
    commentCount: '0',
    hasAttachment: true,
    attachmentType: 'video',
    aiTrendText: '缓慢上升',
    aiTrendRate: '+2.0%/h',
    aiTrendPredict: '38',
    trendData: [12, 16, 20, 24, 28, 32, 38],
    videoStatus: 'returned',
    videoVersions: [
      {
        filename: 'VID_20260609_144411.mp4',
        filesize: '3.12 MB',
        videoThumbnail: vehiclePassingImg,
        keyframes: [
          { name: '人货混装行驶', thumbnail: vehiclePassingImg, seq: 1, hash: 'keyframe_ev7_001...' }
        ],
        aiReport: {
          scene: '淮安区马路上，一辆电动三轮车严重超载货人混装行驶。',
          riskNature: '交通违规/安全隐患',
          riskScale: '微小规模',
          observations: [
            '有网民随手拍上传至本地网络论坛，引发小规模交通安全讨论。'
          ]
        },
        description: '淮安区马路三轮车人货混装行驶画面，涉嫌违规载人载物，已通知辖区交警中队实施路面布控纠违。'
      }
    ]
  },
  {
    id: 'ev-fire',
    policeCaseNo: 'JJ202605260003',
    status: 'monitoring',
    disposalProgress: 90,
    title: '江苏淮安城南街道塑料管道堆场突发火灾',
    type: '自然灾害',
    area: '淮安区',
    risk: '红色',
    time: '2026-05-26 14:33:40',
    volume: '244.23w',
    volumeTrend: 'down',
    originalCount: '132.56w',
    commentCount: '104.58w',
    hasAttachment: true,
    attachmentType: 'video',
    aiTrendText: '平稳',
    aiTrendRate: '-2.0%/h',
    aiTrendPredict: '244.23w',
    trendData: [85, 78, 62, 50, 42, 35, 30],
    hasAlertIcon: true,
    videoStatus: 'returned',
    videoVersions: [
      {
        filename: 'VID_20260706_190021.mp4',
        filesize: '11.8 MB',
        videoThumbnail: vehiclePassingImg,
        keyframes: [
          { name: '围观人员聚集', thumbnail: crowdOnlookersImg, seq: 1, hash: 'keyframe_583d3bdf04a842d8a40dd85d...' },
          { name: '车辆行驶经过', thumbnail: vehiclePassingImg, seq: 2, hash: 'keyframe_vehicle_passing_0706_190021...' },
          { name: '地点标识识别', thumbnail: obscuredShootingImg, seq: 3, hash: 'keyframe_94654e3c458147e9aed214fb5...' }
        ],
        aiReport: {
          scene: '室外场景，位于标有*清雅苑*字样的建筑入口旁道路。天气晴朗，光线充足。路边聚集约十余名群众，呈站立姿态，部分人员手持手机疑似拍摄。一辆黑色轿车沿道路正常行驶，经过漆黑区域。道路通畅，未见拥堵或冲突迹象。',
          riskNature: '和平表达/围观',
          riskScale: '小规模（<20 人）',
          observations: [
            '现场聚集十余人，行为相对克制，未见横幅或扩音设备。',
            '视频中有一辆黑色轿车沿正常轨迹驶过，无阻碍交通行为。',
            '有三名关键人员手持手机进行拍摄，可能是信息传播节点。',
            '属地派出所巡逻车辆已在周边视线范围内，具备快速干预能力。'
          ]
        },
        description: '视频显示清雅苑建筑入口旁道路，路边聚集约十余名群众站立，部分人员手持手机；一辆黑色轿车沿道路正常行驶，经过人群及罩阁区域；现场人员面向车辆方向，未见肢体冲突，道路未受阻塞，整体秩序平稳。'
      }
    ]
  },
];

const mockPosts: PostItem[] = [
  {
    id: 'p-1',
    seq: 1,
    author: '淮安身边观察员',
    avatar: '👁️',
    fans: '4.8w',
    time: '2026-07-16 16:55:10',
    platform: '微博',
    location: '淮安市 · 河下街道',
    content: '#淮安身边事# 清雅苑商厦门口今早聚集了十多号人，听说是因为物业租金退还纠纷，商户代表在跟管理方理论。现场有河下派出所警车和民警在维持秩序，大家理性维权，别阻碍公共道路正常通行！',
    hasVideo: false,
    hasImage: true,
    imageThumbnail: crowdOnlookersImg,
    frameRecognition: '文字提取：清雅苑商厦综合体退租商户服务接待处 | 现场横幅：合理退租 诚信履约 | 目标检测：聚集人数约12人，民警2人正在开展秩序维护。',
    simCount: 2,
  },
  {
    id: 'p-2',
    seq: 2,
    author: '淮城飞毛腿_实拍',
    avatar: '🎥',
    fans: '1.2w',
    time: '2026-07-16 17:10:35',
    platform: '抖音app',
    location: '淮安市 · 清雅苑入口旁道路',
    content: '清雅苑商厦入口现场实况！民警同志已经赶到现场协调退租纠纷，现场秩序整体平稳，未见推搡肢体冲突。网络上有传闻说封路强拆纯属造谣，请大家关注官方调查进展！',
    hasVideo: true,
    videoThumbnail: vehiclePassingImg,
    hasImage: false,
    frameRecognition: '画面识别：标牌显示清雅苑门前通道，黑色小轿车减速通过，现场未见道路完全阻断。路边群众情绪克制，民警唐子阳正在沟通。',
    simCount: 1,
  },
  {
    id: 'p-3',
    seq: 3,
    author: '头条本地快报',
    avatar: '📰',
    fans: '8.6w',
    time: '2026-07-16 17:25:00',
    platform: '今日头条',
    location: '淮安市 · 淮安区',
    content: '【淮安区清雅苑商厦突发聚集事件追踪】针对网传清雅苑商厦商户退租纠纷，属地河下派出所第一时间指派警力到场。经初步核实，系商厦部分商户因合约到期押金返还问题与物业发生言语争执，目前双方已前往社区调解室进一步协商。',
    hasVideo: false,
    hasImage: true,
    imageThumbnail: obscuredShootingImg,
    frameRecognition: '版面OCR：清雅苑商厦租赁纠纷通报初稿。现场图文比对已完成，涉案人员画像已录入研判库。',
    simCount: 0,
  },
  {
    id: 'p-4',
    seq: 4,
    author: '平安淮安网格协同',
    avatar: '👮',
    fans: '23.4w',
    time: '2026-07-16 17:40:12',
    platform: '微信',
    location: '淮安市',
    content: '【警方提示】依法依规合理维权，切勿采取过激阻碍公共交通行为。公安机关将依法依规维护市场主体和广大人民群众合法权益，对网上编造传播涉警不实谣言行为将严肃追究法律责任。',
    hasVideo: false,
    hasImage: false,
    simCount: 4,
  },
  {
    id: 'p-5',
    seq: 5,
    author: '小红书本地生活志',
    avatar: '📕',
    fans: '3.1w',
    time: '2026-07-16 17:52:18',
    platform: '小红书',
    location: '淮安市 · 清浦',
    content: '刚才下班路过清雅苑，路口车流已经恢复正常了。物业和商户代表都被请到社区调解室谈了，警察叔叔一直在现场看着，大家散了吧，没啥大事！',
    hasVideo: false,
    hasImage: true,
    imageThumbnail: vehiclePassingImg,
    frameRecognition: '图片提取：清雅苑道路通畅画面，路口交通信号灯正常运行，周边行人正常通行。',
    simCount: 0,
  },
];

export interface PoliceOpinionJointProps {
  mode?: 'ai-detect' | 'police-joint';
}

const PoliceOpinionJoint: React.FC<PoliceOpinionJointProps> = ({ mode = 'police-joint' }) => {
  // ==================== Navigation States ====================
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  // ==================== Event State (Mock DB) ====================
  const [events, setEvents] = useState<EventItem[]>(mockEvents);

  // ==================== Event List (Homepage) States ====================
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'monitoring' | 'completed'>('all');
  const [responsibilityArea, setResponsibilityArea] = useState('全部');
  const [timeRange, setTimeRange] = useState<any>(null);
  const [opinionType, setOpinionType] = useState('全部');
  const [riskLevel, setRiskLevel] = useState('全部');
  const [searchText, setSearchText] = useState('');

  // ==================== Event Details States ====================
  const [currentStep, setCurrentStep] = useState<'detail' | 'control' | 'handle' | 'report' | 'review'>('detail');

  // ==================== Disposal States ====================
  const [disposalTab, setDisposalTab] = useState<'online' | 'group'>('online');
  const [disposalDrawerOpen, setDisposalDrawerOpen] = useState(false);
  const [selectedDisposalItem, setSelectedDisposalItem] = useState<any>(null);

  // 严格权限与端侧页签过滤：互联网端(ai-detect)仅展示详情与布控
  useEffect(() => {
    if (mode === 'ai-detect' && ['handle', 'report', 'review'].includes(currentStep)) {
      setCurrentStep('detail');
    }
  }, [mode, currentStep]);
  const [currentDetailTab, setCurrentDetailTab] = useState<'warn' | 'control' | 'person'>('warn');
  const [sentimentFilter, setSentimentFilter] = useState({ positive: true, neutral: true, negative: true });
  const [activePlatform, setActivePlatform] = useState('全部');
  const [selectedPosts, setSelectedPosts] = useState<string[]>([]);
  const [batchPubOpen, setBatchPubOpen] = useState(false);
  const [expandedFramePosts, setExpandedFramePosts] = useState<string[]>([]);
  const [expandedContentPosts, setExpandedContentPosts] = useState<string[]>([]);

  // ==================== Approval Center States ====================
  const [approvalOpen, setApprovalOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(1);
  const [filesCollapsed, setFilesCollapsed] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);

  // ==================== Control Instructions States ====================
  const [templatesModalOpen, setTemplatesModalOpen] = useState(false);
  const [createTemplateModalOpen, setCreateTemplateModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  
  // Default templates in the Control Instruction Library (1:1 with Screenshot 1 + 2 extra to make it 5)
  const [instructionTemplates, setInstructionTemplates] = useState<any[]>([
    {
      id: 't-1',
      name: '突发重大火灾/灾害应急抢险指令',
      type: '现场指令',
      time: '2026-05-18 18:37:30',
      request: '迅速启动应急预案，实施周边道路清障与交通管制，全力配合消防与卫健部门开展救援。',
      list: [
        '组织交警对火灾/灾害现场周边500米道路实施临时交通管制。',
        '清理打通“生命通道”，确保消防车、救护车无障碍通行。',
        '协助疏散火灾/灾害现场核心区受灾群众至安全地带。',
        '安排便衣与巡逻警力，加强周边商铺及住宅夜间值守，严防发生盗窃或哄抢。'
      ]
    },
    {
      id: 't-2',
      name: '群体性聚集/非法维稳处置指令',
      type: '现场指令',
      time: '2026-05-18 18:36:51',
      request: '立即奔赴现场，拉设警戒线控制核心区域，对聚集人群进行法制宣讲与疏散劝导，严防主干道交通中断。',
      list: [
        '部署警力封锁现场出入口',
        '开辟外围警戒线，隔离无关围观群众',
        '对现场核心诉求表达人进行身份信息登记',
        '配合属地政府有关部门开展现场劝解与疏导',
        '依法对现场挑头煽动、恶意拍摄并随意上传网络的人员进行口头警告或强制带离'
      ]
    },
    {
      id: 't-3',
      name: '现场人员疏散',
      type: '现场指令',
      time: '2026-05-17 09:53:30',
      request: '有序引导现场人员疏散，避免大规模交通堵塞出现，规避踩踏风险，确保无人员伤亡，及时反馈。',
      list: [
        '人员疏散',
        '交通恢复',
        '现场伤亡情况确认',
        '反馈现场执行情况'
      ]
    },
    {
      id: 't-4',
      name: '道路交通事故应急处置指令',
      type: '现场指令',
      time: '2026-05-16 10:12:00',
      request: '迅速派警前往事故现场，开展交通疏导、现场勘查与秩序维护，防止二次事故发生。',
      list: [
        '抢救受伤人员并联络医疗救助',
        '开展事故现场勘查与证据固定',
        '指引周边车辆绕行，疏导拥堵'
      ]
    },
    {
      id: 't-5',
      name: '涉黄赌毒线索核查指令',
      type: '现场指令',
      time: '2026-05-15 15:40:00',
      request: '对网民举报的涉黄赌毒可疑线索进行线上分析与线下摸排，核实具体场所与涉案人员情况。',
      list: [
        '调取周边天网视频查明可疑人员进出规律',
        '组织便衣警力对涉案场所实施暗访摸排',
        '依法传唤可疑人员并制作询问笔录'
      ]
    }
  ]);

  // Form states for creating/editing template
  const [formName, setFormName] = useState('');
  const [formRequest, setFormRequest] = useState('');
  const [formList, setFormList] = useState('');

  // Active instructions dispatched to events (default data 1:1 with Screenshot 3)
  const [eventInstructions, setEventInstructions] = useState<any[]>([
    {
      id: 'inst-1',
      eventId: 'ev-fire',
      name: '现场人员疏散',
      type: '现场指令',
      time: '2026-05-18 18:13:31',
      sender: 'cs02市局（支队）',
      status: '已反馈',
      request: '有序引导现场人员疏散，避免大规模交通堵塞出现，规避踩踏风险，确保无人员伤亡，及时反馈。',
      signTime: '2026-05-18 18:29:48',
      list: [
        { name: '人员疏散', dept: 'cs03区县' },
        { name: '交通恢复', dept: 'cs03区县' },
        { name: '现场伤亡情况确认', dept: 'cs03区县' },
        { name: '反馈现场执行情况', dept: 'cs03区县' }
      ],
      feedbackSender: 'cs03区县',
      feedbackTime: '2026-05-18 18:29:56',
      feedbackText: '问题不大',
      isExpanded: true
    }
  ]);

  // Dispatch fields
  const [dispatchModalOpen, setDispatchModalOpen] = useState(false);
  const [dispatchTemplateId, setDispatchTemplateId] = useState('');
  const [dispatchReceiver, setDispatchReceiver] = useState('cs03区县');
  const [dispatchRequest, setDispatchRequest] = useState('');
  const [dispatchListText, setDispatchListText] = useState('');

  // Video backfill states
  const [dispatchCaptureModalOpen, setDispatchCaptureModalOpen] = useState(false);
  const [dispatchCaptureEventId, setDispatchCaptureEventId] = useState<string | null>(null);
  const [dispatchCaptureType, setDispatchCaptureType] = useState<'DEPARTMENT' | 'POLICE'>('DEPARTMENT');
  const [dispatchCaptureDept, setDispatchCaptureDept] = useState('河下派出所');
  const [dispatchCapturePolice, setDispatchCapturePolice] = useState('张警官 [在线/网格02]');
  const [dispatchCaptureText, setDispatchCaptureText] = useState('请重点拍摄现场涉事人员聚集情况及周边交通疏导状态，时长不少于15秒。');
  const [dispatchCaptureDeadline, setDispatchCaptureDeadline] = useState('30分钟内');

  // Video version viewer control state
  const [activeVideoVersionIndex, setActiveVideoVersionIndex] = useState(0);

  // Single pending event data structure
  const [pendingEvent, setPendingEvent] = useState({
    title: '清理荒苑路占道群聚聚集',
    reporter: '河下派出所-唐子期',
    unit: '河下派出所',
    time: '2026-07-06 19:00:11',
    location: '清淮苑入口旁道路',
    description: '现场显示示威棚处建筑入口旁道路，因流散集市的十余名群众站立，部分人员手持手机；一辆黑色轿车沿道路正常行驶，经过人数及遮蔽区域；现场人员查询车辆方向，未见肢体冲突。未见肢体冲突，整体秩序平稳。',
    aiAnalyzed: false,
    files: [
      {
        name: 'VID_20260706_190021.mp4',
        size: '11.83 MB',
        type: 'video',
      }
    ]
  });

  // Opinion Category selection and AI text result states
  const [opinionCategory, setOpinionCategory] = useState<string>('违背公序良俗严重冲击道德底线');
  const [aiTextResult, setAiTextResult] = useState('视频画面解析发现现场因流散集市的十余名群众站立，且有车辆正常经过，人车混行遮蔽视线，现场秩序存在聚集发酵风险。');

  // Checkbox states to select which descriptions to submit
  const [userDescChecked, setUserDescChecked] = useState(true);
  const [aiDescChecked, setAiDescChecked] = useState(true);

  // ==================== Control Instruction Handlers ====================
  const handleOpenCreateTemplate = () => {
    setFormName('');
    setFormRequest('');
    setFormList('');
    setEditingTemplate(null);
    setCreateTemplateModalOpen(true);
  };

  const handleOpenEditTemplate = (template: any) => {
    setFormName(template.name);
    setFormRequest(template.request);
    setFormList(template.list.join('\n'));
    setEditingTemplate(template);
    setCreateTemplateModalOpen(true);
  };

  const handleCreateOrEditTemplate = () => {
    if (!formName.trim()) {
      message.error('请输入指令名称');
      return;
    }
    if (!formRequest.trim()) {
      message.error('请输入指令要求');
      return;
    }
    if (!formList.trim()) {
      message.error('请输入指令清单');
      return;
    }

    const listArray = formList.split('\n').filter(item => item.trim() !== '');

    if (editingTemplate) {
      // Editing Mode
      setInstructionTemplates(prev => prev.map(item => 
        item.id === editingTemplate.id 
          ? { ...item, name: formName, request: formRequest, list: listArray }
          : item
      ));
      message.success('指令模板修改成功');
    } else {
      // Creation Mode
      const newTemplate = {
        id: `t-${Date.now()}`,
        name: formName,
        type: '现场指令',
        time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
        request: formRequest,
        list: listArray
      };
      setInstructionTemplates(prev => [newTemplate, ...prev]);
      message.success('新现场指令模板创建成功');
    }

    setCreateTemplateModalOpen(false);
  };

  const handleDeleteTemplate = (id: string, name: string) => {
    Modal.confirm({
      title: '确认删除该指令模板？',
      content: `删除后，将无法从指令库中快速选择并下达「${name}」模板。`,
      okText: '确认删除',
      cancelText: '取消',
      okType: 'danger',
      onOk() {
        setInstructionTemplates(prev => prev.filter(item => item.id !== id));
        message.success('指令模板已成功删除');
      }
    });
  };

  // Dispatch fields setup based on template selected
  const handleSelectTemplateForDispatch = (tempId: string) => {
    setDispatchTemplateId(tempId);
    const template = instructionTemplates.find(t => t.id === tempId);
    if (template) {
      setDispatchRequest(template.request);
      setDispatchListText(template.list.join('\n'));
    }
  };

  const handleDispatchInstruction = (eventId: string) => {
    if (!dispatchRequest.trim() || !dispatchListText.trim()) {
      message.error('请确保指令内容与清单不为空');
      return;
    }

    const listArray = dispatchListText.split('\n')
      .filter(item => item.trim() !== '')
      .map(item => ({
        name: item.replace(/^\d+[\.\、\s]*/, '').trim(), // Strip numbers from list if any
        dept: dispatchReceiver
      }));

    const instName = instructionTemplates.find(t => t.id === dispatchTemplateId)?.name || '未命名指令';
    const newInstId = `inst-${Date.now()}`;
    const newInstruction = {
      id: newInstId,
      eventId: eventId,
      name: instName,
      type: '现场指令',
      time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      sender: 'cs02市局（支队）',
      status: '待签收',
      request: dispatchRequest,
      list: listArray,
      isExpanded: true
    };

    setEventInstructions(prev => [newInstruction, ...prev]);
    message.success('现场指令下达成功，正在派发至区县指挥中心！');
    setDispatchModalOpen(false);

    // Auto-progress simulation: change status to "已反馈" after 4 seconds
    setTimeout(() => {
      setEventInstructions(prev => prev.map(inst => {
        if (inst.id === newInstId && inst.status === '待签收') {
          message.info(`区县「${dispatchReceiver}」已完成对「${inst.name}」指令的处置反馈`);
          return {
            ...inst,
            status: '已反馈',
            signTime: dayjs().add(2, 'minute').format('YYYY-MM-DD HH:mm:ss'),
            feedbackSender: dispatchReceiver,
            feedbackTime: dayjs().add(3, 'minute').format('YYYY-MM-DD HH:mm:ss'),
            feedbackText: '收到，正在处置中，目前主要聚集区域人员已疏导，秩序正常。'
          };
        }
        return inst;
      }));
    }, 4000);
  };

  const handleManualFeedbackSimulate = (instId: string) => {
    setEventInstructions(prev => prev.map(inst => {
      if (inst.id === instId) {
        return {
          ...inst,
          status: '已反馈',
          signTime: dayjs().add(1, 'minute').format('YYYY-MM-DD HH:mm:ss'),
          feedbackSender: inst.list[0]?.dept || 'cs03区县',
          feedbackTime: dayjs().add(2, 'minute').format('YYYY-MM-DD HH:mm:ss'),
          feedbackText: '已签收，相关小组已赶赴现场处理，生命通道已打通，现场围观群众已全部疏散。'
        };
      }
      return inst;
    }));
    message.success('已模拟签收与反馈流程成功！');
  };

  // ==================== Video Backfill Handlers ====================
  const handleOpenDispatchCapture = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return;
    setDispatchCaptureEventId(eventId);
    setDispatchCaptureType('DEPARTMENT');
    // Default to the event's area/responsibility
    setDispatchCaptureDept(event.area.includes('派出所') ? event.area : `${event.area}分局/派出所`);
    setDispatchCaptureText('请重点拍摄现场涉事人员聚集情况及周边交通疏导状态，时长不少于15秒。');
    setDispatchCaptureDeadline('30分钟内');
    setDispatchCaptureModalOpen(true);
  };

  const handleDispatchCaptureSubmit = () => {
    if (!dispatchCaptureEventId) return;
    const target = dispatchCaptureType === 'DEPARTMENT' ? dispatchCaptureDept : dispatchCapturePolice;
    
    setEvents(prev => prev.map(ev => {
      if (ev.id === dispatchCaptureEventId) {
        return {
          ...ev,
          videoStatus: 'dispatched',
          dispatchedTo: target,
          deadlineText: dispatchCaptureDeadline
        };
      }
      return ev;
    }));

    // Linkage: Auto-inject a "现场视频拍摄" instruction card to this event's field instructions list
    const newInstId = `inst-capture-${Date.now()}`;
    const newInstruction = {
      id: newInstId,
      eventId: dispatchCaptureEventId,
      name: '现场视频补拍上传',
      type: '现场指令',
      time: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      sender: 'cs02市局（支队）',
      status: '回传中',
      request: dispatchCaptureText,
      list: [
        { name: '使用警务通拍摄现场高清视频 (不低于15s)', dept: target },
        { name: '上传视频并回传关键帧画面进行 AI 分析', dept: target },
        { name: '反馈现场实时事件处置概述', dept: target }
      ],
      isExpanded: true
    };
    setEventInstructions(prev => [newInstruction, ...prev]);

    message.success(`视频补拍指令已成功下发至 [${target}]，正在等待回传...`);
    setDispatchCaptureModalOpen(false);
  };

  const handleSimulateReturn = (eventId: string) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return;

    // Generate simulated video versions based on different events
    let newVersion: any;
    if (eventId === 'ev-1') {
      // HP9516 Banner Event
      newVersion = {
        filename: 'VID_20260729_补拍_苏HP9516_横幅特写.mp4',
        filesize: '12.2 MB',
        videoThumbnail: vehiclePassingImg,
        keyframes: [
          { name: '现场横幅特写', thumbnail: obscuredShootingImg, seq: 1, hash: 'keyframe_ev1_001_banner' },
          { name: '车牌号码识别', thumbnail: vehiclePassingImg, seq: 2, hash: 'keyframe_ev1_002_plate' },
          { name: '现场秩序维持', thumbnail: crowdOnlookersImg, seq: 3, hash: 'keyframe_ev1_003_police' }
        ],
        aiReport: {
          scene: '新城区街道旁，一辆银色面包车（车牌：苏HP9516）车顶张贴白色“冤”字横幅，低速慢行。马路两侧有十余名行人在驻足围观及拿手机拍照。现场警力已到场将车辆拦截靠边，未发生肢体摩擦冲突，道路整体通畅。',
          riskNature: '拉挂横幅/和平表达',
          riskScale: '小规模 (单车/约10人围观)',
          observations: [
            '现场核心起因为车主使用横幅进行利益诉求表达。',
            '路人随手拍可能在社交平台引来一定舆论声量，需注意平台传播速度。',
            '属地执勤警力已安全纠离车辆，并正在对车主开展法制宣传与情绪疏解。',
            '周边交通正在分流疏导，没有引发严重交通妨碍。'
          ]
        },
        description: '基层民警回传补拍视频：新城区路段苏HP9516车辆车顶张贴“冤”字横幅慢行，引发路人围观拍照。民警已当场将车辆劝停靠边，车主积极配合，交通秩序已完全恢复。'
      };
    } else if (eventId === 'ev-2') {
      // Gambling Event
      newVersion = {
        filename: 'VID_20260729_补拍_聚众赌博查处.mp4',
        filesize: '8.5 MB',
        videoThumbnail: obscuredShootingImg,
        keyframes: [
          { name: '涉案民居外围', thumbnail: obscuredShootingImg, seq: 1, hash: 'keyframe_ev2_001_house' },
          { name: '赌博人员控制', thumbnail: crowdOnlookersImg, seq: 2, hash: 'keyframe_ev2_002_arrest' },
          { name: '涉案赌具取证', thumbnail: vehiclePassingImg, seq: 3, hash: 'keyframe_ev2_003_evidence' }
        ],
        aiReport: {
          scene: '开发区某居民住宅一楼。民警正突击入室盘查，现场控制涉案赌博人员数名，并在现场起获并扣押赌资、扑克牌及麻将等赌具。小区外围未见异常聚集，整体安静。',
          riskNature: '聚众赌博/治安案件',
          riskScale: '涉案人员 6 名',
          observations: [
            '开发区派出所联合网安支队，根据网民举报线索实施突击核查。',
            '现场涉嫌聚众赌博事实清楚，赌资赌具已当场封存。',
            '所有涉案人员已被依法带回派出所作进一步审查处理。',
            '周边邻里反应平稳，治安管控秩序良好。'
          ]
        },
        description: '回传视频显示：开发区民宅内确有数人聚集赌博，派出所警力快速到场盘查，控制所有涉案人员并收缴赌具，现场已安全处置完毕。'
      };
    } else {
      // Generic Fallback
      newVersion = {
        filename: 'VID_20260729_补拍_现场情况回传.mp4',
        filesize: '6.4 MB',
        videoThumbnail: vehiclePassingImg,
        keyframes: [
          { name: '现场周边环境', thumbnail: crowdOnlookersImg, seq: 1, hash: 'keyframe_common_001' },
          { name: '执勤警力警戒', thumbnail: vehiclePassingImg, seq: 2, hash: 'keyframe_common_002' },
          { name: '人员劝离散去', thumbnail: obscuredShootingImg, seq: 3, hash: 'keyframe_common_003' }
        ],
        aiReport: {
          scene: '马路开阔地带，聚集人群已被全部劝退，交通基本恢复。两组警力在现场做后续的警戒与值守。',
          riskNature: '秩序恢复/平稳警戒',
          riskScale: '无明显聚集人群',
          observations: [
            '聚集群众已被属地警力合规劝离解散。',
            '路段交通已经恢复，未再产生新的声量发酵。',
            '现场商铺经营正常，治安局势整体平稳受控。'
          ]
        },
        description: '民警已现场补拍回传：聚集群众已被悉数疏导劝离，现场治安秩序恢复正常，巡逻警力正开展后续值守防范。'
      };
    }

    setEvents(prev => prev.map(ev => {
      if (ev.id === eventId) {
        const currentVersions = ev.videoVersions || [];
        return {
          ...ev,
          videoStatus: 'returned',
          hasAttachment: true,
          attachmentType: 'video',
          videoVersions: [newVersion, ...currentVersions] // Prepend new version (latest first)
        };
      }
      return ev;
    }));

    // Linkage: Auto-update the "现场视频拍摄" instruction status to "已反馈/已办结" in the details Tab
    setEventInstructions(prev => prev.map(inst => {
      if (inst.eventId === eventId && inst.name === '现场视频补拍上传') {
        const target = inst.list[0]?.dept || '基层民警';
        return {
          ...inst,
          status: '已反馈',
          signTime: dayjs().add(2, 'minute').format('YYYY-MM-DD HH:mm:ss'),
          feedbackSender: target,
          feedbackTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
          feedbackText: `[指令已办结] 补拍视频和现场关键帧图片已成功通过警务终端上传录入。视频文件名：${newVersion.filename}。现场人群已被安全疏散，周边交通已畅通。`
        };
      }
      return inst;
    }));

    message.success(`民警端视频 [${newVersion.filename}] 已成功回传！AI 自动分析完成，数据已刷新入库。`);
  };

  // ==================== Approval Center Handlers ====================
  const handleApprove = () => {
    let finalDesc = pendingEvent.description;
    if (pendingEvent.aiAnalyzed) {
      const parts = [];
      if (userDescChecked) {
        parts.push(`【现场提交】：${pendingEvent.description}`);
      }
      if (aiDescChecked) {
        parts.push(`【AI分析】：${aiTextResult}`);
      }
      finalDesc = parts.join('\n');
    }

    message.success('审批已通过，已成功创建警舆同处布控任务');
    setPendingCount(0);
    setApprovalOpen(false);

    // Data linkage: insert the newly approved event into the homepage events list
    const newEvent: EventItem = {
      id: 'ev-new-approved-single',
      title: '清理荒苑路占道群聚聚集',
      type: opinionCategory, // Saved opinion category
      area: '淮安区',
      risk: '黄色',
      time: '2026-07-06 19:00:11',
      volume: '0.14k',
      volumeTrend: 'up',
      originalCount: '3',
      commentCount: '0',
      hasAttachment: true,
      attachmentType: 'video',
      aiTrendText: '急速扩散',
      aiTrendRate: '+25.0%/h',
      aiTrendPredict: '0.17k',
      trendData: [12, 24, 45, 68, 92, 115, 140],
      hasAlertIcon: true,
    };
    setEvents(prev => [newEvent, ...prev]);
  };

  const handleReject = () => {
    Modal.confirm({
      title: '请输入驳回原因',
      icon: <ExclamationCircleOutlined />,
      content: (
        <Input 
          id="reject-reason-input" 
          placeholder="请输入驳回意见（例如：上报材料不全，请重新上传现场照片）" 
          style={{ marginTop: 12 }} 
        />
      ),
      okText: '确认驳回',
      cancelText: '取消',
      okType: 'danger',
      onOk() {
        message.warning('已驳回该上报事件');
        setPendingCount(0);
        setApprovalOpen(false);
      }
    });
  };

  const handleAiReanalyze = () => {
    setAiAnalyzing(true);
    setTimeout(() => {
      setAiAnalyzing(false);
      setUserDescChecked(true);
      setAiDescChecked(true);
      setPendingEvent(prev => ({
        ...prev,
        aiAnalyzed: true,
        files: [
          ...prev.files,
          {
            name: 'keyframe_883fbdf04a842dd8a4.png',
            size: '288.02 KB',
            type: 'image',
            title: '现场人员聚集',
            src: './assets/field_gathering.png'
          },
          {
            name: 'keyframe_8835a92d0ff40990b6.png',
            size: '364.83 KB',
            type: 'image',
            title: '车辆行驶经过',
            src: './assets/vehicle_passing.png'
          },
          {
            name: 'keyframe_94954fa3c458147d9ae.png',
            size: '328.02 KB',
            type: 'image',
            title: '遮蔽现场拍摄',
            src: './assets/obscured_shooting.png'
          }
        ]
      }));
      message.success('AI重新分析完成，已强制提交 3 张现场关键帧，并生成分析结果！');
    }, 1500);
  };

  // Find currently selected event data
  const currentEvent = events.find((ev) => ev.id === selectedEventId) || events[0];

  // ==================== Delete Event Handler ====================
  const handleDeleteEvent = (id: string) => {
    Modal.confirm({
      title: '确认删除该事件？',
      content: '删除后，对应的警舆同处任务及相关线上与线下布控数据将一并被移除。',
      okText: '确认',
      cancelText: '取消',
      okType: 'danger',
      onOk() {
        setEvents((prev) => prev.filter((ev) => ev.id !== id));
        message.success('事件已成功删除');
      },
    });
  };

  // ==================== Keyword Highlight Helper ====================
  const highlightKeywords = (text: string) => {
    if (!text) return '';
    const keywords = ['冤', '淮安'];
    let highlighted = text;
    
    // Simple regex highlight
    keywords.forEach((keyword) => {
      const regex = new RegExp(keyword, 'g');
      highlighted = highlighted.replace(regex, `<span class="highlight-red">${keyword}</span>`);
    });

    return <span dangerouslySetInnerHTML={{ __html: highlighted }} />;
  };

  // ==================== Filter Logic ====================
  const filteredEvents = events.filter((item) => {
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (responsibilityArea !== '全部' && item.area !== responsibilityArea) return false;
    if (opinionType !== '全部' && item.type !== opinionType) return false;
    if (riskLevel !== '全部' && item.risk !== riskLevel) return false;
    if (
      searchText &&
      !item.title.toLowerCase().includes(searchText.toLowerCase()) &&
      !(item.policeCaseNo || '').toLowerCase().includes(searchText.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  // Table columns definition (优化后8组核心实战列)
  const columns = [
    {
      title: '事件标题 / 警情编号',
      dataIndex: 'title',
      key: 'title',
      width: '26%',
      render: (text: string, record: EventItem) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div 
            className="clickable-title" 
            onClick={() => setSelectedEventId(record.id)}
            style={{ 
              cursor: 'pointer', 
              fontWeight: 600, 
              color: '#1e293b',
              fontSize: 14,
              display: 'flex', 
              alignItems: 'center',
              lineHeight: 1.4
            }}
          >
            {record.hasAlertIcon && (
              <ExclamationCircleOutlined style={{ color: '#ef4444', marginRight: 6, fontSize: 14 }} />
            )}
            <span>{text}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 11, fontFamily: 'monospace', color: '#64748b', background: '#f1f5f9', padding: '1px 6px', borderRadius: 4, border: '1px solid #e2e8f0' }}>
              {record.policeCaseNo || 'JJ202607160082'}
            </span>
            <Tag color={record.area.includes('派出所') ? 'cyan' : 'blue'} style={{ fontSize: 11, margin: 0, padding: '0 6px', lineHeight: '18px' }}>
              {record.area.includes('派出所') ? '基层上报' : '情指推送'}
            </Tag>
          </div>
        </div>
      ),
    },
    {
      title: '舆情类型',
      dataIndex: 'type',
      key: 'type',
      width: '13%',
      render: (text: string) => <span style={{ color: '#475569', fontSize: 13 }}>{text}</span>,
    },
    {
      title: '责任属地',
      dataIndex: 'area',
      key: 'area',
      width: '9%',
      render: (text: string) => <span style={{ color: '#0f172a', fontWeight: 500, fontSize: 13 }}>{text}</span>,
    },
    {
      title: '风险等级',
      dataIndex: 'risk',
      key: 'risk',
      width: '8%',
      render: (risk: string) => {
        let colorClass = 'risk-blue';
        if (risk === '红色') colorClass = 'risk-red';
        else if (risk === '橙色') colorClass = 'risk-orange';
        else if (risk === '黄色') colorClass = 'risk-yellow';
        return <span className={`risk-pill ${colorClass}`}>{risk}</span>;
      },
    },
    {
      title: '发生时间',
      dataIndex: 'time',
      key: 'time',
      width: '12%',
      render: (time: string) => <span style={{ color: '#64748b', fontSize: 12 }}>{time}</span>,
    },
    {
      title: '全网声量与走势',
      dataIndex: 'volume',
      key: 'volume',
      width: '11%',
      render: (text: string, record: EventItem) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontWeight: 600, color: '#0f172a', fontSize: 13, display: 'flex', alignItems: 'center', gap: 4 }}>
            {text}
            {record.volumeTrend === 'up' && <ArrowUpOutlined style={{ color: '#ef4444', fontSize: 11 }} />}
            {record.volumeTrend === 'down' && <ArrowDownOutlined style={{ color: '#10b981', fontSize: 11 }} />}
            {record.volumeTrend === 'flat' && <span style={{ color: '#94a3b8' }}>—</span>}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <MiniTrendChart trend={record.volumeTrend} data={record.trendData} />
            <span style={{ fontSize: 11, color: '#64748b' }}>{record.aiTrendRate}</span>
          </div>
        </div>
      ),
    },
    {
      title: '协同处置态势',
      key: 'disposalState',
      width: '11%',
      render: (_: any, record: EventItem) => {
        const hasVideo = record.attachmentType === 'video' || record.videoStatus === 'returned';
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div>
              {record.status === 'pending' && <Tag color="warning" style={{ margin: 0 }}>待协同布控</Tag>}
              {record.status === 'monitoring' && (
                <Tag color="processing" style={{ margin: 0 }}>处置中 {record.disposalProgress || 65}%</Tag>
              )}
              {record.status === 'completed' && <Tag color="success" style={{ margin: 0 }}>已结案复盘</Tag>}
            </div>
            {hasVideo && (
              <div 
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: 11,
                  color: '#2563eb',
                  cursor: 'pointer'
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedEventId(record.id);
                  setCurrentStep('detail');
                }}
              >
                <PlayCircleOutlined /> 查看现场视频
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: '操作',
      key: 'actions',
      width: '10%',
      render: (_: any, record: EventItem) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }} onClick={(e) => e.stopPropagation()}>
          <Button 
            type="link" 
            size="small" 
            style={{ padding: 0, fontWeight: 500, color: record.status === 'pending' ? '#d97706' : '#2563eb', fontSize: 13 }}
            onClick={() => {
              setSelectedEventId(record.id);
              setCurrentStep(record.status === 'pending' ? 'control' : 'detail');
            }}
          >
            {record.status === 'pending' ? '立即布控' : '处置详情'}
          </Button>
          <Button 
            type="link" 
            danger 
            size="small"
            onClick={() => handleDeleteEvent(record.id)}
            style={{ padding: 0, fontSize: 12 }}
          >
            删除
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="police-opinion-joint-container">
      {mode === 'ai-detect' && (
        <div
          style={{
            margin: '0 0 14px 0',
            padding: '10px 16px',
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: 8,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <RadarChartOutlined style={{ color: '#1677ff', fontSize: 16 }} />
            <span style={{ fontWeight: 600, color: '#1e3a8a' }}>AI 识警 · 互联网端自主识警与巡查中心</span>
            <Tag color="blue">互联网端</Tag>
          </div>
          <span style={{ fontSize: 12, color: '#64748b' }}>
            沿用现有自主上报与全网识警监测流程 · 警舆同处跨网审批已移至二级【警舆同处】
          </span>
        </div>
      )}
      {/* ================================================================ */}
      {/* 1. HOMEPAGE VIEW (EVENT LIST)                                    */}
      {/* ================================================================ */}
      {!selectedEventId ? (
        <div className="event-list-view">
          {/* Top Business Status Funnel Bar */}
          <div className="status-funnel-bar">
            <div className="funnel-tabs">
              <div 
                className={`funnel-tab ${statusFilter === 'all' ? 'active' : ''}`}
                onClick={() => setStatusFilter('all')}
              >
                全部事件 <span className="funnel-count">{events.length}</span>
              </div>
              <div 
                className={`funnel-tab ${statusFilter === 'pending' ? 'active' : ''}`}
                onClick={() => setStatusFilter('pending')}
              >
                🚨 待协同布控 <span className="funnel-count pending">{events.filter(e => e.status === 'pending').length}</span>
              </div>
              <div 
                className={`funnel-tab ${statusFilter === 'monitoring' ? 'active' : ''}`}
                onClick={() => setStatusFilter('monitoring')}
              >
                🔄 监测处置中 <span className="funnel-count monitoring">{events.filter(e => e.status === 'monitoring').length}</span>
              </div>
              <div 
                className={`funnel-tab ${statusFilter === 'completed' ? 'active' : ''}`}
                onClick={() => setStatusFilter('completed')}
              >
                ✅ 已结案复盘 <span className="funnel-count completed">{events.filter(e => e.status === 'completed').length}</span>
              </div>
            </div>
            <div className="funnel-quick-stats">
              <span className="stat-pill"><i className="dot red" /> 红色高危 {events.filter(e => e.risk === '红色').length}</span>
              <span className="stat-pill"><i className="dot orange" /> 橙色中危 {events.filter(e => e.risk === '橙色').length}</span>
              <span className="stat-pill"><i className="dot yellow" /> 黄色关注 {events.filter(e => e.risk === '黄色').length}</span>
              <span className="stat-pill"><i className="dot blue" /> 蓝色常规 {events.filter(e => e.risk === '蓝色').length}</span>
            </div>
          </div>

          {/* Top filter section */}
          <div className="view-card filter-card">
            <div className="filter-grid">
              <div className="filter-item">
                <span className="filter-label">责任属地：</span>
                <Select
                  value={responsibilityArea}
                  onChange={setResponsibilityArea}
                  style={{ width: '100%' }}
                  options={[
                    { value: '全部', label: '全部' },
                    { value: '新城区', label: '新城区' },
                    { value: '开发区', label: '开发区' },
                    { value: '淮阴区', label: '淮阴区' },
                    { value: '清江浦区', label: '清江浦区' },
                    { value: '淮安区', label: '淮安区' },
                  ]}
                />
              </div>
              <div className="filter-item">
                <span className="filter-label">时间范围：</span>
                <RangePicker 
                  style={{ width: '100%' }} 
                  placeholder={['开始日期', '结束日期']}
                  onChange={(val) => setTimeRange(val)}
                />
              </div>
              <div className="filter-item">
                <span className="filter-label">舆情类型：</span>
                <Select
                  value={opinionType}
                  onChange={setOpinionType}
                  style={{ width: '100%' }}
                  options={[
                    { value: '全部', label: '全部' },
                    { value: '违背公序良俗严重冲击道德底线', label: '违背公序良俗严重冲击道德底线' },
                    { value: '涉黄赌毒线索', label: '涉黄赌毒线索' },
                    { value: '生态环保', label: '生态环保' },
                    { value: '食药安全', label: '食药安全' },
                    { value: '个人极端行为', label: '个人极端行为' },
                  ]}
                />
              </div>
              <div className="filter-item">
                <span className="filter-label">风险等级：</span>
                <Select
                  value={riskLevel}
                  onChange={setRiskLevel}
                  style={{ width: '100%' }}
                  options={[
                    { value: '全部', label: '全部' },
                    { value: '红色', label: '红色' },
                    { value: '橙色', label: '橙色' },
                    { value: '黄色', label: '黄色' },
                    { value: '蓝色', label: '蓝色' },
                  ]}
                />
              </div>
            </div>
            
            <div className="filter-actions-row">
              <div className="search-input-wrapper">
                <Input
                  placeholder="按警情编号 / 事件标题检索"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                  style={{ width: 280 }}
                  allowClear
                />
              </div>
              <div className="action-buttons-group">
                <Button icon={<DownloadOutlined />} className="action-outline-btn">导出 Excel</Button>
                <Button 
                  icon={<ReloadOutlined />} 
                  className="action-outline-btn"
                  onClick={() => {
                    setStatusFilter('all');
                    setResponsibilityArea('全部');
                    setTimeRange(null);
                    setOpinionType('全部');
                    setRiskLevel('全部');
                    setSearchText('');
                    message.success('筛选已重置');
                  }}
                >
                  重置
                </Button>
                <Button type="primary" icon={<SearchOutlined />} className="action-solid-btn">查询</Button>
                <Button 
                  icon={<RadarChartOutlined />} 
                  className="action-green-btn"
                  onClick={() => setTemplatesModalOpen(true)}
                >
                  防控指令
                </Button>
                {mode !== 'ai-detect' && (
                  <Badge count={pendingCount} offset={[-8, 8]} style={{ boxShadow: '0 0 0 1px #fff' }}>
                    <Button 
                      icon={<CheckOutlined />} 
                      className="action-purple-btn"
                      onClick={() => setApprovalOpen(true)}
                    >
                      审批中心
                    </Button>
                  </Badge>
                )}
                <Button type="primary" danger icon={<EditOutlined />} className="action-red-btn">新建事件</Button>
              </div>
            </div>
          </div>

          {/* AI Intelligence Briefing */}
          <div className="ai-briefing-card">
            <div className="ai-briefing-header">
              <div className="briefing-title-group">
                <span className="ai-pill-icon">AI 态势快报</span>
                <span className="briefing-risk-summary">
                  当前重点关注交通安全事故与商场聚集纠纷，易引发公众对执法与事故责任的密切关注
                </span>
              </div>
              <div className="briefing-time-badge">
                <ClockCircleOutlined style={{ marginRight: 4 }} /> 72h 动态研判
              </div>
            </div>
            <div className="ai-briefing-body">
              <div className="briefing-events-row">
                <span className="briefing-label">重点聚焦：</span>
                <Tag 
                  color="warning" 
                  style={{ cursor: 'pointer', fontWeight: 500 }}
                  onClick={() => {
                    const ev = events.find(e => e.id === 'ev-8');
                    if (ev) {
                      setSelectedEventId(ev.id);
                      setCurrentStep('detail');
                    }
                  }}
                >
                  📍 清雅苑入口道路群众聚集 (12.5k · 上升中)
                </Tag>
                <Tag 
                  color="error" 
                  style={{ cursor: 'pointer', fontWeight: 500 }}
                  onClick={() => {
                    const ev = events.find(e => e.id === 'ev-5');
                    if (ev) {
                      setSelectedEventId(ev.id);
                      setCurrentStep('detail');
                    }
                  }}
                >
                  📍 十字路口摩托车交通事故 (高危碰擦 · 已补传视频)
                </Tag>
                <Tag 
                  color="processing" 
                  style={{ cursor: 'pointer', fontWeight: 500 }}
                  onClick={() => {
                    const ev = events.find(e => e.id === 'ev-6');
                    if (ev) {
                      setSelectedEventId(ev.id);
                      setCurrentStep('detail');
                    }
                  }}
                >
                  📍 电子设备操作现场 (声量超千万 · 紧急盯控)
                </Tag>
              </div>
              <div className="briefing-action-advice">
                <b>实战处置建议：</b>建议优先抓取事件详情发布权威通报防范谣言，派出所民警与网安部门同步跟进；持续监控黄色预警事件的次生发酵态势。
              </div>
            </div>
          </div>

          {/* Event Table Container */}
          <div className="view-card table-card">
            <Table
              dataSource={filteredEvents}
              columns={columns}
              rowKey="id"
              pagination={false}
              className="police-opinion-table"
              onRow={(record) => ({
                onClick: () => {
                  setSelectedEventId(record.id);
                  setCurrentStep('detail');
                  setActiveVideoVersionIndex(0);
                },
              })}
            />
            <div className="table-pagination-footer" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px' }}>
              <span className="pagination-total" style={{ color: '#666' }}>共 {filteredEvents.length} 条</span>
              <Pagination
                total={filteredEvents.length}
                pageSize={20}
                current={1}
                showSizeChanger
                locale={{
                  items_per_page: '条/页',
                }}
                onChange={() => {}}
              />
            </div>
          </div>
        </div>
      ) : (
        /* ================================================================ */
        /* 2. EVENT DETAILS VIEW (CONTROL - WEB POSTS)                      */
        /* ================================================================ */
        <div className="event-detail-view">
          {/* Navigation Path Header */}
          <div className="detail-breadcrumb-bar">
            <button className="breadcrumb-back-btn" onClick={() => {
              setSelectedEventId(null);
              setSelectedPosts([]);
              setActiveVideoVersionIndex(0);
            }}>
              <LeftOutlined /> 返回列表
            </button>
            <span className="breadcrumb-separator">/</span>
            <span className="breadcrumb-title">{currentEvent.title}</span>
            <span className={`risk-pill risk-inline-tag ${
              currentEvent.risk === '红色' ? 'risk-red' :
              currentEvent.risk === '橙色' ? 'risk-orange' :
              currentEvent.risk === '黄色' ? 'risk-yellow' : 'risk-blue'
            }`}>
              {currentEvent.risk}
            </span>
          </div>

          {/* Workflow Stepper: 公安网展示详情/处置/报告/复盘，互联网端展示详情/布控 */}
          <div className="detail-stepper-card">
            {(mode === 'ai-detect'
              ? [
                  { id: 'detail', title: '事件详情', desc: '智能发现与研判', icon: <FileTextOutlined /> },
                  { id: 'control', title: '布控', desc: '现场及网上布控', icon: <RadarChartOutlined /> },
                ]
              : [
                  { id: 'detail', title: '事件详情', desc: '上报与审批信息', icon: <FileTextOutlined /> },
                  { id: 'handle', title: '处置', desc: '网上及两群处置', icon: <SettingOutlined /> },
                  { id: 'report', title: '报告', desc: '形成阶段性报告', icon: <FileTextOutlined /> },
                  { id: 'review', title: '复盘', desc: '复盘评估总结', icon: <TrophyOutlined /> },
                ]
            ).map((step, idx, arr) => {
              const activeIndex = arr.findIndex(s => s.id === currentStep);
              let statusClass = '';
              if (idx === activeIndex) {
                statusClass = 'step-active';
              } else if (idx < activeIndex) {
                statusClass = 'step-completed';
              }
              const isLast = idx === arr.length - 1;
              return (
                <div 
                  key={step.id} 
                  className={`step-item ${statusClass} ${isLast ? 'step-last' : ''}`}
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setCurrentStep(step.id as any);
                    if (step.id === 'control') {
                      setCurrentDetailTab('warn');
                    }
                  }}
                >
                  <div className="step-indicator">
                    {React.cloneElement(step.icon, { className: 'step-icon' })}
                  </div>
                  <div className="step-info">
                    <div className="step-title">{step.title}</div>
                    <div className="step-desc">{step.desc}</div>
                  </div>
                  {!isLast && <div className="step-line" />}
                </div>
              );
            })}
          </div>

          {/* ================================================================ */}
          {/* STEP 1: EVENT DETAILS (事件详情大步 1:1 复刻)                    */}
          {/* ================================================================ */}
          {currentStep === 'detail' && (() => {
            const versions = currentEvent.videoVersions || [];
            const hasVideoData = versions.length > 0;
            const activeVersion = hasVideoData ? (versions[activeVideoVersionIndex] || versions[0]) : null;

            return (
              <div className="step-detail-content">
                {/* 手机App上报紫色通知条 */}
                <div className="opinion-source-banner">
                  <div className="source-banner-icon">
                    <PhoneOutlined />
                  </div>
                  <div className="source-banner-content">
                    <div className="source-banner-title">
                      <strong>
                        {currentEvent.videoStatus === 'no_video' ? '直建事件 (待补拍)' : 
                         currentEvent.videoStatus === 'dispatched' ? '指令下发中 (等待回传)' : '手机App上报'}
                      </strong>
                      <span className="source-banner-reporter">
                        {currentEvent.title === '清雅苑入口道路群众聚集' ? '河下派出所-唐子阳' : '指挥中心-直建指派'}
                      </span>
                    </div>
                    <div className="source-banner-location">
                      {currentEvent.title === '清雅苑入口道路群众聚集' ? '清雅苑入口旁道路' : currentEvent.area}
                    </div>
                  </div>
                  {currentEvent.videoStatus === 'dispatched' && (
                    <Button 
                      size="small" 
                      type="primary"
                      style={{ background: '#7c3aed', borderColor: '#7c3aed', marginLeft: 'auto' }}
                      onClick={() => handleSimulateReturn(currentEvent.id)}
                    >
                      ⚡ 模拟民警视频回传
                    </Button>
                  )}
                </div>

                {/* 两栏网格布局 */}
                <div className="detail-grid-layout">
                  {/* 左边栏 */}
                  <div className="detail-layout-left">
                    {/* 卡片1：事件基本信息 */}
                    <div className="detail-info-card card-container">
                      <div className="card-header">
                        <div className="card-header-left">
                          <FileTextOutlined className="header-icon" />
                          <span className="card-header-title">事件基本信息</span>
                        </div>
                        <Button icon={<EditOutlined />} size="small" className="action-outline-btn">编辑</Button>
                      </div>
                      <div className="info-grid-container">
                        {/* Row 1 */}
                        <div className="info-grid-item span-2">
                          <div className="info-grid-label">事件标题</div>
                          <div className="info-grid-value">{currentEvent.title}</div>
                        </div>
                        <div className="info-grid-item">
                          <div className="info-grid-label">舆情类型</div>
                          <div className="info-grid-value">{currentEvent.type}</div>
                        </div>
                        <div className="info-grid-item">
                          <div className="info-grid-label">责任属地</div>
                          <div className="info-grid-value">{currentEvent.area}</div>
                        </div>

                        {/* Row 2 */}
                        <div className="info-grid-item">
                          <div className="info-grid-label">风险等级</div>
                          <div className="info-grid-value">
                            <span className={`risk-pill risk-inline-tag ${
                              currentEvent.risk === '红色' ? 'risk-red' :
                              currentEvent.risk === '橙色' ? 'risk-orange' :
                              currentEvent.risk === '黄色' ? 'risk-yellow' : 'risk-blue'
                            }`}>
                              {currentEvent.risk}
                            </span>
                          </div>
                        </div>
                        <div className="info-grid-item">
                          <div className="info-grid-label">上报人</div>
                          <div className="info-grid-value">
                            {currentEvent.title === '清雅苑入口道路群众聚集' ? '河下派出所-唐子阳' : '系统直建-指派民警'}
                          </div>
                        </div>
                        <div className="info-grid-item span-2">
                          <div className="info-grid-label">上报时间</div>
                          <div className="info-grid-value">{currentEvent.time}</div>
                        </div>

                        {/* Row 3 */}
                        <div className="info-grid-item span-2">
                          <div className="info-grid-label">发生时间</div>
                          <div className="info-grid-value">{currentEvent.time}</div>
                        </div>
                        <div className="info-grid-item span-2">
                          <div className="info-grid-label">发生地址</div>
                          <div className="info-grid-value">
                            {currentEvent.title === '清雅苑入口道路群众聚集' ? '清雅苑入口旁道路' : currentEvent.area}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 卡片2：事件概述 */}
                    <div className="detail-info-card card-container">
                      <div className="card-header">
                        <div className="card-header-left">
                          <FileTextOutlined className="header-icon" />
                          <span className="card-header-title">事件概述</span>
                        </div>
                      </div>
                      <div className="event-description-text" style={{ padding: '16px', fontSize: '13.5px', lineHeight: '1.6', color: '#262626' }}>
                        {hasVideoData && activeVersion ? (
                          activeVersion.description
                        ) : (
                          currentEvent.title === '清雅苑入口道路群众聚集' 
                            ? '视频显示清雅苑建筑入口旁道路，路边聚集约十余名群众站立，部分人员手持手机；一辆黑色轿车沿道路正常行驶，经过人群及罩阁区域；现场人员面向车辆方向，未见肢体冲突，道路未受阻塞，整体秩序平稳。'
                            : `该事件处于指挥中心布控阶段，现场尚无视频及关键帧附件录入。目前已对责任属地 $[${currentEvent.area}] 下达现场补拍与实录核查指令，正在等待一线警力进行回传。`
                        )}
                      </div>
                    </div>

                    {/* 卡片3：现场视频与现场图片 */}
                    <div className="media-resources-row" style={{ display: 'flex', gap: '16px' }}>
                      {/* 现场视频 */}
                      <div className="media-card card-container" style={{ flex: 1 }}>
                        <div className="card-header" style={{ display: 'flex', alignItems: 'center' }}>
                          <div className="card-header-left" style={{ display: 'flex', alignItems: 'center' }}>
                            <PlayCircleOutlined className="header-icon" style={{ color: '#3366FF', marginRight: '6px' }} />
                            <span className="card-header-title">现场视频</span>
                          </div>
                          {/* Versions dropdown */}
                          {versions.length > 1 && (
                            <Select
                              size="small"
                              value={activeVideoVersionIndex}
                              onChange={setActiveVideoVersionIndex}
                              style={{ width: '130px', marginLeft: 'auto', marginRight: '8px' }}
                              options={versions.map((v, idx) => ({
                                value: idx,
                                label: idx === 0 ? `版本 ${versions.length - idx} (最新)` : `版本 ${versions.length - idx}`
                              }))}
                            />
                          )}
                          <span className={`media-filename-tag ${versions.length > 1 ? '' : 'ml-auto'}`} style={{ marginLeft: versions.length > 1 ? 0 : 'auto', fontSize: '11px', color: '#8c8c8c' }}>
                            {hasVideoData && activeVersion ? (
                              `${activeVersion.filename}  /  ${activeVersion.filesize}`
                            ) : (
                              '无视频附件'
                            )}
                          </span>
                        </div>
                        
                        <div className="video-player-wrapper" style={{ padding: '12px', display: 'flex', justifyContent: 'center' }}>
                          {hasVideoData && activeVersion ? (
                            <div className="simulated-video-player" style={{ 
                              position: 'relative', 
                              width: '100%', 
                              height: '235px', 
                              borderRadius: '4px', 
                              backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.15), rgba(0, 0, 0, 0.35)), url(${activeVersion.videoThumbnail})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                              backgroundColor: '#000',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'center',
                              alignItems: 'center'
                            }}>
                              <PlayCircleOutlined style={{ fontSize: '48px', color: '#fff', cursor: 'pointer', opacity: 0.9, transition: 'all 0.2s' }} className="video-play-btn" />
                              <div className="video-mock-controls" style={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                width: '100%',
                                background: 'rgba(0, 0, 0, 0.65)',
                                padding: '6px 12px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 10,
                                borderBottomLeftRadius: '4px',
                                borderBottomRightRadius: '4px'
                              }}>
                                <PlayCircleOutlined style={{ color: '#fff', fontSize: '12px' }} />
                                <span style={{ color: '#fff', fontSize: '10px' }}>00:00 / 00:15</span>
                                <div style={{ flex: 1, height: '3px', background: 'rgba(255,255,255,0.3)', borderRadius: '1.5px', position: 'relative' }}>
                                  <div style={{ width: '0%', height: '100%', background: '#3366FF', borderRadius: '1.5px' }} />
                                </div>
                                <span style={{ color: '#fff', fontSize: '10px' }}>高清 1080P</span>
                              </div>
                            </div>
                          ) : (
                            <div className="simulated-video-placeholder" style={{
                              width: '100%',
                              height: '235px',
                              borderRadius: '4px',
                              border: '1px dashed #d9d9d9',
                              background: '#fafafa',
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'center',
                              alignItems: 'center',
                              padding: '24px',
                              textAlign: 'center'
                            }}>
                              <span style={{ fontSize: '32px', marginBottom: '8px' }}>📷</span>
                              <h4 style={{ margin: 0, fontSize: '13.5px', fontWeight: 'bold', color: '#595959' }}>
                                {currentEvent.videoStatus === 'dispatched' ? '补拍指令执行中' : '缺发现场视频'}
                              </h4>
                              <p style={{ fontSize: '12px', color: '#8c8c8c', margin: '6px 0 16px 0', maxWidth: '280px', lineHeight: 1.5 }}>
                                {currentEvent.videoStatus === 'dispatched' 
                                  ? `补拍指令已成功下达至 [${currentEvent.dispatchedTo}]，截止时间: ${currentEvent.deadlineText}，正在等待民警回传现场视频。`
                                  : '该事件由指挥中心直接检索直建启动，尚未采集录入现场真实的视频图像与关键帧附件。'}
                              </p>
                              {currentEvent.videoStatus === 'dispatched' ? (
                                <Button 
                                  type="primary" 
                                  style={{ background: '#7c3aed', borderColor: '#7c3aed' }}
                                  onClick={() => handleSimulateReturn(currentEvent.id)}
                                >
                                  模拟民警回传视频
                                </Button>
                              ) : (
                                <Button 
                                  type="primary" 
                                  icon={<PlayCircleOutlined />} 
                                  onClick={() => handleOpenDispatchCapture(currentEvent.id)}
                                >
                                  下达现场补拍指令
                                </Button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* 现场图片 */}
                      <div className="media-card card-container" style={{ flex: 1 }}>
                        <div className="card-header">
                          <div className="card-header-left">
                            <CopyOutlined className="header-icon" style={{ color: '#3366FF' }} />
                            <span className="card-header-title">现场图片</span>
                          </div>
                          <span className="media-filename-tag" style={{ fontSize: '11px', color: '#8c8c8c' }}>
                            {hasVideoData && activeVersion ? `共 ${activeVersion.keyframes.length} 张` : '暂无图片'}
                          </span>
                        </div>
                        
                        {hasVideoData && activeVersion ? (
                          <div className="image-grid-wrapper" style={{ padding: '12px', display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: '115px 115px', gap: '8px' }}>
                            {activeVersion.keyframes.map((kf, index) => (
                              <div key={index} className="image-item-container" style={{ 
                                position: 'relative', 
                                borderRadius: '4px', 
                                overflow: 'hidden', 
                                backgroundColor: '#f5f5f5',
                                gridColumn: activeVersion.keyframes.length === 1 ? '1 / 3' : (index === 1 && activeVersion.keyframes.length === 3 ? '1 / 2' : 'auto'),
                                gridRow: activeVersion.keyframes.length === 1 ? '1 / 3' : 'auto'
                              }}>
                                <img 
                                  src={kf.thumbnail} 
                                  alt={kf.name} 
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                                />
                                <span className="img-seq-badge">{kf.seq}</span>
                                <span className="img-recognition-tag">{kf.name}</span>
                                <div className="img-filename-overlay" title={kf.hash}>{kf.hash}</div>
                              </div>
                            ))}
                            {activeVersion.keyframes.length < 3 && (
                              <div className="image-item-placeholder" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: '#fafafa', border: '1px dashed #d9d9d9', borderRadius: '4px' }}>
                                <span style={{ fontSize: '11px', color: '#bfbfbf' }}>分析提取完毕</span>
                                <span style={{ fontSize: '9px', color: '#d9d9d9' }}>LAN YING AI</span>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="image-grid-wrapper" style={{ padding: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '259px' }}>
                            <div style={{ textAlign: 'center', color: '#bfbfbf', padding: '20px' }}>
                              <CopyOutlined style={{ fontSize: '28px', marginBottom: '8px', color: '#d9d9d9' }} />
                              <div style={{ fontSize: '12px' }}>暂无关键帧图像</div>
                              <div style={{ fontSize: '10px', marginTop: '4px' }}>等待现场视频回传后 AI 自动提取解析</div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 右边栏 (AI解读报告) */}
                  <div className="detail-layout-right">
                    <div className="ai-report-card card-container">
                      <div className="card-header ai-report-header" style={{ borderBottom: '1px solid #f0f0f0', paddingBottom: '12px' }}>
                        <div className="card-header-left">
                          <span className="ai-report-icon-tag">AI</span>
                          <span className="card-header-title" style={{ marginLeft: '8px' }}>AI 视频解读报告</span>
                        </div>
                      </div>
                      
                      <div className="ai-report-scroll-body" style={{ padding: '16px', overflowY: 'auto', maxHeight: '550px' }}>
                        {hasVideoData && activeVersion ? (
                          <>
                            {/* 1. 场景描述 */}
                            <div className="ai-report-section" style={{ marginBottom: '16px' }}>
                              <h5 className="section-subtitle">场景描述</h5>
                              <p className="section-paragraph" style={{ margin: 0, fontSize: '12.5px', lineHeight: '1.6', color: '#595959' }}>
                                {activeVersion.aiReport.scene}
                              </p>
                            </div>

                            {/* 2. 风险评估 */}
                            <div className="ai-report-section risk-assessment-section" style={{ borderTop: '1px solid #f0f0f0', borderBottom: '1px solid #f0f0f0', padding: '12px 0', marginBottom: '16px' }}>
                              <h5 className="section-subtitle risk-title" style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#f5222d', fontWeight: 'bold' }}>风险评估</h5>
                              <div className="risk-content-list" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <div className="risk-item" style={{ fontSize: '12px', color: '#f5222d' }}>
                                  <span className="risk-label" style={{ fontWeight: 'bold' }}>事件性质：</span>
                                  <span className="risk-value">{activeVersion.aiReport.riskNature}</span>
                                </div>
                                <div className="risk-item" style={{ fontSize: '12px', color: '#f5222d' }}>
                                  <span className="risk-label" style={{ fontWeight: 'bold' }}>人群规模：</span>
                                  <span className="risk-value">{activeVersion.aiReport.riskScale}</span>
                                </div>
                                <div className="risk-item" style={{ fontSize: '12px', color: '#f5222d' }}>
                                  <span className="risk-label" style={{ fontWeight: 'bold' }}>升级风险：</span>
                                  <span className="risk-value">{currentEvent.risk === '红色' ? '高' : (currentEvent.risk === '橙色' ? '中' : '低')}</span>
                                </div>
                                <div className="risk-item" style={{ fontSize: '12px', color: '#f5222d', lineHeight: '1.5' }}>
                                  <span className="risk-label" style={{ fontWeight: 'bold' }}>判断依据：</span>
                                  <span className="risk-value">现场秩序相对平稳，民警已介入引导，暂无明显警民冲突或二次发酵表现。</span>
                                </div>
                              </div>
                            </div>

                            {/* 3. 关键观察 */}
                            <div className="ai-report-section">
                              <h5 className="section-subtitle" style={{ margin: '0 0 8px 0', fontSize: '12px', color: '#8c8c8c' }}>关键观察</h5>
                              <div className="observation-list" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {activeVersion.aiReport.observations.map((obs, oIdx) => (
                                  <div key={oIdx} className="observation-item" style={{ display: 'flex', gap: '8px' }}>
                                    <div className="obs-num-badge" style={{ 
                                      width: '16px', 
                                      height: '16px', 
                                      borderRadius: '50%', 
                                      background: '#f5222d', 
                                      color: '#fff', 
                                      fontSize: '10px', 
                                      display: 'flex', 
                                      alignItems: 'center', 
                                      justifyContent: 'center', 
                                      flexShrink: 0, 
                                      marginTop: '2px' 
                                    }}>
                                      {oIdx + 1}
                                    </div>
                                    <div className="obs-text" style={{ fontSize: '12px', color: '#595959', lineHeight: '1.5' }}>
                                      {obs}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </>
                        ) : (
                          <div style={{ padding: '40px 0', textAlign: 'center', color: '#bfbfbf' }}>
                            <RadarChartOutlined style={{ fontSize: '32px', color: '#d9d9d9', marginBottom: '12px' }} />
                            <div style={{ fontSize: '13px', fontWeight: 600 }}>暂无智能解读报告</div>
                            <p style={{ fontSize: '12px', color: '#8c8c8c', margin: '8px 0 0 0', lineHeight: 1.5 }}>
                              正在等待现场补拍视频上传。视频回传后，AI 理解引擎将对场景、人员行为、涉警标志及风险隐患等进行深度提取研判。
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ================================================================ */}
          {/* STEP 2: CONTROL & TAB CONTENT (布控大步渲染包裹)                  */}
          {/* ================================================================ */}
          {currentStep === 'control' && (
            <>
              {/* Tab Navigation Row */}
              <div className="detail-tab-row">
            <div className="detail-tabs">
              <div 
                className={`detail-tab ${currentDetailTab === 'warn' ? 'active' : ''}`}
                onClick={() => setCurrentDetailTab('warn')}
              >
                全网预警
              </div>
              <div 
                className={`detail-tab ${currentDetailTab === 'control' ? 'active' : ''}`}
                onClick={() => setCurrentDetailTab('control')}
              >
                现场防控
              </div>
              <div 
                className={`detail-tab ${currentDetailTab === 'person' ? 'active' : ''}`}
                onClick={() => setCurrentDetailTab('person')}
              >
                人员管控
              </div>
            </div>
            <div className="detail-tab-actions">
              <Button icon={<EditOutlined />} className="action-outline-btn">编辑</Button>
              <Button type="primary" icon={<RadarChartOutlined />} className="action-purple-btn">AI 报告</Button>
            </div>
          </div>

          {/* ==================== TAB 1: 全网预警 (线上帖文 1:1 复刻) ==================== */}
          {currentDetailTab === 'warn' && (
            <div className="warn-tab-content">
              {/* Event basic info green banner */}
              <div className="event-info-banner">
                <div className="banner-left">
                  <div className="green-arrow-down-icon">⬇</div>
                  <div className="banner-title-info">
                    <h3>{currentEvent.title}</h3>
                    <div className="banner-time-range">
                      <ClockCircleOutlined /> 2026-06-23 15:46:02 至 2026-06-24 15:46:02
                    </div>
                  </div>
                </div>
                <div className="banner-right">
                  <Button type="primary" className="action-solid-btn">生成专项分析报告</Button>
                  <div className="sentiment-check-group">
                    <button 
                      className={`sentiment-btn positive-btn ${sentimentFilter.positive ? 'checked' : ''}`}
                      onClick={() => setSentimentFilter({...sentimentFilter, positive: !sentimentFilter.positive})}
                    >
                      正面 {sentimentFilter.positive && <CheckOutlined className="check-icon" />}
                    </button>
                    <button 
                      className={`sentiment-btn neutral-btn ${sentimentFilter.neutral ? 'checked' : ''}`}
                      onClick={() => setSentimentFilter({...sentimentFilter, neutral: !sentimentFilter.neutral})}
                    >
                      中性 {sentimentFilter.neutral && <CheckOutlined className="check-icon" />}
                    </button>
                    <button 
                      className={`sentiment-btn negative-btn ${sentimentFilter.negative ? 'checked' : ''}`}
                      onClick={() => setSentimentFilter({...sentimentFilter, negative: !sentimentFilter.negative})}
                    >
                      负面 {sentimentFilter.negative && <CheckOutlined className="check-icon" />}
                    </button>
                  </div>
                  <div className="banner-icons-row">
                    <Tooltip title="排重合并"><Button icon={<CopyOutlined />} className="banner-square-btn" /></Tooltip>
                    <Tooltip title="导出数据"><Button icon={<DownloadOutlined />} className="banner-square-btn" /></Tooltip>
                    <Tooltip title="刷新数据"><Button icon={<RedoOutlined />} className="banner-square-btn" /></Tooltip>
                    <Tooltip title="深度搜索"><Button icon={<SearchOutlined />} className="banner-square-btn" /></Tooltip>
                  </div>
                </div>
              </div>

              {/* Sub-level Platform Tabs & Filters */}
              <div className="platform-filter-bar">
                <div className="platform-pills">
                  {[
                    { key: '全部', label: '全部', count: 418 },
                    { key: '微博', label: '微博', count: 30 },
                    { key: '抖音', label: '抖音', count: 219 },
                    { key: '今日头条', label: '今日头条', count: 25 },
                    { key: '小红书', label: '小红书', count: 29 },
                    { key: '其他短视频', label: '其他短视频', count: 4 },
                    { key: '微信', label: '微信', count: 45 },
                    { key: '新闻', label: '新闻', count: 57 },
                  ].map((p) => (
                    <button
                      key={p.key}
                      className={`platform-pill-btn ${activePlatform === p.key ? 'active' : ''}`}
                      onClick={() => setActivePlatform(p.key)}
                    >
                      {p.label} <span className="pill-count">({p.count})</span>
                    </button>
                  ))}
                </div>

                <div className="platform-dropdown-filters">
                  <Button className="filter-dropdown-btn">
                    筛选 <span className="filter-count"></span>
                  </Button>
                  <Select defaultValue="快速筛选" className="filter-select" style={{ width: 100 }} bordered={false} disabled />
                  <Select defaultValue="desc" className="filter-select" style={{ width: 120 }} bordered={false} options={[
                    { value: 'desc', label: '按时间-倒序' },
                    { value: 'asc', label: '按时间-正序' },
                  ]} />
                  <span className="status-label">处置状态:</span>
                  <Select defaultValue="全部" className="filter-select" style={{ width: 80 }} bordered={false} options={[
                    { value: '全部', label: '全部' },
                    { value: '未处置', label: '未处置' },
                    { value: '处置中', label: '处置中' },
                    { value: '已处置', label: '已处置' },
                  ]} />
                </div>
              </div>

              {/* Web Posts List Container */}
              <div className="web-posts-list">
                {mockPosts
                  .filter(post => activePlatform === '全部' || post.platform.includes(activePlatform))
                  .map((post) => {
                    const isSelected = selectedPosts.includes(post.id);
                    const isFrameExpanded = expandedFramePosts.includes(post.id);
                    const isContentExpanded = expandedContentPosts.includes(post.id);

                    return (
                      <UnifiedOpinionCard
                        key={post.id}
                        id={post.id}
                        seq={post.seq}
                        title={post.content.slice(0, 30) + '...'}
                        author={post.author}
                        authorAvatar={<span className="post-avatar-icon">{post.avatar}</span>}
                        postId={post.id}
                        heat={post.fans !== '--' ? `粉丝:${post.fans}` : undefined}
                        platform={post.platform}
                        time={post.time}
                        content={highlightKeywords(post.content) as any}
                        hideIndex={true}
                        selected={isSelected}
                        selectionSlot={
                          <Checkbox
                            checked={isSelected}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedPosts([...selectedPosts, post.id]);
                              } else {
                                setSelectedPosts(selectedPosts.filter((id) => id !== post.id));
                              }
                            }}
                            style={{ marginRight: 8 }}
                          />
                        }
                        mediaPreview={
                          post.hasVideo && post.videoThumbnail ? (
                            <div className="post-media-preview video-preview" style={{ marginTop: 0 }}>
                              <img src={post.videoThumbnail} alt="video thumbnail" />
                              <div className="media-play-overlay">
                                <PlayCircleOutlined />
                              </div>
                            </div>
                          ) : post.hasImage && post.imageThumbnail ? (
                            <div className="post-media-preview image-preview" style={{ marginTop: 0 }}>
                              <img src={post.imageThumbnail} alt="image thumbnail" />
                            </div>
                          ) : null
                        }
                        processSlot={post.frameRecognition ? (
                          <div style={{ margin: '6px 0 0 0' }}>
                            <Tooltip
                              title={
                                <div style={{ maxWidth: 360, padding: '4px' }}>
                                  <div style={{ fontWeight: 600, color: '#93c5fd', marginBottom: 4 }}>📷 AI图文/关键帧 OCR 提取详情：</div>
                                  <div style={{ fontSize: 12, lineHeight: 1.5, color: '#f8fafc' }}>{post.frameRecognition}</div>
                                </div>
                              }
                              placement="topLeft"
                            >
                              <span 
                                style={{ 
                                  display: 'inline-flex', 
                                  alignItems: 'center', 
                                  gap: 4, 
                                  background: '#eff6ff', 
                                  color: '#1d4ed8', 
                                  border: '1px solid #bfdbfe',
                                  borderRadius: 4, 
                                  padding: '2px 8px', 
                                  fontSize: 11,
                                  cursor: 'pointer' 
                                }}
                              >
                                📷 AI图文已研判 <span style={{ textDecoration: 'underline', color: '#2563eb' }}>查看OCR</span>
                              </span>
                            </Tooltip>
                          </div>
                        ) : null}
                        footerBadges={
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <span style={{ color: '#64748b', fontSize: 12 }}>相似线索 {post.simCount} 条</span>
                            <Tag color={post.platform.includes('微博') ? 'orange' : (post.platform.includes('抖音') ? 'magenta' : 'blue')} style={{ margin: 0, fontSize: 11 }}>
                              {post.platform}
                            </Tag>
                          </div>
                        }
                        actions={
                          <div className="post-actions-links" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Button type="link" size="small" style={{ padding: 0, color: '#2563eb', fontWeight: 500 }} onClick={() => message.success('已加入现场研判清单')}>
                              加入研判
                            </Button>
                            <Button type="link" size="small" style={{ padding: 0, color: '#d97706', fontWeight: 500 }} onClick={() => message.warning('已向网格民警下发核处指令')}>
                              下发核处
                            </Button>
                            <Button type="link" size="small" style={{ padding: 0, color: '#7c3aed' }} onClick={() => message.info('已加入专报编发池')}>
                              加入专报
                            </Button>
                            <Tooltip title="查看原文 / 复制链接 / 屏蔽该账号">
                              <Button type="text" size="small" icon={<EllipsisOutlined />} style={{ color: '#94a3b8' }} />
                            </Tooltip>
                          </div>
                        }
                      />
                    );
                  })}
              </div>

              {/* Bottom Pagination & Selection Bar */}
              <div className="web-posts-footer-bar">
                <div className="footer-left-selection">
                  <Checkbox
                    checked={selectedPosts.length === mockPosts.length}
                    indeterminate={selectedPosts.length > 0 && selectedPosts.length < mockPosts.length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedPosts(mockPosts.map((p) => p.id));
                      } else {
                        setSelectedPosts([]);
                      }
                    }}
                  >
                    全选
                  </Checkbox>
                  {selectedPosts.length > 0 && (
                    <span className="selected-badge-count">
                      已选择 <strong>{selectedPosts.length}</strong> 条帖文
                      <Button size="small" type="primary" style={{ marginLeft: '12px' }} onClick={() => message.success(`批量处置已启动 (${selectedPosts.length}条)`)}>
                        批量处置
                      </Button>
                      <Button
                        size="small"
                        type="primary"
                        style={{ marginLeft: '8px', backgroundColor: '#7c3aed', borderColor: '#7c3aed' }}
                        onClick={() => setBatchPubOpen(true)}
                      >
                        批量添加到刊物
                      </Button>
                      <AddToPublicationModal
                        open={batchPubOpen}
                        onCancel={() => setBatchPubOpen(false)}
                        onSuccess={() => setSelectedPosts([])}
                        posts={selectedPosts.map(id => {
                          const post = mockPosts.find(p => p.id === id);
                          return {
                            id: id,
                            title: post ? post.content.slice(0, 30) + '...' : '舆情帖文',
                            content: post ? post.content : '',
                            platform: post ? post.platform : '',
                            author: post ? post.author : '',
                          };
                        })}
                      />
                    </span>
                  )}
                </div>
                <div className="footer-right-pagination">
                  <Pagination
                    total={mockPosts.length}
                    pageSize={20}
                    current={1}
                    showSizeChanger
                    locale={{
                      items_per_page: '20条/页',
                    }}
                  />
                  <div className="page-jump-input-wrapper">
                    <span>前往</span>
                    <input type="text" defaultValue="1" className="pagination-jump-textbox" />
                    <span>页</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentDetailTab === 'control' && (
            <div className="field-control-instructions-view" style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
              {/* Header Row */}
              <div className="control-header-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: '15px', fontWeight: 'bold', color: '#262626', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileTextOutlined style={{ color: '#1890ff' }} />
                    区县指挥中心指令
                  </h4>
                  <div style={{ fontSize: '12px', color: '#8c8c8c', marginTop: '2px' }}>
                    共 {eventInstructions.filter(inst => inst.eventId === selectedEventId).length} 条指令
                  </div>
                </div>
                <Button 
                  type="primary"
                  icon={<span>+ </span>}
                  style={{ background: '#5950ec', borderColor: '#5950ec', color: '#fff' }}
                  onClick={() => {
                    setDispatchTemplateId('');
                    setDispatchRequest('');
                    setDispatchListText('');
                    setDispatchReceiver('cs03区县');
                    setDispatchModalOpen(true);
                  }}
                >
                  新建指令
                </Button>
              </div>

              {/* Instructions List */}
              <div className="instructions-list-container" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {eventInstructions.filter(inst => inst.eventId === selectedEventId).length === 0 ? (
                  <div className="view-card premium-placeholder-view" style={{ minHeight: '260px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="placeholder-icon">📋</div>
                    <h3>当前事件暂无下达现场指令</h3>
                    <p>您可以点击右上角的“新建指令”按钮，从指令模板库中选择并下达第一条现场处置指令。</p>
                  </div>
                ) : (
                  eventInstructions
                    .filter(inst => inst.eventId === selectedEventId)
                    .map((inst) => (
                      <div 
                        key={inst.id} 
                        className="instruction-dispatch-card" 
                        style={{
                          border: '1px solid #e8e8e8',
                          borderRadius: '8px',
                          backgroundColor: '#fff',
                          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
                          overflow: 'hidden'
                        }}
                      >
                        {/* Card Header (Click to toggle collapse) */}
                        <div 
                          className="card-header-toggle"
                          style={{
                            padding: '16px 20px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            cursor: 'pointer',
                            borderBottom: inst.isExpanded ? '1px solid #f0f0f0' : 'none',
                            backgroundColor: '#fafafa'
                          }}
                          onClick={() => {
                            setEventInstructions(prev => prev.map(i => 
                              i.id === inst.id ? { ...i, isExpanded: !i.isExpanded } : i
                            ));
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            {/* Blue document icon */}
                            <div style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '32px',
                              height: '32px',
                              borderRadius: '4px',
                              background: '#e6f7ff',
                              border: '1px solid #bae7ff',
                              color: '#1890ff'
                            }}>
                              <FileTextOutlined style={{ fontSize: '16px' }} />
                            </div>
                            <div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#262626' }}>{inst.name}</span>
                                <span style={{
                                  fontSize: '11px',
                                  color: inst.status === '已反馈' ? '#52c41a' : '#faad14',
                                  background: inst.status === '已反馈' ? '#f6ffed' : '#fffbe6',
                                  border: inst.status === '已反馈' ? '1px solid #b7eb8f' : '1px solid #ffe58f',
                                  padding: '1px 6px',
                                  borderRadius: '2px'
                                }}>
                                  {inst.status}
                                </span>
                              </div>
                              <div style={{ fontSize: '12px', color: '#8c8c8c', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <span>🕒 {inst.time}</span>
                                <span>👤 {inst.sender}</span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Toggle Arrow */}
                          <div style={{ fontSize: '14px', color: '#8c8c8c' }}>
                            {inst.isExpanded ? '▲' : '▼'}
                          </div>
                        </div>

                        {/* Card Body */}
                        {inst.isExpanded && (
                          <div className="card-body-content" style={{ padding: '20px' }}>
                            {/* 1. 指令要求 (Blue box) */}
                            <div style={{ marginBottom: '16px' }}>
                              <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#595959', marginBottom: '8px' }}>指令要求</div>
                              <div style={{
                                background: '#f0f5ff',
                                border: '1px solid #adc6ff',
                                borderRadius: '4px',
                                padding: '12px 16px',
                                fontSize: '13px',
                                color: '#1d39c4',
                                lineHeight: '1.6'
                              }}>
                                {inst.request}
                              </div>
                            </div>

                            {/* 2. 签收时间 */}
                            <div style={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center',
                              fontSize: '13px', 
                              color: '#595959', 
                              marginBottom: '16px',
                              borderBottom: '1px solid #f0f0f0',
                              paddingBottom: '12px'
                            }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span style={{ color: '#faad14' }}>🕒</span>
                                <span>
                                  签收时间：{inst.signTime ? inst.signTime : '区县尚未签收'}
                                </span>
                              </div>
                              {inst.status === '待签收' && (
                                <Button 
                                  size="small" 
                                  type="link" 
                                  style={{ color: '#1890ff', padding: 0 }}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleManualFeedbackSimulate(inst.id);
                                  }}
                                >
                                  [ 点击模拟签收与反馈 ]
                                </Button>
                              )}
                            </div>

                            {/* 3. 指令清单 */}
                            <div style={{ marginBottom: '20px' }}>
                              <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#595959', marginBottom: '10px' }}>指令清单</div>
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                {inst.list.map((item: any, idx: number) => (
                                  <div 
                                    key={idx} 
                                    style={{
                                      background: '#f5f5f5',
                                      border: '1px solid #e8e8e8',
                                      borderRadius: '4px',
                                      padding: '10px 16px',
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'space-between',
                                      fontSize: '13px'
                                    }}
                                  >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                      <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#bfbfbf' }} />
                                      <span style={{ color: '#262626' }}>{item.name}</span>
                                    </div>
                                    <div style={{ color: '#8c8c8c' }}>{item.dept}</div>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* 4. 反馈记录 (Green box) */}
                            {inst.feedbackText && (
                              <div>
                                <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#595959', marginBottom: '8px' }}>反馈记录</div>
                                <div style={{
                                  background: '#f6ffed',
                                  border: '1px solid #b7eb8f',
                                  borderRadius: '4px',
                                  padding: '16px'
                                }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#52c41a', marginBottom: '8px', fontWeight: 600 }}>
                                    <span>{inst.feedbackSender}</span>
                                    <span>{inst.feedbackTime}</span>
                                  </div>
                                  <div style={{ fontSize: '13px', color: '#272727', lineHeight: 1.5 }}>
                                    {inst.feedbackText}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))
                )}
              </div>

              {/* Footer text */}
              <div className="control-footer" style={{ textAlign: 'center', padding: '16px 0', color: '#bfbfbf', fontSize: '12px' }}>
                到底部了
              </div>
            </div>
          )}

          {/* ==================== TAB 3: 人员管控 ==================== */}
          {currentDetailTab === 'person' && (
            <div className="view-card person-control-panel" style={{ padding: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#1e293b' }}>
                    涉案/涉事重点人员与网络传播节点管控
                  </h3>
                  <p style={{ margin: '4px 0 0 0', fontSize: 12, color: '#64748b' }}>
                    对线下聚集维权带头人、现场围观重点拍摄者及线上高热传播账号实施精准建档与全流程劝导
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => message.info('支持快速录入涉稳重点人员')}>
                    添加布控人员
                  </Button>
                </div>
              </div>

              {/* Person Cards Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 16 }}>
                {[
                  {
                    name: '张某某 (商户代表)',
                    role: '带头维权商户',
                    roleColor: 'red',
                    idCard: '3208************28',
                    phone: '138****6621',
                    status: '现场正在沟通中',
                    statusTag: 'processing',
                    notes: '清雅苑商厦一层服装店店主，系本次退租退押维权主要召集人之一，目前在社区调解室与物业协商，情绪可控。',
                  },
                  {
                    name: '淮城飞毛腿_实拍 (抖音)',
                    role: '短视频传播节点',
                    roleColor: 'orange',
                    idCard: '账号ID: dy_huaian_998',
                    phone: '粉丝: 1.2w · 播放破万',
                    status: '网安已开展线上警示',
                    statusTag: 'warning',
                    notes: '现场拍摄并上传推搡聚集视频，引来同城近千条评论。网安已联系作者，提醒客观陈述事实，不传谣不信谣。',
                  },
                  {
                    name: '王某 (物业项目经理)',
                    role: '商厦管理方负责人',
                    roleColor: 'blue',
                    idCard: '3208************55',
                    phone: '139****1809',
                    status: '已承诺出具退费方案',
                    statusTag: 'success',
                    notes: '代表商厦管理方出面接待商户，在街道与河下派出所见证下，已同意在今日18点前出具分期退还保证金方案。',
                  },
                  {
                    name: '唐子阳 (河下所民警)',
                    role: '现场维稳处置警力',
                    roleColor: 'cyan',
                    idCard: '警号: 028914',
                    phone: '河下派出所值班二中队',
                    status: '正在现场疏导交通',
                    statusTag: 'success',
                    notes: '带队民警，到达现场45分钟，已引导非涉事车辆绕行，疏导围观群众，维持路口畅通，无暴力冲突。',
                  },
                ].map((person, pIdx) => (
                  <div 
                    key={pIdx}
                    style={{
                      background: '#ffffff',
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                      padding: 16,
                      boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: 12
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 16, fontWeight: 600, color: '#1e293b' }}>{person.name}</span>
                          <Tag color={person.roleColor} style={{ margin: 0, fontSize: 11 }}>{person.role}</Tag>
                        </div>
                        <Tag color={person.statusTag} style={{ margin: 0 }}>{person.status}</Tag>
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b', display: 'flex', flexDirection: 'column', gap: 4, background: '#f8fafc', padding: '8px 10px', borderRadius: 4 }}>
                        <div>身份/账号：<span style={{ color: '#334155', fontFamily: 'monospace' }}>{person.idCard}</span></div>
                        <div>联系方式：<span style={{ color: '#334155' }}>{person.phone}</span></div>
                      </div>
                      <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.5, marginTop: 8 }}>
                        {person.notes}
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, borderTop: '1px solid #f1f5f9', paddingTop: 8 }}>
                      <Button size="small" type="link" style={{ padding: 0, fontSize: 12 }} onClick={() => message.info(`已调阅 [${person.name}] 关联档案`)}>
                        调阅档案
                      </Button>
                      <Button size="small" type="link" style={{ padding: 0, fontSize: 12, color: '#d97706' }} onClick={() => message.success(`已下发针对 [${person.name}] 的专项劝阻指令`)}>
                        下达指派
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          </>)}

          {/* ================================================================ */}
          {/* STEP 3: DISPOSAL (处置大步：网上处置 + 两群处置流转，不左右分栏)  */}
          {/* ================================================================ */}
          {currentStep === 'handle' && (
            <div className="disposal-step-container">
              {/* Top Overview Cards Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                {/* Online Disposal Metric Card */}
                <div 
                  className="view-card"
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    padding: '16px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 6, background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <SettingOutlined style={{ fontSize: 16 }} />
                      </div>
                      <div>
                        <span style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>网上处置进展</span>
                        <div style={{ fontSize: 12, color: '#64748b' }}>全网敏感帖文查删限流与官方权威发布</div>
                      </div>
                    </div>
                    <Tag color="processing">共 4 条 · 完成率 75%</Tag>
                  </div>
                  <Progress percent={75} strokeColor="#2563eb" showInfo={false} size="small" />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748b' }}>
                    <span>已完成处置: <strong style={{ color: '#10b981' }}>3</strong> 条</span>
                    <span>正在处置中: <strong style={{ color: '#f59e0b' }}>1</strong> 条</span>
                    <span>综合管控时效: <strong style={{ color: '#0f172a' }}>25 分钟</strong></span>
                  </div>
                </div>

                {/* Group Disposal Metric Card */}
                <div 
                  className="view-card"
                  style={{
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 8,
                    padding: '16px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ width: 32, height: 32, borderRadius: 6, background: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <TeamOutlined style={{ fontSize: 16 }} />
                      </div>
                      <div>
                        <span style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>两群处置进展</span>
                        <div style={{ fontSize: 12, color: '#64748b' }}>属地微信群/QQ群等基层群防群治宣防化解</div>
                      </div>
                    </div>
                    <Tag color="success">共 3 个群 · 稳控率 100%</Tag>
                  </div>
                  <Progress percent={100} strokeColor="#16a34a" showInfo={false} size="small" />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748b' }}>
                    <span>已对接宣防: <strong style={{ color: '#16a34a' }}>3</strong> 个群</span>
                    <span>覆盖重点涉事人群: <strong style={{ color: '#0f172a' }}>998</strong> 人</span>
                    <span>次生群内冲突: <strong style={{ color: '#10b981' }}>0</strong> 起</span>
                  </div>
                </div>
              </div>

              {/* Sequential Tabs: 网上处置 / 两群处置 (不左右分栏) */}
              <div className="view-card" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottom: '1px solid #f1f5f9', paddingBottom: 12 }}>
                  <div style={{ display: 'flex', gap: 12 }}>
                    <button
                      className={`platform-pill-btn ${disposalTab === 'online' ? 'active' : ''}`}
                      onClick={() => setDisposalTab('online')}
                      style={{ fontSize: 14, padding: '6px 16px' }}
                    >
                      🌐 网上处置 (4)
                    </button>
                    <button
                      className={`platform-pill-btn ${disposalTab === 'group' ? 'active' : ''}`}
                      onClick={() => setDisposalTab('group')}
                      style={{ fontSize: 14, padding: '6px 16px' }}
                    >
                      💬 两群处置 (3)
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <Button 
                      type="primary" 
                      icon={<PlusOutlined />}
                      onClick={() => message.info('支持新建协查处置单')}
                    >
                      {disposalTab === 'online' ? '新建网上处置单' : '纳管新群组'}
                    </Button>
                  </div>
                </div>

                {/* SubTab 1: 网上处置列表 */}
                {disposalTab === 'online' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[
                      {
                        id: 'disp-1',
                        title: '抖音涉嫌夸大视频《清雅苑商厦封路强拆现场实况》',
                        platform: '抖音app',
                        account: '淮城飞毛腿_实拍',
                        publishTime: '2026-07-16 17:10:35',
                        status: '已实施流量压制与创作者警示',
                        statusTag: 'success',
                        disposalTime: '2026-07-16 17:20:10',
                        officer: '网安支队 · 宋清霖',
                        aiAdvice: '视频含有“封路、强拆”误导性标题，播放量突破1万，极易被省外自媒体剪辑利用。',
                        actionText: '网安已通知平台执行限流保护，同时民警电话联系发布者唐某，要求如实客观陈述。',
                      },
                      {
                        id: 'disp-2',
                        title: '微博同城话题 #淮安身边事# 清雅苑退租纠纷讨论帖',
                        platform: '微博',
                        account: '淮安身边观察员',
                        publishTime: '2026-07-16 16:55:10',
                        status: '已联系博主追加官方事实说明',
                        statusTag: 'processing',
                        disposalTime: '2026-07-16 17:28:40',
                        officer: '清江浦网安大队 · 李晨',
                        aiAdvice: '博主为同城资讯大V（粉丝4.8万），情绪中立，但评论区出现部分极端抵制物业言论。',
                        actionText: '已在评论区置顶发布河下派出所现场调解事实进展，博主已积极配合澄清。',
                      },
                      {
                        id: 'disp-3',
                        title: '今日头条网媒《淮安区清雅苑商厦商户退租纠纷追踪》',
                        platform: '今日头条',
                        account: '头条本地快报',
                        publishTime: '2026-07-16 17:25:00',
                        status: '已完成官方新闻通稿置换',
                        statusTag: 'success',
                        disposalTime: '2026-07-16 17:35:15',
                        officer: '区委宣传部 & 网安 · 联络岗',
                        aiAdvice: '媒体稿件要素完整，建议采用官方调解正面通稿进行首发引导。',
                        actionText: '已同步推送《淮安警方规范处置清雅苑商厦商户诉求，现场秩序正常》权威通报。',
                      },
                      {
                        id: 'disp-4',
                        title: '快手账号搬运视频《淮安商厦出事了！大批商户抗议》',
                        platform: '快手',
                        account: '同城风向标',
                        publishTime: '2026-07-16 17:42:00',
                        status: '正在联动平台下架违规切片',
                        statusTag: 'warning',
                        disposalTime: '2026-07-16 17:45:00',
                        officer: '网安支队 · 值班席',
                        aiAdvice: '存在断章取义与恶意煽动吸粉倾向，评论区出现过激谩骂。',
                        actionText: '已向快手警务通道提交紧急侵权下架申请函，预计15分钟内完成全网拦截。',
                      },
                    ].map((disp, dIdx) => (
                      <div 
                        key={dIdx}
                        style={{
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: 8,
                          padding: '16px 20px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 10
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <Tag color="blue">{disp.platform}</Tag>
                            <span style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{disp.title}</span>
                          </div>
                          <Tag color={disp.statusTag}>{disp.status}</Tag>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12, color: '#64748b' }}>
                          <span>发布账号: <strong style={{ color: '#334155' }}>{disp.account}</strong></span>
                          <span>发布时间: {disp.publishTime}</span>
                          <span>承办民警: <strong style={{ color: '#2563eb' }}>{disp.officer}</strong></span>
                          <span>处置时间: {disp.disposalTime}</span>
                        </div>

                        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 6, padding: '10px 14px', fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <div><b style={{ color: '#475569' }}>💡 AI 研判建议：</b><span style={{ color: '#64748b' }}>{disp.aiAdvice}</span></div>
                          <div><b style={{ color: '#2563eb' }}>🛡️ 处置执行回执：</b><span style={{ color: '#0f172a' }}>{disp.actionText}</span></div>
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid #f1f5f9', paddingTop: 8 }}>
                          <Button 
                            size="small" 
                            type="primary" 
                            ghost
                            onClick={() => {
                              setSelectedDisposalItem(disp);
                              setDisposalDrawerOpen(true);
                            }}
                          >
                            查看处置详情流水
                          </Button>
                          <Button size="small" onClick={() => message.success('已向承办民警发送催办提示')}>
                            追加督办
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* SubTab 2: 两群处置列表 */}
                {disposalTab === 'group' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {[
                      {
                        name: '清雅苑业主退租沟通群',
                        type: '微信群 (498人)',
                        status: '已对接稳控',
                        statusTag: 'success',
                        officer: '河下派出所 · 社区民警李文培',
                        risk: '关注',
                        lastMsg: '李警官已在群内通报今日下午调解方案进展，商户代表已表态愿意依法协商，群内秩序平稳。',
                        time: '17:35',
                      },
                      {
                        name: '淮安本地商户同盟互助群',
                        type: '微信群 (320人)',
                        status: '已发布警示',
                        statusTag: 'processing',
                        officer: '清江浦公安网格警长',
                        risk: '平稳',
                        lastMsg: '已发布《网络不是法外之地》防谣提示，辟谣“清雅苑发生警民肢体冲突”不实言论，群主已配合置顶。',
                        time: '17:20',
                      },
                      {
                        name: '淮安同城跑腿骑手交流群',
                        type: 'QQ群 (180人)',
                        status: '已化解禁言',
                        statusTag: 'success',
                        officer: '网安支队 · 联络员',
                        risk: '安全',
                        lastMsg: '有骑手曾转发现场短视频，管理人员已联系群主撤回无关不实评论，路口交通畅通无阻。',
                        time: '17:05',
                      },
                    ].map((group, gIdx) => (
                      <div 
                        key={gIdx}
                        style={{
                          background: '#f8fafc',
                          border: '1px solid #e2e8f0',
                          borderRadius: 8,
                          padding: '16px 20px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 10
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 16 }}>💬</span>
                            <span style={{ fontSize: 14, fontWeight: 600, color: '#1e293b' }}>{group.name}</span>
                            <Tag color="cyan">{group.type}</Tag>
                          </div>
                          <Tag color={group.statusTag}>{group.status}</Tag>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12, color: '#64748b' }}>
                          <span>驻群/联络民警: <strong style={{ color: '#2563eb' }}>{group.officer}</strong></span>
                          <span>群内风险评级: <Tag color="green" style={{ margin: 0 }}>{group.risk}</Tag></span>
                          <span>最近反馈: {group.time}</span>
                        </div>

                        <div style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 6, padding: '10px 14px', fontSize: 12, color: '#334155', lineHeight: 1.5 }}>
                          <b>📢 宣防动态：</b>{group.lastMsg}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid #f1f5f9', paddingTop: 8 }}>
                          <Button size="small" type="primary" ghost onClick={() => message.success(`已向 [${group.name}] 发送最新权威宣防模板`)}>
                            一键推送宣防提示
                          </Button>
                          <Button size="small" onClick={() => message.info(`已调阅 [${group.name}] 发言监测记录`)}>
                            查看群监测流水
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 处置详情右侧抽屉 Drawer */}
              <Drawer
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <SettingOutlined style={{ color: '#2563eb' }} />
                    <span>警舆同处 · 处置全生命周期详情流水</span>
                  </div>
                }
                placement="right"
                width={500}
                open={disposalDrawerOpen}
                onClose={() => setDisposalDrawerOpen(false)}
                footer={
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                    <Button onClick={() => setDisposalDrawerOpen(false)}>关闭</Button>
                    <Button type="primary" onClick={() => message.success('已下达新一轮线上线下协同管控指令')}>
                      下达协同指令
                    </Button>
                  </div>
                }
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                  {selectedDisposalItem && (
                    <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', marginBottom: 4 }}>
                        {selectedDisposalItem.title}
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>
                        平台: {selectedDisposalItem.platform} · 发布账号: {selectedDisposalItem.account}
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 style={{ margin: '0 0 12px 0', fontSize: 13, fontWeight: 600, color: '#334155' }}>
                      协同处置流转时间轴
                    </h4>
                    <Timeline
                      items={[
                        {
                          color: 'blue',
                          children: (
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 600, color: '#1e293b' }}>
                                16:40:38 · 基层接警与音视频回传
                              </div>
                              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                                河下派出所唐子阳到达清雅苑入口道路现场，App 上传现场实录视频并提交处置备案。
                              </div>
                            </div>
                          ),
                        },
                        {
                          color: 'blue',
                          children: (
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 600, color: '#1e293b' }}>
                                16:48:15 · 情指审批立案与网安布控触发
                              </div>
                              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                                指挥中心完成警情要素审批，前置通过指令单向摆渡至互联网端网安部门，全网爬虫启动。
                              </div>
                            </div>
                          ),
                        },
                        {
                          color: 'green',
                          children: (
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 600, color: '#10b981' }}>
                                17:15:20 · 网安执行流量压制与创作者沟通
                              </div>
                              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                                支队民警宋清霖发现抖音首发视频存在夸大词汇，已协调平台降权限流，并警示发布者。
                              </div>
                            </div>
                          ),
                        },
                        {
                          color: 'green',
                          children: (
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 600, color: '#10b981' }}>
                                17:35:00 · 社区两群宣防发布与舆情稳控
                              </div>
                              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                                社区民警李文培在清雅苑业主退租沟通群发布调解进展，商户代表态度转和，现场人群疏散。
                              </div>
                            </div>
                          ),
                        },
                        {
                          color: 'gray',
                          children: (
                            <div>
                              <div style={{ fontSize: 12, fontWeight: 600, color: '#64748b' }}>
                                17:55:00 · 双方达成退还协议，结案评估启动
                              </div>
                              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
                                商厦物业同意于18:00前出具保证金分期退还承诺，现场交通完全恢复，转入阶段性报告呈报。
                              </div>
                            </div>
                          ),
                        },
                      ]}
                    />
                  </div>
                </div>
              </Drawer>
            </div>
          )}

          {/* ================================================================ */}
          {/* STEP 4: REPORT (报告大步：真实警舆同处专报呈批在线生成器)        */}
          {/* ================================================================ */}
          {currentStep === 'report' && (
            <div className="view-card report-step-container" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #e2e8f0', paddingBottom: 16, marginBottom: 20 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#1e293b' }}>
                      《警舆同处专报 · 清雅苑商厦涉警聚集纠纷第 01 期》
                    </h3>
                    <Tag color="red">呈批稿</Tag>
                  </div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#64748b', marginTop: 6 }}>
                    <span>编报部门：淮安市公安局网安支队 & 情指中心</span>
                    <span>签发人：宋清霖</span>
                    <span>生成时间：2026-07-16 18:00</span>
                    <span>密级：内部参考</span>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button icon={<DownloadOutlined />} onClick={() => message.success('专报 PDF 呈批公文正在下载')}>
                    导出 PDF 呈批件
                  </Button>
                  <Button type="primary" icon={<CheckOutlined />} onClick={() => message.success('已一键上报指挥中心值班长审签！')}>
                    提交审签呈报
                  </Button>
                </div>
              </div>

              {/* Report Body Sections */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 960, margin: '0 auto' }}>
                {/* 1. 警情基本概况 */}
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 16 }}>
                  <h4 style={{ margin: '0 0 10px 0', fontSize: 14, fontWeight: 600, color: '#0f172a', borderLeft: '3px solid #2563eb', paddingLeft: 8 }}>
                    一、突发警情与事发概况
                  </h4>
                  <p style={{ fontSize: 13, color: '#334155', lineHeight: 1.6, margin: 0 }}>
                    2026年7月16日16时40分许，河下派出所接报称淮安区标有“清雅苑”字样的商厦建筑主入口旁道路，有十余名退租商户聚集理论押金退还事宜。出警民警唐子阳携带音视频执法仪到达现场，经查现场聚集群众约15人，情绪基本可控，未发生封堵要道或肢体冲突，属地民警迅速开展秩序维稳与双方法律释明。
                  </p>
                </div>

                {/* 2. 线上舆情演变与声量走势 */}
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 16 }}>
                  <h4 style={{ margin: '0 0 10px 0', fontSize: 14, fontWeight: 600, color: '#0f172a', borderLeft: '3px solid #2563eb', paddingLeft: 8 }}>
                    二、全网舆情态势与走势研判
                  </h4>
                  <p style={{ fontSize: 13, color: '#334155', lineHeight: 1.6, margin: '0 0 12px 0' }}>
                    截至7月16日18时整，全网相关信息累计传播 1.25 万次，首发于微博同城话题，随后被抖音跑腿账号以“商厦封路”夸大标题发布短视频引发局部扩散。网安支队启动应急布控后，视频平台已实施精准流量压制，当前声量呈断崖式平稳回落（较峰值下降 78%），未演化为全国性涉警敏感热搜。
                  </p>
                  <div style={{ display: 'flex', gap: 20, background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 6, padding: '12px 16px' }}>
                    <div>全网监测声量：<b style={{ color: '#2563eb' }}>12.5k</b></div>
                    <div>主发平台：<b style={{ color: '#334155' }}>微博 (30%) · 抖音 (55%) · 今日头条 (15%)</b></div>
                    <div>正面与中立情绪占比：<b style={{ color: '#16a34a' }}>88.6%</b></div>
                  </div>
                </div>

                {/* 3. 线上线下协同处置战果 */}
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 16 }}>
                  <h4 style={{ margin: '0 0 10px 0', fontSize: 14, fontWeight: 600, color: '#0f172a', borderLeft: '3px solid #2563eb', paddingLeft: 8 }}>
                    三、线上线下同处战果成效
                  </h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: '#334155', lineHeight: 1.6 }}>
                    <div><b>1. 现场处置：</b>属地民警持续在场疏导，引导商户代表张某某等3人前往街道司法调解室，路口通行始终保持畅通。</div>
                    <div><b>2. 网上处置：</b>网安对抖音违规夸大视频下达流量管控，电话警示发布者；在微博同城话题置顶发布事实进展通报。</div>
                    <div><b>3. 两群引导：</b>社区民警驻群在“清雅苑业主退租沟通群 (498人)”发布官方正面答复，杜绝涉警非理性臆测。</div>
                  </div>
                </div>

                {/* 4. 下步工作建议 */}
                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: 16 }}>
                  <h4 style={{ margin: '0 0 8px 0', fontSize: 14, fontWeight: 600, color: '#1e3a8a' }}>
                    四、下步风险防范建议
                  </h4>
                  <p style={{ fontSize: 13, color: '#1e40af', lineHeight: 1.6, margin: 0 }}>
                    1. 督促商厦管理方于今日18:00前兑现退款分期方案承诺，防范次日因未兑现引发二次聚集；<br />
                    2. 网安部门持续盯控短视频与贴吧长尾言论 48 小时，一旦发现恶意嫁接虚假警情立即依法查处。
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================================================================ */}
          {/* STEP 5: REVIEW (复盘大步：真实量化指标与闭环沉淀)                */}
          {/* ================================================================ */}
          {currentStep === 'review' && (
            <div className="view-card review-step-container" style={{ background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '24px' }}>
              {/* 1. 复盘评分 Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: 16, marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 44, height: 44, borderRadius: 8, background: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <TrophyOutlined style={{ fontSize: 24 }} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: '#1e293b' }}>
                        警舆同处质效综合复盘评估报告
                      </h3>
                      <Tag color="success">质效评级：优秀 (92.5分)</Tag>
                    </div>
                    <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                      评估涵盖 110 接处警、情报研判、网安布控、两群处置到结案平息全生命周期
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <Button icon={<DownloadOutlined />} onClick={() => message.success('复盘评估明细已导出')}>
                    导出复盘报告
                  </Button>
                </div>
              </div>

              {/* 2. 四大评分进度条网格 */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                {[
                  { label: '响应速度', score: 95, note: '7分钟内完成接警到网安布控' },
                  { label: '信息准确性', score: 92, note: 'AI关键帧准确排除强拆谣言' },
                  { label: '处置效果', score: 90, note: '声量压制比88%，无舆情外溢' },
                  { label: '协同配合', score: 93, note: '情指/网安/派出所指令100%闭环' },
                ].map((item, idx) => (
                  <div key={idx} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 14 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>{item.label}</span>
                      <strong style={{ fontSize: 18, color: '#2563eb' }}>{item.score} <span style={{ fontSize: 11, fontWeight: 'normal' }}>分</span></strong>
                    </div>
                    <Progress percent={item.score} strokeColor="#2563eb" showInfo={false} size="small" />
                    <div style={{ fontSize: 11, color: '#64748b', marginTop: 6 }}>{item.note}</div>
                  </div>
                ))}
              </div>

              {/* 3. 三大实战复盘总结卡片 */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 8, padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <span style={{ fontSize: 16 }}>⭐</span>
                    <h4 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#166534' }}>处置亮点</h4>
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#15803d', lineHeight: 1.6 }}>
                    <li>情指中心前置免审直接推送网安，比传统审批流转节省 40 分钟；</li>
                    <li>视频关键帧 AI 自动理解，迅速锁定商户退租诉求，未被不实网传误导；</li>
                    <li>两群驻群民警同步发声，线上辟谣与线下调解紧密联动。</li>
                  </ul>
                </div>

                <div style={{ background: '#fffbeb', border: '1px solid #fef3c7', borderRadius: 8, padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <span style={{ fontSize: 16 }}>💡</span>
                    <h4 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#92400e' }}>改进建议</h4>
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#b45309', lineHeight: 1.6 }}>
                    <li>短视频平台关键词捕获时效可进一步提升，前置捕获误导标题；</li>
                    <li>基层执法仪回传网络在地下停车场等弱网环境需强化断点续传能力；</li>
                    <li>商厦管理方主体责任通报机制应纳入街道联席会议闭环考核。</li>
                  </ul>
                </div>

                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: 16 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <span style={{ fontSize: 16 }}>📚</span>
                    <h4 style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#1e40af' }}>经验沉淀</h4>
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#1d4ed8', lineHeight: 1.6 }}>
                    <li>形成《商厦退租群体聚集警舆同处快速响应 SOP 指引 (2026版)》；</li>
                    <li>入库“涉商户退租群体性纠纷”标准化特征模型；</li>
                    <li>涉事责任主体与两群已纳管至“源头防控”常态化巡查池。</li>
                  </ul>
                </div>
              </div>

              {/* 4. 全流程生命周期闭环时间轴 */}
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, padding: 16 }}>
                <h4 style={{ margin: '0 0 14px 0', fontSize: 14, fontWeight: 600, color: '#0f172a' }}>
                  事件处置全生命周期闭环全景
                </h4>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
                  {[
                    { step: '1. 接警发现', time: '16:40', desc: '河下所民警到场上报', state: 'finish' },
                    { step: '2. 审批布控', time: '16:48', desc: '情指推送网安开爬虫', state: 'finish' },
                    { step: '3. 网上处置', time: '17:15', desc: '限流下架误导性视频', state: 'finish' },
                    { step: '4. 两群化解', time: '17:35', desc: '业主群权威通报稳控', state: 'finish' },
                    { step: '5. 达成协议', time: '17:55', desc: '现场人群平稳疏散', state: 'finish' },
                    { step: '6. 复盘归档', time: '18:00', desc: '专报呈报与经验入库', state: 'finish' },
                  ].map((s, sIdx) => (
                    <div key={sIdx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', zIndex: 1 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#2563eb', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 600, marginBottom: 6 }}>
                        ✓
                      </div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{s.step}</div>
                      <div style={{ fontSize: 11, color: '#2563eb', fontWeight: 500 }}>{s.time}</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>{s.desc}</div>
                    </div>
                  ))}
                  <div style={{ position: 'absolute', top: 14, left: 40, right: 40, height: 2, background: '#2563eb', zIndex: 0 }} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {/* 审批中心 Modal */}
      <Modal
        open={approvalOpen}
        onCancel={() => setApprovalOpen(false)}
        width={800}
        title={
          <div className="approval-modal-title">
            <span className="approval-modal-title-text">审批中心</span>
            {pendingCount > 0 && <span className="approval-modal-title-badge">{pendingCount}件审批</span>}
          </div>
        }
        footer={
          <div style={{ textAlign: 'right' }}>
            <button className="btn-close-modal" onClick={() => setApprovalOpen(false)}>关闭</button>
          </div>
        }
        centered
        destroyOnClose
      >
        {pendingCount > 0 ? (
          aiAnalyzing ? (
            <div className="ai-loading-placeholder" style={{ marginTop: '20px', padding: '60px 0' }}>
              <div className="ai-spinner" />
              <div className="ai-loading-text">AI 现场视频内容智能理解与分析中...</div>
              <div style={{ color: '#9ca3af', fontSize: '12px' }}>预计还需 1.5 秒</div>
            </div>
          ) : (
            <div className="approval-event-card" style={{ boxShadow: 'none', border: 'none', padding: '8px 0 0 0', marginBottom: 0 }}>
              <div className="approval-card-header">
                <div className="approval-card-title-group">
                  <span className="approval-card-title">{pendingEvent.title}</span>
                  <Tag className="tag-app-mobile">APP机动</Tag>
                  <Tag className="tag-pending-review">待审批</Tag>
                </div>
              </div>

              <div className="approval-card-meta">
                <div className="approval-card-meta-item">
                  <span className="approval-card-meta-label">上报人: </span>
                  <span className="approval-card-meta-value">{pendingEvent.reporter}</span>
                </div>
                <div className="approval-card-meta-item">
                  <span className="approval-card-meta-label">上报单位: </span>
                  <span className="approval-card-meta-value">{pendingEvent.unit}</span>
                </div>
                <div className="approval-card-meta-item">
                  <span className="approval-card-meta-label">上报时间: </span>
                  <span className="approval-card-meta-value">{pendingEvent.time}</span>
                </div>
              </div>

              <div className="approval-card-address" onClick={() => message.info(`已在地图定位：${pendingEvent.location}`)} style={{ marginBottom: '16px' }}>
                <EnvironmentOutlined style={{ color: '#2563eb' }} />
                <span style={{ textDecoration: 'underline' }}>{pendingEvent.location}</span>
              </div>

              {/* 舆情类型选择框 */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', fontSize: '13px' }}>
                <span style={{ color: '#6b7280', fontWeight: 600 }}>舆情类型: </span>
                <Select 
                  value={opinionCategory} 
                  onChange={setOpinionCategory} 
                  style={{ width: '280px' }}
                  options={[
                    { value: '违背公序良俗严重冲击道德底线', label: '违背公序良俗严重冲击道德底线' },
                    { value: '涉黄赌毒线索', label: '涉黄赌毒线索' },
                    { value: '生态环保', label: '生态环保' },
                    { value: '食药安全', label: '食药安全' },
                    { value: '个人极端行为', label: '个人极端行为' },
                  ]}
                />
              </div>

              {/* 编辑与比对区域（当AI解析完毕后展现） */}
              {pendingEvent.aiAnalyzed ? (
                <div className="ai-analysis-container">
                  <div className="ai-analysis-header">
                    <span style={{ background: '#7c3aed', color: '#fff', padding: '1px 5px', borderRadius: '3px', fontSize: '10px' }}>AI</span>
                    <span>AI 现场解析结果编辑区</span>
                  </div>
                  
                  <div className="ai-analysis-inputs">
                    <div className="ai-input-item">
                      <span className="ai-input-label" style={{ color: '#2563eb', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Checkbox 
                          checked={userDescChecked} 
                          onChange={(e) => setUserDescChecked(e.target.checked)} 
                        />
                        现场提交事件概述：
                      </span>
                      <textarea 
                        className="ai-textarea"
                        rows={2}
                        value={pendingEvent.description}
                        onChange={(e) => {
                          const val = e.target.value;
                          setPendingEvent(prev => ({ ...prev, description: val }));
                        }}
                      />
                    </div>
                    
                    <div className="ai-input-item">
                      <span className="ai-input-label" style={{ color: '#7c3aed', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Checkbox 
                          checked={aiDescChecked} 
                          onChange={(e) => setAiDescChecked(e.target.checked)} 
                        />
                        AI分析事件概述：
                      </span>
                      <textarea 
                        className="ai-textarea"
                        rows={3}
                        value={aiTextResult}
                        onChange={(e) => setAiTextResult(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="approval-card-description" style={{ marginBottom: '16px' }}>
                  <strong>事件概述：</strong>{pendingEvent.description}
                </div>
              )}

              {/* 现场情况文件列表 */}
              <div className="approval-files-section">
                <div className="approval-files-header" onClick={() => setFilesCollapsed(!filesCollapsed)}>
                  <div className="approval-files-header-left">
                    <FileTextOutlined style={{ color: '#3b82f6', marginRight: '4px' }} />
                    <span>现场情况 共 {pendingEvent.files.length} 个文件</span>
                  </div>
                  <div className="approval-files-header-toggle">
                    {filesCollapsed ? '展开 ﹀' : '收起 ︿'}
                  </div>
                </div>

                {!filesCollapsed && (
                  <div className="approval-files-list">
                    {pendingEvent.files.map((file: any, fIdx: number) => {
                      if (file.type === 'video') {
                        return (
                          <div className="approval-file-card" key={fIdx}>
                            <div className="approval-file-preview video-preview">
                              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="1.5" />
                                <path d="M10 8L16 12L10 16V8Z" fill="white" />
                                <line x1="4" y1="20" x2="20" y2="4" stroke="white" strokeWidth="1.5" />
                              </svg>
                            </div>
                            <div className="approval-file-info">
                              <div className="approval-file-name" title={file.name}>{file.name}</div>
                              <div className="approval-file-size">{file.size}</div>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div className="approval-file-card" key={fIdx}>
                          <div className="approval-file-preview">
                            <img src={file.src} alt={file.title} />
                            <div className="approval-file-preview-label">{file.title}</div>
                          </div>
                          <div className="approval-file-info">
                            <div className="approval-file-name" title={file.name}>{file.name}</div>
                            <div className="approval-file-size">{file.size}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="approval-card-actions">
                {/* 如果未解析，显示AI重新分析按钮 */}
                {!pendingEvent.aiAnalyzed && (
                  <button className="btn-ai-analyze" onClick={handleAiReanalyze}>
                    <RadarChartOutlined />
                    <span>AI重新分析</span>
                  </button>
                )}
                <button className="btn-reject" onClick={handleReject}>
                  <CloseOutlined />
                  <span>驳回</span>
                </button>
                <button className="btn-approve" onClick={handleApprove}>
                  <CheckOutlined />
                  <span>审批通过</span>
                </button>
              </div>
            </div>
          )
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无待审批的事件" style={{ padding: '40px 0' }} />
        )}
      </Modal>

      {/* ================================================================ */}
      {/* MODAL 1: 防控指令库 (1:1 截图 1)                                   */}
      {/* ================================================================ */}
      <Modal
        open={templatesModalOpen}
        onCancel={() => setTemplatesModalOpen(false)}
        footer={null}
        width={760}
        centered
        className="control-templates-library-modal"
        destroyOnClose
      >
        <div className="library-modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #f0f0f0', paddingBottom: '12px' }}>
          <div className="header-left" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="library-check-icon" style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              justifyContent: 'center', 
              width: '24px', 
              height: '24px', 
              borderRadius: '50%', 
              background: '#00b074', 
              color: '#fff', 
              fontSize: '14px' 
            }}>
              ✓
            </span>
            <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#262626' }}>防控指令库</span>
            <span style={{ fontSize: '12px', color: '#8c8c8c', marginLeft: '6px' }}>已配置 {instructionTemplates.length} 条指令</span>
          </div>
          <div className="header-right" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Button 
              type="primary" 
              icon={<span style={{ fontWeight: 'bold', marginRight: '2px' }}>+</span>} 
              style={{ background: '#00b074', borderColor: '#00b074' }}
              onClick={handleOpenCreateTemplate}
            >
              创建指令
            </Button>
            <span 
              onClick={() => setTemplatesModalOpen(false)} 
              style={{ cursor: 'pointer', fontSize: '16px', color: '#bfbfbf', marginLeft: '12px' }}
              className="close-x-btn"
            >
              ✕
            </span>
          </div>
        </div>

        {/* Scrollable list content */}
        <div className="library-scroll-body" style={{ maxHeight: '480px', overflowY: 'auto', paddingRight: '4px' }}>
          {instructionTemplates.length === 0 ? (
            <Empty description="暂无指令模板，请点击右上角创建" />
          ) : (
            instructionTemplates.map((template) => (
              <div 
                key={template.id} 
                className="template-library-card" 
                style={{
                  border: '1px solid #d9e4ff',
                  borderRadius: '4px',
                  padding: '16px',
                  marginBottom: '16px',
                  backgroundColor: '#fff',
                  position: 'relative'
                }}
              >
                {/* Card Top */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h4 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', color: '#262626' }}>{template.name}</h4>
                    <span style={{ 
                      fontSize: '11px', 
                      color: '#00b074', 
                      background: '#e6fbf4', 
                      border: '1px solid #b3f4db', 
                      padding: '1px 6px', 
                      borderRadius: '2px' 
                    }}>
                      {template.type}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '12px', color: '#8c8c8c' }}>{template.time}</span>
                    <EditOutlined 
                      style={{ color: '#00b074', cursor: 'pointer', fontSize: '13px' }} 
                      onClick={() => handleOpenEditTemplate(template)} 
                    />
                    <CloseOutlined 
                      style={{ color: '#ff4d4f', cursor: 'pointer', fontSize: '13px' }} 
                      onClick={() => handleDeleteTemplate(template.id, template.name)} 
                    />
                  </div>
                </div>

                {/* Card Request */}
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>指令要求</div>
                  <div style={{ fontSize: '13px', color: '#262626', lineHeight: 1.5 }}>{template.request}</div>
                </div>

                {/* Card Items */}
                <div>
                  <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '6px' }}>指令清单</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {template.list.map((item: string, idx: number) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', fontSize: '13px', color: '#262626' }}>
                        <span className="list-seq-dot" style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '16px',
                          height: '16px',
                          borderRadius: '50%',
                          background: '#00b074',
                          color: '#fff',
                          fontSize: '10px',
                          marginRight: '8px',
                          flexShrink: 0,
                          marginTop: '2px'
                        }}>
                          {idx + 1}
                        </span>
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Card Footer */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', borderTop: '1px solid #f0f0f0', paddingTop: '12px' }}>
          <Button onClick={() => setTemplatesModalOpen(false)}>关闭</Button>
        </div>
      </Modal>

      {/* ================================================================ */}
      {/* MODAL 2: 创建/编辑防控指令 (1:1 截图 2)                             */}
      {/* ================================================================ */}
      <Modal
        open={createTemplateModalOpen}
        onCancel={() => setCreateTemplateModalOpen(false)}
        footer={null}
        width={560}
        centered
        className="create-control-template-modal"
        destroyOnClose
      >
        <div className="form-modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #f0f0f0', paddingBottom: '12px' }}>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#262626' }}>
            {editingTemplate ? '编辑防控指令' : '创建防控指令'}
          </span>
          <span 
            onClick={() => setCreateTemplateModalOpen(false)} 
            style={{ cursor: 'pointer', fontSize: '16px', color: '#bfbfbf' }}
          >
            ✕
          </span>
        </div>

        <div className="form-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* 1. 指令名称 */}
          <div>
            <div style={{ marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
              <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>指令名称
            </div>
            <Input 
              placeholder="请输入指令名称" 
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
            />
          </div>

          {/* 2. 指令类型 */}
          <div>
            <div style={{ marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>指令类型</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                background: '#e6fbf4',
                color: '#00b074',
                border: '1px solid #00b074',
                padding: '4px 12px',
                borderRadius: '4px',
                fontSize: '13px',
                cursor: 'default'
              }}>
                ✓ 现场指令
              </div>
              <span style={{ fontSize: '12px', color: '#8c8c8c' }}>(当前仅支持现场指令类型)</span>
            </div>
          </div>

          {/* 3. 指令要求 */}
          <div>
            <div style={{ marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
              <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>指令要求
            </div>
            <div style={{ position: 'relative' }}>
              <Input.TextArea 
                placeholder="请输入指令要求内容" 
                rows={3}
                maxLength={200}
                value={formRequest}
                onChange={(e) => setFormRequest(e.target.value)}
              />
              <span style={{
                position: 'absolute',
                right: '10px',
                bottom: '5px',
                fontSize: '11px',
                color: '#bfbfbf'
              }}>
                {formRequest.length}/200
              </span>
            </div>
          </div>

          {/* 4. 指令清单 */}
          <div>
            <div style={{ marginBottom: '4px', fontSize: '13px', fontWeight: 600 }}>
              <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>指令清单
            </div>
            <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '8px' }}>每行一条，支持多条清单内容</div>
            <Input.TextArea 
              placeholder={"1. 部署警力在各出入口把守\n2. 开设警戒线隔离主要区域\n3. 引导群众有序疏散"} 
              rows={4}
              value={formList}
              onChange={(e) => setFormList(e.target.value)}
            />
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px', borderTop: '1px solid #f0f0f0', paddingTop: '16px' }}>
          <Button onClick={() => setCreateTemplateModalOpen(false)}>取消</Button>
          <Button type="primary" onClick={handleCreateOrEditTemplate}>
            {editingTemplate ? '确认修改' : '确认创建'}
          </Button>
        </div>
      </Modal>

      {/* ================================================================ */}
      {/* MODAL 3: 下达现场指令 (详情页现场防控新建)                        */}
      {/* ================================================================ */}
      <Modal
        open={dispatchModalOpen}
        onCancel={() => setDispatchModalOpen(false)}
        footer={null}
        width={560}
        centered
        className="dispatch-instruction-modal"
        destroyOnClose
      >
        <div className="form-modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #f0f0f0', paddingBottom: '12px' }}>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#262626' }}>下达现场处置指令</span>
          <span 
            onClick={() => setDispatchModalOpen(false)} 
            style={{ cursor: 'pointer', fontSize: '16px', color: '#bfbfbf' }}
          >
            ✕
          </span>
        </div>

        <div className="form-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* 选择模板 */}
          <div>
            <div style={{ marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>选择指令库模板</div>
            <Select
              style={{ width: '100%' }}
              placeholder="请选择已配置的指令模板"
              value={dispatchTemplateId || undefined}
              onChange={handleSelectTemplateForDispatch}
              options={instructionTemplates.map(t => ({
                value: t.id,
                label: `${t.name} (${t.type})`
              }))}
            />
          </div>

          {/* 指令要求 */}
          <div>
            <div style={{ marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>指令要求</div>
            <Input.TextArea 
              rows={3}
              value={dispatchRequest}
              onChange={(e) => setDispatchRequest(e.target.value)}
              placeholder="选择模板后自动加载，支持二次编辑"
            />
          </div>

          {/* 指令清单 */}
          <div>
            <div style={{ marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>指令清单 (每行一条)</div>
            <Input.TextArea 
              rows={4}
              value={dispatchListText}
              onChange={(e) => setDispatchListText(e.target.value)}
              placeholder="选择模板后自动加载，支持二次编辑"
            />
          </div>

          {/* 指派接收单位 */}
          <div>
            <div style={{ marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>指派接收区县</div>
            <Input 
              value={dispatchReceiver}
              onChange={(e) => setDispatchReceiver(e.target.value)}
              placeholder="请输入接收指派的区县名称"
            />
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px', borderTop: '1px solid #f0f0f0', paddingTop: '16px' }}>
          <Button onClick={() => setDispatchModalOpen(false)}>取消</Button>
          <Button type="primary" onClick={() => handleDispatchInstruction(selectedEventId!)}>
            确认下达
          </Button>
        </div>
      </Modal>

      {/* ================================================================ */}
      {/* MODAL 4: 下达现场视频补拍指令 (外层表格触发)                         */}
      {/* ================================================================ */}
      <Modal
        open={dispatchCaptureModalOpen}
        onCancel={() => setDispatchCaptureModalOpen(false)}
        footer={null}
        width={580}
        centered
        className="dispatch-capture-instruction-modal"
        destroyOnClose
      >
        <div className="form-modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #f0f0f0', paddingBottom: '12px' }}>
          <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#262626' }}>
            下达现场视频补拍指令 - {events.find(e => e.id === dispatchCaptureEventId)?.title || '未选定事件'}
          </span>
          <span 
            onClick={() => setDispatchCaptureModalOpen(false)} 
            style={{ cursor: 'pointer', fontSize: '16px', color: '#bfbfbf' }}
          >
            ✕
          </span>
        </div>

        <div className="form-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* 1. 指派模式切换 */}
          <div>
            <div style={{ marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>指派模式</div>
            <Radio.Group 
              value={dispatchCaptureType} 
              onChange={(e: any) => setDispatchCaptureType(e.target.value)}
              buttonStyle="solid"
            >
              <Radio.Button value="DEPARTMENT">按部门指派</Radio.Button>
              <Radio.Button value="POLICE">按人员指派</Radio.Button>
            </Radio.Group>
          </div>

          {/* 2. 接收对象选择 */}
          <div>
            <div style={{ marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>
              <span style={{ color: '#ff4d4f', marginRight: '4px' }}>*</span>
              {dispatchCaptureType === 'DEPARTMENT' ? '指派部门' : '指派民警'}
            </div>
            {dispatchCaptureType === 'DEPARTMENT' ? (
              <Select
                style={{ width: '100%' }}
                placeholder="请选择接收补拍指令的单位/部门"
                value={dispatchCaptureDept}
                onChange={setDispatchCaptureDept}
                options={[
                  { value: '河下派出所', label: '淮安区分局 -> 河下派出所' },
                  { value: '新城区分局治安大队', label: '新城区分局 -> 治安大队' },
                  { value: '开发区交警大队', label: '开发区分局 -> 交警大队' },
                  { value: '清江浦区文津路派出所', label: '清江浦区分局 -> 文津路派出所' }
                ]}
              />
            ) : (
              <Select
                style={{ width: '100%' }}
                placeholder="请选择接收补拍指令的执勤民警"
                value={dispatchCapturePolice}
                onChange={setDispatchCapturePolice}
                options={[
                  { value: '张警官 [在线/网格02]', label: '张警官 [在线 / 属地网格02]' },
                  { value: '李警官 [执勤中/网格01]', label: '李警官 [执勤中 / 核心网格01]' },
                  { value: '陈警官 [执勤中]', label: '陈警官 [执勤中 / 现场应急小队]' },
                  { value: '唐民警 [在线]', label: '唐警官 [在线 / 派出所机动岗]' }
                ]}
              />
            )}
          </div>

          {/* 3. 快捷 Tag 模板 */}
          <div>
            <div style={{ marginBottom: '6px', fontSize: '12px', color: '#8c8c8c' }}>快捷要求模板 (点击追加到内容框)：</div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[
                { label: '全景与周边环境', text: '#全景与周边环境#' },
                { label: '涉事人面部/车牌特写', text: '#涉事人面部/车牌特写#' },
                { label: '冲突发生过程', text: '#冲突发生过程#' }
              ].map(tag => (
                <span
                  key={tag.label}
                  className="quick-tag-item"
                  style={{
                    fontSize: '11px',
                    color: '#1890ff',
                    background: '#e6f7ff',
                    border: '1px solid #91d5ff',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    userSelect: 'none'
                  }}
                  onClick={() => {
                    setDispatchCaptureText(prev => `${prev.trim()} ${tag.text}`);
                  }}
                >
                  {tag.label}
                </span>
              ))}
            </div>
          </div>

          {/* 4. 补充拍摄要求 */}
          <div>
            <div style={{ marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>拍摄指令描述</div>
            <Input.TextArea 
              rows={4}
              maxLength={200}
              value={dispatchCaptureText}
              onChange={(e: any) => setDispatchCaptureText(e.target.value)}
              placeholder="请输入补充拍摄指令内容描述"
            />
            <div style={{ textAlign: 'right', fontSize: '11px', color: '#bfbfbf', marginTop: '4px' }}>
              {dispatchCaptureText.length}/200
            </div>
          </div>

          {/* 5. 最晚回传时间 */}
          <div>
            <div style={{ marginBottom: '8px', fontSize: '13px', fontWeight: 600 }}>最晚回传时间</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Radio.Group 
                value={dispatchCaptureDeadline} 
                onChange={(e: any) => setDispatchCaptureDeadline(e.target.value)}
              >
                <Radio.Button value="15分钟内">15分钟内 (加急)</Radio.Button>
                <Radio.Button value="30分钟内">30分钟内 (默认)</Radio.Button>
                <Radio.Button value="1小时内">1小时内</Radio.Button>
              </Radio.Group>
              
              <DatePicker 
                showTime 
                placeholder="自定义截止时间"
                style={{ width: '160px' }}
                onChange={(val, dateString) => {
                  if (dateString) {
                    setDispatchCaptureDeadline(dateString as string);
                  }
                }}
              />
            </div>
          </div>

        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '24px', borderTop: '1px solid #f0f0f0', paddingTop: '16px' }}>
          <Button onClick={() => setDispatchCaptureModalOpen(false)}>取消</Button>
          <Button type="primary" onClick={handleDispatchCaptureSubmit}>
            下达指令
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default PoliceOpinionJoint;
