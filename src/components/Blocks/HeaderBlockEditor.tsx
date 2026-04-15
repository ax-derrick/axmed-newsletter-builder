import type { HeaderBlock } from '../../types/blocks';

export function HeaderBlockEditor({ block }: { block: HeaderBlock }) {
  const align = block.align ?? 'left';
  const marginMap: Record<string, string> = {
    left: '0',
    center: '0 auto',
    right: '0 0 0 auto',
  };
  return (
    <div className="block-header" style={{ textAlign: align, padding: '8px 24px 24px' }}>
      {block.browserViewUrl ? (
        <div
          style={{
            background: '#f9f9fb',
            borderRadius: 8,
            padding: 10,
            margin: '0 0 16px',
            fontFamily: 'Inter, Helvetica, Arial, sans-serif',
            fontSize: 14,
            color: '#040b22',
            textAlign: 'center',
          }}
        >
          {block.browserViewLabel ?? 'View in browser'}
        </div>
      ) : null}
      {block.logoUrl ? (
        <img
          src={block.logoUrl}
          alt={block.logoAlt}
          style={{ width: `${block.logoWidth}px`, height: 'auto', display: 'block', margin: marginMap[align] }}
        />
      ) : (
        <div className="block-header__placeholder">Logo — configure in Properties</div>
      )}
    </div>
  );
}
