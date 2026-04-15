import { Modal, Button, Radio, message } from 'antd';
import { useState, useMemo } from 'react';
import { useEditor } from '../../context/EditorContext';
import { generateEmailHtml } from '../../utils/htmlGenerator';
import type { TemplateSyntax } from '../../utils/blockRenderers/variablePills';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
}

export function ExportModal({ open, onClose }: ExportModalProps) {
  const { newsletter } = useEditor();
  const [syntax, setSyntax] = useState<TemplateSyntax>('hubl');
  const html = useMemo(() => generateEmailHtml(newsletter, syntax), [newsletter, syntax]);

  async function copy() {
    await navigator.clipboard.writeText(html);
    message.success('HTML copied to clipboard');
  }

  function download() {
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${newsletter.name || 'email'}.html`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title="Export HTML"
      width={720}
      footer={[
        <Button key="copy" onClick={copy}>Copy</Button>,
        <Button key="download" type="primary" onClick={download}>Download .html</Button>,
      ]}
    >
      <div style={{ marginBottom: 12 }}>
        <Radio.Group value={syntax} onChange={(e) => setSyntax(e.target.value)}>
          <Radio.Button value="hubl">HubSpot (HubL)</Radio.Button>
          <Radio.Button value="handlebars">SendGrid (Handlebars)</Radio.Button>
        </Radio.Group>
      </div>
      <pre style={{ maxHeight: 400, overflow: 'auto', background: '#f5f5f5', padding: 12, borderRadius: 6, fontSize: 12 }}>
        {html}
      </pre>
    </Modal>
  );
}

export default ExportModal;
