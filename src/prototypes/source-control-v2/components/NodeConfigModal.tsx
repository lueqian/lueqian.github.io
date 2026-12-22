import React, { useEffect, useState } from 'react';
import { App, Button, DatePicker, Input, Modal } from 'antd';
import dayjs from 'dayjs';
import { Trash2 } from 'lucide-react';
import { useAppStore } from '../store';

export const NodeConfigModal: React.FC = () => {
  const { nodeModal, closeNodeModal, saveNode, deleteNode } = useAppStore();
  const { message, modal } = App.useApp();

  const [name, setName] = useState('');
  const [range, setRange] = useState<[dayjs.Dayjs, dayjs.Dayjs]>([
    dayjs(),
    dayjs().add(2, 'day'),
  ]);
  const [keywords, setKeywords] = useState('');
  const [descr, setDescr] = useState('');

  const editingNode = nodeModal.node;
  const isDetail = nodeModal.mode === 'detail';

  useEffect(() => {
    if (!nodeModal.open) return;
    if (editingNode) {
      setName(editingNode.name);
      setRange([dayjs(editingNode.startTime), dayjs(editingNode.endTime)]);
      setKeywords(editingNode.keywords);
      setDescr(editingNode.descr);
    } else {
      setName('');
      setRange([dayjs().startOf('day'), dayjs().add(2, 'day').endOf('day')]);
      setKeywords('');
      setDescr('');
    }
  }, [nodeModal.open, editingNode]);

  const handleSubmit = () => {
    if (!name.trim()) {
      message.warning('请输入敏感时间/事件节点名称');
      return;
    }
    saveNode({
      id: editingNode?.id ?? `node-${Date.now()}`,
      type: '1',
      name: name.trim(),
      startTime: range[0].format('YYYY-MM-DD HH:mm:ss'),
      endTime: range[1].format('YYYY-MM-DD HH:mm:ss'),
      keywords: keywords.trim(),
      descr: descr.trim(),
    });
    message.success(editingNode ? '节点已更新' : '敏感时间/事件节点已创建');
    closeNodeModal();
  };

  return (
    <Modal
      open={nodeModal.open}
      onCancel={closeNodeModal}
      width={680}
      centered
      title={
        editingNode ? '编辑敏感时间/事件节点' : '敏感时间/事件节点设置'
      }
      styles={{ body: { padding: '24px 32px 32px' } }}
      footer={null}
    >
      <div className="grid grid-cols-12 gap-x-5 gap-y-5">
        <div className="col-span-12">
          <label className="sc2-form-label sc2-form-label-required">节点名称</label>
          <Input
            className="sc2-form-input"
            disabled={isDetail}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="请输入敏感时间或重大事件节点名称"
          />
        </div>

        <div className="col-span-12">
          <label className="sc2-form-label sc2-form-label-required">起止时间</label>
          <DatePicker.RangePicker
            showTime
            disabled={isDetail}
            className="sc2-form-input w-full"
            value={range}
            onChange={(dates) => {
              if (dates && dates[0] && dates[1]) {
                setRange([dates[0], dates[1]]);
              }
            }}
          />
        </div>

        <div className="col-span-12">
          <label className="sc2-form-label">关联关键词</label>
          <Input
            className="sc2-form-input"
            disabled={isDetail}
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="多个关键词使用逗号分隔"
          />
        </div>

        <div className="col-span-12">
          <label className="sc2-form-label">节点说明</label>
          <Input.TextArea
            className="sc2-form-textarea"
            disabled={isDetail}
            rows={4}
            value={descr}
            onChange={(e) => setDescr(e.target.value)}
            placeholder="请输入防控关注点与值守提示"
          />
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <div>
          {editingNode && !isDetail && (
            <Button
              danger
              size="large"
              icon={<Trash2 className="w-4 h-4" />}
              onClick={() => {
                modal.confirm({
                  title: '确认删除该节点？',
                  content: `确认删除「${editingNode.name}」吗？`,
                  okText: '删除',
                  okButtonProps: { danger: true },
                  cancelText: '取消',
                  onOk: () => {
                    deleteNode(editingNode.id);
                    closeNodeModal();
                    message.success('节点已删除');
                  },
                });
              }}
            >
              删除节点
            </Button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Button size="large" onClick={closeNodeModal}>
            取消
          </Button>
          {!isDetail && (
            <Button size="large" type="primary" onClick={handleSubmit}>
              保存节点
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
