import { Form, Input } from 'antd';
import { useEditor } from '../../context/EditorContext';

export function NewsletterProps() {
  const { newsletter, setName, setSubject, setPreheader } = useEditor();
  return (
    <Form layout="vertical" size="small" style={{ padding: 16 }}>
      <Form.Item label="Email name" help="Internal label — not sent to recipients">
        <Input value={newsletter.name} onChange={(e) => setName(e.target.value)} />
      </Form.Item>
      <Form.Item label="Subject line" help="Shown in the inbox. Keep it under 60 characters.">
        <Input
          value={newsletter.subject}
          onChange={(e) => setSubject(e.target.value)}
          maxLength={100}
          showCount
          placeholder="e.g. Your weekly Axmed digest"
        />
      </Form.Item>
      <Form.Item label="Preheader (inbox preview)">
        <Input.TextArea
          value={newsletter.preheader}
          onChange={(e) => setPreheader(e.target.value)}
          maxLength={100}
          showCount
          rows={2}
        />
      </Form.Item>
    </Form>
  );
}
