import { useRef, useEffect } from 'react';
import { useEditor } from '../../context/EditorContext';
import { generateEmailHtml } from '../../utils/htmlGenerator';

type Viewport = 'desktop' | 'mobile';
type ColorScheme = 'light' | 'dark';

/**
 * Renders the full email HTML inside an iframe so that responsive media queries
 * fire based on the iframe's own viewport width — not the parent page's width.
 *
 * For dark mode preview, we inject a <style> block that forces
 * prefers-color-scheme: dark to match, since iframes inherit the parent's
 * color scheme preference but we want explicit user control.
 */
function EmailIframe({ html, colorScheme, className }: { html: string; colorScheme: ColorScheme; className?: string }) {
  const ref = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const iframe = ref.current;
    if (!iframe) return;
    const doc = iframe.contentDocument;
    if (!doc) return;

    // prefers-color-scheme always follows OS — we can't override it via CSS.
    // Instead: strip the dark-mode @media block for light, or unwrap it for dark.
    const darkBlockRegex = /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{([\s\S]*?)\}\s*\n?\s*<\/style>/;
    let injected = html;
    if (colorScheme === 'light') {
      // Remove the entire dark mode @media block so it never applies
      injected = injected.replace(darkBlockRegex, '</style>');
    } else {
      // Replace the @media wrapper with unconditional rules so dark styles always apply
      injected = injected.replace(darkBlockRegex, (_match, innerCss: string) => `${innerCss}\n</style>`);
      // Strip inline background:#ffffff and background-color:#ffffff on the container
      // so the dark CSS class rule can take effect
      injected = injected.replace(/background:\s*#fff(?:fff)?/gi, 'background: transparent');
      injected = injected.replace(/background-color:\s*#fff(?:fff)?/gi, 'background-color: transparent');
      // Also darken the outer body background
      injected = injected.replace(/background:\s*#f5f5f5/gi, 'background: #1a1a2e');
    }

    doc.open();
    doc.write(injected);
    doc.close();
  }, [html, colorScheme]);

  return (
    <iframe
      ref={ref}
      title="Email preview"
      className={className}
      sandbox="allow-same-origin"
      style={{ border: 'none', width: '100%', height: '100%', display: 'block', background: colorScheme === 'dark' ? '#1a1a2e' : '#f5f5f5' }}
    />
  );
}

interface Props {
  viewport?: Viewport;
  colorScheme?: ColorScheme;
}

export function EmailPreview({ viewport = 'desktop', colorScheme = 'light' }: Props) {
  const { newsletter } = useEditor();
  const html = generateEmailHtml(newsletter, 'hubl');

  const phoneBg = colorScheme === 'dark' ? '#000' : '#0f172a';
  const screenBg = colorScheme === 'dark' ? '#1a1a2e' : '#fff';
  const barBg = colorScheme === 'dark' ? '#111' : '#fafafa';
  const barText = colorScheme === 'dark' ? '#999' : '#444';

  if (viewport === 'mobile') {
    return (
      <div className="preview-mock preview-mock--mobile">
        <div className="preview-mock__phone" style={{ background: phoneBg }}>
          <div className="preview-mock__phone-notch" style={{ background: phoneBg }} />
          <div className="preview-mock__phone-screen" style={{ background: screenBg }}>
            <div className="preview-mock__phone-statusbar" style={{ color: colorScheme === 'dark' ? '#ccc' : '#0f172a' }}>
              <span className="preview-mock__phone-time">9:41</span>
              <span className="preview-mock__phone-icons">••• 5G ▫▫▫</span>
            </div>
            <div className="preview-mock__phone-appbar" style={{ background: barBg, borderColor: colorScheme === 'dark' ? '#333' : '#eee', color: barText }}>
              <span className="preview-mock__phone-back" style={{ color: '#302AB0' }}>‹</span>
              <span className="preview-mock__phone-title">Inbox</span>
              <span className="preview-mock__phone-action" style={{ color: '#302AB0' }}>⋯</span>
            </div>
            <div className="preview-mock__phone-body" style={{ background: colorScheme === 'dark' ? '#1a1a2e' : '#f5f5f5' }}>
              <EmailIframe html={html} colorScheme={colorScheme} />
            </div>
            <div className="preview-mock__phone-home" style={{ background: screenBg }}>
              <div style={{ width: 120, height: 4, background: colorScheme === 'dark' ? '#555' : '#0f172a', borderRadius: 2, margin: '0 auto' }} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="preview-mock preview-mock--desktop">
      <div className="preview-mock__browser" style={{ background: colorScheme === 'dark' ? '#1e1e2e' : '#fff' }}>
        <div className="preview-mock__browser-bar" style={{ background: colorScheme === 'dark' ? '#2a2a3e' : '#ececec', borderColor: colorScheme === 'dark' ? '#333' : '#dcdcdc' }}>
          <span className="preview-mock__dot preview-mock__dot--red" />
          <span className="preview-mock__dot preview-mock__dot--yellow" />
          <span className="preview-mock__dot preview-mock__dot--green" />
          <div className="preview-mock__browser-address" style={{ background: colorScheme === 'dark' ? '#1e1e2e' : '#fff', color: colorScheme === 'dark' ? '#888' : '#666' }}>mail.axmed.com</div>
        </div>
        <div className="preview-mock__browser-appbar" style={{ background: colorScheme === 'dark' ? '#1e1e2e' : '#fafafa', borderColor: colorScheme === 'dark' ? '#333' : '#eee', color: barText }}>
          <span className="preview-mock__browser-back" style={{ color: '#302AB0' }}>‹</span>
          <span className="preview-mock__browser-title">Email preview</span>
        </div>
        <div className="preview-mock__browser-body" style={{ background: colorScheme === 'dark' ? '#1a1a2e' : '#f5f5f5' }}>
          <EmailIframe html={html} colorScheme={colorScheme} />
        </div>
      </div>
    </div>
  );
}

export default EmailPreview;
