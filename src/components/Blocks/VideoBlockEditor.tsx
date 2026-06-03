import type { VideoBlock } from '../../types/blocks';
import { detectVideoSource, extractUrlFromEmbed } from '../../utils/videoUtils';

export function VideoBlockEditor({ block }: { block: VideoBlock }) {
  if (!block.src) {
    return (
      <div className="block-image-empty" style={{ textAlign: block.align }}>
        <div className="block-image-placeholder">
          &#9654; Video — paste a URL or embed code in the Properties panel
        </div>
      </div>
    );
  }

  const height = block.height ?? 280;

  if (block.thumbnailUrl) {
    return (
      <div className="block-image" style={{ textAlign: block.align }}>
        <span style={{ display: 'inline-block', width: `${block.width}%`, position: 'relative', lineHeight: 0 }}>
          <img
            src={block.thumbnailUrl}
            alt={block.title || 'Video'}
            style={{ width: '100%', height: `${height}px`, objectFit: 'cover', display: 'block', borderRadius: 6 }}
          />
          <div style={{
            position: 'absolute', bottom: 10, left: 0, right: 0,
            textAlign: 'center', fontSize: 12, color: '#302AB0',
            fontWeight: 600, fontFamily: 'Inter,sans-serif',
          }}>
            &#9654;&nbsp; {block.title || 'Watch video'}
          </div>
        </span>
      </div>
    );
  }

  const rawUrl = extractUrlFromEmbed(block.src) ?? block.src;
  const source = detectVideoSource(block.src);
  const embedSrc = source?.embedSrc ?? rawUrl;

  return (
    <div className="block-image" style={{ textAlign: block.align }}>
      <span style={{ display: 'inline-block', width: `${block.width}%`, lineHeight: 0 }}>
        <iframe
          src={embedSrc}
          title={block.title || 'Video'}
          width="100%"
          height={height}
          style={{ display: 'block', border: 0, borderRadius: 6 }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </span>
    </div>
  );
}
