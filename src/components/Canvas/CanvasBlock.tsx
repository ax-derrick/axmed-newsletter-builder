import { Button, Tooltip } from 'antd';
import { DeleteOutlined, CopyOutlined, HolderOutlined } from '@ant-design/icons';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { CSSProperties, MouseEvent } from 'react';
import type { Block } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';
import { BlockRenderer } from '../Blocks/BlockRenderer';

export function CanvasBlock({ block }: { block: Block }) {
  const { selectedBlockId, selectBlock, deleteBlock, duplicateBlock } = useEditor();
  const isSelected = selectedBlockId === block.id;

  const { attributes, listeners, setNodeRef, transform, transition, isDragging, isOver } =
    useSortable({ id: block.id, data: { type: 'block', block } });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || 'transform 200ms cubic-bezier(0.2, 0, 0, 1)',
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 100 : 'auto',
    boxShadow: isDragging ? '0 8px 24px rgba(0,0,0,0.12)' : undefined,
    cursor: isDragging ? 'grabbing' : undefined,
  };

  const onClick = (e: MouseEvent) => {
    e.stopPropagation();
    selectBlock(block.id);
  };

  // WYSIWYG — reflect block.style visually on the canvas via an inner wrapper so it doesn't
  // interfere with selection borders, drag handles, or toolbars.
  const contentStyle: CSSProperties = {};
  const s = block.style;
  if (s) {
    if (s.backgroundColor) contentStyle.backgroundColor = s.backgroundColor;
    if (s.borderRadius != null) contentStyle.borderRadius = s.borderRadius;
    if (s.paddingTop != null) contentStyle.paddingTop = s.paddingTop;
    if (s.paddingBottom != null) contentStyle.paddingBottom = s.paddingBottom;
    if (s.paddingLeft != null) contentStyle.paddingLeft = s.paddingLeft;
    if (s.paddingRight != null) contentStyle.paddingRight = s.paddingRight;
  }
  const hasCustomStyle = Object.keys(contentStyle).length > 0;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`canvas-block ${isSelected ? 'canvas-block--selected' : ''} ${isOver ? 'canvas-block--drop-target' : ''}`}
      data-block-id={block.id}
      onClick={onClick}
    >
      <div className="canvas-block__toolbar">
        <Tooltip title="Drag to move">
          <Button
            type="text"
            size="small"
            icon={<HolderOutlined />}
            className="canvas-block__handle"
            {...attributes}
            {...listeners}
          />
        </Tooltip>
        <Tooltip title="Duplicate">
          <Button type="text" size="small" icon={<CopyOutlined />}
            onClick={(e) => { e.stopPropagation(); duplicateBlock(block.id); }} />
        </Tooltip>
        <Tooltip title="Delete">
          <Button type="text" size="small" danger icon={<DeleteOutlined />}
            onClick={(e) => { e.stopPropagation(); deleteBlock(block.id); }} />
        </Tooltip>
      </div>
      {hasCustomStyle ? (
        <div style={contentStyle}>
          <BlockRenderer block={block} />
        </div>
      ) : (
        <BlockRenderer block={block} />
      )}
    </div>
  );
}
