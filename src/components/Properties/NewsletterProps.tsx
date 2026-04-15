import { Form, Input } from 'antd';
import { useEditor } from '../../context/EditorContext';
import { UnresolvedVariables } from './UnresolvedVariables';

export function NewsletterProps() {
  const { newsletter, setName, setPreheader } = useEditor();
  return (
    <>
      <Form layout="vertical" size="small">
        <Form.Item label="Email name">
          <Input value={newsletter.name} onChange={(e) => setName(e.target.value)} />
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
      <UnresolvedVariables />
    </>
  );
}
