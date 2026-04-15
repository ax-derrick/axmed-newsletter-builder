import { Form, Input } from 'antd';
import type { FooterBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function FooterProps({ block }: { block: FooterBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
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
