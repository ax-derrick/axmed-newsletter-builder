import type { FooterBlock } from '../../types/blocks';

export function FooterBlockEditor({ block }: { block: FooterBlock }) {
  return (
    <div className="block-footer" style={{ textAlign: 'center', padding: '32px 0', color: '#999' }}>
      <div style={{ marginBottom: 12 }}>
        {block.socialLinks.map((l) => (
          <img
            key={l.platform}
            src={l.iconUrl}
            alt={l.platform}
            style={{ width: 24, height: 24, margin: '0 6px', verticalAlign: 'middle' }}
          />
        ))}
      </div>
      <div style={{ fontSize: 12 }}>
        <div>{block.companyName}</div>
        <div>{block.address}</div>
        <div>
          <a href={block.unsubscribeUrl} style={{ color: '#999' }}>
            Unsubscribe
          </a>
        </div>
      </div>
    </div>
  );
}
