import { Typography } from 'antd';
import { useEditor } from '../../context/EditorContext';
import { generatePreviewHtml } from '../../utils/htmlGenerator';

const { Text } = Typography;

export default function EmailPreview() {
  const { newsletter } = useEditor();

  const hasContent = newsletter.headline || newsletter.body;

  if (!hasContent) {
    return (
      <div className="preview-panel">
        <div style={{ padding: 16, borderBottom: '1px solid var(--color-border)' }}>
          <Text strong>Email Preview</Text>
        </div>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            height: 'calc(100% - 49px)',
            padding: 32,
            color: 'var(--color-text-tertiary)',
          }}
        >
          <p style={{ fontSize: 14 }}>Start typing to see the preview</p>
        </div>
      </div>
    );
  }

  const previewHtml = generatePreviewHtml(newsletter);

  return (
    <div className="preview-panel">
      <div style={{ padding: 16, borderBottom: '1px solid var(--color-border)' }}>
        <Text strong>Email Preview</Text>
      </div>
      <div className="preview-frame" style={{ background: '#f4f4f7', padding: 24 }}>
        <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
      </div>
    </div>
  );
}
