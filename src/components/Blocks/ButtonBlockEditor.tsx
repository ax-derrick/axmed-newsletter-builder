import type { ButtonBlock } from '../../types/blocks';

export function ButtonBlockEditor({ block }: { block: ButtonBlock }) {
  return (
    <div className="block-button" style={{ textAlign: block.align }}>
      <span
        className="block-button__preview"
        style={{
          display: 'inline-block',
          backgroundColor: block.bgColor,
          color: block.textColor,
          borderRadius: `${block.borderRadius}px`,
          padding: '12px 24px',
          fontWeight: 600,
        }}
      >
        {block.text}
      </span>
    </div>
  );
}
