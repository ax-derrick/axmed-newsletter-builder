import type { SpacerBlock } from '../../types/blocks';

export function SpacerBlockEditor({ block }: { block: SpacerBlock }) {
  return (
    <div
      className="block-spacer"
      style={{ height: `${block.height}px` }}
      aria-label={`Spacer ${block.height}px`}
    />
  );
}
