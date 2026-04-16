import { Modal, Button, Radio, message } from 'antd';
import { useState, useMemo } from 'react';
import { useEditor } from '../../context/EditorContext';
import { generateEmailHtml } from '../../utils/htmlGenerator';
import type { TemplateSyntax } from '../../utils/blockRenderers/variablePills';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightHtml(html: string): string {
  let out = escapeHtml(html);

  out = out.replace(
    /(\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\})/g,
    '<span class="tok-var">$1</span>',
  );

  out = out.replace(
    /(&lt;!--[\s\S]*?--&gt;)/g,
    '<span class="tok-comment">$1</span>',
  );

  out = out.replace(
    /(&lt;\/?)([a-zA-Z][\w:-]*)([\s\S]*?)(\/?&gt;)/g,
    (_m, open, tag, attrs, close) => {
      const attrHighlighted = attrs.replace(
        /([a-zA-Z_:][\w:-]*)(=)("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')/g,
        '<span class="tok-attr">$1</span><span class="tok-punct">$2</span><span class="tok-str">$3</span>',
      );
      return `<span class="tok-punct">${open}</span><span class="tok-tag">${tag}</span>${attrHighlighted}<span class="tok-punct">${close}</span>`;
    },
  );

  return out;
}

export function ExportModal({ open, onClose }: ExportModalProps) {
  const { newsletter } = useEditor();
  const [syntax, setSyntax] = useState<TemplateSyntax>('hubl');
  const html = useMemo(() => generateEmailHtml(newsletter, syntax), [newsletter, syntax]);
  const highlighted = useMemo(() => highlightHtml(html), [html]);
  const lines = useMemo(() => html.split('\n').length, [html]);
  const sizeKB = useMemo(() => new Blob([html]).size / 1024, [html]);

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
      width={820}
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

      <div className="export-terminal">
        <div className="export-terminal__titlebar">
          <span className="export-terminal__dot export-terminal__dot--red" />
          <span className="export-terminal__dot export-terminal__dot--yellow" />
          <span className="export-terminal__dot export-terminal__dot--green" />
          <span className="export-terminal__title">
            {newsletter.name || 'email'}.html — {lines} lines
          </span>
        </div>
        <pre className="export-terminal__body">
          <code
            className="export-terminal__code"
            dangerouslySetInnerHTML={{ __html: highlighted }}
          />
        </pre>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 12 }}>
          <span style={{ color: sizeKB > 80 ? '#ef4444' : '#999' }}>
            {sizeKB.toFixed(1)} KB {sizeKB > 80 ? '⚠️ Gmail may clip emails over 102KB' : ''}
          </span>
          <span style={{ color: '#999' }}>Target: under 80 KB</span>
        </div>
      </div>
    </Modal>
  );
}

export default ExportModal;
