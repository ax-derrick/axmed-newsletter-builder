import type { HeaderBlock } from '../../types/blocks';

export function HeaderBlockEditor({ block }: { block: HeaderBlock }) {
  return (
    <div className="block-header" style={{ textAlign: 'center', padding: '24px 0' }}>
      {block.logoUrl ? (
        <img src={block.logoUrl} alt={block.logoAlt} style={{ width: `${block.logoWidth}px`, height: 'auto' }} />
      ) : (
        <div className="block-header__placeholder">Logo — configure in Properties</div>
      )}
    </div>
  );
}
