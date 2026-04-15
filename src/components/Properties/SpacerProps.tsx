import { Form, Slider } from 'antd';
import type { SpacerBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function SpacerProps({ block }: { block: SpacerBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label={`Height: ${block.height}px`}>
        <Slider min={4} max={120} value={block.height} onChange={(v) => updateBlock(block.id, { height: v })} />
      </Form.Item>
    </Form>
  );
}
