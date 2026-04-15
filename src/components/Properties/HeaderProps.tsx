import { Form, Input, InputNumber, Radio } from 'antd';
import type { HeaderBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function HeaderProps({ block }: { block: HeaderBlock }) {
  const { updateBlock } = useEditor();
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Logo URL"><Input value={block.logoUrl} onChange={(e) => updateBlock(block.id, { logoUrl: e.target.value })} /></Form.Item>
      <Form.Item label="Alt text"><Input value={block.logoAlt} onChange={(e) => updateBlock(block.id, { logoAlt: e.target.value })} /></Form.Item>
      <Form.Item label="Logo width (px)">
        <InputNumber min={40} max={400} value={block.logoWidth} onChange={(v) => updateBlock(block.id, { logoWidth: v ?? 120 })} />
      </Form.Item>
      <Form.Item label="Logo alignment">
        <Radio.Group
          value={block.align ?? 'left'}
          onChange={(e) => updateBlock(block.id, { align: e.target.value } as Partial<HeaderBlock>)}
        >
          <Radio.Button value="left">Left</Radio.Button>
          <Radio.Button value="center">Center</Radio.Button>
          <Radio.Button value="right">Right</Radio.Button>
        </Radio.Group>
      </Form.Item>
      <Form.Item label="'View in browser' URL (optional)" help="Renders a pill strip above the logo linking to a hosted version.">
        <Input
          placeholder="https://..."
          value={block.browserViewUrl ?? ''}
          onChange={(e) => updateBlock(block.id, { browserViewUrl: e.target.value || undefined })}
        />
      </Form.Item>
      <Form.Item label="'View in browser' label">
        <Input
          placeholder="View in browser"
          value={block.browserViewLabel ?? ''}
          onChange={(e) => updateBlock(block.id, { browserViewLabel: e.target.value || undefined })}
        />
      </Form.Item>
    </Form>
  );
}
