import { Form, Input, ColorPicker, Button, Card, AutoComplete } from 'antd';
import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { v4 as uuid } from 'uuid';
import type { SmartTableBlock, SmartTableColumn } from '../../types/blocks';
import { DEFAULT_VARIABLES } from '../../data/variableCatalog';
import { useEditor } from '../../context/EditorContext';

export function SmartTableProps({ block }: { block: SmartTableBlock }) {
  const { updateBlock } = useEditor();
  const set = (u: Partial<SmartTableBlock>) => updateBlock(block.id, u);
  const arrayVars = DEFAULT_VARIABLES
    .filter((v) => v.type === 'array')
    .map((v) => ({ value: v.key, label: v.label }));

  function updateCol(i: number, patch: Partial<SmartTableColumn>) {
    set({ columns: block.columns.map((c, idx) => (idx === i ? { ...c, ...patch } : c)) });
  }

  function addCol() {
    set({
      columns: [...block.columns, { id: uuid(), header: 'New column', variable: `${block.itemAlias}.field` }],
    });
  }

  function delCol(i: number) {
    if (block.columns.length <= 1) return;
    set({ columns: block.columns.filter((_, idx) => idx !== i) });
  }

  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Data source (array variable)">
        <AutoComplete
          value={block.dataSource}
          options={arrayVars}
          onChange={(v) => set({ dataSource: v })}
        />
      </Form.Item>
      <Form.Item label="Item alias">
        <Input value={block.itemAlias} onChange={(e) => set({ itemAlias: e.target.value })} />
      </Form.Item>
      <Form.Item label="Header background">
        <ColorPicker value={block.headerBg} onChange={(_, hex) => set({ headerBg: hex })} />
      </Form.Item>
      <Form.Item label="Header text">
        <ColorPicker value={block.headerText} onChange={(_, hex) => set({ headerText: hex })} />
      </Form.Item>

      <div style={{ fontWeight: 600, marginBottom: 8 }}>Columns</div>
      {block.columns.map((c, i) => (
        <Card
          key={c.id}
          size="small"
          style={{ marginBottom: 8 }}
          extra={
            <Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={() => delCol(i)} />
          }
        >
          <Form.Item label="Header label">
            <Input value={c.header} onChange={(e) => updateCol(i, { header: e.target.value })} />
          </Form.Item>
          <Form.Item label={`Variable (e.g. ${block.itemAlias}.name)`}>
            <Input value={c.variable} onChange={(e) => updateCol(i, { variable: e.target.value })} />
          </Form.Item>
        </Card>
      ))}
      <Button type="dashed" size="small" icon={<PlusOutlined />} onClick={addCol}>Add column</Button>
    </Form>
  );
}
