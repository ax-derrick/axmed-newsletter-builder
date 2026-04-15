import type { DividerBlock } from '../../types/blocks';

export function DividerBlockEditor({ block }: { block: DividerBlock }) {
  return (
    <hr
      className="block-divider"
      style={{
        border: 'none',
        borderTop: `${block.thickness}px solid ${block.color}`,
        margin: 0,
      }}
    />
  );
}
