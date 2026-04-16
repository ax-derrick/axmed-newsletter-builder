import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { RepeaterBlock } from '../../types/blocks';
import { CanvasBlock } from '../Canvas/CanvasBlock';
import { AppendZone } from '../Canvas/AppendZone';

export function RepeaterBlockEditor({ block }: { block: RepeaterBlock }) {
  return (
    <div className="block-repeater">
      <div className="block-repeater__label">
        Repeat for each <code>{block.itemAlias}</code> in <code>{block.dataSource}</code>
      </div>
      <div className="block-repeater__body">
        <SortableContext
          items={block.children.map((b) => b.id)}
          strategy={verticalListSortingStrategy}
        >
          {block.children.map((child) => (
            <CanvasBlock key={child.id} block={child} />
          ))}
        </SortableContext>
        <AppendZone parentId={block.id} />
      </div>
    </div>
  );
}
