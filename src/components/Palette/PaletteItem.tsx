import { useDraggable } from '@dnd-kit/core';
import type { BlockType } from '../../types/blocks';
import type { ReactNode } from 'react';
import { useEditor } from '../../context/EditorContext';

interface Props {
  blockType: BlockType;
  icon: ReactNode;
  label: string;
}

export function PaletteItem({ blockType, icon, label }: Props) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette-${blockType}`,
    data: { type: 'palette', blockType },
  });
  const { addBlock } = useEditor();

  return (
    <div
      ref={setNodeRef}
      className={`palette-item ${isDragging ? 'palette-item--dragging' : ''}`}
      {...attributes}
      {...listeners}
      onClick={() => addBlock(blockType)}
      title={`Drag to canvas or click to add ${label}`}
    >
      <span className="palette-item__icon">{icon}</span>
      <span className="palette-item__label">{label}</span>
    </div>
  );
}
