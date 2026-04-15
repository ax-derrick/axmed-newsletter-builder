import { useEditor } from '../../context/EditorContext';
import { generatePreviewHtml } from '../../utils/htmlGenerator';

export function EmailPreview() {
  const { newsletter } = useEditor();
  return (
    <div
      className="email-preview-wrapper"
      dangerouslySetInnerHTML={{ __html: generatePreviewHtml(newsletter) }}
    />
  );
}

export default EmailPreview;
