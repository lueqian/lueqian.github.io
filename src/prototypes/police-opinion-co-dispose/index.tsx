/**
 * @name 警舆同处流程原型
 */
import React from 'react';
import { App, ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import './style.css';
import { StoreProvider, useAppStore } from './store';
import { TopHeader } from './components/TopHeader';
import { MessageBoxModal } from './components/messageBox/MessageBoxModal';
import { OverviewPage } from './components/overview/OverviewPage';
import { IntranetSyncDialog } from './components/overview/IntranetSyncDialog';
import { CreateEventDialog } from './components/overview/CreateEventDialog';
import { ApprovalCenterDialog } from './components/overview/ApprovalCenterDialog';
import { CommandTemplateDialog } from './components/overview/CommandTemplateDialog';
import { BindAlertEventDialog } from './components/overview/BindAlertEventDialog';
import { EventDetailPage } from './components/detail/EventDetailPage';
import { RolePermissionPage } from './components/RolePermissionPage';

dayjs.locale('zh-cn');

const PrototypeShell: React.FC = () => {
  const { view } = useAppStore();

  return (
    <div className="jytc-root flex flex-col min-h-screen">
      <TopHeader />
      <main className="flex-1 min-w-0">
        {view === 'overview' && <OverviewPage />}
        {view === 'detail' && <EventDetailPage />}
        {view === 'rolePermissions' && <RolePermissionPage />}
      </main>

      {/* 模块一：通知中心与连接提示 */}
      <MessageBoxModal />

      {/* 模块二：业务弹窗 */}
      <IntranetSyncDialog />
      <BindAlertEventDialog />
      <CreateEventDialog />
      <ApprovalCenterDialog />
      <CommandTemplateDialog />
    </div>
  );
};

export default function PoliceOpinionCoDisposePrototype() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#075EFF',
          borderRadius: 6,
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Segoe UI", Roboto, sans-serif',
        },
      }}
    >
      <App>
        <StoreProvider>
          <PrototypeShell />
        </StoreProvider>
      </App>
    </ConfigProvider>
  );
}
