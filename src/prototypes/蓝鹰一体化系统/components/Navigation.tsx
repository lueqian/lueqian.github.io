import React, { useState } from 'react';
import {
  SafetyOutlined,
  RadarChartOutlined,
  FileTextOutlined,
  OrderedListOutlined,
  TeamOutlined,
  ToolOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  SecurityScanOutlined,
  UsergroupAddOutlined,
  MessageOutlined,
  BookOutlined,
  GlobalOutlined,
  ApartmentOutlined,
  EditOutlined,
  CameraOutlined,
  DesktopOutlined,
  ThunderboltOutlined,
  SafetyCertificateOutlined,
  BranchesOutlined,
  SettingOutlined,
  DownOutlined,
  RightOutlined,
  AppstoreOutlined,
  SyncOutlined,
  LineChartOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import { Tooltip, Popover } from 'antd';

export interface NavigationProps {
  activeKey: string;
  onSelect: (key: string) => void;
  collapsed: boolean;
  onCollapse: (collapsed: boolean) => void;
}

interface SubMenuItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  tag?: string;
}

interface MenuItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  tag?: string;
  children?: SubMenuItem[];
}

// 顶部【核心场景演示】专用目录
const scenarioMenuItems: MenuItem[] = [
  {
    key: 'scenario-direct-provincial',
    label: '免审直通省厅',
    icon: <ThunderboltOutlined style={{ color: '#1677ff' }} />,
    tag: '场景 1',
  },
  {
    key: 'scenario-city-audit',
    label: '市局审核拦截',
    icon: <SafetyCertificateOutlined style={{ color: '#faad14' }} />,
    tag: '场景 2',
  },
  {
    key: 'scenario-cross-tenant-instruction',
    label: '跨租户指令抢占',
    icon: <ApartmentOutlined style={{ color: '#722ed1' }} />,
    tag: '场景 3',
  },
  {
    key: 'scenario-secondary-dispatch',
    label: '市局二次转派',
    icon: <BranchesOutlined style={{ color: '#13c2c2' }} />,
    tag: '场景 4',
  },
  {
    key: 'scenario-cross-tenant-config',
    label: '跨租户后台配置',
    icon: <SettingOutlined style={{ color: '#52c41a' }} />,
    tag: '场景 5',
  },
  {
    key: 'scenario-joint-disposal-failure',
    label: '联合处置与容灾',
    icon: <SyncOutlined style={{ color: '#ef4444' }} />,
    tag: '场景 6',
  },
  {
    key: 'scenario-weighted-buzz',
    label: '加权声量模型（符合条件）',
    icon: <LineChartOutlined style={{ color: '#1677ff' }} />,
    tag: '场景 7',
  },
  {
    key: 'scenario-joint-bottom-up',
    label: '基层直报与跨网审批',
    icon: <SecurityScanOutlined style={{ color: '#722ed1' }} />,
    tag: '场景 8',
  },
  {
    key: 'scenario-joint-top-down',
    label: '情指指令免审直派',
    icon: <ThunderboltOutlined style={{ color: '#ff4d4f' }} />,
    tag: '场景 9',
  },
];

// 既有系统标准业务功能（警舆同处解耦为二级菜单）
const standardMenuItems: MenuItem[] = [
  {
    key: 'police-opinion-joint-group',
    label: '警舆同处',
    icon: <SecurityScanOutlined />,
    children: [
      {
        key: 'ai-opinion-detect',
        label: 'AI识警',
        icon: <RadarChartOutlined style={{ fontSize: 13 }} />,
        tag: '互联网端',
      },
      {
        key: 'police-opinion-joint',
        label: '警舆同处',
        icon: <SecurityScanOutlined style={{ fontSize: 13 }} />,
        tag: '情指协同',
      },
    ],
  },
  { key: 'manual-report', label: '手工上报', icon: <EditOutlined /> },
  { key: 'source-control', label: '源头防控', icon: <SafetyOutlined /> },
  { key: 'source-control-cq', label: '源头防控（cq）', icon: <SafetyOutlined /> },
  { key: 'monitor-warning', label: '监测预警', icon: <RadarChartOutlined /> },
  { key: 'emergency-response', label: '应急处置', icon: <FileTextOutlined /> },
  { key: 'review-summary', label: '复盘总结', icon: <OrderedListOutlined /> },
  { key: 'toolbox', label: '工具箱', icon: <ToolOutlined /> },
  { key: 'people-database', label: '人员库', icon: <UsergroupAddOutlined /> },
  { key: 'stability-maintenance', label: '稳情库', icon: <MessageOutlined /> },
  { key: 'publications-management', label: '刊物管理', icon: <BookOutlined /> },
  { key: 'link-collection', label: '截图取证', icon: <CameraOutlined /> },
  { key: 'client-ledger-entry', label: '客户端工作台', icon: <DesktopOutlined /> },
  { key: 'internet-data-screen', label: '互联网大屏', icon: <GlobalOutlined /> },
  { key: 'intranet-data-screen', label: '内网大屏', icon: <ApartmentOutlined /> },
];

const Navigation: React.FC<NavigationProps> = ({
  activeKey,
  onSelect,
  collapsed,
  onCollapse,
}) => {
  const isStandardActive = standardMenuItems.some(
    (item) => item.key === activeKey || (item.children && item.children.some((c) => c.key === activeKey))
  );
  // 默认折叠业务功能模块，聚焦场景闭环演示；若选中的是既有业务模块则自动展开
  const [standardCollapsed, setStandardCollapsed] = useState<boolean>(!isStandardActive);

  // 警舆同处二级菜单展开状态（默认展开）
  const [jointSubmenuOpen, setJointSubmenuOpen] = useState<boolean>(true);

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-menu">
        {/* 1. 核心场景演示分组（顶部归集，高优先级展示） */}
        {!collapsed && (
          <div className="menu-group-header">
            核心场景演示
          </div>
        )}
        {scenarioMenuItems.map((item) => {
          const menuItemNode = (
            <div
              key={item.key}
              className={`menu-item ${activeKey === item.key ? 'active' : ''}`}
              onClick={() => onSelect(item.key)}
              style={{
                ...(activeKey === item.key ? { background: '#e6f4ff', fontWeight: 600 } : {}),
                padding: '10px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: 1 }}>
                <span className="menu-icon" style={{ minWidth: 20, marginRight: 8 }}>{item.icon}</span>
                {!collapsed && (
                  <span className="menu-label" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {item.label}
                  </span>
                )}
              </div>
              {!collapsed && item.tag && (
                <span className="scenario-nav-tag" style={{ flexShrink: 0, marginLeft: 4 }}>
                  {item.tag}
                </span>
              )}
            </div>
          );

          return collapsed ? (
            <Tooltip key={item.key} placement="right" title={item.label}>
              {menuItemNode}
            </Tooltip>
          ) : (
            menuItemNode
          );
        })}

        {/* 2. 既有业务功能模块（默认折叠收纳，点击可展开） */}
        {!collapsed && (
          <div
            className="menu-group-header collapsible-group-header"
            onClick={() => setStandardCollapsed(!standardCollapsed)}
            style={{
              marginTop: 14,
              padding: '8px 12px',
              margin: '14px 8px 6px',
              background: '#f8fafc',
              borderRadius: 6,
              border: '1px solid #e2e8f0',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              userSelect: 'none',
              transition: 'all 0.2s ease',
            }}
            title={standardCollapsed ? '点击展开业务功能模块' : '点击收起业务功能模块'}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 12, fontWeight: 600 }}>
              <AppstoreOutlined style={{ fontSize: 13, color: isStandardActive ? '#1677ff' : '#94a3b8' }} />
              <span>业务功能模块</span>
              <span style={{ fontSize: 11, color: '#94a3b8', fontWeight: 'normal' }}>
                ({standardMenuItems.length})
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              {isStandardActive && standardCollapsed && (
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#1677ff', display: 'inline-block' }} />
              )}
              <span style={{ fontSize: 10, color: '#94a3b8', display: 'flex', alignItems: 'center' }}>
                <DownOutlined style={{ transform: standardCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }} />
              </span>
            </div>
          </div>
        )}

        {/* 展开时展示业务功能列表 */}
        {!collapsed && !standardCollapsed && (
          <div className="standard-menu-items-container">
            {standardMenuItems.map((item) => {
              // 带有二级子菜单的项（如警舆同处）
              if (item.children && item.children.length > 0) {
                const isChildActive = item.children.some((c) => c.key === activeKey);
                return (
                  <div key={item.key} className="submenu-group">
                    <div
                      className={`menu-item submenu-parent ${isChildActive ? 'parent-active' : ''}`}
                      onClick={() => setJointSubmenuOpen(!jointSubmenuOpen)}
                      style={{
                        padding: '9px 14px 9px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        cursor: 'pointer',
                        color: isChildActive ? '#1677ff' : '#262626',
                        fontWeight: isChildActive ? 600 : 'normal',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <span className="menu-icon" style={{ minWidth: 20, marginRight: 8 }}>{item.icon}</span>
                        <span className="menu-label">{item.label}</span>
                      </div>
                      <span style={{ fontSize: 10, color: '#94a3b8', display: 'flex', alignItems: 'center' }}>
                        <DownOutlined
                          style={{
                            transform: jointSubmenuOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
                            transition: 'transform 0.2s',
                          }}
                        />
                      </span>
                    </div>

                    {/* 二级子菜单列表 */}
                    {jointSubmenuOpen && (
                      <div className="submenu-children-list" style={{ background: '#f8fafc', padding: '2px 0' }}>
                        {item.children.map((sub) => {
                          const isSubActive = activeKey === sub.key;
                          return (
                            <div
                              key={sub.key}
                              className={`menu-item submenu-child ${isSubActive ? 'active' : ''}`}
                              onClick={() => onSelect(sub.key)}
                              style={{
                                padding: '8px 14px 8px 44px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                fontSize: 13,
                                ...(isSubActive
                                  ? { background: '#e6f4ff', color: '#1677ff', fontWeight: 600 }
                                  : { color: '#4b5563' }),
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                {sub.icon && <span style={{ color: isSubActive ? '#1677ff' : '#64748b' }}>{sub.icon}</span>}
                                <span>{sub.label}</span>
                              </div>
                              {sub.tag && (
                                <span
                                  style={{
                                    fontSize: 10,
                                    padding: '1px 5px',
                                    borderRadius: 3,
                                    background: isSubActive ? '#bae0ff' : '#e2e8f0',
                                    color: isSubActive ? '#0958d9' : '#64748b',
                                  }}
                                >
                                  {sub.tag}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <div
                  key={item.key}
                  className={`menu-item ${activeKey === item.key ? 'active' : ''}`}
                  onClick={() => onSelect(item.key)}
                  style={{ padding: '9px 14px 9px 24px' }}
                >
                  <span className="menu-icon" style={{ minWidth: 20, marginRight: 8 }}>{item.icon}</span>
                  <span className="menu-label">{item.label}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* 侧边栏极窄折叠模式时的展示 */}
        {collapsed && (
          <div style={{ marginTop: 12, borderTop: '1px solid #f0f0f0', paddingTop: 8 }}>
            <Tooltip placement="right" title={standardCollapsed ? "展开业务功能模块" : "收起业务功能模块"}>
              <div
                className={`menu-item ${isStandardActive ? 'active' : ''}`}
                onClick={() => setStandardCollapsed(!standardCollapsed)}
                style={{ justifyContent: 'center', color: standardCollapsed ? '#94a3b8' : '#1677ff' }}
              >
                <AppstoreOutlined />
              </div>
            </Tooltip>
            {!standardCollapsed && standardMenuItems.map((item) => {
              if (item.children && item.children.length > 0) {
                const isChildActive = item.children.some((c) => c.key === activeKey);
                return (
                  <Popover
                    key={item.key}
                    placement="rightTop"
                    trigger="hover"
                    content={
                      <div style={{ padding: '4px 0', minWidth: 150 }}>
                        <div style={{ padding: '4px 10px', fontSize: 12, fontWeight: 600, color: '#8c8c8c', borderBottom: '1px solid #f0f0f0', marginBottom: 4 }}>
                          {item.label}
                        </div>
                        {item.children.map((sub) => {
                          const isSubActive = activeKey === sub.key;
                          return (
                            <div
                              key={sub.key}
                              onClick={() => onSelect(sub.key)}
                              style={{
                                padding: '7px 10px',
                                fontSize: 13,
                                cursor: 'pointer',
                                borderRadius: 4,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                background: isSubActive ? '#e6f4ff' : 'transparent',
                                color: isSubActive ? '#1677ff' : '#262626',
                                fontWeight: isSubActive ? 600 : 'normal',
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                {sub.icon}
                                <span>{sub.label}</span>
                              </div>
                              {sub.tag && <span style={{ fontSize: 10, color: '#8c8c8c' }}>{sub.tag}</span>}
                            </div>
                          );
                        })}
                      </div>
                    }
                  >
                    <div
                      className={`menu-item ${isChildActive ? 'active' : ''}`}
                      style={{ justifyContent: 'center' }}
                    >
                      <span className="menu-icon">{item.icon}</span>
                    </div>
                  </Popover>
                );
              }

              return (
                <Tooltip key={item.key} placement="right" title={item.label}>
                  <div
                    className={`menu-item ${activeKey === item.key ? 'active' : ''}`}
                    onClick={() => onSelect(item.key)}
                    style={{ justifyContent: 'center' }}
                  >
                    <span className="menu-icon">{item.icon}</span>
                  </div>
                </Tooltip>
              );
            })}
          </div>
        )}
      </div>
      <div className="sidebar-footer">
        <div
          className="collapse-btn"
          onClick={() => onCollapse(!collapsed)}
        >
          {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          {!collapsed && <span>收起侧边栏</span>}
        </div>
      </div>
    </aside>
  );
};

export default Navigation;
