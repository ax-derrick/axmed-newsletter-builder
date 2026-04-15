import { useState } from 'react';
import { Alert, Input, Select, Space } from 'antd';
import { useEditor } from '../../context/EditorContext';
import { SAMPLE_DATA_PRESETS } from '../../data/sampleDataPresets';

function SampleDataPanelInner() {
  const { newsletter, setSampleData } = useEditor();
  const [text, setText] = useState(JSON.stringify(newsletter.sampleData, null, 2));
  const [error, setError] = useState<string | null>(null);

  function save(value: string) {
    setText(value);
    try {
      const parsed = JSON.parse(value);
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        setError('Sample data must be a JSON object');
        return;
      }
      setError(null);
      setSampleData(parsed as Record<string, unknown>);
    } catch (e) {
      setError('Invalid JSON: ' + (e as Error).message);
    }
  }

  function applyPreset(id: string) {
    const preset = SAMPLE_DATA_PRESETS.find((p) => p.id === id);
    if (!preset) return;
    const pretty = JSON.stringify(preset.data, null, 2);
    setText(pretty);
    setError(null);
    setSampleData(preset.data);
  }

  return (
    <div>
      <p style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>
        Sample data is used to evaluate conditionals and expand smart tables in the Preview.
        Example: <code>{'{"contact": {"firstname": "Sarah", "products": [{"name": "A"}]}}'}</code>
      </p>
      <Space orientation="vertical" style={{ width: '100%', marginBottom: 12 }} size="small">
        <div style={{ fontSize: 12, color: '#666' }}>Load a preset:</div>
        <Select
          placeholder="Choose a sample customer…"
          style={{ width: '100%' }}
          onChange={applyPreset}
          options={SAMPLE_DATA_PRESETS.map((p) => ({
            value: p.id,
            label: p.name,
            title: p.description,
          }))}
        />
      </Space>
      {error && <Alert type="error" message={error} style={{ marginBottom: 8 }} />}
      <Input.TextArea
        value={text}
        onChange={(e) => save(e.target.value)}
        rows={20}
        style={{ fontFamily: 'monospace', fontSize: 12 }}
      />
    </div>
  );
}

export function SampleDataPanel() {
  // Re-mount inner component when the newsletter changes so local text state resets
  // without an effect-driven setState (avoids react-hooks/set-state-in-effect lint).
  const { newsletter } = useEditor();
  return <SampleDataPanelInner key={newsletter.id} />;
}
