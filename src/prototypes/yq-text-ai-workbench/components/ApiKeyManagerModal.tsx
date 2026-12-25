import React, { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  ApiKeyChannel,
  formatNowDateTime,
  maskApiKey,
} from '../types';

interface ApiKeyManagerModalProps {
  isOpen: boolean;
  channels: ApiKeyChannel[];
  onClose: () => void;
  onSaveChannel: (channel: ApiKeyChannel) => void;
  onDeleteChannel: (channelId: string) => void;
}

const EMPTY_FORM: ApiKeyChannel = {
  id: '',
  name: '',
  provider: '',
  baseUrl: '',
  apiKey: '',
  models: [],
  enabled: true,
  updatedAt: '',
};

export const ApiKeyManagerModal: React.FC<ApiKeyManagerModalProps> = ({
  isOpen,
  channels,
  onClose,
  onSaveChannel,
  onDeleteChannel,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ApiKeyChannel>(EMPTY_FORM);
  const [modelInput, setModelInput] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [errorText, setErrorText] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (channels.length > 0) {
      setEditingId(channels[0].id);
      setForm(channels[0]);
    } else {
      setEditingId('__new__');
      setForm(EMPTY_FORM);
    }
    setShowSecret(false);
    setErrorText('');
    setModelInput('');
  }, [isOpen, channels]);

  if (!isOpen) return null;

  const handleSelectChannel = (ch: ApiKeyChannel) => {
    setEditingId(ch.id);
    setForm(ch);
    setShowSecret(false);
    setErrorText('');
    setModelInput('');
  };

  const handleStartCreate = () => {
    setEditingId('__new__');
    setForm({
      ...EMPTY_FORM,
      id: `ch_${Date.now()}`,
      enabled: true,
    });
    setShowSecret(true);
    setErrorText('');
    setModelInput('');
  };

  const handleAddModel = () => {
    const trimmed = modelInput.trim();
    if (!trimmed) return;
    if (form.models.includes(trimmed)) {
      setModelInput('');
      return;
    }
    setForm({ ...form, models: [...form.models, trimmed] });
    setModelInput('');
  };

  const handleRemoveModel = (model: string) => {
    setForm({ ...form, models: form.models.filter((m) => m !== model) });
  };

  const handleSubmit = () => {
    if (!form.name.trim()) {
      setErrorText('请填写渠道名称');
      return;
    }
    if (!form.baseUrl.trim()) {
      setErrorText('请填写接口地址');
      return;
    }
    if (!form.apiKey.trim()) {
      setErrorText('请填写 API Key');
      return;
    }
    if (form.models.length === 0) {
      setErrorText('请至少添加一个可用模型');
      return;
    }
    setErrorText('');
    onSaveChannel({
      ...form,
      id: editingId === '__new__' || !form.id ? `ch_${Date.now()}` : form.id,
      name: form.name.trim(),
      provider: form.provider.trim() || '自定义兼容接口',
      baseUrl: form.baseUrl.trim(),
      apiKey: form.apiKey.trim(),
      updatedAt: formatNowDateTime(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 p-4">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-[#E2E8F0] bg-white shadow-xl">
        {/* 顶部标题 */}
        <header className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4">
          <div>
            <h2 className="text-[18px] font-semibold text-[#1E293B]">
              API Key 渠道管理
            </h2>
            <p className="mt-0.5 text-[14px] text-[#64748B]">
              维护各渠道接口地址、密钥与可选模型列表，在提示词配置中直接联动选用
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭渠道管理"
            className="rounded-md p-2 text-[#64748B] hover:bg-slate-100 hover:text-[#1E293B]"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {/* 主体：左侧渠道列表 + 右侧编辑表单 */}
        <div className="yq-scroll grid flex-1 grid-cols-12 overflow-y-auto">
          <aside className="col-span-12 border-b border-[#E2E8F0] bg-[#F8FAFC] p-5 md:col-span-4 md:border-b-0 md:border-r">
            <button
              type="button"
              onClick={handleStartCreate}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-md bg-[#2563EB] px-4 text-[14px] font-medium text-white transition hover:bg-[#1D4ED8]"
            >
              <Plus className="h-4 w-4" />
              新增渠道
            </button>

            <div className="mt-4 space-y-2.5">
              {channels.map((ch) => {
                const active = editingId === ch.id;
                return (
                  <div
                    key={ch.id}
                    onClick={() => handleSelectChannel(ch)}
                    className={`cursor-pointer rounded-md border p-3.5 transition ${
                      active
                        ? 'border-[#2563EB] bg-[#EFF6FF]'
                        : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[14px] font-semibold text-[#1E293B]">
                        {ch.name}
                      </span>
                      <span className="text-[12px] text-[#64748B]">
                        {ch.enabled ? '启用' : '停用'}
                      </span>
                    </div>
                    <div className="mt-1 font-mono text-[12px] text-[#64748B]">
                      {maskApiKey(ch.apiKey)}
                    </div>
                    <div className="mt-1.5 text-[12px] text-[#64748B]">
                      {ch.models.length} 个模型：{ch.models.slice(0, 2).join('、')}
                      {ch.models.length > 2 ? '…' : ''}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          <section className="col-span-12 p-8 md:col-span-8">
            <div className="grid grid-cols-12 gap-x-6 gap-y-5">
              <div className="col-span-12 md:col-span-6">
                <label
                  className="yq-label yq-label-required"
                  htmlFor="ch-name"
                >
                  渠道名称
                </label>
                <input
                  id="ch-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="例如：阿里云百炼外网通道"
                  className="yq-control"
                />
              </div>

              <div className="col-span-12 md:col-span-6">
                <label className="yq-label" htmlFor="ch-provider">
                  服务商标识
                </label>
                <input
                  id="ch-provider"
                  type="text"
                  value={form.provider}
                  onChange={(e) =>
                    setForm({ ...form, provider: e.target.value })
                  }
                  placeholder="例如：阿里云百炼 / 私有化部署"
                  className="yq-control"
                />
              </div>

              <div className="col-span-12">
                <label
                  className="yq-label yq-label-required"
                  htmlFor="ch-base-url"
                >
                  接口地址
                </label>
                <input
                  id="ch-base-url"
                  type="text"
                  value={form.baseUrl}
                  onChange={(e) =>
                    setForm({ ...form, baseUrl: e.target.value })
                  }
                  placeholder="https://dashscope.aliyuncs.com/compatible-mode/v1"
                  className="yq-control font-mono text-[14px]"
                />
              </div>

              <div className="col-span-12">
                <label
                  className="yq-label yq-label-required"
                  htmlFor="ch-api-key"
                >
                  API Key
                </label>
                <div className="relative">
                  <input
                    id="ch-api-key"
                    type={showSecret ? 'text' : 'password'}
                    value={form.apiKey}
                    onChange={(e) =>
                      setForm({ ...form, apiKey: e.target.value })
                    }
                    placeholder="sk-..."
                    className="yq-control pr-11 font-mono text-[14px]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret((v) => !v)}
                    aria-label={showSecret ? '隐藏密钥' : '显示密钥'}
                    className="absolute right-2.5 top-2 rounded p-1.5 text-[#64748B] hover:bg-slate-100"
                  >
                    {showSecret ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="col-span-12">
                <label className="yq-label yq-label-required">
                  该渠道可用模型列表
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={modelInput}
                    onChange={(e) => setModelInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddModel();
                      }
                    }}
                    placeholder="输入模型标识后点击添加，例如 qwen-max"
                    className="yq-control flex-1 font-mono text-[14px]"
                  />
                  <button
                    type="button"
                    onClick={handleAddModel}
                    className="inline-flex h-10 shrink-0 items-center gap-1 rounded-md border border-[#CBD5E1] bg-white px-4 text-[14px] font-medium text-[#334155] hover:bg-slate-50"
                  >
                    <Plus className="h-4 w-4" />
                    添加
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {form.models.map((model) => (
                    <span
                      key={model}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-1 font-mono text-[13px] text-[#334155]"
                    >
                      {model}
                      <button
                        type="button"
                        onClick={() => handleRemoveModel(model)}
                        aria-label={`移除模型 ${model}`}
                        className="text-[#94A3B8] hover:text-rose-600"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                  {form.models.length === 0 && (
                    <span className="text-[13px] text-[#94A3B8]">
                      暂未添加模型
                    </span>
                  )}
                </div>
              </div>

              <div className="col-span-12">
                <label className="inline-flex cursor-pointer items-center gap-2 text-[14px] text-[#334155]">
                  <input
                    type="checkbox"
                    checked={form.enabled}
                    onChange={(e) =>
                      setForm({ ...form, enabled: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
                  />
                  启用该渠道（停用后新建版本不再可选）
                </label>
              </div>
            </div>

            {errorText && (
              <p className="mt-4 text-[14px] font-medium text-rose-600">
                {errorText}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
              <div>
                {editingId && editingId !== '__new__' && (
                  <button
                    type="button"
                    onClick={() => onDeleteChannel(editingId)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-md border border-rose-200 bg-white px-3.5 text-[14px] font-medium text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    删除渠道
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-10 items-center rounded-md border border-[#CBD5E1] bg-white px-4 text-[15px] font-medium text-[#334155] hover:bg-slate-50"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="inline-flex h-10 items-center rounded-md bg-[#2563EB] px-5 text-[15px] font-medium text-white hover:bg-[#1D4ED8]"
                >
                  保存渠道
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
