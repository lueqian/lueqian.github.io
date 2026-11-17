import React, { useState, useEffect } from 'react';
import {
  Card,
  Input,
  Select,
  Table,
  Tag,
  Button,
  Modal,
  Form,
  Tree,
  TreeSelect,
  message,
  Space,
  Avatar,
  Divider,
  Segmented,
  Descriptions,
  Timeline,
  Row,
  Col,
  Alert,
  Dropdown,
  Menu,
  Tooltip,
  DatePicker,
} from 'antd';
import dayjs from 'dayjs';
import {
  SearchOutlined,
  UserAddOutlined,
  FileSearchOutlined,
  ProfileOutlined,
  WeiboOutlined,
  WechatOutlined,
  YoutubeOutlined,
  UsergroupAddOutlined,
  WarningOutlined,
  InfoCircleOutlined,
  UnorderedListOutlined,
  AppstoreOutlined,
  PlusOutlined,
  MinusCircleOutlined,
  LinkOutlined,
  GlobalOutlined,
  FileTextOutlined,
  SwapOutlined,
  TeamOutlined,
  PartitionOutlined,
  PhoneOutlined,
  IdcardOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  SettingOutlined,
  DeleteOutlined,
  EditOutlined,
} from '@ant-design/icons';

// 导出社交账号定义，供跨库使用
export interface SocialAccount {
  platform: 'weibo' | 'wechat' | 'douyin' | 'qq';
  username: string;
  id: string; // 账号ID
  followers: string;
  url: string; // 主页 URL
  status: 'active' | 'frozen' | 'monitored';
}

// 模拟帖文原文数据接口
export interface PostItem {
  id: string;
  title?: string;
  content: string;
  publishTime: string;
  platform: 'weibo' | 'wechat' | 'douyin' | 'qq';
  author: string;
  authorId: string;
  reposts: number;
  comments: number;
  likes: number;
  ipAddress?: string;
  captureTime?: string;

  // 优化关联事件展示所需的指令下达与反馈字段
  instructionName?: string;
  dispatchTime?: string;
  dispatcherDept?: string;
  instructionTag?: string;
  instructionRequirement?: string;
  signDept?: string;
  signTime?: string;
  signTimeSpent?: string;
  feedbackDept?: string;
  feedbackTime?: string;
  feedbackTimeSpent?: string;
  feedbackEventDesc?: string;
  feedbackContent?: string;
}

export interface PersonItem {
  id: string;
  name: string;
  gender: string;
  age: number;
  nation: string;
  birthday: string;
  idCard: string;
  phone: string;
  residentAddress: string; // 居住地
  registeredAddress: string; // 户籍地
  type: string; // 人员类型
  riskLevel: 'high' | 'medium' | 'low';
  tags: string[]; // 胶囊标签
  socialAccounts: SocialAccount[];
  department: string; // 责任属地
  status: 'monitored' | 'convinced' | 'left' | 'normal';
  lastActive: string;
  incidentCount: number; // 关联事件总数
  recordList: PostItem[]; // 客观帖文脉络流
  note: string; // 备注
  
  // 新增双源头相关字段
  source: 'opinion' | 'stability' | 'both'; // 舆情指令来源 / 涉稳登记来源 / 双源头融合
  peopleType: 'media' | 'kol' | 'normal'; // 网民类型: 自媒体 / 大V / 普通网民
  opinionTags?: string[]; // 舆情类型标签 (如：外卖员、出租车群体、某小区业主等)
  groupTag?: string; // 涉稳群体 (涉稳特征) (如：外卖员、出租车群体、某小区业主等)
}

// 标签数据定义
export interface ManagedTag {
  key: string;
  title: string;
  type: 'opinion' | 'stability'; // 舆情标签 / 涉稳标签
  children?: ManagedTag[];
}

export const DEFAULT_MANAGED_TAGS: ManagedTag[] = [
  {
    key: '1',
    title: '外卖员群体',
    type: 'opinion',
    children: [
      { key: '1-1', title: '美团骑手', type: 'opinion' },
      { key: '1-2', title: '饿了么骑手', type: 'opinion' },
    ]
  },
  {
    key: '2',
    title: '出租车群体',
    type: 'opinion',
    children: [
      { key: '2-1', title: '巡游出租车', type: 'opinion' },
      { key: '2-2', title: '网约车司机', type: 'opinion' },
    ]
  },
  {
    key: '3',
    title: '某小区业主',
    type: 'opinion',
    children: [
      { key: '3-1', title: '金地花园业主', type: 'opinion' },
      { key: '3-2', title: '景湖花园业主', type: 'opinion' },
    ]
  },
  {
    key: '4',
    title: '房产维权',
    type: 'stability',
    children: [
      { key: '4-1', title: '延期交房', type: 'stability' },
      { key: '4-2', title: '烂尾聚集', type: 'stability' },
    ]
  },
  {
    key: '5',
    title: '环保维权',
    type: 'stability',
    children: [
      { key: '5-1', title: '废气排放', type: 'stability' },
      { key: '5-2', title: '污水污染', type: 'stability' },
    ]
  },
  {
    key: '6',
    title: '退役军人',
    type: 'stability'
  },
  {
    key: '7',
    title: '涉法涉诉',
    type: 'stability'
  }
];

export const getTagOptionsByType = (tags: ManagedTag[], type: 'opinion' | 'stability'): { value: string, label: string }[] => {
  const result: { value: string, label: string }[] = [];
  const traverse = (node: ManagedTag) => {
    if (node.type === type) {
      result.push({ value: node.title, label: node.title });
    }
    if (node.children) {
      node.children.forEach(traverse);
    }
  };
  tags.forEach(traverse);
  // 去重
  const seen = new Set<string>();
  return result.filter(item => {
    if (seen.has(item.value)) return false;
    seen.add(item.value);
    return true;
  });
};

export const generateMockPeople = (): PersonItem[] => {
  const list: PersonItem[] = [];
  const lastNames = ['张', '李', '王', '刘', '陈', '杨', '赵', '黄', '周', '吴', '徐', '孙', '胡', '朱', '高', '林', '何', '郭', '马', '罗'];
  const maleNames = ['建国', '强', '刚', '伟', '勇', '军', '平', '保国', '超', '杰', '明', '辉', '波', '健', '涛', '飞', '鑫', '亮', '洋', '帅'];
  const femaleNames = ['梅', '娜', '丽', '敏', '静', '雅', '萍', '红', '玲', '芳', '倩', '婷', '娟', '燕', '莉', '霞', '丹', '洁', '慧', '欣'];
  const depts = ['淮安区', '清江浦区', '洪泽区'];
  
  const categories = [
    { key: '房产维权', parent: '维权群体', tags: ['维权群体', '房产维权', '业主骨干'], source: 'stability' as const },
    { key: '环保维权', parent: '维权群体', tags: ['维权群体', '环保维权', '村民代表'], source: 'stability' as const },
    { key: '医患群体', parent: '维权群体', tags: ['维权群体', '医患群体', '医疗纠纷'], source: 'stability' as const },
    { key: '自媒体', parent: '网络大V', tags: ['网络大V', '自媒体', '爆料拍客', '淮安生活圈'], source: 'opinion' as const },
    { key: '本地生活', parent: '网络大V', tags: ['网络大V', '本地生活', '房产参谋', '买房避坑'], source: 'opinion' as const },
    { key: '退役军人', parent: '特殊诉求', tags: ['特殊诉求', '退役军人', '安置诉求'], source: 'stability' as const },
    { key: '涉法涉诉', parent: '特殊诉求', tags: ['特殊诉求', '涉法涉诉', '申诉上访'], source: 'stability' as const },
  ];

  let idCounter = 1;

  categories.forEach((cat) => {
    // 每个类别生成 10 个账号 (共 70 个账号)
    for (let i = 1; i <= 10; i++) {
      const isMale = Math.random() > 0.3;
      const lastName = lastNames[(i * 7 + idCounter) % lastNames.length];
      const firstName = isMale 
        ? maleNames[(i * 3 + idCounter) % maleNames.length]
        : femaleNames[(i * 5 + idCounter) % femaleNames.length];
      const name = lastName + firstName;
      
      const gender = isMale ? '男' : '女';
      const age = 26 + (idCounter % 38);
      const birthYear = 2026 - age;
      const birthday = `${birthYear}-05-12`;
      
      // 真实身份证，固定几个前缀以便于后面进行碰撞测试
      // 比如，让第 1 个人的身份证固定为 320802198506101234
      const idCard = idCounter === 1 
        ? '320802198506101234'
        : `320802${birthYear}05120${idCounter % 9 + 1}X`;
      const phone = idCounter === 1
        ? '13905178888'
        : `13${(3 + idCounter % 7)}7233${1000 + idCounter}`;
      
      const dept = depts[idCounter % depts.length];
      const residentAddress = `江苏省淮安市${dept}开明路${10 + i * 2}号院${i}号楼301室`;
      const registeredAddress = `江苏省淮安市${dept}流均镇庄村${i * 3}号`;
      const riskLevel = i % 3 === 0 ? 'high' : i % 3 === 1 ? 'medium' : 'low';
      
      const socialAccounts: SocialAccount[] = [];
      socialAccounts.push({
        platform: idCounter % 2 === 0 ? 'weibo' : 'wechat',
        username: idCounter % 2 === 0 ? `淮安热议_${name}` : `${name}_社群代表`,
        id: idCounter % 2 === 0 ? `wb_${idCounter * 123}` : `wx_${idCounter * 321}`,
        followers: idCounter % 2 === 0 ? `${i * 1200}` : '500+',
        url: '内网取证映射链接',
        status: 'active'
      });

      // 帖文脉络
      const recordList: PostItem[] = [];
      recordList.push({
        id: `POST_${idCounter}_1`,
        content: `【原帖快照】针对本地当前热议维权诉求，本人号召大伙前往有关部门反应情况，合理维权，大家不要退缩！`,
        publishTime: `2026-07-07 10:20`,
        platform: socialAccounts[0].platform,
        author: socialAccounts[0].username,
        authorId: socialAccounts[0].id,
        reposts: i * 2,
        comments: i * 3,
        likes: i * 12,
        ipAddress: '10.32.122.45',
        captureTime: `2026-07-07 10:25`
      });

      // 设定是否为双源头融合（让第1, 11, 21个用户默认为 both，模拟已经过碰撞合并的情况）
      let finalSource: 'opinion' | 'stability' | 'both' = cat.source;
      if (idCounter === 1 || idCounter === 11 || idCounter === 21) {
        finalSource = 'both';
      }

      list.push({
        id: `PERSON_${idCounter}`,
        name,
        gender,
        age,
        nation: '汉族',
        birthday,
        idCard,
        phone,
        residentAddress,
        registeredAddress,
        type: cat.parent,
        riskLevel,
        tags: cat.tags,
        socialAccounts,
        department: dept,
        status: 'monitored',
        lastActive: '2026-07-07 10:20',
        incidentCount: i + 1,
        recordList,
        note: '内网涉稳与舆情重点关注对象',
        
        // 关键扩展字段
        source: finalSource,
        peopleType: cat.key === '自媒体' ? 'media' : cat.key === '本地生活' ? 'kol' : 'normal',
        opinionTags: (finalSource === 'both' || finalSource === 'opinion')
          ? [idCounter % 3 === 0 ? '外卖员' : idCounter % 3 === 1 ? '出租车群体' : '某小区业主']
          : undefined,
        groupTag: (finalSource === 'both' || finalSource === 'stability')
          ? (cat.source === 'stability' ? cat.key : (idCounter % 2 === 0 ? '出租车群体' : '某小区业主'))
          : undefined
      });
      
      idCounter++;
    }
  });

  // 随机挑选 20 个用户索引进行多事件关联、多个类型标签、多账号绑定的深度扩容
  const expandIndices = [1, 4, 7, 11, 14, 17, 21, 24, 27, 31, 34, 37, 41, 44, 47, 51, 54, 57, 61, 64];
  expandIndices.forEach((idx) => {
    if (idx < list.length) {
      const p = list[idx];
      // 1. 多事件关联：设定关联事件数为 4-8 件
      p.incidentCount = (idx * 3) % 5 + 4;
      
      // 2. 增加多条不同指向事件的客观取证发帖
      p.recordList.push(
        {
          id: `POST_${idx}_ADD_1`,
          content: `【二次取证快照】关于洪泽垃圾焚烧厂清晨偷偷排放黄色有毒气体的视频转发！环保指标弄虚作假，周边庄稼水井均受波及，请环保局给合理解释！`,
          publishTime: `2026-07-06 15:30`,
          platform: 'douyin',
          author: p.socialAccounts[0]?.username || p.name,
          authorId: p.socialAccounts[0]?.id || `dy_${idx}`,
          reposts: idx + 5,
          comments: idx + 8,
          likes: idx * 8
        },
        {
          id: `POST_${idx}_ADD_2`,
          content: `【上访动向取证】关于流均镇承包土地流转补偿款拖欠三年的维权联署发帖。农民讨生活艰难，必须讨要说法，各位本周三上午准时在翔宇大道路口集合！`,
          publishTime: `2026-07-05 11:15`,
          platform: 'weibo',
          author: p.socialAccounts[0]?.username || p.name,
          authorId: p.socialAccounts[0]?.id || `wb_${idx}`,
          reposts: idx + 10,
          comments: idx + 15,
          likes: idx * 10
        }
      );

      // 3. 多个类型标签重合：融合另一个方向的标签
      if (p.tags.includes('房产维权')) {
        p.tags = [...p.tags, '环保维权', '阻碍厂区', '多度预警'];
        p.groupTag = '房产及环保双重诉求';
      } else if (p.tags.includes('退役军人')) {
        p.tags = [...p.tags, '房产维权', '涉法涉诉', '重点上访人'];
        p.groupTag = '安置及房产诉求';
      } else {
        p.tags = [...p.tags, '舆情带头人', '自媒体炒作', '高频串联'];
        p.peopleType = 'media'; // 标记为自媒体大V特征
      }

      // 4. 追加社媒账号绑定，体现社媒矩阵监控
      p.socialAccounts.push(
        {
          platform: 'douyin',
          username: `淮安说事_${p.name}`,
          id: `dy_story_${idx * 99}`,
          followers: '2.5万',
          url: '内网取证绑定',
          status: 'monitored'
        },
        {
          platform: 'wechat',
          username: `${p.name}_正义发声`,
          id: `wx_justice_${idx * 88}`,
          followers: '450+',
          url: '内网封包映射',
          status: 'active'
        }
      );
    }
  });

  // 遍历所有生成的网民，对其 recordList 中的每个事件进行指令与反馈信息的初始化填充
  list.forEach((p) => {
    p.recordList = p.recordList.map((post) => {
      // 提取核心事件描述
      let eventDesc = "";
      let title = "";
      if (post.content.includes("关于洪泽垃圾焚烧厂")) {
        title = "关于洪泽垃圾焚烧厂异味扰民的视频反映";
        eventDesc = "网民发帖反映洪泽垃圾焚烧厂清晨排放异味气体情况已核查。经现场监测及走访，该厂存在短时异味排放问题，环保局已下达整改通知书。";
      } else if (post.content.includes("关于流均镇承包土地")) {
        title = "关于流均镇土地流转补偿款拖欠问题的发帖维权";
        eventDesc = "网民反映的流均镇承包土地流转补偿款拖欠问题已查明。经镇政府调解，发包方与村民已达成延期支付协议，现场无聚集滋事风险。";
      } else {
        title = "关于本地热议维权诉求的号召帖文";
        eventDesc = "网民针对本地维权诉求发帖号召、组织网民聚集情况已核实。属地派出所已联合居委会对当事人进行法规宣贯与劝阻，消除线上串联隐患。";
      }

      // 根据网民属地设定接收部门
      const locationDept = `${p.department} 张三`;
      const signTime = "2026-07-27 17:27:19";
      const feedbackTime = "2026-07-27 17:30:40";

      return {
        ...post,
        title: title,
        instructionName: "事件核报",
        dispatchTime: "2026-07-27 15:11:40",
        dispatcherDept: "支队值班岗",
        instructionTag: "张三",
        instructionRequirement: "请对线上舆情反映的问题进行事件核报，核实线索真实性，并进行相关涉事网民的身份落地与事件描述反馈。",
        signDept: locationDept,
        signTime: signTime,
        signTimeSpent: "2时15分",
        feedbackDept: locationDept,
        feedbackTime: feedbackTime,
        feedbackTimeSpent: "2时19分",
        feedbackEventDesc: eventDesc,
        feedbackContent: `姓名: ${p.name}, 身份证号: ${p.idCard}, 标签: ${p.tags.join('、')}, 手机号: ${p.phone}, 居住地: ${p.residentAddress}, 备注: ${p.note || '这是一条自动生成的事件核报反馈'}`
      };
    });
  });

  return list;
};

// 群体/多级标签折叠折缩函数：超过3个，只展示前2个，其余部分以 +n 带有 Tooltip 展现
export const renderTagsWithCollapse = (tags: string[]) => {
  if (!tags || tags.length === 0) return <span style={{ color: '#ccc', fontSize: '10px' }}>无标签</span>;
  
  if (tags.length <= 3) {
    return (
      <Space size={4} wrap style={{ justifyContent: 'center' }}>
        {tags.map((t, idx) => (
          <Tag color="blue" style={{ margin: 0, fontSize: '10px' }} key={idx}>{t}</Tag>
        ))}
      </Space>
    );
  }
  
  const visibleTags = tags.slice(0, 2);
  const remainingCount = tags.length - 2;
  const remainingTags = tags.slice(2).join('、');

  return (
    <Space size={4} align="center" style={{ justifyContent: 'center' }}>
      {visibleTags.map((t, idx) => (
        <Tag color="blue" style={{ margin: 0, fontSize: '10px' }} key={idx}>{t}</Tag>
      ))}
      <Tooltip title={`其余标签: ${remainingTags}`} placement="top">
        <Tag color="default" style={{ margin: 0, fontSize: '10px', cursor: 'pointer', border: '1px solid #d9d9d9' }}>
          +{remainingCount}
        </Tag>
      </Tooltip>
    </Space>
  );
};

// 预制标签分类树
const initialCategoryTree = [
  {
    title: '网络大V',
    key: '大V',
    value: '大V',
    children: [
      { title: '自媒体', key: '自媒体', value: '自媒体' },
      { title: '本地生活', key: '本地生活', value: '本地生活' },
    ],
  },
  {
    title: '维权群体',
    key: '维权',
    value: '维权',
    children: [
      { title: '房产维权', key: '房产维权', value: '房产维权' },
      { title: '环保维权', key: '环保维权', value: '环保维权' },
      { title: '医患群体', key: '医患群体', value: '医患群体' },
    ],
  },
  {
    title: '特殊诉求群体',
    key: '特殊',
    value: '特殊',
    children: [
      { title: '退役军人', key: '退役军人', value: '退役军人' },
      { title: '涉法涉诉', key: '涉法涉诉', value: '涉法涉诉' },
    ],
  },
];

export interface VirtualPersonItem {
  id: string;
  nickname: string;
  userId: string;
  platform: string;
  url: string;
  note: string;
  category: string;
  importTime: string;
  personId?: string;
}

export const DEFAULT_VIRTUAL_PEOPLE: VirtualPersonItem[] = [
  {
    id: 'V_1',
    nickname: '重庆广电第1眼',
    userId: '2816167560',
    platform: 'weibo',
    url: '',
    note: '发布针对大V爆料的跟帖讨论。',
    category: '大V',
    importTime: '2026-08-06 10:57:23',
    personId: 'PERSON_1'
  },
  {
    id: 'V_2',
    nickname: '大千画壁艺术家',
    userId: '29538708012',
    platform: 'douyin',
    url: '',
    note: '转发自媒体拍摄的敏感涉稳图文。',
    category: '自媒体',
    importTime: '2026-08-03 15:30:09',
    personId: 'PERSON_2'
  },
  {
    id: 'V_3',
    nickname: '璀璨乌托邦',
    userId: 'ndwtt88',
    platform: 'douyin',
    url: '',
    note: '发布关于金地花园业主维权的帖文。',
    category: '自媒体',
    importTime: '2026-08-03 15:28:31',
    personId: 'PERSON_3'
  },
  {
    id: 'V_4',
    nickname: '',
    userId: 'ndwtt88',
    platform: 'douyin',
    url: '',
    note: '监测到发布涉法涉诉敏感上访煽动信息。',
    category: '自媒体',
    importTime: '2026-08-03 15:27:34',
    personId: ''
  },
  {
    id: 'V_5',
    nickname: '九胃电话亭',
    userId: '3985060483051645',
    platform: '抖音',
    url: '',
    note: '自媒体爆料本地生活积水和管理问题。',
    category: '本地生活',
    importTime: '2026-08-03 15:25:44',
    personId: 'PERSON_4'
  },
  {
    id: 'V_6',
    nickname: '医化EHS平台',
    userId: 'Mzg5MzgzMDE3NQ==',
    platform: '微信',
    url: '',
    note: '把姓名，手机号，标签跟居住地都改动了。',
    category: '大V',
    importTime: '2026-07-29 10:44:16',
    personId: 'PERSON_5'
  },
  {
    id: 'V_7',
    nickname: '橘尔',
    userId: '2554640722156732',
    platform: '抖音',
    url: '',
    note: '这是一条新的指令。',
    category: '自媒体',
    importTime: '2026-07-27 17:30:40',
    personId: 'PERSON_6'
  },
  {
    id: 'V_8',
    nickname: '仅创意是真理',
    userId: '104655257032',
    platform: '抖音',
    url: '',
    note: '这里的人员各指令。',
    category: '本地生活',
    importTime: '2026-07-27 17:29:04',
    personId: 'PERSON_7'
  },
  {
    id: 'V_9',
    nickname: '每日亮点',
    userId: '3654378698323595',
    platform: '抖音',
    url: '',
    note: '无特殊。',
    category: '自媒体',
    importTime: '2026-07-27 17:18:05',
    personId: 'PERSON_8'
  },
  {
    id: 'V_10',
    nickname: '春风',
    userId: '2474315827367900',
    platform: '懂车帝',
    url: '',
    note: '暂无特殊。',
    category: '本地生活',
    importTime: '2026-07-27 17:17:05',
    personId: 'PERSON_9'
  },
  {
    id: 'V_11',
    nickname: '直面花朵和雨',
    userId: '3835450891073636',
    platform: '今日头条',
    url: '',
    note: '经证效果是否会自动记录到人员库。',
    category: '自媒体',
    importTime: '2026-07-22 17:05:02',
    personId: 'PERSON_10'
  },
  {
    id: 'V_12',
    nickname: '山东周报',
    userId: '1557605344',
    platform: 'weibo',
    url: '',
    note: '转发了山东周报的微博评论。',
    category: '自媒体',
    importTime: '2026-07-21 14:40:44',
    personId: 'PERSON_11'
  },
  {
    id: 'V_13',
    nickname: '快快军军全全',
    userId: '8017319915',
    platform: 'weibo',
    url: '',
    note: '发布网络维权跟贴。',
    category: '大V',
    importTime: '2026-07-20 14:29:08',
    personId: 'PERSON_12'
  },
  {
    id: 'V_14',
    nickname: '',
    userId: '1699432410',
    platform: '微信',
    url: '',
    note: '捕获到针对翔宇大道管道爆裂引发局部积水的涉敏感讨论。',
    category: '环保维权',
    importTime: '2026-07-16 15:56:00',
    personId: ''
  },
  {
    id: 'V_15',
    nickname: '',
    userId: '1699432410',
    platform: '微信',
    url: '',
    note: '微信群内散发管道积水煽动聚集言论。',
    category: '环保维权',
    importTime: '2026-07-16 15:55:54',
    personId: 'PERSON_13'
  },
  {
    id: 'V_16',
    nickname: '',
    userId: '1699432410',
    platform: '微信',
    url: '',
    note: '微信朋友圈发布积水现场抱怨图文。',
    category: '环保维权',
    importTime: '2026-07-16 15:55:38',
    personId: 'PERSON_13'
  },
  {
    id: 'V_17',
    nickname: '',
    userId: '219086780735320',
    platform: 'weibo',
    url: '',
    note: '微博转发煽动性诉求。',
    category: '环保维权',
    importTime: '2026-07-16 15:42:23',
    personId: 'PERSON_14'
  },
  {
    id: 'V_18',
    nickname: '奥者之',
    userId: '3861130273',
    platform: 'weibo',
    url: '',
    note: '网络带头人敏感跟贴言论。',
    category: '大V',
    importTime: '2026-07-13 15:59:21',
    personId: 'PERSON_15'
  },
  {
    id: 'V_19',
    nickname: '',
    userId: '0002',
    platform: '微信',
    url: '',
    note: '转发了某小区业主群关于延期交房纠纷的避坑与串联信息。',
    category: '房产维权',
    importTime: '2026-07-03 14:45:14',
    personId: ''
  },
  {
    id: 'V_20',
    nickname: '',
    userId: '0001',
    platform: '微信',
    url: '',
    note: '指令下达获取的临时设备ID绑定的虚拟身份。',
    category: '房产维权',
    importTime: '2026-07-03 14:37:09',
    personId: 'PERSON_17'
  }
];

const PeopleDatabase: React.FC = () => {
  const [peopleList, setPeopleList] = useState<PersonItem[]>(generateMockPeople());
  const [virtualPeopleList, setVirtualPeopleList] = useState<VirtualPersonItem[]>(DEFAULT_VIRTUAL_PEOPLE);
  const [activeTab, setActiveTab] = useState<'real' | 'virtual'>('virtual'); // 默认选中虚拟身份库以对应截图
  
  // 筛选输入状态
  const [searchText, setSearchText] = useState('');
  const [dateRange, setDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [selectedTreeKeys, setSelectedTreeKeys] = useState<string[]>([]);

  // 最终应用生效的筛选状态
  const [appliedSearchText, setAppliedSearchText] = useState('');
  const [appliedDateRange, setAppliedDateRange] = useState<[dayjs.Dayjs, dayjs.Dayjs] | null>(null);
  const [appliedTreeKeys, setAppliedTreeKeys] = useState<string[]>([]);

  // 未实名虚拟身份详情 Modal
  const [virtualDetailVisible, setVirtualDetailVisible] = useState(false);
  const [selectedVirtual, setSelectedVirtual] = useState<VirtualPersonItem | null>(null);
  
  const [selectedRisk, setSelectedRisk] = useState<string>('all');
  const [selectedDept, setSelectedDept] = useState<string>('all');

  // 新增/编辑虚拟身份 Modal 状态
  const [addVirtualVisible, setAddVirtualVisible] = useState(false);
  const [editingVirtual, setEditingVirtual] = useState<VirtualPersonItem | null>(null);
  const [virtualForm] = Form.useForm();
  

  // 人员详情 Modal
  const [detailVisible, setDetailVisible] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<PersonItem | null>(null);
  const [realViewMode, setRealViewMode] = useState<'list' | 'block'>('list');

  // 取证穿透 Modal
  const [penetrateVisible, setPenetrateVisible] = useState(false);
  const [penetratePost, setPenetratePost] = useState<PostItem | null>(null);

  // 两套独立录入登记弹窗控制
  const [opinionModalVisible, setOpinionModalVisible] = useState(false);
  const [stabilityModalVisible, setStabilityModalVisible] = useState(false);

  // 碰撞合并警告 Modal 控制
  const [collisionVisible, setCollisionVisible] = useState(false);
  
  // 用于存储当前正在试图登记但发生冲突的人员表单快照和重合的现有档案人员
  const [pendingRegisterData, setPendingRegisterData] = useState<any>(null);
  const [collidedPerson, setCollidedPerson] = useState<PersonItem | null>(null);
  const [collisionSourceType, setCollisionSourceType] = useState<'opinion' | 'stability'>('opinion');

  const [opinionForm] = Form.useForm();
  const [stabilityForm] = Form.useForm();

  // 标签管理状态与同步
  const [tagManagerVisible, setTagManagerVisible] = useState(false);
  const [tagForm] = Form.useForm();
  const [tagFilterType, setTagFilterType] = useState<'all' | 'opinion' | 'stability'>('all');
  const [selectedTagKey, setSelectedTagKey] = useState<string | null>(null);

  const [managedTags, setManagedTags] = useState<ManagedTag[]>(() => {
    const saved = localStorage.getItem('LAN_YING_MANAGED_TAGS');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return DEFAULT_MANAGED_TAGS;
  });

  React.useEffect(() => {
    if (tagManagerVisible) {
      const saved = localStorage.getItem('LAN_YING_MANAGED_TAGS');
      if (saved) {
        try {
          setManagedTags(JSON.parse(saved));
        } catch (e) {}
      }
    }
  }, [tagManagerVisible]);

  const saveTags = (newTags: ManagedTag[]) => {
    setManagedTags(newTags);
    localStorage.setItem('LAN_YING_MANAGED_TAGS', JSON.stringify(newTags));
  };

  const updateTagNode = (tagsList: ManagedTag[], key: string, newTitle: string, newType: 'opinion' | 'stability'): ManagedTag[] => {
    return tagsList.map(node => {
      if (node.key === key) {
        return { ...node, title: newTitle, type: newType };
      }
      if (node.children) {
        return { ...node, children: updateTagNode(node.children, key, newTitle, newType) };
      }
      return node;
    });
  };

  const deleteTagNode = (tagsList: ManagedTag[], key: string): ManagedTag[] => {
    return tagsList
      .filter(node => node.key !== key)
      .map(node => {
        if (node.children) {
          return { ...node, children: deleteTagNode(node.children, key) };
        }
        return node;
      });
  };

  const addChildTagNode = (tagsList: ManagedTag[], parentKey: string, newNode: ManagedTag): ManagedTag[] => {
    return tagsList.map(node => {
      if (node.key === parentKey) {
        return {
          ...node,
          children: [...(node.children || []), newNode]
        };
      }
      if (node.children) {
        return { ...node, children: addChildTagNode(node.children, parentKey, newNode) };
      }
      return node;
    });
  };

  const handleSelectTagNode = (selectedKeys: any[]) => {
    if (selectedKeys.length > 0) {
      const key = selectedKeys[0];
      setSelectedTagKey(key);
      const findNode = (list: ManagedTag[]): ManagedTag | null => {
        for (const node of list) {
          if (node.key === key) return node;
          if (node.children) {
            const found = findNode(node.children);
            if (found) return found;
          }
        }
        return null;
      };
      const node = findNode(managedTags);
      if (node) {
        tagForm.setFieldsValue({
          title: node.title,
          type: node.type,
        });
      }
    } else {
      setSelectedTagKey(null);
      tagForm.resetFields();
    }
  };

  const handleSaveTagForm = () => {
    tagForm.validateFields().then(values => {
      if (!selectedTagKey) return;
      const updated = updateTagNode(managedTags, selectedTagKey, values.title, values.type);
      saveTags(updated);
    });
  };

  const handleAddRootTag = () => {
    const newKey = `tag_${Date.now()}`;
    const newTag: ManagedTag = {
      key: newKey,
      title: '新建根标签',
      type: tagFilterType === 'all' ? 'opinion' : tagFilterType
    };
    const updated = [...managedTags, newTag];
    saveTags(updated);
    setSelectedTagKey(newKey);
    tagForm.setFieldsValue({
      title: newTag.title,
      type: newTag.type
    });
    message.success('已新建根标签，您可在右侧表单中修改其属性');
  };

  const handleAddChildTag = () => {
    if (!selectedTagKey) {
      message.warning('请先在左侧选择一个父级标签节点');
      return;
    }
    const newKey = `tag_${Date.now()}`;
    const newTag: ManagedTag = {
      key: newKey,
      title: '新建子标签',
      type: tagForm.getFieldValue('type') || 'opinion'
    };
    const updated = addChildTagNode(managedTags, selectedTagKey, newTag);
    saveTags(updated);
    setSelectedTagKey(newKey);
    tagForm.setFieldsValue({
      title: newTag.title,
      type: newTag.type
    });
    message.success('已在所选节点下新建子标签');
  };

  const handleDeleteSelectedTag = () => {
    if (!selectedTagKey) return;
    Modal.confirm({
      title: '确认要删除该标签吗？',
      content: '删除此标签将连同其所有下级子标签一并移除，且不可恢复！',
      okText: '确认删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        const updated = deleteTagNode(managedTags, selectedTagKey);
        saveTags(updated);
        setSelectedTagKey(null);
        tagForm.resetFields();
        message.success('标签已成功删除');
      }
    });
  };

  const getFilteredTagTree = (tagsList: ManagedTag[]): ManagedTag[] => {
    if (tagFilterType === 'all') return tagsList;
    const filter = (list: ManagedTag[]): ManagedTag[] => {
      return list
        .map(node => {
          const matchingChildren = node.children ? filter(node.children) : [];
          if (node.type === tagFilterType || matchingChildren.length > 0) {
            return {
              ...node,
              children: matchingChildren.length > 0 ? matchingChildren : undefined
            };
          }
          return null;
        })
        .filter(Boolean) as ManagedTag[];
    };
    return filter(tagsList);
  };

  // 动态生成的选项列表
  const opinionTagOptions = getTagOptionsByType(managedTags, 'opinion');
  const stabilityTagOptions = getTagOptionsByType(managedTags, 'stability');

  // 触发防重检测碰撞逻辑
  const checkCollision = (idCard: string, phone: string, platform?: string, accountId?: string) => {
    // 检测身份证或手机号
    const match = peopleList.find(
      p => (idCard && p.idCard === idCard) || (phone && p.phone === phone)
    );
    if (match) return match;

    // 检测社交账号 ID 碰撞
    if (platform && accountId) {
      const matchSocial = peopleList.find(p =>
        p.socialAccounts.some(sa => sa.platform === platform && sa.id === accountId)
      );
      if (matchSocial) return matchSocial;
    }
    return null;
  };

  // 舆情指令来源人员登记提交
  const handleOpinionSubmit = () => {
    opinionForm.validateFields().then((values) => {
      const collision = checkCollision(values.idCard, values.phone, values.platform, values.accountId);
      if (collision) {
        // 发生碰撞！拦截并弹出碰撞 Modal
        setCollidedPerson(collision);
        setPendingRegisterData(values);
        setCollisionSourceType('opinion');
        setCollisionVisible(true);
        return;
      }

      // 未碰撞，正常录入新网民人员
      const newPerson: PersonItem = {
        id: `PERSON_${Date.now()}`,
        name: values.name,
        gender: '男',
        age: 35,
        nation: '汉族',
        birthday: '1991-05-12',
        idCard: values.idCard,
        phone: values.phone,
        residentAddress: '江苏省淮安市清江浦区淮海路1号',
        registeredAddress: '江苏省淮安市清江浦区淮海路1号',
        type: '网络大V',
        riskLevel: 'medium',
        tags: ['舆情录入', '自媒体大V'],
        socialAccounts: [
          {
            platform: values.platform,
            username: values.nickname,
            id: values.accountId,
            followers: '10万+',
            url: '内网封包映射',
            status: 'active'
          }
        ],
        department: '清江浦区',
        status: 'monitored',
        lastActive: '2026-07-07 10:20',
        incidentCount: 1,
        recordList: [
          {
            id: `POST_${Date.now()}`,
            content: `【网民原始言论快照】：${values.nickname} 发表在 ${values.platform} 的涉舆敏感贴文快照记录。`,
            publishTime: '2026-07-07 10:20',
            platform: values.platform,
            author: values.nickname,
            authorId: values.accountId,
            reposts: 5,
            comments: 12,
            likes: 45
          }
        ],
        note: '由舆情指令来源快速建档登记',
        source: 'opinion',
        peopleType: values.peopleType || 'media',
        opinionTags: values.opinionTags || []
      };

      setPeopleList([newPerson, ...peopleList]);
      message.success(`成功在人员库中建立【舆情来源】档案: ${values.name}`);
      setOpinionModalVisible(false);
      opinionForm.resetFields();
    });
  };

  // 涉稳登记来源人员登记提交
  const handleStabilitySubmit = () => {
    stabilityForm.validateFields().then((values) => {
      const collision = checkCollision(values.idCard, values.phone, values.platform, values.accountId);
      if (collision) {
        // 发生碰撞！拦截并弹出碰撞 Modal
        setCollidedPerson(collision);
        setPendingRegisterData(values);
        setCollisionSourceType('stability');
        setCollisionVisible(true);
        return;
      }

      // 未碰撞，正常录入新网民人员
      const newPerson: PersonItem = {
        id: `PERSON_${Date.now()}`,
        name: values.name,
        gender: '男',
        age: 38,
        nation: '汉族',
        birthday: '1988-06-10',
        idCard: values.idCard,
        phone: values.phone,
        residentAddress: '江苏省淮安市淮安区翔宇大道100号',
        registeredAddress: '江苏省淮安市淮安区翔宇大道100号',
        type: '维权群体',
        riskLevel: 'high',
        tags: ['涉稳登记', values.groupTag],
        socialAccounts: [
          {
            platform: values.platform,
            username: values.nickname,
            id: values.accountId,
            followers: '100+',
            url: '内网封包映射',
            status: 'monitored'
          }
        ],
        department: '淮安区',
        status: 'monitored',
        lastActive: '2026-07-07 10:20',
        incidentCount: 1,
        recordList: [
          {
            id: `POST_${Date.now()}`,
            content: `【涉稳网民快照】：在社群中发表涉群体性聚集的相关串联快照。`,
            publishTime: '2026-07-07 10:20',
            platform: values.platform,
            author: values.nickname,
            authorId: values.accountId,
            reposts: 0,
            comments: 2,
            likes: 4
          }
        ],
        note: '由涉稳渠道来源手工建档登记',
        source: 'stability',
        peopleType: 'normal',
        groupTag: values.groupTag
      };

      setPeopleList([newPerson, ...peopleList]);
      message.success(`成功在人员库中建立【涉稳来源】档案: ${values.name}`);
      setStabilityModalVisible(false);
      stabilityForm.resetFields();
    });
  };

  // 防重碰撞合并画像逻辑
  const handleExecuteMerge = () => {
    if (!collidedPerson || !pendingRegisterData) return;

    const updated = peopleList.map((p) => {
      if (p.id === collidedPerson.id) {
        // 画像融合合并
        const mergedSource: 'both' = 'both';
        
        // 保留原有的和新录入的特质
        const updatedPeopleType = collisionSourceType === 'opinion' 
          ? pendingRegisterData.peopleType 
          : p.peopleType;

        const updatedGroupTag = collisionSourceType === 'stability'
          ? pendingRegisterData.groupTag
          : p.groupTag;

        const updatedOpinionTags = collisionSourceType === 'opinion'
          ? pendingRegisterData.opinionTags || []
          : [];
        const mergedOpinionTags = Array.from(new Set([
          ...(p.opinionTags || []),
          ...updatedOpinionTags
        ]));

        // 追加社媒账号
        const hasSocial = p.socialAccounts.some(
          sa => sa.platform === pendingRegisterData.platform && sa.id === pendingRegisterData.accountId
        );
        const newSocialList = [...p.socialAccounts];
        if (!hasSocial && pendingRegisterData.platform && pendingRegisterData.accountId) {
          newSocialList.push({
            platform: pendingRegisterData.platform,
            username: pendingRegisterData.nickname,
            id: pendingRegisterData.accountId,
            followers: '新录入绑定',
            url: '内网封包映射',
            status: 'monitored'
          });
        }

        // 追加标签
        const newTags = Array.from(new Set([
          ...p.tags, 
          '双源头融合', 
          collisionSourceType === 'opinion' ? '舆情录入' : pendingRegisterData.groupTag
        ].filter(Boolean) as string[]));

        return {
          ...p,
          source: mergedSource,
          peopleType: updatedPeopleType === 'normal' && p.peopleType !== 'normal' ? p.peopleType : updatedPeopleType,
          groupTag: updatedGroupTag,
          opinionTags: mergedOpinionTags,
          socialAccounts: newSocialList,
          tags: newTags,
          incidentCount: p.incidentCount + 1
        };
      }
      return p;
    });

    setPeopleList(updated);
    message.success(`画像已成功碰撞合并！网民 ${collidedPerson.name} 的档案已升级为双源头融合形态，社交账号已追加。`);
    
    // 关闭所有 Modal 弹窗
    setCollisionVisible(false);
    setOpinionModalVisible(false);
    setStabilityModalVisible(false);
    
    // 重置表单
    opinionForm.resetFields();
    stabilityForm.resetFields();
  };

  // 检索与重置动作处理
  const handleSearch = () => {
    setAppliedSearchText(searchText);
    setAppliedDateRange(dateRange);
    setAppliedTreeKeys(selectedTreeKeys);
    message.success('已应用检索条件');
  };

  const handleReset = () => {
    setSearchText('');
    setDateRange(null);
    setSelectedTreeKeys([]);
    setAppliedSearchText('');
    setAppliedDateRange(null);
    setAppliedTreeKeys([]);
    message.info('检索条件已重置');
  };

  // 虚拟身份库导出逻辑
  const handleExport = () => {
    const key = 'export_loading';
    message.loading({ content: '正在导出虚拟身份库台账Excel数据包...', key, duration: 0 });
    setTimeout(() => {
      message.success({ content: '虚拟身份库台账导出成功！', key, duration: 2 });
    }, 1200);
  };

  // 虚拟身份库的操作按钮逻辑
  const handleEditVirtual = (record: VirtualPersonItem) => {
    setEditingVirtual(record);
    virtualForm.setFieldsValue({
      nickname: record.nickname,
      userId: record.userId,
      platform: record.platform,
      note: record.note,
      category: record.category,
    });
    setAddVirtualVisible(true);
  };

  const handleViewRealPerson = (personId?: string) => {
    if (!personId) {
      message.warning('当前虚拟身份尚未关联真实人档案。已锁定内网取证绑定通道。');
      return;
    }
    const found = peopleList.find(p => p.id === personId);
    if (found) {
      setSelectedPerson(found);
      setDetailVisible(true);
    } else {
      message.error('未找到关联的真实档案');
    }
  };

  const handleViewVirtualDetail = (record: VirtualPersonItem) => {
    if (record.personId) {
      const found = peopleList.find(p => p.id === record.personId);
      if (found) {
        setSelectedPerson(found);
        setDetailVisible(true);
      } else {
        message.error('未找到关联的真实人档案');
      }
    } else {
      setSelectedVirtual(record);
      setVirtualDetailVisible(true);
    }
  };

  const handleDeleteVirtual = (id: string) => {
    Modal.confirm({
      title: '确认要删除该虚拟身份吗？',
      content: '删除后此虚拟账号数据将从当前虚拟身份库中彻底移除。',
      okText: '确认删除',
      okType: 'danger',
      cancelText: '取消',
      onOk: () => {
        setVirtualPeopleList(virtualPeopleList.filter(item => item.id !== id));
        message.success('虚拟身份已成功删除');
      }
    });
  };

  const handleVirtualFormSubmit = () => {
    virtualForm.validateFields().then(values => {
      if (editingVirtual) {
        const updated = virtualPeopleList.map(item => {
          if (item.id === editingVirtual.id) {
            return {
              ...item,
              nickname: values.nickname || '',
              userId: values.userId,
              platform: values.platform || '',
              note: values.note || '',
              category: values.category || '',
            };
          }
          return item;
        });
        setVirtualPeopleList(updated);
        message.success('虚拟身份信息更新成功');
      } else {
        const newVirtual: VirtualPersonItem = {
          id: `V_${Date.now()}`,
          nickname: values.nickname || '',
          userId: values.userId,
          platform: values.platform || '',
          url: '',
          note: values.note || '',
          category: values.category || '',
          importTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
        };
        setVirtualPeopleList([newVirtual, ...virtualPeopleList]);
        message.success('已新建虚拟身份');
      }
      setAddVirtualVisible(false);
    });
  };

  // 真实人过滤逻辑
  const getFilteredPeople = () => {
    return peopleList.filter((p) => {
      if (appliedSearchText) {
        const query = appliedSearchText.toLowerCase();
        const matchName = p.name.toLowerCase().includes(query);
        const matchCard = p.idCard.includes(query);
        const matchPhone = p.phone.includes(query);
        const matchSocial = p.socialAccounts.some(sa => sa.username.toLowerCase().includes(query) || sa.id.includes(query));
        if (!matchName && !matchCard && !matchPhone && !matchSocial) return false;
      }
      if (selectedDept !== 'all' && p.department !== selectedDept) return false;
      if (appliedTreeKeys && appliedTreeKeys.length > 0) {
        const hasMatch = appliedTreeKeys.some(key => {
          return p.tags.some(tag => tag === key) || p.type === key || (key === '大V' && p.type === '网络大V') || (key === '维权' && p.type === '维权群体') || (key === '特殊' && p.type === '特殊诉求群体');
        });
        if (!hasMatch) return false;
      }
      if (p.source !== 'opinion' && p.source !== 'both') return false;

      return true;
    });
  };

  // 虚拟账号过滤逻辑
  const getFilteredVirtualPeople = () => {
    return virtualPeopleList.filter((item) => {
      // 过滤掉未实名的行
      if (!item.personId) return false;
      const person = peopleList.find(p => p.id === item.personId);
      if (!person) return false;

      if (appliedSearchText) {
        const query = appliedSearchText.toLowerCase();
        const matchNickname = item.nickname?.toLowerCase().includes(query);
        const matchUserId = item.userId.toLowerCase().includes(query);
        const matchNote = item.note?.toLowerCase().includes(query);
        if (!matchNickname && !matchUserId && !matchNote) return false;
      }
      if (appliedDateRange && appliedDateRange[0] && appliedDateRange[1]) {
        const start = appliedDateRange[0].startOf('day');
        const end = appliedDateRange[1].endOf('day');
        const importTime = dayjs(item.importTime);
        if (importTime.isBefore(start) || importTime.isAfter(end)) return false;
      }
      if (appliedTreeKeys && appliedTreeKeys.length > 0) {
        if (item.category) {
          const match = appliedTreeKeys.some(key => {
            return item.category.includes(key) || (key === '大V' && item.category === '大V') || (key === '维权' && item.category.includes('维权')) || (key === '特殊' && item.category.includes('特殊'));
          });
          if (!match) return false;
        } else {
          return false;
        }
      }
      return true;
    });
  };

  const currentList = getFilteredPeople();
  const currentVirtualList = getFilteredVirtualPeople();

  // 获取卡片展示平台图标
  const renderPlatformIcons = (accounts: SocialAccount[]) => {
    return (
      <Space size={6} style={{ marginTop: '6px' }}>
        {accounts.some(a => a.platform === 'weibo') && <WeiboOutlined style={{ color: '#df2029', fontSize: '15px' }} />}
        {accounts.some(a => a.platform === 'wechat') && <WechatOutlined style={{ color: '#09bb07', fontSize: '15px' }} />}
        {accounts.some(a => a.platform === 'douyin') && <SwapOutlined style={{ color: '#000', fontSize: '15px' }} />}
      </Space>
    );
  };

  // 得到卡片帖文标题
  const getPostDisplayTitle = (post: PostItem) => {
    let rawTitle = post.title || post.content;
    let cleanTitle = rawTitle.replace(/【[^】]+】/g, '').trim();
    if (cleanTitle.length > 25) {
      return cleanTitle.substring(0, 25) + '...';
    }
    return cleanTitle || '舆情帖文';
  };

  const handleOpenPenetrate = (post: PostItem) => {
    setPenetratePost(post);
    setPenetrateVisible(true);
  };

  const renderSplitTag = (label: string, value: string) => {
    return (
      <span style={{ 
        display: 'inline-flex', 
        alignItems: 'center', 
        borderRadius: '4px', 
        overflow: 'hidden', 
        border: '1px solid #ff4d4f', 
        fontSize: '11px', 
        lineHeight: '1.2',
        height: '20px'
      }}>
        <span style={{ 
          background: '#ff4d4f', 
          color: '#fff', 
          padding: '2px 6px', 
          fontWeight: 500,
          display: 'inline-block'
        }}>
          {label}
        </span>
        <span style={{ 
          background: '#fff', 
          color: '#ff4d4f', 
          padding: '2px 6px', 
          fontWeight: 500,
          display: 'inline-block'
        }}>
          {value}
        </span>
      </span>
    );
  };

  return (
    <div className="dark-watermark-container">
      <div className="custom-page-container">


        {/* 主体单栏布局 */}
        <div style={{ display: 'block' }}>
          {/* 右侧主区域 */}
          <div>


            {/* 顶部主子页签与操作面板 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid #f0f0f0', paddingBottom: '8px' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <div
                  onClick={() => setActiveTab('real')}
                  style={{
                    padding: '8px 16px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: activeTab === 'real' ? 600 : 'normal',
                    color: activeTab === 'real' ? '#5c56e0' : '#4b5563',
                    borderBottom: activeTab === 'real' ? '2px solid #5c56e0' : 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  真实身份库
                </div>
                <div
                  onClick={() => setActiveTab('virtual')}
                  style={{
                    padding: '8px 16px',
                    cursor: 'pointer',
                    fontSize: '14px',
                    fontWeight: activeTab === 'virtual' ? 600 : 'normal',
                    color: activeTab === 'virtual' ? '#5c56e0' : '#4b5563',
                    borderBottom: activeTab === 'virtual' ? '2px solid #5c56e0' : 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  虚拟身份库
                </div>
              </div>

              {/* 右侧操作面板：视图切换 + 新建人员 */}
              <Space size={12}>
                {activeTab === 'real' && (
                  <Segmented
                    value={realViewMode}
                    onChange={(val) => setRealViewMode(val as any)}
                    options={[
                      { label: '列表视图', value: 'list', icon: <UnorderedListOutlined /> },
                      { label: '卡片视图', value: 'block', icon: <AppstoreOutlined /> }
                    ]}
                    size="small"
                  />
                )}
                <Button
                  type="primary"
                  icon={<UserAddOutlined />}
                  onClick={() => {
                    if (activeTab === 'real') {
                      setOpinionModalVisible(true);
                    } else {
                      setEditingVirtual(null);
                      virtualForm.resetFields();
                      setAddVirtualVisible(true);
                    }
                  }}
                  style={{ background: '#5c56e0', borderColor: '#5c56e0', borderRadius: '6px', height: '36px' }}
                >
                  新建人员
                </Button>
              </Space>
            </div>

            {/* 顶部综合筛选区 */}
            <Card size="small" style={{ marginBottom: '16px', background: '#fafafb', borderRadius: '8px', border: '1px solid #eef2f6' }}>
              <Row gutter={16} align="middle">
                {/* 搜索 */}
                <Col span={7}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#555', marginRight: '8px', whiteSpace: 'nowrap', fontWeight: 600 }}>内容搜索:</span>
                    <Input
                      placeholder="昵称/账号/手机号/住址/户籍地等"
                      prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      allowClear
                      style={{ width: '100%' }}
                    />
                  </div>
                </Col>

                {/* 入库日期 */}
                <Col span={7}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#555', marginRight: '8px', whiteSpace: 'nowrap', fontWeight: 600 }}>入库日期:</span>
                    <DatePicker.RangePicker
                      value={dateRange}
                      onChange={(dates) => setDateRange(dates as any)}
                      placeholder={['开始日期', '结束日期']}
                      style={{ width: '100%' }}
                    />
                  </div>
                </Col>

                {/* 属性分类 */}
                <Col span={6}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <span style={{ fontSize: '13px', color: '#555', marginRight: '8px', whiteSpace: 'nowrap', fontWeight: 600 }}>属性分类:</span>
                    <TreeSelect
                      style={{ width: '100%' }}
                      value={selectedTreeKeys}
                      onChange={(keys) => setSelectedTreeKeys(keys)}
                      treeData={initialCategoryTree}
                      placeholder="请选择人员属性分类 (可多选)"
                      allowClear
                      multiple
                      treeDefaultExpandAll
                      maxTagCount="responsive"
                    />
                  </div>
                </Col>

                {/* 检索操作 */}
                <Col span={4} style={{ textAlign: 'right' }}>
                  <Space size={8}>
                    <Button
                      type="primary"
                      icon={<SearchOutlined />}
                      onClick={handleSearch}
                      style={{ background: '#5c56e0', borderColor: '#5c56e0', borderRadius: '4px' }}
                    >
                      查询
                    </Button>
                    <Button
                      icon={<SwapOutlined style={{ transform: 'rotate(90deg)' }} />}
                      onClick={handleReset}
                      style={{ borderRadius: '4px' }}
                    >
                      重置
                    </Button>
                  </Space>
                </Col>
              </Row>
            </Card>

            {/* 内容列表渲染 */}
            {activeTab === 'real' ? (
              /* ================== 真实身份库（列表/方块视图） ================== */
              realViewMode === 'list' ? (
                <div>
                  <Card size="small" style={{ borderRadius: '8px', border: '1px solid #f0f0f0' }}>
                    <Table
                      dataSource={currentList}
                      rowKey="id"
                      size="middle"
                      bordered
                      pagination={false}
                      onRow={(record) => ({
                        onClick: () => {
                          setSelectedPerson(record);
                          setDetailVisible(true);
                        },
                        style: { cursor: 'pointer' }
                      })}
                      columns={[
                        {
                          title: '姓名',
                          dataIndex: 'name',
                          key: 'name',
                          width: 120,
                          render: (text) => <strong style={{ color: '#111827' }}>{text}</strong>
                        },
                        {
                          title: '属地',
                          dataIndex: 'department',
                          key: 'department',
                          width: 140,
                          render: (text) => <span>{text}分局</span>
                        },
                        {
                          title: '标签',
                          key: 'tags',
                          render: (_, record) => {
                            const allTags = record.tags || [];
                            return (
                              <Space size={4} wrap>
                                {allTags.map(t => (
                                  <Tag key={t} color="blue" style={{ fontSize: '11px', margin: 0 }}>
                                    {t}
                                  </Tag>
                                ))}
                              </Space>
                            );
                          }
                        },
                        {
                          title: '历史发声',
                          key: 'incidentCount',
                          width: 130,
                          align: 'center',
                          render: (_, record) => {
                            const count = record.recordList ? record.recordList.length : 0;
                            return (
                              <Tag 
                                color="purple" 
                                style={{ cursor: 'pointer', margin: 0 }} 
                                onClick={(e) => { 
                                  e.stopPropagation(); 
                                  setSelectedPerson(record);
                                  setDetailVisible(true);
                                }}
                              >
                                {count} 次
                              </Tag>
                            );
                          }
                        },
                        {
                          title: '虚拟账号',
                          key: 'virtualAccountCount',
                          width: 130,
                          align: 'center',
                          render: (_, record) => {
                            const count = record.socialAccounts ? record.socialAccounts.length : 0;
                            return <span style={{ fontWeight: 600, color: '#4b5563' }}>{count} 个</span>;
                          }
                        },
                        {
                          title: '入库日期',
                          key: 'joinDate',
                          width: 150,
                          render: (_, record) => {
                            const date = record.recordList[0]?.dispatchTime?.split(' ')[0] || '2026-07-27';
                            return <span style={{ color: '#666' }}>{date}</span>;
                          }
                        },
                        {
                          title: '操作',
                          key: 'action',
                          width: 100,
                          align: 'center',
                          render: (_, record) => (
                            <Space size={8}>
                              <Button 
                                type="link" 
                                size="small" 
                                style={{ padding: 0 }} 
                                onClick={(e) => { 
                                  e.stopPropagation(); 
                                  setSelectedPerson(record);
                                  setDetailVisible(true);
                                }}
                              >
                                详情
                              </Button>
                            </Space>
                          )
                        }
                      ]}
                    />
                  </Card>
                </div>
              ) : (
                /* 方块视图 */
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '16px' }}>
                  {currentList.map((person) => (
                    <Card
                      key={person.id}
                      hoverable
                      onClick={() => {
                        setSelectedPerson(person);
                        setDetailVisible(true);
                      }}
                      style={{ 
                        borderRadius: '12px', 
                        border: '1px solid #e2e8f0', 
                        textAlign: 'center', 
                        padding: '12px',
                        position: 'relative'
                      }}
                      bodyStyle={{ padding: '8px' }}
                    >
                      <Avatar 
                        size={56} 
                        style={{ backgroundColor: '#5c56e0', fontSize: '24px', marginBottom: '8px' }}
                      >
                        {person.name[0]}
                      </Avatar>
                      <div style={{ fontWeight: 600, fontSize: '15px', color: '#1e293b', marginBottom: '4px' }}>
                        {person.name}
                      </div>
                      <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                        <span style={{ marginRight: '8px' }}>{person.department}分局</span>
                        <span>{person.gender} | {person.age}岁</span>
                      </div>
                      
                      {/* 真实身份证和电话信息展示面板 */}
                      <div style={{ 
                        fontSize: '11px', 
                        color: '#475569', 
                        marginBottom: '10px', 
                        background: '#f1f5f9', 
                        padding: '6px 10px', 
                        borderRadius: '6px',
                        textAlign: 'left',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#64748b' }}>手机号码:</span>
                          <strong style={{ color: '#334155' }}>{person.phone ? `${person.phone.substring(0, 3)}****${person.phone.substring(7)}` : '-'}</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ color: '#64748b' }}>身份证号:</span>
                          <strong style={{ fontFamily: 'monospace', color: '#334155' }}>{person.idCard ? `${person.idCard.substring(0, 6)}********${person.idCard.substring(14)}` : '-'}</strong>
                        </div>
                      </div>
                      
                      {/* Info Grid */}
                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: '1fr 1fr', 
                        gap: '8px', 
                        background: '#f8fafc', 
                        padding: '8px', 
                        borderRadius: '6px', 
                        marginBottom: '12px',
                        fontSize: '11px',
                        color: '#475569'
                      }}>
                        <div>
                          <div style={{ color: '#94a3b8', marginBottom: '2px' }}>历史发声</div>
                          <strong style={{ fontSize: '12.5px', color: '#0f172a' }}>{person.recordList?.length || 0} 次</strong>
                        </div>
                        <div>
                          <div style={{ color: '#94a3b8', marginBottom: '2px' }}>虚拟账号</div>
                          <strong style={{ fontSize: '12.5px', color: '#0f172a' }}>{person.socialAccounts?.length || 0} 个</strong>
                        </div>
                      </div>

                      {/* Tags */}
                      <div style={{ minHeight: '24px', display: 'flex', justifyContent: 'center' }}>
                        {renderTagsWithCollapse(person.tags || [])}
                      </div>
                    </Card>
                  ))}
                </div>
              )
            ) : (
              /* ================== 虚拟身份库（优化后的列表视图） ================== */
              <div>
                <Card size="small" style={{ borderRadius: '8px', border: '1px solid #f0f0f0' }}>
                  <Table
                    dataSource={currentVirtualList}
                    rowKey="id"
                    size="middle"
                    bordered
                    pagination={false}
                    onRow={(record) => ({
                      onClick: () => {
                        handleViewVirtualDetail(record);
                      },
                      style: { cursor: 'pointer' }
                    })}
                    columns={[
                      {
                        title: '昵称',
                        key: 'nickname',
                        width: 180,
                        render: (_, record) => (
                          <div>
                            <div>
                              {record.nickname ? (
                                <strong style={{ color: '#111827' }}>{record.nickname}</strong>
                              ) : (
                                <span style={{ color: '#ccc' }}>-</span>
                              )}
                            </div>
                            {record.userId && (
                              <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                                ID: <code>{record.userId}</code>
                              </div>
                            )}
                          </div>
                        )
                      },
                      {
                        title: '平台',
                        dataIndex: 'platform',
                        key: 'platform',
                        width: 100,
                        render: (text) => {
                          if (!text) return <span style={{ color: '#ccc' }}>-</span>;
                          const lower = text.toLowerCase();
                          let icon = null;
                          if (lower === 'weibo' || lower === '微博') icon = <WeiboOutlined style={{ color: '#df2029', marginRight: '6px' }} />;
                          else if (lower === 'douyin' || lower === '抖音') icon = <SwapOutlined style={{ color: '#000', marginRight: '6px' }} />;
                          else if (lower === 'wechat' || lower === '微信') icon = <WechatOutlined style={{ color: '#09bb07', marginRight: '6px' }} />;
                          else icon = <GlobalOutlined style={{ color: '#1890ff', marginRight: '6px' }} />;
                          return <span style={{ display: 'inline-flex', alignItems: 'center' }}>{icon}{text}</span>;
                        }
                      },
                      {
                        title: '真实姓名',
                        key: 'realName',
                        width: 100,
                        render: (_, record) => {
                          const person = peopleList.find(p => p.id === record.personId);
                          return person ? <strong style={{ color: '#111827' }}>{person.name}</strong> : <span style={{ color: '#9ca3af' }}>未实名</span>;
                        }
                      },
                      {
                        title: '属地',
                        key: 'realDept',
                        width: 120,
                        render: (_, record) => {
                          const person = peopleList.find(p => p.id === record.personId);
                          return person ? <span>{person.department}分局</span> : <span style={{ color: '#9ca3af' }}>-</span>;
                        }
                      },
                      {
                        title: '标签',
                        key: 'realCategory',
                        width: 130,
                        render: (_, record) => {
                          const person = peopleList.find(p => p.id === record.personId);
                          if (person) {
                            return <Tag color="blue" style={{ fontSize: '11px' }}>{person.type}</Tag>;
                          }
                          return record.category ? <Tag color="cyan" style={{ fontSize: '11px' }}>{record.category}</Tag> : <span style={{ color: '#9ca3af' }}>-</span>;
                        }
                      },
                      {
                        title: '历史发声',
                        key: 'realEvents',
                        width: 120,
                        align: 'center',
                        render: (_, record) => {
                          const person = peopleList.find(p => p.id === record.personId);
                          if (person) {
                            const count = person.recordList ? person.recordList.length : 0;
                            return <Tag color="purple" style={{ cursor: 'pointer' }} onClick={(e) => { e.stopPropagation(); handleViewVirtualDetail(record); }}>{count} 次</Tag>;
                          }
                          return <span style={{ color: '#9ca3af' }}>0</span>;
                        }
                      },
                      {
                        title: '入库日期',
                        dataIndex: 'importTime',
                        key: 'importTime',
                        width: 170,
                        render: (text) => <span style={{ color: '#666' }}>{text}</span>
                      },
                      {
                        title: '操作',
                        key: 'actions',
                        width: 120,
                        align: 'center',
                        render: (_, record) => (
                          <Space size={12}>
                            <Tooltip title="编辑虚拟身份">
                              <Button
                                type="text"
                                size="small"
                                icon={<EditOutlined style={{ color: '#1890ff' }} />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEditVirtual(record);
                                }}
                              />
                            </Tooltip>
                            <Tooltip title="查看详情及事件记录">
                              <Button
                                type="text"
                                size="small"
                                icon={<FileSearchOutlined style={{ color: '#52c41a' }} />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleViewVirtualDetail(record);
                                }}
                              />
                            </Tooltip>
                            <Tooltip title="删除身份">
                              <Button
                                type="text"
                                size="small"
                                icon={<DeleteOutlined style={{ color: '#ff4d4f' }} />}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDeleteVirtual(record.id);
                                }}
                              />
                            </Tooltip>
                          </Space>
                        )
                      }
                    ]}
                  />
                </Card>

                {/* 底部动作及分页区 */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', padding: '0 4px' }}>
                  {/* 导出按钮 */}
                  <Button
                    type="primary"
                    onClick={handleExport}
                    style={{ background: '#5c56e0', borderColor: '#5c56e0', borderRadius: '6px', fontSize: '13px', padding: '6px 20px', height: '36px' }}
                  >
                    导出
                  </Button>

                  {/* 分页组件 */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#4b5563' }}>
                    <span>共 {currentVirtualList.length} 条</span>
                    <Select
                      defaultValue="20"
                      size="small"
                      style={{ width: '100px' }}
                      options={[
                        { value: '10', label: '10 条/页' },
                        { value: '20', label: '20 条/页' },
                        { value: '50', label: '50 条/页' }
                      ]}
                    />
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <Button size="small" disabled style={{ borderRadius: '4px' }}>&lt;</Button>
                      <Button size="small" type="primary" style={{ background: '#5c56e0', borderColor: '#5c56e0', borderRadius: '4px' }}>1</Button>
                      <Button size="small" style={{ borderRadius: '4px' }}>2</Button>
                      <Button size="small" style={{ borderRadius: '4px' }}>&gt;</Button>
                    </div>
                    <span>前往 <Input defaultValue="1" size="small" style={{ width: '40px', textAlign: 'center', margin: '0 4px', borderRadius: '4px' }} /> 页</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 人员全量画像大弹窗（包含双源头融合身份展现） */}
        <Modal
          title={
            <span>
              <FileSearchOutlined /> 人员详情
            </span>
          }
          open={detailVisible}
          onCancel={() => setDetailVisible(false)}
          footer={[
            <Button key="close" type="primary" onClick={() => setDetailVisible(false)}>
              关闭档案
            </Button>
          ]}
          width={850}
          centered
        >
          {selectedPerson && (
            <div style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: '6px' }}>
              {/* 头部摘要栏 */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', background: '#f5f7fa', padding: '16px', borderRadius: '6px', marginBottom: '16px' }}>
                <Avatar size={54} style={{ backgroundColor: '#87d068', fontSize: '24px' }}>{selectedPerson.name[0]}</Avatar>
                <div>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '18px' }}>
                    {selectedPerson.name} 
                    <span style={{ fontSize: '13px', color: '#999', fontWeight: 'normal', marginLeft: '12px' }}>
                      {selectedPerson.gender} | {selectedPerson.age}岁 | {selectedPerson.nation}
                    </span>
                  </h3>
                  <Space style={{ marginTop: '4px' }}>
                    <Tag color="cyan">属地: {selectedPerson.department}分局</Tag>
                    <Tag color="blue">关联取证事件: {selectedPerson.incidentCount}起</Tag>
                  </Space>
                </div>
              </div>

              {/* 关键：个人基本字段 Descriptions（包含双源头融合露出） */}
              <Descriptions title="人员信息" bordered size="small" column={2} style={{ marginBottom: '16px' }}>
                <Descriptions.Item label="脱敏身份证"><code>{selectedPerson.idCard.substring(0, 6)}********{selectedPerson.idCard.substring(14)}</code></Descriptions.Item>
                <Descriptions.Item label="脱敏手机号"><span>{selectedPerson.phone.substring(0, 3)}****{selectedPerson.phone.substring(7)}</span></Descriptions.Item>
                
                <Descriptions.Item label="舆情类型标签" span={2}>
                  {selectedPerson.opinionTags && selectedPerson.opinionTags.length > 0 ? (
                    <Space size={4} wrap>
                      {selectedPerson.opinionTags.map((t) => (
                        <Tag color="cyan" key={t}>{t}</Tag>
                      ))}
                    </Space>
                  ) : (
                    <span style={{ color: '#ccc' }}>无</span>
                  )}
                </Descriptions.Item>



                <Descriptions.Item label="现详细居住地" span={2}>{selectedPerson.residentAddress}</Descriptions.Item>
                <Descriptions.Item label="备注管控说明" span={2}>{selectedPerson.note}</Descriptions.Item>
              </Descriptions>

              {/* 社交账号矩阵（一对多绑定） */}
              <div style={{ marginBottom: '16px' }}>
                <div style={{ fontWeight: 600, color: '#333', marginBottom: '8px', fontSize: '13px' }}>关联账号</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '8px' }}>
                  {selectedPerson.socialAccounts.map((account, index) => (
                    <Card key={index} size="small" style={{ background: '#fafafa', border: '1px solid #e8e8e8' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Space>
                          {account.platform === 'weibo' && <WeiboOutlined style={{ color: '#df2029' }} />}
                          {account.platform === 'wechat' && <WechatOutlined style={{ color: '#09bb07' }} />}
                          {account.platform === 'douyin' && <SwapOutlined style={{ color: '#000' }} />}
                          <strong style={{ fontSize: '12.5px' }}>{account.username}</strong>
                        </Space>
                      </div>
                      <div style={{ fontSize: '11px', color: '#999', marginTop: '6px' }}>
                        <div>账号ID: <code>{account.id}</code></div>
                        <div>粉丝数量: {account.followers}</div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* 取消AI或人工处理的概要/总结，完全转为以“帖文原文链接/标题”为核心的动态脉络 */}
              <div>
                <div style={{ fontWeight: 600, color: '#333', marginBottom: '10px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <LinkOutlined style={{ color: '#1890ff' }} />
                  <span>关联事件</span>
                </div>

                <Timeline style={{ paddingLeft: '8px', marginTop: '8px' }}>
                  {selectedPerson.recordList.map((post) => (
                    <Timeline.Item key={post.id} color="#748ffc">
                      {/* 1. 下达指令头部信息行 */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '13px', color: '#8c8c8c', marginRight: '4px' }}>
                          {post.dispatchTime || "2026-07-27 15:11:40"}
                        </span>
                        <span style={{ background: '#5c7cfa', color: '#fff', padding: '1px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 500 }}>
                          {post.instructionName || "事件核报"}
                        </span>
                        <span style={{ background: '#748ffc', color: '#fff', padding: '1px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 500 }}>
                          {post.dispatcherDept || "支队值班岗"}
                        </span>
                        <span style={{ background: '#ffffff', color: '#748ffc', border: '1px solid #748ffc', padding: '0px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 500, lineHeight: '18px' }}>
                          {post.instructionTag || "张三"}
                        </span>
                      </div>

                      {/* 2. 指令卡片主体 */}
                      <div style={{ 
                        background: '#f8f9fa', 
                        border: '1px solid #e9ecef', 
                        borderRadius: '8px', 
                        padding: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '10px'
                      }}>
                        {/* 关联舆情源贴标题行 (置于指令要求上方，采用标题样式) */}
                        <div style={{ 
                          borderBottom: '1px dashed #e2e8f0', 
                          paddingBottom: '10px', 
                          marginBottom: '2px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '8px'
                        }}>
                          <Space size={4}>
                            <a
                              onClick={() => handleOpenPenetrate(post)}
                              style={{
                                fontSize: '14px',
                                fontWeight: 700,
                                color: '#1890ff',
                                textDecoration: 'underline',
                                cursor: 'pointer'
                              }}
                            >
                              {getPostDisplayTitle(post)}
                            </a>
                          </Space>
                          <Space size={8} style={{ fontSize: '12px', color: '#64748b' }}>
                            <span>发布人: <strong style={{ color: '#475569' }}>{post.author}</strong></span>
                            <span style={{ color: '#cbd5e1' }}>|</span>
                            <span>平台: <Tag color="blue" style={{ fontSize: '10px', padding: '0 4px', margin: 0 }}>{post.platform.toUpperCase()}</Tag></span>
                          </Space>
                        </div>

                        {/* 指令要求 */}
                        <div style={{ fontSize: '12.5px', color: '#333333', fontWeight: 600, lineHeight: '1.5' }}>
                          指令要求：
                          <span style={{ fontWeight: 'normal', color: '#4b5563' }}>
                            {post.instructionRequirement || "请对线上舆情反映的问题进行事件核报，核实线索真实性，并进行相关涉事网民的身份落地与事件描述反馈。"}
                          </span>
                        </div>

                        {/* 签收信息 */}
                        <div style={{ 
                          background: '#ffffff', 
                          border: '1px solid #e2e8f0', 
                          borderRadius: '6px', 
                          padding: '8px 12px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <div style={{ fontSize: '12px', color: '#334155' }}>
                            <strong style={{ color: '#475569', fontWeight: 500 }}>{post.signDept || "淮安区 张三"}</strong>
                            <span style={{ color: '#94a3b8', margin: '0 8px' }}>{post.signTime || "2026-07-27 17:27:19"}</span>
                            <span style={{ color: '#475569' }}>签收</span>
                          </div>
                          {renderSplitTag("接收用时", post.signTimeSpent || "2时15分")}
                        </div>

                        {/* 反馈信息 */}
                        <div style={{ 
                          background: '#ffffff', 
                          border: '1px solid #e2e8f0', 
                          borderRadius: '6px', 
                          padding: '10px 12px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px'
                        }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ fontSize: '12px', color: '#334155' }}>
                              <strong style={{ color: '#475569', fontWeight: 500 }}>{post.feedbackDept || "淮安区 张三"}</strong>
                              <span style={{ color: '#94a3b8', margin: '0 8px' }}>{post.feedbackTime || "2026-07-27 17:30:40"}</span>
                              <span style={{ color: '#475569' }}>反馈</span>
                            </div>
                            {renderSplitTag("接收用时", post.feedbackTimeSpent || "2时19分")}
                          </div>

                          <div style={{ 
                            fontSize: '12px', 
                            color: '#475569', 
                            lineHeight: '1.6',
                            borderTop: '1px solid #f1f5f9',
                            paddingTop: '6px',
                            marginTop: '2px'
                          }}>
                            <div style={{ marginBottom: '4px' }}>
                              <strong style={{ color: '#1e293b' }}>事件描述：</strong>
                              <span style={{ color: '#334155' }}>{post.feedbackEventDesc || "网民发帖反映的土地补偿款拖欠、小区业主集会维权等情况已进行实地核查，情况基本属实。"}</span>
                            </div>
                            <div>
                              <strong style={{ color: '#1e293b' }}>身份落地：</strong>
                              <span style={{ 
                                background: '#f8fafc', 
                                padding: '6px 10px', 
                                borderRadius: '4px', 
                                display: 'inline-block', 
                                width: '100%',
                                boxSizing: 'border-box',
                                border: '1px solid #e2e8f0',
                                marginTop: '4px',
                                fontFamily: 'monospace',
                                color: '#0f172a'
                              }}>
                                {post.feedbackContent || `姓名: ${selectedPerson.name}, 身份证号: ${selectedPerson.idCard}, 标签: ${selectedPerson.tags.join('、')}, 手机号: ${selectedPerson.phone}, 居住地: ${selectedPerson.residentAddress}`}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Timeline.Item>
                  ))}
                </Timeline>
              </div>
            </div>
          )}
        </Modal>

        {/* 内网穿透原文源数据模拟弹窗 */}
        <Modal
          title={
            <span style={{ color: '#ff4d4f' }}>
              <GlobalOutlined /> 蓝鹰内网舆情原文数据安全封包
            </span>
          }
          open={penetrateVisible}
          onCancel={() => setPenetrateVisible(false)}
          footer={[
            <Button key="close" type="primary" danger onClick={() => setPenetrateVisible(false)}>
              关闭原文预览
            </Button>
          ]}
          width={580}
          centered
        >
          {penetratePost && (
            <div>
              <div style={{ border: '1px solid #ffccc7', background: '#fff2f0', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '12px' }}>
                <div style={{ fontWeight: 600, color: '#f5222d', marginBottom: '6px' }}>【内网取证日志】</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px' }}>
                  <div><strong>采集链路：</strong>内网数据网关-1号分流器</div>
                  <div><strong>采集时间：</strong>{penetratePost.publishTime}</div>
                  <div><strong>防伪哈希：</strong>MD5_SHA256_{penetratePost.id}</div>
                </div>
              </div>
              <div style={{ padding: '16px', background: '#fff', border: '1px solid #ddd', borderRadius: '4px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
                  <Avatar style={{ backgroundColor: '#1890ff' }}>{penetratePost.author[0]}</Avatar>
                  <div>
                    <strong style={{ fontSize: '14px' }}>{penetratePost.author}</strong>
                    <div style={{ fontSize: '11px', color: '#999' }}>ID: {penetratePost.authorId} | 发布于 {penetratePost.platform.toUpperCase()}</div>
                  </div>
                </div>
                <div style={{ fontSize: '13px', lineHeight: '1.6', color: '#333', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                  {penetratePost.content}
                </div>
              </div>
            </div>
          )}
        </Modal>

        {/* 1. 舆情指令来源登记弹窗 */}
        <Modal
          title={
            <span>
              <FileTextOutlined style={{ color: '#1890ff' }} /> 舆情重点网民建档登记
            </span>
          }
          open={opinionModalVisible}
          onOk={handleOpinionSubmit}
          onCancel={() => setOpinionModalVisible(false)}
          okText="确认登记建档"
          cancelText="取消"
          width={580}
          centered
        >
          <Form form={opinionForm} layout="vertical">
            <Alert
              message="说明：此表单专用于舆情指令捕获人员登记，默认绑定自媒体大V特征。"
              type="info"
              showIcon
              style={{ marginBottom: '16px' }}
            />
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="name" label="网民真实姓名" rules={[{ required: true, message: '姓名' }]}>
                  <Input placeholder="输入真实姓名" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="phone" label="手机号码" rules={[{ required: true, message: '手机号' }]}>
                  <Input placeholder="手机号 (用于碰撞排重)" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={24}>
                <Form.Item name="idCard" label="身份证号" rules={[{ required: true, message: '身份证' }]}>
                  <Input placeholder="身份证号 (唯一性校验)" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={24}>
                <Form.Item name="opinionTags" label="舆情类型标签 (可下拉多选已维护的标签，或手动敲击回车新增)">
                  <Select
                    mode="tags"
                    placeholder="选择或输入标签"
                    style={{ width: '100%' }}
                    options={opinionTagOptions}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Divider style={{ margin: '8px 0' }} />
            <div style={{ background: '#fafafa', padding: '10px', borderRadius: '4px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#333', marginBottom: '8px' }}>关联社交账号数据捕获</div>
              <Row gutter={12}>
                <Col span={6}>
                  <Form.Item name="platform" label="平台" initialValue="douyin" rules={[{ required: true }]}>
                    <Select
                      options={[
                        { value: 'douyin', label: '抖音' },
                        { value: 'weibo', label: '新浪微博' },
                        { value: 'wechat', label: '微信' },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col span={9}>
                  <Form.Item name="nickname" label="社交账号昵称" rules={[{ required: true, message: '昵称' }]}>
                    <Input placeholder="如: 淮安现场拍客" />
                  </Form.Item>
                </Col>
                <Col span={9}>
                  <Form.Item name="accountId" label="社交账号唯一ID" rules={[{ required: true, message: '账号ID' }]}>
                    <Input placeholder="如: dy_pk889" />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </Form>
        </Modal>

        {/* 2. 涉稳登记来源登记弹窗 */}
        <Modal
          title={
            <span>
              <TeamOutlined style={{ color: '#722ed1' }} /> 涉稳重点网民建档登记
            </span>
          }
          open={stabilityModalVisible}
          onOk={handleStabilitySubmit}
          onCancel={() => setStabilityModalVisible(false)}
          okText="确认登记建档"
          cancelText="取消"
          width={580}
          centered
        >
          <Form form={stabilityForm} layout="vertical">
            <Alert
              message="说明：此表单专用于涉稳私域或网下重点群体串联人员登记，默认绑定所属群体。"
              type="info"
              showIcon
              style={{ marginBottom: '16px' }}
            />
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="name" label="重点人真实姓名" rules={[{ required: true, message: '真实姓名' }]}>
                  <Input placeholder="输入姓名" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="phone" label="手机号码" rules={[{ required: true, message: '手机号' }]}>
                  <Input placeholder="手机号 (用于碰撞排重)" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item name="idCard" label="身份证号" rules={[{ required: true, message: '身份证' }]}>
                  <Input placeholder="身份证号 (唯一性校验)" />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item name="groupTag" label="所属涉稳重点群体" rules={[{ required: true, message: '所属群体' }]} initialValue="房产维权">
                  <Select
                    options={stabilityTagOptions}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Divider style={{ margin: '8px 0' }} />
            <div style={{ background: '#fafafa', padding: '10px', borderRadius: '4px' }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: '#333', marginBottom: '8px' }}>关联涉稳社媒账号捕获</div>
              <Row gutter={12}>
                <Col span={6}>
                  <Form.Item name="platform" label="平台" initialValue="wechat" rules={[{ required: true }]}>
                    <Select
                      options={[
                        { value: 'wechat', label: '微信' },
                        { value: 'weibo', label: '新浪微博' },
                        { value: 'douyin', label: '抖音' },
                      ]}
                    />
                  </Form.Item>
                </Col>
                <Col span={9}>
                  <Form.Item name="nickname" label="微信/群内昵称" rules={[{ required: true, message: '昵称' }]}>
                    <Input placeholder="如: 恒大业主代表-强哥" />
                  </Form.Item>
                </Col>
                <Col span={9}>
                  <Form.Item name="accountId" label="微信号/QQ号/平台ID" rules={[{ required: true, message: '平台账号ID' }]}>
                    <Input placeholder="如: wxid_qiang99" />
                  </Form.Item>
                </Col>
              </Row>
            </div>
          </Form>
        </Modal>

        {/* 核心防重防碰撞提示 Modal */}
        <Modal
          title={
            <span style={{ color: '#faad14' }}>
              <ExclamationCircleOutlined /> 重点网民档案冲突碰撞
            </span>
          }
          open={collisionVisible}
          onOk={handleExecuteMerge}
          onCancel={() => setCollisionVisible(false)}
          okText="一键合并画像"
          cancelText="取消放弃"
          width={500}
          centered
        >
          {collidedPerson && pendingRegisterData && (
            <div style={{ fontSize: '13px', lineHeight: '1.6' }}>
              <Alert
                message="系统碰撞排重报警：数据有重合冲突！"
                description={`当前录入的身份证号/手机号与在库的 [${collidedPerson.name}] 重合匹配！`}
                type="warning"
                showIcon
                style={{ marginBottom: '16px' }}
              />
              
              <div style={{ background: '#f5f7fa', padding: '12px', borderRadius: '4px', borderLeft: '4px solid #faad14', marginBottom: '12px' }}>
                <strong>现有档案特质：</strong>
                <div>姓名：{collidedPerson.name}</div>
                <div>身份证：<code>{collidedPerson.idCard.substring(0, 6)}********{collidedPerson.idCard.substring(14)}</code></div>
                <div>
                  人员来源：
                  <Tag color={collidedPerson.source === 'opinion' ? 'blue' : 'purple'}>
                    {collidedPerson.source === 'opinion' ? '舆情指令' : '涉稳登记'}
                  </Tag>
                </div>
              </div>

              <div style={{ color: '#ff4d4f', fontWeight: '600', marginBottom: '8px' }}>
                💡 合并后系统将自动：
              </div>
              <ul style={{ paddingLeft: '20px', margin: 0, color: '#555' }}>
                <li>升级该档案来源属性为 <strong>双源头融合身份 (both)</strong></li>
                <li>同时保留 <strong>舆情特质 ({collisionSourceType === 'opinion' ? '自媒体大V' : '在库类型'})</strong> 与 <strong>涉稳特质 ({collisionSourceType === 'stability' ? pendingRegisterData.groupTag : (collidedPerson.groupTag || '未指定')})</strong></li>
                <li>追加新录入的社媒账号 <code>{pendingRegisterData.nickname} ({pendingRegisterData.platform})</code> 到其社媒矩阵中</li>
              </ul>
            </div>
          )}
        </Modal>

        {/* 4. 全局标签管理 Modal */}
        <Modal
          title={
            <span>
              <SettingOutlined style={{ color: '#1890ff' }} /> 标签管理
            </span>
          }
          open={tagManagerVisible}
          onCancel={() => setTagManagerVisible(false)}
          footer={[
            <Button key="close" type="primary" onClick={() => setTagManagerVisible(false)}>
              关闭窗口
            </Button>
          ]}
          width={700}
          centered
        >
          <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px', minHeight: '380px' }}>
            {/* 左侧树形图 */}
            <div style={{ borderRight: '1px solid #f0f0f0', paddingRight: '16px' }}>
              <Space style={{ marginBottom: '10px' }}>
                <Button size="small" type="primary" icon={<PlusOutlined />} onClick={handleAddRootTag}>新建根</Button>
                <Button size="small" icon={<PlusOutlined />} disabled={!selectedTagKey} onClick={handleAddChildTag}>新建子</Button>
                <Button size="small" danger icon={<DeleteOutlined />} disabled={!selectedTagKey} onClick={handleDeleteSelectedTag}>删除</Button>
              </Space>
              
              <div style={{ maxHeight: '280px', overflowY: 'auto', border: '1px solid #f0f0f0', borderRadius: '4px', padding: '8px' }}>
                <Tree
                  showLine={{ showLeafIcon: false }}
                  treeData={getFilteredTagTree(managedTags) as any}
                  onSelect={handleSelectTagNode}
                  selectedKeys={selectedTagKey ? [selectedTagKey] : []}
                />
              </div>
            </div>

            {/* 右侧属性表单 */}
            <div>
              <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '16px' }}>
                {selectedTagKey ? '静态/层级标签属性编辑' : '请在左侧选择节点进行编辑'}
              </div>
              {selectedTagKey ? (
                <Form form={tagForm} layout="vertical" onValuesChange={handleSaveTagForm}>
                  <Form.Item
                    name="title"
                    label="标签名称"
                    rules={[{ required: true, message: '请填写标签名称' }]}
                  >
                    <Input placeholder="输入标签名称" />
                  </Form.Item>
                  <Form.Item
                    name="type"
                    label="应用板块"
                    rules={[{ required: true }]}
                  >
                    <Select
                      options={[
                        { value: 'opinion', label: '舆情标签' },
                        { value: 'stability', label: '涉稳标签' },
                      ]}
                    />
                  </Form.Item>
                  <Alert
                    message="配置联动说明"
                    description="在此修改的标签库会即时同步至整个系统的登记和合并模块，支持直接多级穿透配置。"
                    type="info"
                    showIcon
                  />
                </Form>
              ) : (
                <div style={{ height: '240px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#bfbfbf', background: '#fafafa', borderRadius: '4px' }}>
                  <SettingOutlined style={{ fontSize: '32px', marginBottom: '10px' }} />
                  <div>在左侧选择节点进行编辑</div>
                </div>
              )}
            </div>
          </div>
        </Modal>

        {/* 5. 新建/编辑虚拟身份 Modal */}
        <Modal
          title={
            <span>
              <UserAddOutlined style={{ color: '#5c56e0' }} /> {editingVirtual ? '修改虚拟身份' : '登记虚拟身份'}
            </span>
          }
          open={addVirtualVisible}
          onOk={handleVirtualFormSubmit}
          onCancel={() => setAddVirtualVisible(false)}
          okText="确认保存"
          cancelText="取消"
          width={500}
          centered
        >
          <Form form={virtualForm} layout="vertical">
            <Form.Item
              name="nickname"
              label="社交账号昵称"
            >
              <Input placeholder="输入昵称（如：重庆广电第1眼，大千画壁艺术家等）" />
            </Form.Item>
            
            <Form.Item
              name="userId"
              label="社交账号ID / 设备ID"
              rules={[{ required: true, message: '请输入账号ID / 设备ID' }]}
            >
              <Input placeholder="输入平台账号唯一ID / UID / 设备ID" />
            </Form.Item>

            <Row gutter={12}>
              <Col span={12}>
                <Form.Item
                  name="platform"
                  label="来源平台"
                  initialValue="douyin"
                  rules={[{ required: true, message: '请选择来源平台' }]}
                >
                  <Select
                    options={[
                      { value: 'weibo', label: '新浪微博 (weibo)' },
                      { value: 'douyin', label: '抖音 (douyin)' },
                      { value: 'wechat', label: '微信 (wechat)' },
                      { value: '懂车帝', label: '懂车帝' },
                      { value: '今日头条', label: '今日头条' },
                    ]}
                  />
                </Form.Item>
              </Col>
              <Col span={12}>
                <Form.Item
                  name="category"
                  label="属性分类"
                >
                  <Select
                    options={[
                      { value: '大V', label: '大V' },
                      { value: '自媒体', label: '自媒体' },
                      { value: '本地生活', label: '本地生活' },
                      { value: '房产维权', label: '房产维权' },
                      { value: '环保维权', label: '环保维权' },
                      { value: '退役军人', label: '退役军人' },
                      { value: '涉法涉诉', label: '涉法涉诉' },
                    ]}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="note"
              label="备注"
            >
              <Input.TextArea rows={3} placeholder="输入备注说明（如串联轨迹，改动说明等）" />
            </Form.Item>
          </Form>
        </Modal>

        {/* 6. 未实名虚拟身份线索大弹窗 */}
        <Modal
          title={
            <span>
              <GlobalOutlined style={{ color: '#faad14' }} /> 虚拟账号线索及取证日志
            </span>
          }
          open={virtualDetailVisible}
          onCancel={() => setVirtualDetailVisible(false)}
          footer={[
            <Button key="close" type="primary" onClick={() => setVirtualDetailVisible(false)}>
              关闭窗口
            </Button>
          ]}
          width={650}
          centered
        >
          {selectedVirtual && (
            <div>
              {/* 警示提示 */}
              <Alert
                message="网安监控线索提示"
                description="该虚拟社交账号目前尚未安全碰撞合并至真实网民档案中。系统正处于内网数据接口取证与基站定位溯源过程中。"
                type="warning"
                showIcon
                style={{ marginBottom: '16px' }}
              />

              {/* 虚拟账号基本线索 */}
              <Descriptions title="社交账号线索" bordered size="small" column={2} style={{ marginBottom: '16px' }}>
                <Descriptions.Item label="社交昵称">{selectedVirtual.nickname || <span style={{ color: '#ccc' }}>未获取</span>}</Descriptions.Item>
                <Descriptions.Item label="账号唯一ID / UID"><code>{selectedVirtual.userId}</code></Descriptions.Item>
                <Descriptions.Item label="来源平台"><Tag color="cyan">{selectedVirtual.platform || '未知平台'}</Tag></Descriptions.Item>
                <Descriptions.Item label="入库时间">{selectedVirtual.importTime}</Descriptions.Item>
                <Descriptions.Item label="备注线索说明" span={2}>{selectedVirtual.note || '通过舆情应急监测指令捕获入库，暂无其他手写备注。'}</Descriptions.Item>
              </Descriptions>

              {/* 关联的取证帖文（作为一个事件） */}
              <div>
                <div style={{ fontWeight: 600, color: '#333', marginBottom: '10px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FileSearchOutlined style={{ color: '#faad14' }} />
                  <span>关联敏感言论取证 (1起)</span>
                </div>
                
                <Card size="small" style={{ border: '1px solid #ffccc7', background: '#fff2f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#666', marginBottom: '6px' }}>
                    <strong>言论详情安全封包</strong>
                    <span>取证时间: {selectedVirtual.importTime}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#1f2937', lineHeight: '1.6', marginBottom: '8px', whiteSpace: 'pre-wrap' }}>
                    {selectedVirtual.note ? `【原始言论快照】：${selectedVirtual.note}` : `【监测敏感言论捕捉】：发现该账号在 ${selectedVirtual.platform || '对应平台'} 发布涉稳/涉敏感舆情不实讨论（哈希校验：MD5_${selectedVirtual.id}）。`}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11px', color: '#999' }}>
                    <span>作者ID: {selectedVirtual.userId}</span>
                    <Tag color="red" style={{ fontSize: '10px' }}>内网只读</Tag>
                  </div>
                </Card>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
};

export default PeopleDatabase;
