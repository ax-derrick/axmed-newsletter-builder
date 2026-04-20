import type { HtmlBlock } from '../../types/blocks';

export function HtmlBlockEditor({ block }: { block: HtmlBlock }) {
  return (
    <div className="block-html" style={{ position: 'relative' }}>
      <div
        className="block-html__tag"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          background: '#302AB0',
          color: '#fff',
          fontSize: 10,
          padding: '2px 8px',
          borderBottomRightRadius: 4,
          fontWeight: 600,
          zIndex: 1,
          letterSpacing: 0.5,
          textTransform: 'uppercase',
        }}
      >
        {block.label ?? 'HTML'}
      </div>
      <div
        className="block-html__content"
        dangerouslySetInnerHTML={{ __html: block.content }}
      />
    </div>
  );
}
