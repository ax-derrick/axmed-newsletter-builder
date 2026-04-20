import { Form, InputNumber, ColorPicker, Collapse, Button } from 'antd';
import { ClearOutlined } from '@ant-design/icons';
import type { Block, BlockStyle } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

interface Props { block: Block; }

export function StyleFields({ block }: Props) {
  const { updateBlock } = useEditor();
  const style = block.style ?? {};

  function setStyle(patch: Partial<BlockStyle>) {
    const next: BlockStyle = { ...style, ...patch };
    // Prune undefined keys for cleanliness
    Object.keys(next).forEach((k) => {
      const v = (next as Record<string, unknown>)[k];
      if (v === undefined) delete (next as Record<string, unknown>)[k];
    });
    updateBlock(block.id, { style: Object.keys(next).length ? next : undefined } as Partial<Block>);
  }

  function clearAll() {
    updateBlock(block.id, { style: undefined } as Partial<Block>);
  }

  return (
    <Collapse
      ghost
      size="small"
      items={[
        {
          key: 'style',
          label: 'Background & spacing',
          children: (
            <Form layout="vertical" size="small">
              <Form.Item label="Background color">
                <ColorPicker
                  allowClear
                  value={style.backgroundColor ?? null}
                  onChange={(_, hex) => setStyle({ backgroundColor: hex || undefined })}
                />
              </Form.Item>
              <Form.Item label="Border radius (px)">
                <InputNumber
                  min={0}
                  max={40}
                  value={style.borderRadius ?? undefined}
                  onChange={(v) => setStyle({ borderRadius: v ?? undefined })}
                />
              </Form.Item>
              <Form.Item label="Padding top / right / bottom / left (px)">
                <div style={{ display: 'flex', gap: 6 }}>
                  <InputNumber min={0} max={200} placeholder="top"
                    value={style.paddingTop ?? undefined}
                    onChange={(v) => setStyle({ paddingTop: v ?? undefined })} />
                  <InputNumber min={0} max={200} placeholder="right"
                    value={style.paddingRight ?? undefined}
                    onChange={(v) => setStyle({ paddingRight: v ?? undefined })} />
                  <InputNumber min={0} max={200} placeholder="bottom"
                    value={style.paddingBottom ?? undefined}
                    onChange={(v) => setStyle({ paddingBottom: v ?? undefined })} />
                  <InputNumber min={0} max={200} placeholder="left"
                    value={style.paddingLeft ?? undefined}
                    onChange={(v) => setStyle({ paddingLeft: v ?? undefined })} />
                </div>
              </Form.Item>
              <Button size="small" icon={<ClearOutlined />} onClick={clearAll}>Clear style</Button>
            </Form>
          ),
        },
      ]}
    />
  );
}
