import { Form, Radio, Button, Input, Space, Divider, message } from 'antd';
import { PlusOutlined, DeleteOutlined, ThunderboltOutlined } from '@ant-design/icons';
import { useState } from 'react';
import type { TextBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';
import { useVariableLibrary } from '../../hooks/useVariableLibrary';
import { getEditor } from '../../hooks/useEditorRegistry';
import { insertVariableIntoEditor } from '../../utils/insertVariable';

export function TextProps({ block }: { block: TextBlock }) {
  const { updateBlock } = useEditor();
  const { all, custom, addVariable, removeVariable } = useVariableLibrary();
  const [search, setSearch] = useState('');
  const [newKey, setNewKey] = useState('');
  const [newLabel, setNewLabel] = useState('');

  function insert(key: string) {
    const editor = getEditor(block.id);
    if (!editor) {
      message.warning('Click inside the text first, then try again.');
      return;
    }
    const v = all.find((x) => x.key === key);
    if (!v) return;
    insertVariableIntoEditor(editor, v);
  }

  function addCustom() {
    if (!newKey.trim()) return;
    addVariable({
      key: newKey.trim(),
      label: newLabel.trim() || newKey.trim(),
      category: 'Custom',
      type: 'string',
    });
    setNewKey('');
    setNewLabel('');
    message.success('Variable added');
  }

  const grouped = all
    .filter((v) => {
      const q = search.toLowerCase();
      return !q || v.key.toLowerCase().includes(q) || v.label.toLowerCase().includes(q);
    })
    .reduce((acc, v) => {
      (acc[v.category] ||= []).push(v);
      return acc;
    }, {} as Record<string, typeof all>);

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

      <Divider style={{ margin: '12px 0' }} />

      <div style={{ fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
        <ThunderboltOutlined style={{ color: '#7c3aed' }} /> Insert variable
      </div>
      <Input.Search
        placeholder="Search variables…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        allowClear
        style={{ marginBottom: 8 }}
      />
      <div style={{ maxHeight: 280, overflowY: 'auto', marginBottom: 12 }}>
        {Object.entries(grouped).map(([cat, vars]) => (
          <div key={cat} style={{ marginBottom: 8 }}>
            <div style={{ fontSize: 11, color: '#999', textTransform: 'uppercase', marginBottom: 4 }}>{cat}</div>
            {vars.map((v) => {
              const isCustom = custom.some((c) => c.key === v.key);
              return (
                <div
                  key={v.key}
                  style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0' }}
                >
                  <button
                    type="button"
                    onClick={() => insert(v.key)}
                    style={{
                      flex: 1,
                      textAlign: 'left',
                      background: 'none',
                      border: 'none',
                      padding: '4px 8px',
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontSize: 13,
                    }}
                    onMouseOver={(e) => (e.currentTarget.style.background = 'var(--color-primary-light)')}
                    onMouseOut={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    ⚡ {v.label} <span style={{ color: '#999', fontSize: 11 }}>({v.key})</span>
                  </button>
                  {isCustom && (
                    <Button
                      type="text"
                      size="small"
                      danger
                      icon={<DeleteOutlined />}
                      onClick={() => removeVariable(v.key)}
                    />
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      <Divider style={{ margin: '12px 0' }} />

      <div style={{ fontWeight: 600, marginBottom: 8 }}>Add custom variable</div>
      <Space orientation="vertical" style={{ width: '100%' }} size="small">
        <Input
          placeholder="Variable path (e.g. contact.custom_field)"
          value={newKey}
          onChange={(e) => setNewKey(e.target.value)}
        />
        <Input
          placeholder="Display name (optional)"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
        />
        <Button type="dashed" icon={<PlusOutlined />} onClick={addCustom} disabled={!newKey.trim()} block>
          Add variable
        </Button>
      </Space>
    </Form>
  );
}
