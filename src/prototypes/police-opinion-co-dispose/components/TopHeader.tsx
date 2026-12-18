import React, { useState } from 'react';
import {
  Badge,
  Button,
  Dropdown,
  Popover,
  Segmented,
  Switch,
  Tag,
  Tooltip,
  type MenuProps,
} from 'antd';
import {
  Bell,
  ChevronDown,
  Globe,
  Radio,
  Shield,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { PERMISSION_META } from '../mock-data';
import { useAppStore } from '../store';
import { NetworkEnv } from '../types';

export const TopHeader: React.FC = () => {
  const {
    networkEnv,
    setNetworkEnv,
    roles,
    currentUser,
    switchRole,
    togglePermission,
    view,
    setView,
    activeEvent,
    backToOverview,
    visibleMessages,
    setUnreadDialogOpen,
    wsStatus,
    setWsStatus,
    pushSimulatedMessage,
    visibleEvents,
  } = useAppStore();

  const [roleOpen, setRoleOpen] = useState(false);

  const endSidePerms = PERMISSION_META.filter((p) => p.group === 'endSide');

  const messageDemoMenu: MenuProps['items'] = [
    {
      key: 'JYTC_INTRANET_ALERT',
      label: (
        <div className="flex items-center justify-between gap-4 py-0.5">
          <span>推送：专网警情同步通知提醒</span>
          <Tag color="geekblue" className="!m-0 text-[11px]">
            公安网端
          </Tag>
        </div>
      ),
      onClick: () => pushSimulatedMessage('JYTC_INTRANET_ALERT'),
    },
    {
      key: 'JYTC_REPORT_AUDIT',
      label: (
        <div className="flex items-center justify-between gap-4 py-0.5">
          <span>推送：警舆同处待审批消息</span>
          <Tag color="blue" className="!m-0 text-[11px]">
            互联网端
          </Tag>
        </div>
      ),
      onClick: () => pushSimulatedMessage('JYTC_REPORT_AUDIT'),
    },
    {
      key: 'JYTC_KEY_SOURCE_POST',
      label: (
        <div className="flex items-center justify-between gap-4 py-0.5">
          <span>推送：重点源新帖提醒</span>
          <Tag color="blue" className="!m-0 text-[11px]">
            互联网端
          </Tag>
        </div>
      ),
      onClick: () => pushSimulatedMessage('JYTC_KEY_SOURCE_POST'),
    },
    {
      key: 'EXECUTE_LOG_TIMEOUT',
      label: (
        <div className="flex items-center justify-between gap-4 py-0.5">
          <span>推送：指令即将超时提醒</span>
          <Tag color="geekblue" className="!m-0 text-[11px]">
            公安网端
          </Tag>
        </div>
      ),
      onClick: () => pushSimulatedMessage('EXECUTE_LOG_TIMEOUT'),
    },
    {
      key: 'SCHEDULE_NOTICE',
      label: (
        <div className="flex items-center justify-between gap-4 py-0.5">
          <span>推送：值班排班变更通知</span>
          <Tag color="default" className="!m-0 text-[11px]">
            双端
          </Tag>
        </div>
      ),
      onClick: () => pushSimulatedMessage('SCHEDULE_NOTICE'),
    },
    { type: 'divider' },
    {
      key: 'ws-open',
      label: (
        <span className="flex items-center gap-1.5 text-emerald-600">
          <Wifi className="w-3.5 h-3.5" /> 连接状态：正常在线
        </span>
      ),
      onClick: () => setWsStatus('open'),
    },
    {
      key: 'ws-connecting',
      label: (
        <span className="flex items-center gap-1.5 text-amber-600">
          <Radio className="w-3.5 h-3.5" /> 连接状态：正在重连
        </span>
      ),
      onClick: () => setWsStatus('connecting'),
    },
    {
      key: 'ws-closed',
      label: (
        <span className="flex items-center gap-1.5 text-red-600">
          <WifiOff className="w-3.5 h-3.5" /> 连接状态：断开连接
        </span>
      ),
      onClick: () => setWsStatus('closed'),
    },
  ];

  const rolePopoverContent = (
    <div className="w-[430px] space-y-3">
      <div>
        <div className="text-[13px] font-semibold text-[#222] mb-1.5 flex items-center justify-between">
          <span>快速切换演示角色（验证端侧与部门隔离）</span>
          <span className="text-[11px] font-normal text-[#666]">
            当前可见 {visibleEvents.length} 条事件
          </span>
        </div>
        <div className="grid grid-cols-1 gap-1.5 max-h-[210px] overflow-y-auto pr-1 jytc-scroll">
          {roles.map((preset) => {
            const active = preset.id === currentUser.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => switchRole(preset.id)}
                className={`text-left px-3 py-2 rounded-md border transition-all cursor-pointer ${
                  active
                    ? 'border-[#075EFF] bg-[#075EFF]/5'
                    : 'border-[#E5E7EB] bg-white hover:border-[#075EFF]/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[13px] font-semibold text-[#222]">
                    {preset.roleName}
                  </span>
                  <Tag
                    color={active ? 'blue' : 'default'}
                    className="!m-0 text-[11px]"
                  >
                    {preset.deptName}
                  </Tag>
                </div>
                <div className="text-[11px] text-[#666] mt-0.5 leading-snug">
                  {preset.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[#EEEEEE] pt-2.5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[13px] font-semibold text-[#222]">
            端侧子模块权限快捷开关
          </span>
          <Button
            type="link"
            size="small"
            className="!p-0 !h-auto text-[12px]"
            onClick={() => {
              setRoleOpen(false);
              setView('rolePermissions');
            }}
          >
            打开完整角色权限管理 →
          </Button>
        </div>
        <div className="space-y-1.5 max-h-[200px] overflow-y-auto pr-1 jytc-scroll">
          {endSidePerms.map((perm) => (
            <div
              key={perm.key}
              className="flex items-center justify-between gap-3 px-2.5 py-1.5 rounded bg-[#F9FAFB] border border-[#F0F0F0]"
            >
              <div className="min-w-0">
                <div className="text-[12px] font-medium text-[#222] flex items-center gap-1.5 flex-wrap">
                  <span>{perm.label}</span>
                  <Tag
                    color={perm.network === 'internet' ? 'blue' : 'geekblue'}
                    className="!m-0 text-[10px] px-1 leading-4"
                  >
                    {perm.network === 'internet' ? '互联网端' : '公安网端'}
                  </Tag>
                </div>
              </div>
              <Switch
                size="small"
                checked={!!currentUser.permissions[perm.key]}
                onChange={() => togglePermission(perm.key)}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const isPolice = networkEnv === 'police';

  return (
    <header
      className={`h-[56px] bg-white border-b px-4 flex items-center justify-between sticky top-0 z-30 shadow-[0_2px_10px_rgba(7,94,255,0.06)] ${
        isPolice ? 'border-[#CBD5E1]' : 'border-[#E5E7EB]'
      }`}
    >
      {/* 左侧平台标识与面包屑 */}
      <div className="flex items-center gap-3 min-w-0">
        <div
          onClick={backToOverview}
          className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        >
          <div
            className={`w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-sm transition-colors ${
              isPolice ? 'bg-[#1E3A8A]' : 'bg-[#075EFF]'
            }`}
          >
            {isPolice ? <Shield className="w-4 h-4" /> : <Globe className="w-4 h-4" />}
          </div>
          <div>
            <div className="text-[15px] font-bold text-[#222] leading-tight group-hover:text-[#075EFF] transition-colors flex items-center gap-1.5">
              <span>一体化智控平台 · 警舆同处</span>
            </div>
            <div className="text-[11px] text-[#666] leading-tight">
              {isPolice
                ? '公安网端（专网）· 警情接收关联与处置报告复盘'
                : '互联网端 · 手动建单与线上舆情布控'}
            </div>
          </div>
        </div>

        <span className="text-[#D1D5DB] mx-1">/</span>

        <nav className="flex items-center gap-1 text-[13px]">
          <button
            type="button"
            onClick={backToOverview}
            className={`px-2.5 py-1 rounded transition-colors cursor-pointer whitespace-nowrap ${
              view === 'overview'
                ? 'text-[#075EFF] bg-[#075EFF]/8 font-semibold'
                : 'text-[#666] hover:text-[#075EFF]'
            }`}
          >
            事件总览列表
          </button>
          <button
            type="button"
            onClick={() => setView('rolePermissions')}
            className={`px-2.5 py-1 rounded transition-colors cursor-pointer whitespace-nowrap inline-flex items-center gap-1 ${
              view === 'rolePermissions'
                ? 'text-[#075EFF] bg-[#075EFF]/8 font-semibold'
                : 'text-[#666] hover:text-[#075EFF]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            角色权限管理
          </button>
          {view === 'detail' && activeEvent && (
            <>
              <span className="text-[#D1D5DB]">/</span>
              <span className="text-[#222] font-medium max-w-[240px] truncate">
                {activeEvent.title}
              </span>
            </>
          )}
        </nav>
      </div>

      {/* 右侧网络端切换、角色切换、消息模拟与通知铃铛 */}
      <div className="flex items-center gap-2 shrink-0">
        {/* 双端运行环境切换器 */}
        <div className="flex items-center gap-1.5 bg-[#F4F6FA] p-0.5 rounded-lg border border-[#E2E8F0]">
          <Segmented
            size="small"
            value={networkEnv}
            onChange={(val) => setNetworkEnv(val as NetworkEnv)}
            options={[
              {
                label: (
                  <span className="inline-flex items-center gap-1 px-1 font-medium">
                    <Shield className="w-3.5 h-3.5 text-[#1E3A8A]" />
                    公安网端
                  </span>
                ),
                value: 'police',
              },
              {
                label: (
                  <span className="inline-flex items-center gap-1 px-1 font-medium">
                    <Globe className="w-3.5 h-3.5 text-[#075EFF]" />
                    互联网端
                  </span>
                ),
                value: 'internet',
              },
            ]}
          />
        </div>

        {/* 视角与权限切换 */}
        <Popover
          content={rolePopoverContent}
          trigger="click"
          placement="bottomRight"
          open={roleOpen}
          onOpenChange={setRoleOpen}
        >
          <Button
            size="small"
            className="!h-8 !px-2.5 !flex !items-center !gap-1.5 border-[#D8E2FF] bg-[#F5F8FF] text-[#075EFF] hover:!border-[#075EFF]"
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span className="text-[12px] font-medium">
              {currentUser.deptName} · {currentUser.name.split('（')[0]}
            </span>
            <ChevronDown className="w-3.5 h-3.5 opacity-70" />
          </Button>
        </Popover>

        {/* 消息演示菜单 */}
        <Dropdown menu={{ items: messageDemoMenu }} trigger={['click']} placement="bottomRight">
          <Button
            size="small"
            className="!h-8 !px-2.5 !flex !items-center !gap-1.5 text-[#333]"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#075EFF]" />
            <span className="text-[12px]">消息模拟</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-60" />
          </Button>
        </Dropdown>

        {/* 模块一：通知铃铛入口 */}
        <Tooltip title="未读指令消息提醒" placement="bottom">
          <button
            type="button"
            onClick={() => setUnreadDialogOpen(true)}
            aria-label="未读指令消息提醒"
            className="relative w-9 h-9 rounded-lg flex items-center justify-center text-[#333] hover:bg-[#075EFF]/8 hover:text-[#075EFF] transition-colors cursor-pointer"
          >
            <Badge
              count={visibleMessages.length}
              overflowCount={99}
              size="small"
              offset={[-2, 2]}
            >
              <Bell className="w-[19px] h-[19px] text-[#333]" />
            </Badge>
          </button>
        </Tooltip>
      </div>
    </header>
  );
};
