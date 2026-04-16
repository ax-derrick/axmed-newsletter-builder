import { useRef, useEffect } from 'react';
import { useEditor } from '../../context/EditorContext';
import { generateEmailHtml } from '../../utils/htmlGenerator';

type Viewport = 'desktop' | 'mobile';

/**
 * Renders the full email HTML inside an iframe so that responsive media queries
 * fire based on the iframe's own viewport width — not the parent page's width.
 * This is how Litmus / Email on Acid preview emails accurately.
 */
function EmailIframe({ html, className }: { html: string; className?: string }) {
  const ref = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const iframe = ref.current;
    if (!iframe) return;
    const doc = iframe.contentDocument;
    if (!doc) return;
    doc.open();
    doc.write(html);
    doc.close();
  }, [html]);

  return (
    <iframe
      ref={ref}
      title="Email preview"
      className={className}
      sandbox="allow-same-origin"
      style={{ border: 'none', width: '100%', height: '100%', display: 'block', background: '#f5f5f5' }}
    />
  );
}

export function EmailPreview({ viewport = 'desktop' }: { viewport?: Viewport } = {}) {
  const { newsletter } = useEditor();
  // Use the FULL email HTML (with <style> block, media queries, dark mode CSS)
  // so the iframe viewport triggers responsive breakpoints accurately.
  const html = generateEmailHtml(newsletter, 'hubl');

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
            <div className="preview-mock__phone-body">
              <EmailIframe html={html} />
            </div>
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
        <div className="preview-mock__browser-body">
          <EmailIframe html={html} />
        </div>
      </div>
    </div>
  );
}

export default EmailPreview;
