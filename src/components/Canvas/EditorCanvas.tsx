import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useEditor } from '../../context/EditorContext';
import { CanvasBlock } from './CanvasBlock';

export function EditorCanvas() {
  const { newsletter, selectBlock } = useEditor();

  return (
    <div className="editor-canvas" onClick={() => selectBlock(null)}>
      <div className="editor-canvas__container">
        <SortableContext
          items={newsletter.blocks.map((b) => b.id)}
          strategy={verticalListSortingStrategy}
        >
          {newsletter.blocks.map((block) => (
            <CanvasBlock key={block.id} block={block} />
          ))}
        </SortableContext>
      </div>
    </div>
  );
}
