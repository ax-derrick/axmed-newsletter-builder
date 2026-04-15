import { Form, Input, ColorPicker, InputNumber, Radio } from 'antd';
import type { ButtonBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function ButtonProps({ block }: { block: ButtonBlock }) {
  const { updateBlock } = useEditor();
  const set = (u: Partial<ButtonBlock>) => updateBlock(block.id, u);
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Label"><Input value={block.text} onChange={(e) => set({ text: e.target.value })} /></Form.Item>
      <Form.Item label="URL"><Input value={block.url} onChange={(e) => set({ url: e.target.value })} /></Form.Item>
      <Form.Item label="Background color">
        <ColorPicker value={block.bgColor} onChange={(_, hex) => set({ bgColor: hex })} />
      </Form.Item>
      <Form.Item label="Text color">
        <ColorPicker value={block.textColor} onChange={(_, hex) => set({ textColor: hex })} />
      </Form.Item>
      <Form.Item label="Border radius (px)">
        <InputNumber min={0} max={50} value={block.borderRadius} onChange={(v) => set({ borderRadius: v ?? 0 })} />
      </Form.Item>
      <Form.Item label="Alignment">
        <Radio.Group value={block.align} onChange={(e) => set({ align: e.target.value })}>
          <Radio.Button value="left">Left</Radio.Button>
          <Radio.Button value="center">Center</Radio.Button>
          <Radio.Button value="right">Right</Radio.Button>
        </Radio.Group>
      </Form.Item>
    </Form>
  );
}
