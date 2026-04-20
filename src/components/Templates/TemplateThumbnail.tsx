import { useRef, useEffect } from 'react';
import type { Newsletter } from '../../types/blocks';
import { generateEmailHtml } from '../../utils/htmlGenerator';

interface Props {
  newsletter: Newsletter;
  height?: number; // displayed height
}

/**
 * Renders a scaled-down preview of a newsletter's email HTML into an iframe.
 * The iframe is rendered at full 700px width and then scaled down with CSS transform
 * so the content looks proportional.
 */
export function TemplateThumbnail({ newsletter, height = 180 }: Props) {
  const ref = useRef<HTMLIFrameElement>(null);
  const FULL_WIDTH = 700;
  const FULL_HEIGHT = 900; // render enough content to show the hero

  useEffect(() => {
    const iframe = ref.current;
    if (!iframe) return;
    const doc = iframe.contentDocument;
    if (!doc) return;
    // Strip the dark mode CSS block for consistent light-mode thumbnails
    const html = generateEmailHtml(newsletter, 'hubl').replace(
      /@media\s*\(prefers-color-scheme:\s*dark\)\s*\{[\s\S]*?\}\s*\n?\s*<\/style>/,
      '</style>'
    );
    doc.open();
    doc.write(html);
    doc.close();
  }, [newsletter]);

  // Scale to fit the target display height relative to the full-size render
  const scale = height / FULL_HEIGHT;

  return (
    <div
      style={{
        width: '100%',
        height,
        overflow: 'hidden',
        background: '#f5f5f5',
        borderBottom: '1px solid var(--color-border)',
        position: 'relative',
        pointerEvents: 'none', // prevent iframe interaction
      }}
    >
      <iframe
        ref={ref}
        title={`Preview of ${newsletter.name}`}
        sandbox="allow-same-origin"
        style={{
          width: FULL_WIDTH,
          height: FULL_HEIGHT,
          border: 'none',
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          // Compensate for the scale so the scaled element occupies the right box
          position: 'absolute',
          top: 0,
          left: `calc(50% - ${(FULL_WIDTH * scale) / 2}px)`,
        }}
      />
    </div>
  );
}
