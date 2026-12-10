import React, { useState, useEffect, useRef } from 'react';
import { Modal, Checkbox, Input, Button, message } from 'antd';
import { CloseOutlined } from '@ant-design/icons';
import type { TextAreaRef } from 'antd/es/input/TextArea';
import {
  DISPATCH_MODAL_UNIT_COMMANDS,
  DISPATCH_MODAL_EXEC_COMMANDS,
  DISPATCH_TEMPLATE_VARS,
} from '../data/monitorWarningData';

const { TextArea } = Input;

export interface MonitorDispatchCommandModalProps {
  open: boolean;
  initialOpinion?: string;
  initialUnitCommands?: string[];
  initialExecCommands?: string[];
  onClose: () => void;
  onSubmit: (payload: {
    opinion: string;
    unitCommands: string[];
    execCommands: string[];
    supplementContent: string;
  }) => void;
}

const MonitorDispatchCommandModal: React.FC<MonitorDispatchCommandModalProps> = ({
  open,
  initialOpinion = '',
  initialUnitCommands = [],
  initialExecCommands = [],
  onClose,
  onSubmit,
}) => {
  const [opinion, setOpinion] = useState<string>('');
  const [unitCommands, setUnitCommands] = useState<string[]>([]);
  const [execCommands, setExecCommands] = useState<string[]>([]);
  const [supplementContent, setSupplementContent] = useState<string>('');
  const supplementRef = useRef<TextAreaRef>(null);

  useEffect(() => {
    if (open) {
      setOpinion(initialOpinion);
      setUnitCommands(
        initialUnitCommands.filter((cmd) => DISPATCH_MODAL_UNIT_COMMANDS.includes(cmd))
      );
      setExecCommands(
        initialExecCommands.filter((cmd) => DISPATCH_MODAL_EXEC_COMMANDS.includes(cmd))
      );
      setSupplementContent('');
    }
  }, [open, initialOpinion, initialUnitCommands, initialExecCommands]);

  const handleInsertVar = (varName: string) => {
    const token = `{${varName}}`;
    const el = supplementRef.current?.resizableTextArea?.textArea;
    if (el && typeof el.selectionStart === 'number' && typeof el.selectionEnd === 'number') {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next =
        supplementContent.slice(0, start) + token + supplementContent.slice(end);
      setSupplementContent(next);
      requestAnimationFrame(() => {
        el.focus();
        const pos = start + token.length;
        el.setSelectionRange(pos, pos);
      });
    } else {
      setSupplementContent((prev) => `${prev}${token}`);
    }
  };

  const handleConfirmDispatch = () => {
    if (unitCommands.length === 0 && execCommands.length === 0) {
      message.warning('请至少选择一项要下达的指令');
      return;
    }
    onSubmit({
      opinion: opinion.trim(),
      unitCommands,
      execCommands,
      supplementContent: supplementContent.trim(),
    });
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      closable={false}
      width={700}
      zIndex={1050}
      style={{ top: 48, maxWidth: '94vw' }}
      className="mw-dispatch-modal"
      destroyOnHidden
    >
      {/* 顶栏 */}
      <div className="mw-dispatch-topbar">
        <span className="mw-dispatch-topbar-title">发起处置指令</span>
        <button
          type="button"
          className="mw-modal-close-btn"
          onClick={onClose}
          aria-label="关闭弹窗"
        >
          <CloseOutlined />
        </button>
      </div>

      {/* 主体 */}
      <div className="mw-dispatch-body">
        {/* 指令上方：人工研判意见输入框（样式与下方补充指令内容一致） */}
        <div className="mw-dispatch-field-block">
          <div className="mw-dispatch-field-label">人工研判意见：</div>
          <TextArea
            rows={3}
            className="mw-dispatch-textarea"
            placeholder="请输入人工研判意见。"
            value={opinion}
            onChange={(e) => setOpinion(e.target.value)}
          />
        </div>

        {/* 指令选择区 */}
        <div>
          <div className="mw-dispatch-required-label" style={{ marginBottom: 8 }}>
            <span className="mw-dispatch-required-star">*</span>
            <span>请选择要下达的指令：</span>
          </div>

          <div className="mw-dispatch-group-box">
            <div className="mw-dispatch-group-title">本单位指令</div>
            <Checkbox.Group
              value={unitCommands}
              onChange={(vals) => setUnitCommands(vals as string[])}
              className="mw-dispatch-checkbox-grid"
            >
              {DISPATCH_MODAL_UNIT_COMMANDS.map((cmd) => (
                <Checkbox key={cmd} value={cmd}>
                  {cmd}
                </Checkbox>
              ))}
            </Checkbox.Group>
          </div>

          <div className="mw-dispatch-group-box">
            <div className="mw-dispatch-group-title">执行单位指令</div>
            <Checkbox.Group
              value={execCommands}
              onChange={(vals) => setExecCommands(vals as string[])}
              className="mw-dispatch-checkbox-grid"
            >
              {DISPATCH_MODAL_EXEC_COMMANDS.map((cmd) => (
                <Checkbox key={cmd} value={cmd}>
                  {cmd}
                </Checkbox>
              ))}
            </Checkbox.Group>
          </div>
        </div>

        {/* 补充指令内容 */}
        <div className="mw-dispatch-field-block">
          <div className="mw-dispatch-field-label">补充指令内容：</div>
          <TextArea
            ref={supplementRef}
            rows={3}
            className="mw-dispatch-textarea"
            placeholder={
              '请输入补充指令内容。\n示例：请{单位名称}进行{指令名称}，并在{处理时限}前完成{指令类型}'
            }
            value={supplementContent}
            onChange={(e) => setSupplementContent(e.target.value)}
          />
          <div className="mw-dispatch-var-row">
            <span>插入变量符</span>
            {DISPATCH_TEMPLATE_VARS.map((varName) => (
              <button
                key={varName}
                type="button"
                className="mw-dispatch-var-chip"
                onClick={() => handleInsertVar(varName)}
              >
                {varName}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 底栏 */}
      <div className="mw-dispatch-footer">
        <Button className="mw-modal-btn-cancel" onClick={onClose}>
          关闭
        </Button>
        <Button
          type="primary"
          className="mw-modal-btn-submit"
          onClick={handleConfirmDispatch}
        >
          一键下达
        </Button>
      </div>
    </Modal>
  );
};

export default MonitorDispatchCommandModal;
