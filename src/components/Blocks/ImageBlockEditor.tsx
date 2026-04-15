import type { ImageBlock } from '../../types/blocks';

export function ImageBlockEditor({ block }: { block: ImageBlock }) {
  if (!block.src) {
    return (
      <div className="block-image-empty" style={{ textAlign: block.align }}>
        <div className="block-image-placeholder">
          📷 Image — set URL in the Properties panel
        </div>
      </div>
    );
  }
  return (
    <div className="block-image" style={{ textAlign: block.align }}>
      <img
        src={block.src}
        alt={block.alt}
        style={{ maxWidth: `${block.width}%`, height: 'auto', display: 'inline-block' }}
      />
    </div>
  );
}
