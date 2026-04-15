import { useEditor } from '../../context/EditorContext';
import { generatePreviewHtml } from '../../utils/htmlGenerator';

type Viewport = 'desktop' | 'mobile';

export function EmailPreview({ viewport = 'desktop' }: { viewport?: Viewport } = {}) {
  const { newsletter } = useEditor();
  const maxWidth = viewport === 'mobile' ? 375 : 600;

  return (
    <div
      className="email-preview-viewport"
      style={{
        maxWidth,
        margin: '0 auto',
        border: '1px solid #e5e7eb',
        borderRadius: viewport === 'mobile' ? 24 : 8,
        overflow: 'hidden',
        background: '#f5f5f5',
        padding: viewport === 'mobile' ? '12px 8px' : 24,
        transition: 'max-width 200ms ease',
      }}
    >
      <div
        className="email-preview-wrapper"
        dangerouslySetInnerHTML={{ __html: generatePreviewHtml(newsletter) }}
      />
    </div>
  );
}

export default EmailPreview;
