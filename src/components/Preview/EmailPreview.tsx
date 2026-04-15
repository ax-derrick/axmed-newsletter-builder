import { useEditor } from '../../context/EditorContext';
import { generatePreviewHtml } from '../../utils/htmlGenerator';

type Viewport = 'desktop' | 'mobile';

export function EmailPreview({ viewport = 'desktop' }: { viewport?: Viewport } = {}) {
  const { newsletter } = useEditor();
  const html = generatePreviewHtml(newsletter);

  if (viewport === 'mobile') {
    return (
      <div className="preview-mock preview-mock--mobile">
        <div className="preview-mock__phone">
          <div className="preview-mock__phone-notch" />
          <div className="preview-mock__phone-screen">
            <div className="preview-mock__phone-statusbar">
              <span className="preview-mock__phone-time">9:41</span>
              <span className="preview-mock__phone-icons">••• 5G ▫▫▫</span>
            </div>
            <div className="preview-mock__phone-appbar">
              <span className="preview-mock__phone-back">‹</span>
              <span className="preview-mock__phone-title">Inbox</span>
              <span className="preview-mock__phone-action">⋯</span>
            </div>
            <div className="preview-mock__phone-body" dangerouslySetInnerHTML={{ __html: html }} />
            <div className="preview-mock__phone-home" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="preview-mock preview-mock--desktop">
      <div className="preview-mock__browser">
        <div className="preview-mock__browser-bar">
          <span className="preview-mock__dot preview-mock__dot--red" />
          <span className="preview-mock__dot preview-mock__dot--yellow" />
          <span className="preview-mock__dot preview-mock__dot--green" />
          <div className="preview-mock__browser-address">mail.axmed.com</div>
        </div>
        <div className="preview-mock__browser-appbar">
          <span className="preview-mock__browser-back">‹</span>
          <span className="preview-mock__browser-title">Email preview</span>
        </div>
        <div className="preview-mock__browser-body" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </div>
  );
}

export default EmailPreview;
