import type { FooterBlock } from '../../types/blocks';

export function FooterBlockEditor({ block }: { block: FooterBlock }) {
  return (
    <div
      className="block-footer"
      style={{
        padding: '32px 0 24px',
        borderTop: '1px solid #e8e8e8',
        fontFamily: 'Inter, Helvetica, Arial, sans-serif',
        color: '#4a4f5f',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          marginBottom: 20,
        }}
      >
        <img
          src={block.logoUrl}
          alt={block.companyName}
          style={{ width: block.logoWidth, height: 'auto', display: 'block' }}
        />
        <div style={{ display: 'flex', gap: 8 }}>
          {block.socialLinks.map((l) => (
            <a key={l.platform} href={l.url} style={{ display: 'inline-block', lineHeight: 0 }}>
              <img src={l.iconUrl} alt={l.platform} style={{ width: 28, height: 28, display: 'block' }} />
            </a>
          ))}
        </div>
      </div>
      <div style={{ fontSize: 14, color: '#4a4f5f' }}>{block.copyright}</div>
      {(block.address || block.unsubscribeUrl) && (
        <div style={{ fontSize: 12, color: '#999', marginTop: 8 }}>
          {block.address && <span>{block.address}</span>}
          {block.address && block.unsubscribeUrl && <span> · </span>}
          {block.unsubscribeUrl && (
            <a href={block.unsubscribeUrl} style={{ color: '#999', textDecoration: 'underline' }}>
              Unsubscribe
            </a>
          )}
        </div>
      )}
    </div>
  );
}
