import React, { useState } from 'react';
import { App, Button, Switch, Tag } from 'antd';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  Globe,
  Info,
  Shield,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { PERMISSION_META } from '../mock-data';
import { useAppStore } from '../store';
import { PermissionKey } from '../types';

const END_SIDE_PERMS = PERMISSION_META.filter((p) => p.group === 'endSide');
const OPERATION_PERMS = PERMISSION_META.filter((p) => p.group === 'operation');

const INTERNET_END_KEYS: PermissionKey[] = END_SIDE_PERMS.filter(
  (p) => p.network === 'internet'
).map((p) => p.key);

const POLICE_END_KEYS: PermissionKey[] = END_SIDE_PERMS.filter(
  (p) => p.network === 'police'
).map((p) => p.key);

export const RolePermissionPage: React.FC = () => {
  const { message } = App.useApp();
  const {
    roles,
    currentUser,
    switchRole,
    updateRolePermission,
    batchUpdateRolePermissions,
    setView,
    setNetworkEnv,
  } = useAppStore();

  const [selectedRoleId, setSelectedRoleId] = useState<string>(currentUser.id);
  const targetRole = roles.find((r) => r.id === selectedRoleId) || roles[0];

  const copyPermCode = (code: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    message.success(`已复制权限编码：${code}`);
  };

  const toggleNetworkBundle = (network: 'internet' | 'police') => {
    const keys = network === 'internet' ? INTERNET_END_KEYS : POLICE_END_KEYS;
    const allEnabled = keys.every((k) => !!targetRole.permissions[k]);
    const patch: Partial<Record<PermissionKey, boolean>> = {};
    keys.forEach((k) => {
      patch[k] = !allEnabled;
    });
    batchUpdateRolePermissions(targetRole.id, patch);
    message.success(
      `${!allEnabled ? '已全开' : '已关闭'}「${targetRole.roleName}」的${
        network === 'internet' ? '互联网端' : '公安网端'
      }展示权限`
    );
  };

  const renderNetworkBadge = (network: 'internet' | 'police' | 'both') => {
    if (network === 'internet') {
      return (
        <Tag
          color="blue"
          className="!m-0 text-[11px] !inline-flex !items-center gap-1 whitespace-nowrap"
        >
          <Globe className="w-3 h-3 shrink-0" />
          <span>互联网端可见</span>
        </Tag>
      );
    }
    if (network === 'police') {
      return (
        <Tag
          color="geekblue"
          className="!m-0 text-[11px] !inline-flex !items-center gap-1 whitespace-nowrap"
        >
          <Shield className="w-3 h-3 shrink-0" />
          <span>公安网端可见</span>
        </Tag>
      );
    }
    return (
      <Tag color="cyan" className="!m-0 text-[11px] whitespace-nowrap">
        双端通用
      </Tag>
    );
  };

  return (
    <div className="p-4 max-w-[1640px] mx-auto space-y-4">
      {/* 顶部标题栏 */}
      <header className="bg-white rounded-lg border border-[#EAECEF] px-5 py-3.5 flex items-center justify-between gap-4 flex-wrap shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
        <div className="flex items-center gap-3">
          <Button
            icon={<ArrowLeft className="w-3.5 h-3.5" />}
            onClick={() => setView('overview')}
          >
            返回警舆同处工作台
          </Button>
          <div className="h-5 w-[1px] bg-[#E5E7EB]" />
          <div>
            <div className="text-[16px] font-bold text-[#222] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#075EFF]" />
              <span>后台 · 角色权限管理</span>
              <Tag color="blue" className="!m-0 text-[11px]">
                端侧权限实时生效
              </Tag>
            </div>
            <div className="text-[12px] text-[#666] mt-0.5">
              按「互联网端可见」与「公安网端可见」拆分事件详情、布控、处置、报告、复盘子模块权限，切换业务工作台即可验证端侧显隐效果
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            icon={<Globe className="w-3.5 h-3.5" />}
            onClick={() => {
              if (currentUser.id !== targetRole.id) {
                switchRole(targetRole.id);
              }
              setNetworkEnv('internet');
              setView('overview');
            }}
          >
            以该角色前往互联网端验证
          </Button>
          <Button
            type="primary"
            icon={<Shield className="w-3.5 h-3.5" />}
            onClick={() => {
              if (currentUser.id !== targetRole.id) {
                switchRole(targetRole.id);
              }
              setNetworkEnv('police');
              setView('overview');
            }}
          >
            以该角色前往公安网端验证
          </Button>
        </div>
      </header>

      {/* 主体左右双栏 */}
      <div className="flex items-start gap-4 flex-col lg:flex-row">
        {/* 左侧角色列表 */}
        <aside className="w-full lg:w-[320px] shrink-0 bg-white rounded-lg border border-[#EAECEF] p-3.5 space-y-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
          <div className="flex items-center justify-between px-1 pb-1 border-b border-[#F0F0F0]">
            <span className="text-[14px] font-bold text-[#222]">系统角色列表</span>
            <span className="text-[12px] text-[#666]">{roles.length} 个角色</span>
          </div>

          <div className="space-y-2">
            {roles.map((role) => {
              const selected = role.id === targetRole.id;
              const isCurrent = role.id === currentUser.id;
              const internetEnabled = INTERNET_END_KEYS.filter(
                (k) => !!role.permissions[k]
              ).length;
              const policeEnabled = POLICE_END_KEYS.filter(
                (k) => !!role.permissions[k]
              ).length;

              return (
                <div
                  key={role.id}
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all space-y-1.5 ${
                    selected
                      ? 'border-[#075EFF] bg-[#F5F8FF] shadow-[0_2px_8px_rgba(7,94,255,0.08)]'
                      : 'border-[#E5E7EB] bg-white hover:border-[#075EFF]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-bold text-[#222] truncate">
                      {role.roleName}
                    </span>
                    <Tag color={isCurrent ? 'blue' : 'default'} className="!m-0 text-[11px] shrink-0">
                      {role.deptName}
                    </Tag>
                  </div>

                  <div className="text-[12px] text-[#555] flex items-center justify-between">
                    <span>{role.name}</span>
                    {isCurrent && (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#009966] font-medium">
                        <CheckCircle2 className="w-3 h-3" />
                        当前视角
                      </span>
                    )}
                  </div>

                  <div className="text-[11.5px] text-[#666] leading-snug">
                    {role.description}
                  </div>

                  <div className="pt-1.5 border-t border-[#F0F2F5] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="px-1.5 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] font-medium">
                        互联网 {internetEnabled}/{INTERNET_END_KEYS.length}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-[#EEF2FF] text-[#3730A3] font-medium">
                        公安网 {policeEnabled}/{POLICE_END_KEYS.length}
                      </span>
                    </div>

                    {!isCurrent && (
                      <Button
                        size="small"
                        type="link"
                        className="!p-0 !h-auto text-[11.5px]"
                        icon={<UserCheck className="w-3 h-3" />}
                        onClick={(e) => {
                          e.stopPropagation();
                          switchRole(role.id);
                        }}
                      >
                        切为此角色
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* 右侧权限配置面板 */}
        <section className="flex-1 min-w-0 space-y-4">
          {/* 角色摘要与批量操作头 */}
          <div className="bg-white rounded-lg border border-[#EAECEF] p-4 flex items-center justify-between gap-3 flex-wrap shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[15px] font-bold text-[#222]">
                  {targetRole.roleName}
                </span>
                <Tag color="blue" className="!m-0">
                  所属部门：{targetRole.deptName}
                </Tag>
                {targetRole.id === currentUser.id && (
                  <Tag color="success" className="!m-0">
                    正在演示该角色（修改即时生效）
                  </Tag>
                )}
              </div>
              <div className="text-[12.5px] text-[#666]">{targetRole.description}</div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Button
                size="small"
                icon={<Globe className="w-3.5 h-3.5" />}
                onClick={() => toggleNetworkBundle('internet')}
              >
                {INTERNET_END_KEYS.every((k) => !!targetRole.permissions[k])
                  ? '关闭全部互联网端权限'
                  : '全开互联网端权限'}
              </Button>
              <Button
                size="small"
                icon={<Shield className="w-3.5 h-3.5" />}
                onClick={() => toggleNetworkBundle('police')}
              >
                {POLICE_END_KEYS.every((k) => !!targetRole.permissions[k])
                  ? '关闭全部公安网端权限'
                  : '全开公安网端权限'}
              </Button>
            </div>
          </div>

          {/* 区块一：6 项核心端侧展示权限 */}
          <div className="bg-white rounded-lg border border-[#EAECEF] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <div className="px-5 py-3.5 border-b border-[#F0F0F0] flex items-center justify-between flex-wrap gap-2 bg-[#FAFBFF]">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded bg-[#075EFF]" />
                <span className="text-[14.5px] font-bold text-[#222]">
                  警舆同处 · 端侧子模块权限（6 项）
                </span>
              </div>
              <span className="text-[12px] text-[#666]">
                端侧与业务子模块独立控制，严禁互联网端操作处置 / 报告 / 复盘
              </span>
            </div>

            <div className="divide-y divide-[#F0F2F5]">
              {END_SIDE_PERMS.map((perm) => {
                const checked = !!targetRole.permissions[perm.key];
                return (
                  <div
                    key={perm.key}
                    className="px-5 py-3.5 flex items-start justify-between gap-4 hover:bg-[#FAFBFD] transition-colors"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Tag className="!m-0 text-[11px] font-semibold bg-[#F3F4F6] text-[#333] border-[#E5E7EB]">
                          {perm.moduleName}
                        </Tag>
                        <span className="text-[13.5px] font-bold text-[#222]">
                          {perm.label}
                        </span>
                        {renderNetworkBadge(perm.network)}
                        <button
                          type="button"
                          onClick={() => copyPermCode(perm.key)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#E2E8F0] font-mono text-[11.5px] text-[#075EFF] hover:border-[#075EFF] cursor-pointer"
                          title="点击复制权限编码"
                        >
                          <span>{perm.key}</span>
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="text-[12.5px] text-[#555] leading-relaxed">
                        {perm.desc}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0 pt-1">
                      <span
                        className={`text-[12px] font-medium ${
                          checked ? 'text-[#009966]' : 'text-[#999]'
                        }`}
                      >
                        {checked ? '已授权' : '未授权'}
                      </span>
                      <Switch
                        checked={checked}
                        onChange={(val) =>
                          updateRolePermission(targetRole.id, perm.key, val)
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 区块二：辅助业务操作与通知权限 */}
          <div className="bg-white rounded-lg border border-[#EAECEF] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
            <div className="px-5 py-3.5 border-b border-[#F0F0F0] flex items-center justify-between flex-wrap gap-2 bg-[#FAFBFF]">
              <div className="flex items-center gap-2">
                <span className="w-1 h-4 rounded bg-[#009966]" />
                <span className="text-[14.5px] font-bold text-[#222]">
                  警舆同处 · 业务操作与消息通知权限（5 项）
                </span>
              </div>
              <span className="text-[12px] text-[#666]">
                控制公安网警情接报台账与互联网手工建单、审批及导出按钮显隐
              </span>
            </div>

            <div className="divide-y divide-[#F0F2F5]">
              {OPERATION_PERMS.map((perm) => {
                const checked = !!targetRole.permissions[perm.key];
                return (
                  <div
                    key={perm.key}
                    className="px-5 py-3 flex items-start justify-between gap-4 hover:bg-[#FAFBFD] transition-colors"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13.5px] font-semibold text-[#222]">
                          {perm.label}
                        </span>
                        {renderNetworkBadge(perm.network)}
                        <span className="font-mono text-[11px] text-[#64748B]">
                          {perm.key}
                        </span>
                      </div>
                      <div className="text-[12.5px] text-[#666]">{perm.desc}</div>
                    </div>
                    <Switch
                      checked={checked}
                      onChange={(val) =>
                        updateRolePermission(targetRole.id, perm.key, val)
                      }
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* 底部规则提示条 */}
          <div className="bg-[#F5F8FF] border border-[#D8E2FF] rounded-lg px-4 py-3 text-[12.5px] text-[#1E3A8A] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#075EFF] shrink-0 mt-0.5" />
            <div className="space-y-1 leading-relaxed">
              <div>
                <strong>端侧功能边界说明：</strong>
                互联网端仅开放「事件详情」与「布控」，严禁操作【处置】【报告】【复盘】；公安网端虽命名为查看权限，实际包含对应【事件详情】【处置】【报告】【复盘】子模块的全部交互操作权限。
              </div>
              <div>
                <strong>部门可见隔离：</strong>
                互联网端新建事件配置的「可见/协同部门」单向同步至公安网端后，双端沿用同一套部门交集过滤规则。
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
