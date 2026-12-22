import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  App,
  Button,
  Checkbox,
  Empty,
  Input,
  Modal,
  Progress,
  Select,
  Space,
  Tooltip,
} from 'antd';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { evaluateTaskQuota, validateAddItems } from '../quota';
import { useAppStore } from '../store';
import { Department, MediaAccount, MediaSite } from '../types';

interface SourcePickerModalProps {
  open: boolean;
  sourceKind: 'account' | 'site';
  dept: Department;
  excludeTaskId?: string;
  initialKeys: string[];
  onCancel: () => void;
  onConfirm: (keys: string[]) => void;
}

export const SourcePickerModal: React.FC<SourcePickerModalProps> = ({
  open,
  sourceKind,
  dept,
  excludeTaskId,
  initialKeys,
  onCancel,
  onConfirm,
}) => {
  const { tasks, accounts, sites, addManualAccount, addManualSite } = useAppStore();
  const { message } = App.useApp();

  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [checkedCandidateKeys, setCheckedCandidateKeys] = useState<string[]>([]);
  const [searchText, setSearchText] = useState('');
  const [filterSub, setFilterSub] = useState<string>('ALL');
  const [selectedSearch, setSelectedSearch] = useState('');
  const [manualInput, setManualInput] = useState('');
  const [errorBanner, setErrorBanner] = useState<{ title: string; detail: string } | null>(null);

  useEffect(() => {
    if (open) {
      setSelectedKeys(initialKeys);
      setCheckedCandidateKeys([]);
      setSearchText('');
      setFilterSub('ALL');
      setSelectedSearch('');
      setManualInput('');
      setErrorBanner(null);
    }
  }, [open, initialKeys]);

  const unitLabel = sourceKind === 'account' ? '账号' : '站点';

  const quota = useMemo(
    () =>
      evaluateTaskQuota({
        dept,
        tasks,
        sourceKind,
        selectedKeys,
        excludeTaskId,
      }),
    [dept, tasks, sourceKind, selectedKeys, excludeTaskId]
  );

  const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);

  const accountMap = useMemo(
    () => new Map(accounts.map((a) => [a.id, a])),
    [accounts]
  );
  const siteMap = useMemo(
    () => new Map(sites.map((s) => [s.domain, s])),
    [sites]
  );

  const candidates = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (sourceKind === 'account') {
      return accounts.filter((a) => {
        if (filterSub !== 'ALL' && a.platform !== filterSub) return false;
        if (!q) return true;
        return (
          a.name.toLowerCase().includes(q) ||
          a.platformId.toLowerCase().includes(q) ||
          a.region.toLowerCase().includes(q)
        );
      });
    }
    return sites.filter((s) => {
      if (filterSub !== 'ALL' && s.category !== filterSub) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.domain.toLowerCase().includes(q) ||
        s.region.toLowerCase().includes(q)
      );
    });
  }, [sourceKind, accounts, sites, searchText, filterSub]);

  const selectedDisplayList = useMemo(() => {
    const q = selectedSearch.trim().toLowerCase();
    return selectedKeys
      .map((key) => {
        if (sourceKind === 'account') {
          const item = accountMap.get(key);
          if (!item) return null;
          return {
            key,
            title: item.name,
            subtitle: `${item.platform} · ${item.platformId}`,
            isReused: quota.reusedKeys.has(key),
            reusedTasks: quota.otherTaskNamesByKey.get(key) ?? [],
          };
        }
        const item = siteMap.get(key);
        if (!item) return null;
        return {
          key,
          title: item.name,
          subtitle: `${item.category} · ${item.domain}`,
          isReused: quota.reusedKeys.has(key),
          reusedTasks: quota.otherTaskNamesByKey.get(key) ?? [],
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x))
      .filter((x) => {
        if (!q) return true;
        return (
          x.title.toLowerCase().includes(q) || x.subtitle.toLowerCase().includes(q)
        );
      });
  }, [selectedKeys, sourceKind, accountMap, siteMap, selectedSearch, quota]);

  const attemptAddKeys = (keysToAdd: string[]) => {
    const uniqueToAdd = keysToAdd.filter((k) => !selectedSet.has(k));
    if (!uniqueToAdd.length) {
      message.info(`所选${unitLabel}均已在当前任务中`);
      return false;
    }
    const check = validateAddItems({
      dept,
      tasks,
      sourceKind,
      currentKeys: selectedKeys,
      addingKeys: uniqueToAdd,
      excludeTaskId,
    });

    if (!check.allowed) {
      setErrorBanner({ title: check.message, detail: check.detailText });
      message.error(check.message);
      return false;
    }

    setErrorBanner(null);
    setSelectedKeys((prev) => Array.from(new Set([...prev, ...uniqueToAdd])));
    setCheckedCandidateKeys((prev) => prev.filter((k) => !uniqueToAdd.includes(k)));
    if (check.reusedAddedCount > 0) {
      message.success(
        `已添加 ${uniqueToAdd.length} 个${unitLabel}（含 ${check.reusedAddedCount} 个本单位已监测，不占新增额度）`
      );
    } else {
      message.success(`已添加 ${uniqueToAdd.length} 个${unitLabel}`);
    }
    return true;
  };

  const handleManualAdd = () => {
    const rawTokens = manualInput
      .split(/[\n,，;；\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!rawTokens.length) {
      message.warning(
        sourceKind === 'account' ? '请输入账号昵称或平台 ID' : '请输入网站域名'
      );
      return;
    }

    const keys: string[] = [];
    if (sourceKind === 'account') {
      const staged: MediaAccount[] = [];
      rawTokens.forEach((token, idx) => {
        const existing = accounts.find(
          (a) => a.id === token || a.name === token || a.platformId === token
        );
        if (existing) {
          keys.push(existing.id);
        } else {
          const newId = `manual-acc-${Date.now()}-${idx}`;
          staged.push({
            id: newId,
            name: token,
            platform: '微博',
            platformId: `CUSTOM_${token.slice(0, 10)}`,
            region: dept.shortName.replace('分局', '区'),
            followers: '待同步',
            recentPosts24h: 0,
            tags: ['手工录入'],
            sourceItemType: 0,
            isManual: true,
          });
          keys.push(newId);
        }
      });
      const ok = attemptAddKeys(keys);
      if (ok) {
        staged.forEach(addManualAccount);
        setManualInput('');
      }
    } else {
      const staged: MediaSite[] = [];
      rawTokens.forEach((token) => {
        const normalized = token.replace(/^https?:\/\//i, '').replace(/\/.*$/, '').toLowerCase();
        const existing = sites.find((s) => s.domain.toLowerCase() === normalized);
        if (existing) {
          keys.push(existing.domain);
        } else {
          staged.push({
            domain: normalized,
            name: normalized,
            category: '行业资讯',
            region: dept.shortName.replace('分局', '区'),
            dailyPosts: 0,
            recentPosts24h: 0,
            tags: ['手工录入'],
            sourceItemType: 1,
            isManual: true,
          });
          keys.push(normalized);
        }
      });
      const ok = attemptAddKeys(keys);
      if (ok) {
        staged.forEach(addManualSite);
        setManualInput('');
      }
    }
  };

  const toggleCandidateCheck = (key: string) => {
    setCheckedCandidateKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleConfirm = () => {
    if (quota.isExceeded) {
      const title =
        sourceKind === 'account'
          ? '可添加的账号超过数量限制，请减少需要监测的范围'
          : '可添加的站点超过数量限制，请减少需要监测的范围';
      setErrorBanner({
        title,
        detail: `本单位上限 ${quota.limit} 个，当前预计占用 ${quota.projectedTotal} 个，请移除 ${quota.exceedCount} 个新增${unitLabel}后再确认。`,
      });
      message.error(title);
      return;
    }
    onConfirm(selectedKeys);
  };

  const percent =
    quota.enabled && quota.limit > 0
      ? Math.min(100, Math.round((quota.projectedTotal / quota.limit) * 100))
      : 0;

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      width={1080}
      title={`关联${unitLabel} · ${dept.name}`}
      centered
      styles={{ body: { padding: '16px 24px' } }}
      footer={
        <div className="flex items-center justify-between pt-2">
          <div className="text-[13px] text-slate-600">
            本任务已关联{' '}
            <span className="font-semibold text-slate-900">{selectedKeys.length}</span> 个
            {unitLabel}
            {quota.reusedInCurrentCount > 0 && (
              <span className="text-emerald-700 ml-1">
                （其中 {quota.reusedInCurrentCount} 个本单位已监测，不占新增额度）
              </span>
            )}
          </div>
          <Space>
            <Button onClick={onCancel}>取消</Button>
            <Button type="primary" onClick={handleConfirm}>
              确认关联（{selectedKeys.length}）
            </Button>
          </Space>
        </div>
      }
    >
      {/* 顶部实时额度进度条 */}
      <div
        className={`rounded-lg border px-4 py-3 mb-3 ${
          !quota.enabled
            ? 'bg-emerald-50/60 border-emerald-200'
            : quota.isExceeded
              ? 'bg-rose-50 border-rose-200'
              : quota.remainingAfterCurrent <= 5
                ? 'bg-amber-50 border-amber-200'
                : 'bg-[#EFF6FF] border-blue-200'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <div className="flex items-center gap-2 font-medium text-slate-800">
            {quota.enabled ? (
              quota.isExceeded ? (
                <AlertTriangle className="w-4 h-4 text-rose-600" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-[#2563EB]" />
              )
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            )}
            {quota.enabled ? (
              <span>
                {dept.name}{unitLabel}限额：预计占用{' '}
                <strong className={quota.isExceeded ? 'text-rose-600' : 'text-[#2563EB]'}>
                  {quota.projectedTotal}
                </strong>{' '}
                / {quota.limit}
              </span>
            ) : (
              <span className="text-emerald-800">
                当前创建部门（{dept.name}）未设置{unitLabel}数量限制，可自由添加
              </span>
            )}
          </div>

          {quota.enabled && (
            <div className="text-[12px] text-slate-600 flex items-center gap-2">
              <span>其他生效任务已用 {quota.otherTasksUsed}</span>
              <span className="text-slate-300">·</span>
              <span>本任务净新增 {quota.netNewCount}</span>
              <span className="text-slate-300">·</span>
              <span>已去重复用 {quota.reusedInCurrentCount}</span>
              <span className="text-slate-300">·</span>
              <span className="font-semibold text-slate-800">
                剩余可添加 {quota.remainingAfterCurrent}
              </span>
            </div>
          )}
        </div>

        {quota.enabled && (
          <Progress
            className="mt-1.5 mb-0"
            percent={percent}
            showInfo={false}
            size="small"
            strokeColor={
              quota.isExceeded
                ? '#DC2626'
                : quota.remainingAfterCurrent <= 5
                  ? '#D97706'
                  : '#2563EB'
            }
          />
        )}
      </div>

      {/* 超限即时阻断提示 */}
      {errorBanner && (
        <Alert
          type="error"
          showIcon
          closable
          onClose={() => setErrorBanner(null)}
          className="mb-3"
          title={<span className="font-semibold">{errorBanner.title}</span>}
          description={<span className="text-[12.5px]">{errorBanner.detail}</span>}
        />
      )}

      {/* 双栏主体：左侧候选池 + 右侧已关联清单 */}
      <div className="grid grid-cols-12 gap-4 h-[460px]">
        {/* 左栏：候选信源库 + 手工录入 */}
        <div className="col-span-7 border border-slate-200 rounded-lg flex flex-col overflow-hidden bg-white">
          <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
            <Input
              allowClear
              prefix={<Search className="w-3.5 h-3.5 text-slate-400" />}
              placeholder={
                sourceKind === 'account'
                  ? '搜索账号名称、平台 ID 或属地'
                  : '搜索网站名称、域名或属地'
              }
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            <Select
              style={{ width: 132 }}
              value={filterSub}
              onChange={setFilterSub}
              options={
                sourceKind === 'account'
                  ? [
                      { value: 'ALL', label: '全部平台' },
                      ...['微博', '抖音', '小红书', '快手', '微信公众号', '今日头条', 'B站'].map(
                        (p) => ({ value: p, label: p })
                      ),
                    ]
                  : [
                      { value: 'ALL', label: '全部分类' },
                      ...['央媒新闻', '地方门户', '行业资讯', '社区论坛', '政务官网'].map(
                        (c) => ({ value: c, label: c })
                      ),
                    ]
              }
            />
          </div>

          {/* 快捷手工录入 */}
          <div className="px-3.5 py-2 border-b border-slate-100 bg-slate-50/40 flex items-center gap-2">
            <Input
              size="small"
              placeholder={
                sourceKind === 'account'
                  ? '快速手工录入账号名（多个用逗号分隔）'
                  : '快速手工录入网站域名（如 example.com，多个用逗号分隔）'
              }
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              onPressEnter={handleManualAdd}
            />
            <Button size="small" onClick={handleManualAdd}>
              录入并添加
            </Button>
          </div>

          {/* 批量工具栏 */}
          <div className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between text-[12px] text-slate-600">
            <div className="flex items-center gap-3">
              <span>候选结果 {candidates.length} 个</span>
              {checkedCandidateKeys.length > 0 && (
                <span className="text-[#2563EB] font-medium">
                  已勾选 {checkedCandidateKeys.length} 个
                </span>
              )}
            </div>
            <Space size={8}>
              <Button
                size="small"
                type="link"
                onClick={() => {
                  const firstBatch = candidates
                    .filter((c) => {
                      const k = sourceKind === 'account' ? (c as MediaAccount).id : (c as MediaSite).domain;
                      return !selectedSet.has(k);
                    })
                    .slice(0, 5)
                    .map((c) =>
                      sourceKind === 'account' ? (c as MediaAccount).id : (c as MediaSite).domain
                    );
                  setCheckedCandidateKeys(firstBatch);
                }}
              >
                勾选前 5 个未添加项
              </Button>
              <Button
                size="small"
                type="primary"
                disabled={checkedCandidateKeys.length === 0}
                icon={<Plus className="w-3.5 h-3.5" />}
                onClick={() => attemptAddKeys(checkedCandidateKeys)}
              >
                批量添加（{checkedCandidateKeys.length}）
              </Button>
            </Space>
          </div>

          {/* 候选列表 */}
          <div className="flex-1 overflow-y-auto sc2-scroll divide-y divide-slate-100">
            {candidates.slice(0, 100).map((item) => {
              const key =
                sourceKind === 'account'
                  ? (item as MediaAccount).id
                  : (item as MediaSite).domain;
              const isAdded = selectedSet.has(key);
              const isReused = quota.reusedKeys.has(key);
              const reusedTaskNames = quota.otherTaskNamesByKey.get(key) ?? [];
              const checked = checkedCandidateKeys.includes(key);

              return (
                <div
                  key={key}
                  className={`px-3.5 py-2.5 flex items-center gap-3 transition-colors ${
                    isAdded ? 'bg-slate-50/70' : 'hover:bg-[#EFF6FF]/50'
                  }`}
                >
                  <Checkbox
                    disabled={isAdded}
                    checked={isAdded || checked}
                    onChange={() => toggleCandidateCheck(key)}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-[13.5px] font-medium text-slate-800 truncate">
                        {item.name}
                      </span>
                      {isReused && (
                        <Tooltip
                          title={`本单位其他生效任务已监测：${reusedTaskNames.join('、')}`}
                        >
                          <span className="shrink-0 text-[11px] text-emerald-700 font-medium">
                            · 本单位已监测（不占额度）
                          </span>
                        </Tooltip>
                      )}
                    </div>
                    <div className="text-[12px] text-slate-500 mt-0.5 truncate">
                      {sourceKind === 'account'
                        ? `${(item as MediaAccount).platform} · ${(item as MediaAccount).platformId} · 粉丝 ${(item as MediaAccount).followers} · ${(item as MediaAccount).region}`
                        : `${(item as MediaSite).category} · ${(item as MediaSite).domain} · 日均 ${(item as MediaSite).dailyPosts} 篇 · ${(item as MediaSite).region}`}
                    </div>
                  </div>
                  <Button
                    size="small"
                    type={isAdded ? 'text' : 'link'}
                    disabled={isAdded}
                    onClick={() => attemptAddKeys([key])}
                  >
                    {isAdded ? '已关联' : '添加'}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 右栏：已关联信源清单 */}
        <div className="col-span-5 border border-slate-200 rounded-lg flex flex-col overflow-hidden bg-white">
          <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-slate-800 whitespace-nowrap">
              已关联{unitLabel}（{selectedKeys.length}）
            </span>
            <Button
              size="small"
              type="text"
              danger
              disabled={selectedKeys.length === 0}
              onClick={() => {
                setSelectedKeys([]);
                setErrorBanner(null);
              }}
            >
              清空全部
            </Button>
          </div>
          <div className="px-3.5 py-2 border-b border-slate-100">
            <Input
              size="small"
              allowClear
              prefix={<Search className="w-3.5 h-3.5 text-slate-400" />}
              placeholder={`筛选已关联${unitLabel}`}
              value={selectedSearch}
              onChange={(e) => setSelectedSearch(e.target.value)}
            />
          </div>

          <div className="flex-1 overflow-y-auto sc2-scroll divide-y divide-slate-100">
            {selectedDisplayList.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description={`尚未关联${unitLabel}`}
                />
              </div>
            ) : (
              selectedDisplayList.map((row) => (
                <div
                  key={row.key}
                  className="px-3.5 py-2 flex items-center gap-2 hover:bg-slate-50"
                >
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium text-slate-800 truncate">
                      {row.title}
                      {row.isReused && (
                        <span className="ml-1.5 text-[11px] font-normal text-emerald-700">
                          · 已复用
                        </span>
                      )}
                    </div>
                    <div className="text-[11.5px] text-slate-500 truncate">{row.subtitle}</div>
                  </div>
                  <Button
                    size="small"
                    type="text"
                    danger
                    icon={<Trash2 className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setSelectedKeys((prev) => prev.filter((k) => k !== row.key));
                      setErrorBanner(null);
                    }}
                  />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};
