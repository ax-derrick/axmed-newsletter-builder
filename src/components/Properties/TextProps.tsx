import { Form, Radio } from 'antd';
import type { TextBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function TextProps({ block }: { block: TextBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Alignment">
        <Radio.Group
          value={block.align}
          onChange={(e) => updateBlock(block.id, { align: e.target.value } as Partial<TextBlock>)}
        >
          <Radio.Button value="left">Left</Radio.Button>
          <Radio.Button value="center">Center</Radio.Button>
          <Radio.Button value="right">Right</Radio.Button>
        </Radio.Group>
      </Form.Item>
    </Form>
  );
}
