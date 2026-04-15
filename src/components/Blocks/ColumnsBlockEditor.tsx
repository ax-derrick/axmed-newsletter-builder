import type { ColumnsBlock } from '../../types/blocks';
import { BlockRenderer } from './BlockRenderer';

export function ColumnsBlockEditor({ block }: { block: ColumnsBlock }) {
  return (
    <div className="block-columns" style={{ display: 'flex', gap: `${block.gap}px` }}>
      {block.columns.map((col) => (
        <div
          key={col.id}
          className="block-columns__col"
          style={{ flexBasis: `${col.width}%`, minWidth: 0 }}
          data-column-id={col.id}
        >
          {col.children.length === 0 ? (
            <div className="block-columns__empty">Drop blocks here</div>
          ) : (
            col.children.map((child) => <BlockRenderer key={child.id} block={child} />)
          )}
        </div>
      ))}
    </div>
  );
}
