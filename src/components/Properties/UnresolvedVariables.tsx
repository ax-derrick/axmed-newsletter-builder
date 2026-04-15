import { useMemo, useState } from 'react';
import { Form, Input, Button, Space, Tag, Empty, message } from 'antd';
import { ThunderboltOutlined } from '@ant-design/icons';
import { useEditor } from '../../context/EditorContext';
import type { Block } from '../../types/blocks';

function collectVariables(html: string): string[] {
  const out = new Set<string>();
  const pillRegex = /data-variable="([^"]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = pillRegex.exec(html))) out.add(match[1]);
  return [...out];
}

function resolvePath(path: string, data: Record<string, unknown>): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && !Array.isArray(acc)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, data);
}

function setByPath(
  data: Record<string, unknown>,
  path: string,
  value: unknown
): Record<string, unknown> {
  const keys = path.split('.');
  const root = { ...data };
  let cursor: Record<string, unknown> = root;
  for (let i = 0; i < keys.length - 1; i++) {
    const k = keys[i];
    const next = cursor[k];
    cursor[k] =
      next && typeof next === 'object' && !Array.isArray(next)
        ? { ...(next as Record<string, unknown>) }
        : {};
    cursor = cursor[k] as Record<string, unknown>;
  }
  cursor[keys[keys.length - 1]] = value;
  return root;
}

function walk(blocks: Block[], acc: Set<string>) {
  for (const b of blocks) {
    if (b.type === 'text') collectVariables(b.content).forEach((k) => acc.add(k));
    if (b.type === 'columns') {
      for (const col of b.columns) walk(col.children, acc);
    }
    if (b.type === 'conditional') {
      for (const br of b.branches) {
        if (br.condition.variable) acc.add(br.condition.variable);
        walk(br.blocks, acc);
      }
      walk(b.elseBlocks, acc);
    }
    if (b.type === 'smart-table') {
      if (b.dataSource) acc.add(b.dataSource);
    }
  }
}

export function UnresolvedVariables() {
  const { newsletter, setSampleData } = useEditor();
  const [edits, setEdits] = useState<Record<string, string>>({});

  const { used, unresolved } = useMemo(() => {
    const usedSet = new Set<string>();
    walk(newsletter.blocks, usedSet);
    collectVariables(newsletter.preheader).forEach((k) => usedSet.add(k));
    const usedList = [...usedSet];
    const unresolvedList = usedList.filter((k) => {
      const v = resolvePath(k, newsletter.sampleData);
      return v === undefined || v === null || v === '';
    });
    return { used: usedList, unresolved: unresolvedList };
  }, [newsletter.blocks, newsletter.preheader, newsletter.sampleData]);

  function setValue(key: string) {
    const value = edits[key] ?? '';
    if (!value.trim()) {
      message.warning('Enter a value first');
      return;
    }
    const next = setByPath(newsletter.sampleData, key, value);
    setSampleData(next);
    setEdits((e) => ({ ...e, [key]: '' }));
    message.success(`Set ${key}`);
  }

  if (used.length === 0) {
    return (
      <div style={{ marginTop: 16 }}>
        <div
          style={{ fontWeight: 600, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}
        >
          <ThunderboltOutlined style={{ color: '#7c3aed' }} /> Variables in this email
        </div>
        <Empty description="No variables used yet" styles={{ image: { height: 40 } }} />
      </div>
    );
  }

  return (
    <div style={{ marginTop: 16 }}>
      <div
        style={{ fontWeight: 600, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}
      >
        <ThunderboltOutlined style={{ color: '#7c3aed' }} /> Variables in this email
      </div>
      <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>
        {used.length} used ·{' '}
        <Tag color={unresolved.length > 0 ? 'orange' : 'green'} style={{ margin: 0 }}>
          {unresolved.length === 0 ? 'All resolved' : `${unresolved.length} unresolved`}
        </Tag>
      </div>
      <Form layout="vertical" size="small">
        {unresolved.length > 0 && (
          <>
            <div style={{ fontSize: 12, color: '#999', marginBottom: 4 }}>Missing from sample data:</div>
            {unresolved.map((key) => (
              <div
                key={key}
                style={{
                  marginBottom: 8,
                  border: '1px solid #fbbf24',
                  borderRadius: 4,
                  padding: 8,
                  background: '#fffbeb',
                }}
              >
                <code style={{ fontSize: 11, color: '#92400e', display: 'block', marginBottom: 4 }}>
                  {key}
                </code>
                <Space.Compact style={{ width: '100%' }}>
                  <Input
                    size="small"
                    placeholder="Enter sample value…"
                    value={edits[key] ?? ''}
                    onChange={(e) => setEdits({ ...edits, [key]: e.target.value })}
                    onPressEnter={() => setValue(key)}
                  />
                  <Button size="small" type="primary" onClick={() => setValue(key)}>
                    Set
                  </Button>
                </Space.Compact>
              </div>
            ))}
          </>
        )}
        {used.length > unresolved.length && (
          <>
            <div style={{ fontSize: 12, color: '#999', margin: '12px 0 4px' }}>Resolved:</div>
            {used
              .filter((k) => !unresolved.includes(k))
              .map((key) => {
                const v = resolvePath(key, newsletter.sampleData);
                const display = typeof v === 'object' ? JSON.stringify(v).slice(0, 40) : String(v);
                return (
                  <div key={key} style={{ marginBottom: 4, fontSize: 12 }}>
                    <code style={{ color: '#059669' }}>{key}</code>
                    <span style={{ color: '#999', marginLeft: 8 }}>→ {display}</span>
                  </div>
                );
              })}
          </>
        )}
      </Form>
    </div>
  );
}
