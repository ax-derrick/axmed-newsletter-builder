import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { ColumnsBlock, Column } from '../../types/blocks';
import { CanvasBlock } from '../Canvas/CanvasBlock';
import { AppendZone } from '../Canvas/AppendZone';

function ColumnDropzone({ col }: { col: Column }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `col-${col.id}`,
    data: { type: 'column', columnId: col.id },
  });
  return (
    <div
      ref={setNodeRef}
      className={`block-columns__col ${isOver ? 'block-columns__col--over' : ''}`}
      style={{ flexBasis: `${col.width}%`, minWidth: 0 }}
      data-column-id={col.id}
    >
      <SortableContext items={col.children.map((c) => c.id)} strategy={verticalListSortingStrategy}>
        {col.children.length === 0 ? (
          <div className="block-columns__empty">Drop blocks here</div>
        ) : (
          <>
            {col.children.map((child) => <CanvasBlock key={child.id} block={child} />)}
            <AppendZone parentId={col.id} />
          </>
        )}
      </SortableContext>
    </div>
  );
}

export function ColumnsBlockEditor({ block }: { block: ColumnsBlock }) {
  return (
    <div className="block-columns" style={{ display: 'flex', gap: `${block.gap}px` }}>
      {block.columns.map((col) => <ColumnDropzone key={col.id} col={col} />)}
    </div>
  );
}
