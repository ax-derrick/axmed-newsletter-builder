import { Form, Input, InputNumber } from 'antd';
import type { HeaderBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function HeaderProps({ block }: { block: HeaderBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Logo URL"><Input value={block.logoUrl} onChange={(e) => updateBlock(block.id, { logoUrl: e.target.value })} /></Form.Item>
      <Form.Item label="Alt text"><Input value={block.logoAlt} onChange={(e) => updateBlock(block.id, { logoAlt: e.target.value })} /></Form.Item>
      <Form.Item label="Logo width (px)">
        <InputNumber min={40} max={400} value={block.logoWidth} onChange={(v) => updateBlock(block.id, { logoWidth: v ?? 120 })} />
      </Form.Item>
    </Form>
  );
}
