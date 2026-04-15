import { Form, Input, InputNumber } from 'antd';
import type { FooterBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function FooterProps({ block }: { block: FooterBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Logo URL">
        <Input value={block.logoUrl} onChange={(e) => updateBlock(block.id, { logoUrl: e.target.value })} />
      </Form.Item>
      <Form.Item label="Logo width (px)">
        <InputNumber
          min={40}
          max={300}
          value={block.logoWidth}
          onChange={(v) => updateBlock(block.id, { logoWidth: v ?? 96 })}
        />
      </Form.Item>
      <Form.Item label="Copyright">
        <Input value={block.copyright} onChange={(e) => updateBlock(block.id, { copyright: e.target.value })} />
      </Form.Item>
      <Form.Item label="Company name">
        <Input value={block.companyName} onChange={(e) => updateBlock(block.id, { companyName: e.target.value })} />
      </Form.Item>
      <Form.Item label="Address">
        <Input.TextArea rows={2} value={block.address} onChange={(e) => updateBlock(block.id, { address: e.target.value })} />
      </Form.Item>
      <Form.Item label="Unsubscribe URL">
        <Input value={block.unsubscribeUrl} onChange={(e) => updateBlock(block.id, { unsubscribeUrl: e.target.value })} />
      </Form.Item>
    </Form>
  );
}
