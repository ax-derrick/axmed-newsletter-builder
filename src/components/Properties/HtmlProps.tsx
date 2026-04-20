import { Form, Input } from 'antd';
import type { HtmlBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';

export function HtmlProps({ block }: { block: HtmlBlock }) {
  const { updateBlock } = useEditor();
  const set = (u: Partial<HtmlBlock>) => updateBlock(block.id, u);
  return (
    <Form layout="vertical" size="small">
      <Form.Item label="Label (optional)" help="Short tag shown on the block in the editor.">
        <Input
          placeholder="e.g. Hero section"
          value={block.label ?? ''}
          onChange={(e) => set({ label: e.target.value || undefined })}
        />
      </Form.Item>
      <Form.Item label="HTML" help="Raw email HTML. Renders verbatim in the email — use inline styles only.">
        <Input.TextArea
          value={block.content}
          onChange={(e) => set({ content: e.target.value })}
          rows={16}
          style={{ fontFamily: 'JetBrains Mono, SF Mono, Menlo, monospace', fontSize: 12 }}
        />
      </Form.Item>
    </Form>
  );
}
