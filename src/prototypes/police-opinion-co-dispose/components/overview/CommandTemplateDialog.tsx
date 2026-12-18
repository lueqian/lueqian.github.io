import React, { useState } from 'react';
import { Button, Empty, Form, Input, Modal, Popconfirm, Tag } from 'antd';
import { Check, Edit3, ListChecks, Plus, Trash2 } from 'lucide-react';
import { useAppStore } from '../../store';
import { CommandTemplate } from '../../types';

export const CommandTemplateDialog: React.FC = () => {
  const {
    commandDialogOpen,
    setCommandDialogOpen,
    commandTemplates,
    saveCommandTemplate,
    deleteCommandTemplate,
  } = useAppStore();

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<CommandTemplate | null>(null);
  const [form] = Form.useForm();

  const openCreate = () => {
    setEditingItem(null);
    form.setFieldsValue({
      name: '',
      requirement: '',
      checklistText: '',
    });
    setEditModalOpen(true);
  };

  const openEdit = (tpl: CommandTemplate) => {
    setEditingItem(tpl);
    form.setFieldsValue({
      name: tpl.name,
      requirement: tpl.requirement,
      checklistText: tpl.checklist.join('\n'),
    });
    setEditModalOpen(true);
  };

  const handleSave = async () => {
    const vals = await form.validateFields();
    const checklist = String(vals.checklistText || '')
      .split('\n')
      .map((line) => line.replace(/^\s*\d+[.、]\s*/, '').trim())
      .filter(Boolean);
    saveCommandTemplate({
      id: editingItem?.id,
      name: vals.name,
      requirement: vals.requirement,
      checklist,
    });
    setEditModalOpen(false);
  };

  return (
    <>
      <Modal
        open={commandDialogOpen}
        onCancel={() => setCommandDialogOpen(false)}
        width={820}
        footer={[
          <Button key="close" onClick={() => setCommandDialogOpen(false)}>
            关闭
          </Button>,
        ]}
        title={
          <div className="flex items-center justify-between pr-8">
            <div className="flex items-center gap-2">
              <ListChecks className="w-4 h-4 text-[#009966]" />
              <span className="text-[16px] font-semibold text-[#222]">防控提示库</span>
              <span className="text-[12px] font-normal text-[#666]">
                已配置 {commandTemplates.length} 条提示
              </span>
            </div>
            <Button
              type="primary"
              size="small"
              className="!bg-[#009966] !border-[#009966]"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={openCreate}
            >
              创建防控提示
            </Button>
          </div>
        }
      >
        <div className="max-h-[560px] overflow-y-auto space-y-3 py-2 pr-1 jytc-scroll">
          {commandTemplates.length > 0 ? (
            commandTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="rounded-lg border border-[#E5E7EB] bg-[#FBFDFC] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-bold text-[#222]">{tpl.name}</span>
                    <Tag color="green" className="!m-0">
                      {tpl.type}
                    </Tag>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="small"
                      icon={<Edit3 className="w-3 h-3" />}
                      onClick={() => openEdit(tpl)}
                    >
                      编辑
                    </Button>
                    <Popconfirm
                      title="确定删除该防控提示模板吗？"
                      okText="确定"
                      cancelText="取消"
                      onConfirm={() => deleteCommandTemplate(tpl.id)}
                    >
                      <Button danger size="small" icon={<Trash2 className="w-3 h-3" />}>
                        删除
                      </Button>
                    </Popconfirm>
                  </div>
                </div>

                <div className="text-[13px] text-[#333] bg-white rounded p-2.5 border border-[#EEEEEE]">
                  <span className="font-semibold text-[#009966]">指令要求：</span>
                  {tpl.requirement}
                </div>

                <div>
                  <div className="text-[12px] font-semibold text-[#555] mb-1">
                    提示清单（共 {tpl.checklist.length} 项）
                  </div>
                  <ul className="space-y-1 text-[12.5px] text-[#444] pl-1">
                    {tpl.checklist.map((c, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-4 h-4 rounded-full bg-[#009966]/10 text-[#009966] text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))
          ) : (
            <Empty description="暂无防控提示" />
          )}
        </div>
      </Modal>

      {/* 创建/编辑防控提示表单弹窗（720px） */}
      <Modal
        open={editModalOpen}
        onCancel={() => setEditModalOpen(false)}
        width={720}
        onOk={handleSave}
        okText={editingItem ? '确认修改' : '确认创建'}
        cancelText="取消"
        title={editingItem ? '编辑防控提示' : '创建防控提示'}
      >
        <Form form={form} layout="vertical" className="pt-2">
          <Form.Item
            label="名称"
            name="name"
            rules={[{ required: true, message: '请输入防控提示名称' }]}
          >
            <Input maxLength={30} placeholder="请输入名称" />
          </Form.Item>

          <Form.Item label="提示类型">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded border border-[#009966] bg-[#009966]/8 text-[#009966] text-[13px] font-medium">
                <Check className="w-3.5 h-3.5" />
                现场指令
              </span>
              <span className="text-[12px] text-[#888]">（当前仅支持现场提示类型）</span>
            </div>
          </Form.Item>

          <Form.Item
            label="要求"
            name="requirement"
            rules={[{ required: true, message: '请输入要求内容' }]}
          >
            <Input.TextArea
              rows={3}
              maxLength={200}
              showCount
              placeholder="请输入要求内容"
            />
          </Form.Item>

          <Form.Item
            label={
              <div className="flex items-center gap-2">
                <span>提示清单</span>
                <span className="text-[12px] font-normal text-[#888]">
                  每行一条，支持多条清单内容
                </span>
              </div>
            }
            name="checklistText"
            rules={[{ required: true, message: '请至少输入一条提示清单' }]}
          >
            <Input.TextArea
              rows={6}
              placeholder={
                '1. 部署警力在各出入口把守\n2. 开设警戒线隔离主要区域\n3. 引导群众有序疏散'
              }
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
