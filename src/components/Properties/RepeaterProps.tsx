import { Form, Input } from 'antd';
import type { RepeaterBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function RepeaterProps({ block }: { block: RepeaterBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Data source" help="Array variable path, e.g. digest.organisations">
        <Input
          value={block.dataSource}
          onChange={(e) => updateBlock(block.id, { dataSource: e.target.value })}
        />
      </Form.Item>
      <Form.Item label="Item alias" help="Variable name for each item, e.g. org">
        <Input
          value={block.itemAlias}
          onChange={(e) => updateBlock(block.id, { itemAlias: e.target.value })}
        />
      </Form.Item>
    </Form>
  );
}
