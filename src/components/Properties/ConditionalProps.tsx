import { Form, Select, AutoComplete, Input, Button, Card } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import type { ConditionalBlock, ConditionOperator } from '../../types/blocks';
import { DEFAULT_VARIABLES } from '../../data/variableCatalog';
import { useEditor } from '../../context/EditorContext';

const OPERATORS: { value: ConditionOperator; label: string }[] = [
  { value: 'equals', label: 'equals' },
  { value: 'not_equals', label: 'does not equal' },
  { value: 'contains', label: 'contains' },
  { value: 'exists', label: 'has a value' },
  { value: 'not_exists', label: 'is empty' },
];

export function ConditionalProps({ block }: { block: ConditionalBlock }) {
  const { updateBlock } = useEditor();
  const varOptions = DEFAULT_VARIABLES.map((v) => ({ value: v.key, label: `${v.label} (${v.key})` }));

  function updateBranch(index: number, patch: Partial<ConditionalBlock['branches'][number]['condition']>) {
    const branches = block.branches.map((b, i) =>
      i === index ? { ...b, condition: { ...b.condition, ...patch } } : b
    );
    updateBlock(block.id, { branches } as Partial<ConditionalBlock>);
  }

  function deleteBranch(index: number) {
    if (block.branches.length <= 1) return;
    updateBlock(block.id, {
      branches: block.branches.filter((_, i) => i !== index),
    } as Partial<ConditionalBlock>);
  }

  return (
    <Form layout="vertical" size="small">
      {block.branches.map((br, i) => (
        <Card
          key={br.id}
          size="small"
          style={{ marginBottom: 12 }}
          title={i === 0 ? 'IF' : `ELSE IF #${i}`}
          extra={
            i > 0 && (
              <Button size="small" type="text" danger icon={<DeleteOutlined />} onClick={() => deleteBranch(i)} />
            )
          }
        >
          <Form.Item label="Variable">
            <AutoComplete
              value={br.condition.variable}
              options={varOptions}
              onChange={(v) => updateBranch(i, { variable: v })}
              filterOption={(input, option) =>
                (option?.value ?? '').toLowerCase().includes(input.toLowerCase())
              }
            />
          </Form.Item>
          <Form.Item label="Operator">
            <Select
              value={br.condition.operator}
              options={OPERATORS}
              onChange={(v) => updateBranch(i, { operator: v })}
            />
          </Form.Item>
          {br.condition.operator !== 'exists' && br.condition.operator !== 'not_exists' && (
            <Form.Item label="Value">
              <Input
                value={br.condition.value ?? ''}
                onChange={(e) => updateBranch(i, { value: e.target.value })}
              />
            </Form.Item>
          )}
        </Card>
      ))}
    </Form>
  );
}
