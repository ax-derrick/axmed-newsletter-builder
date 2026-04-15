import { Form, Radio, Slider } from 'antd';
import type { ColumnsBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';
import { v4 as uuid } from 'uuid';

export function ColumnsProps({ block }: { block: ColumnsBlock }) {
  const { updateBlock } = useEditor();

  function changeCount(n: 2 | 3) {
    if (block.columns.length === n) return;
    if (n === 3) {
      updateBlock(block.id, {
        columns: [
          ...block.columns.map((c) => ({ ...c, width: Math.round(100 / 3) })),
          { id: uuid(), width: 100 - 2 * Math.round(100 / 3), children: [] },
        ].slice(0, 3),
      });
    } else {
      const [a, b, c] = block.columns;
      const newB = b
        ? { ...b, width: 50, children: [...b.children, ...(c?.children ?? [])] }
        : { id: uuid(), width: 50, children: [] };
      updateBlock(block.id, {
        columns: [{ ...a, width: 50 }, newB],
      });
    }
  }

  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Number of columns">
        <Radio.Group value={block.columns.length} onChange={(e) => changeCount(e.target.value)}>
          <Radio.Button value={2}>2</Radio.Button>
          <Radio.Button value={3}>3</Radio.Button>
        </Radio.Group>
      </Form.Item>
      <Form.Item label={`Gap: ${block.gap}px`}>
        <Slider min={0} max={48} value={block.gap} onChange={(v) => updateBlock(block.id, { gap: v })} />
      </Form.Item>
    </Form>
  );
}
