import { Form, ColorPicker, InputNumber } from 'antd';
import type { DividerBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function DividerProps({ block }: { block: DividerBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Color"><ColorPicker value={block.color} onChange={(_, h) => updateBlock(block.id, { color: h })} /></Form.Item>
      <Form.Item label="Thickness (px)">
        <InputNumber min={1} max={10} value={block.thickness} onChange={(v) => updateBlock(block.id, { thickness: v ?? 1 })} />
      </Form.Item>
    </Form>
  );
}
