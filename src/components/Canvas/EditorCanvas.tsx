import { useState } from 'react';
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
  DragOverlay,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useEditor } from '../../context/EditorContext';
import { findBlock } from '../../hooks/useBlockTree';
import type { BlockType, Block } from '../../types/blocks';
import { CanvasBlock } from './CanvasBlock';
import { createBlock } from '../../utils/blockFactory';

export function EditorCanvas() {
  const { newsletter, selectBlock, moveBlock, addBlockInstance } = useEditor();
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function onDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id));
  }

  function onDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;

    const activeData = active.data.current as
      | { type: 'block'; block: Block }
      | { type: 'palette'; blockType: BlockType }
      | undefined;

    if (!activeData) return;

    if (activeData.type === 'palette') {
      const targetIndex = newsletter.blocks.findIndex((b) => b.id === over.id);
      addBlockInstance(createBlock(activeData.blockType), {
        parentId: null,
        index: targetIndex === -1 ? undefined : targetIndex + 1,
      });
      return;
    }

    if (active.id === over.id) return;
    const targetIndex = newsletter.blocks.findIndex((b) => b.id === over.id);
    if (targetIndex === -1) return;
    moveBlock(String(active.id), { parentId: null, index: targetIndex });
  }

  const activeBlock = activeId ? findBlock(newsletter.blocks, activeId) : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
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
      <DragOverlay>
        {activeBlock ? (
          <div className="canvas-block canvas-block--dragging">
            {activeBlock.type}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
