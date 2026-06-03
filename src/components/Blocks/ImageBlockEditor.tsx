import type { CSSProperties } from 'react';
import type { ImageBlock } from '../../types/blocks';
import { detectVideo } from '../../utils/videoUtils';

export function ImageBlockEditor({ block }: { block: ImageBlock }) {
  if (!block.src) {
    return (
      <div className="block-image-empty" style={{ textAlign: block.align }}>
        <div className="block-image-placeholder">
          📷 Image or video URL — set in the Properties panel
        </div>
      </div>
    );
  }

  const video = detectVideo(block.src);

  if (video) {
    const height = typeof block.maxHeight === 'number' && block.maxHeight > 0
      ? block.maxHeight
      : 280;
    return (
      <div className="block-image" style={{ textAlign: block.align }}>
        <span style={{ display: 'inline-block', width: `${block.width}%`, lineHeight: 0 }}>
          <iframe
            src={video.embedSrc}
            title={block.alt || 'Video'}
            width="100%"
            height={height}
            style={{ display: 'block', border: 0 }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </span>
      </div>
    );
  }

  const hasCap = typeof block.maxHeight === 'number' && block.maxHeight > 0;
  const fit = block.fit ?? 'cover';

  const wrapperStyle: CSSProperties = hasCap
    ? {
        display: 'inline-block',
        width: `${block.width}%`,
        height: `${block.maxHeight}px`,
        overflow: 'hidden',
        lineHeight: 0,
      }
    : { display: 'inline-block', width: `${block.width}%`, lineHeight: 0 };

  const imgStyle: CSSProperties = hasCap
    ? {
        width: '100%',
        height: '100%',
        objectFit: fit,
        display: 'block',
      }
    : {
        maxWidth: '100%',
        height: 'auto',
        display: 'block',
      };

  return (
    <div className="block-image" style={{ textAlign: block.align }}>
      <span style={wrapperStyle}>
        <img src={block.src} alt={block.alt} style={imgStyle} />
      </span>
    </div>
  );
}
