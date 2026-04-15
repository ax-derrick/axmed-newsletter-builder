import type { HeaderBlock } from '../../types/blocks';

export function HeaderBlockEditor({ block }: { block: HeaderBlock }) {
  return (
    <div className="block-header" style={{ textAlign: 'center', padding: '8px 0 24px' }}>
      {block.browserViewUrl ? (
        <div
          style={{
            background: '#f9f9fb',
            borderRadius: 8,
            padding: 10,
            margin: '0 8px 16px',
            fontFamily: 'Inter, Helvetica, Arial, sans-serif',
            fontSize: 14,
            color: '#040b22',
          }}
        >
          {block.browserViewLabel ?? 'View in browser'}
        </div>
      ) : null}
      {block.logoUrl ? (
        <img
          src={block.logoUrl}
          alt={block.logoAlt}
          style={{ width: `${block.logoWidth}px`, height: 'auto', display: 'block', margin: '0 auto' }}
        />
      ) : (
        <div className="block-header__placeholder">Logo — configure in Properties</div>
      )}
    </div>
  );
}
