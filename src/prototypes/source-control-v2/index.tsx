/**
 * @name 源头防控2.0优化原型
 */
import React from 'react';
import { App, ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import './style.css';
import { StoreProvider, useAppStore } from './store';
import { TopDemoBar } from './components/TopDemoBar';
import { OptionBar } from './components/OptionBar';
import { TodayView } from './components/TodayView';
import { CalendarView } from './components/CalendarView';
import { DutyView } from './components/DutyView';
import { DutyAnalysisView } from './components/DutyAnalysisView';
import { TaskAssignModal } from './components/TaskAssignModal';
import { NodeConfigModal } from './components/NodeConfigModal';
import { AllTasksModal } from './components/AllTasksModal';
import { QuotaAdminModal } from './components/QuotaAdminModal';
import { TaskDetailPage } from './components/TaskDetailPage';

dayjs.locale('zh-cn');

const PrototypeShell: React.FC = () => {
  const { pageMode, displayView } = useAppStore();

  return (
    <div className="sc2-root flex flex-col min-h-screen">
      <TopDemoBar />

      <main className="flex-1 min-w-0">
        {pageMode === 'workbench' ? (
          <div className="max-w-[1720px] w-[96%] mx-auto py-4 flex flex-col gap-4">
            <OptionBar />
            {displayView === 'today' && <TodayView />}
            {displayView === 'month' && <CalendarView />}
            {displayView === 'duty' && <DutyView />}
            {displayView === 'dutyStatistics' && <DutyAnalysisView />}
          </div>
        ) : (
          <TaskDetailPage />
        )}
      </main>

      {/* 全局业务与管理弹窗 */}
      <TaskAssignModal />
      <NodeConfigModal />
      <AllTasksModal />
      <QuotaAdminModal />
    </div>
  );
};

export default function SourceControlV2Prototype() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#2563EB',
          borderRadius: 6,
          fontFamily:
            'system-ui, -apple-system, BlinkMacSystemFont, "PingFang SC", "Segoe UI", sans-serif',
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
