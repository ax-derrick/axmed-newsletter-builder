import { Button, Tooltip } from 'antd';
import { DeleteOutlined, CopyOutlined, HolderOutlined } from '@ant-design/icons';
import type { Block } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';
import { BlockRenderer } from '../Blocks/BlockRenderer';
import type { MouseEvent } from 'react';

export function CanvasBlock({ block }: { block: Block }) {
  const { selectedBlockId, selectBlock, deleteBlock, duplicateBlock } = useEditor();
  const isSelected = selectedBlockId === block.id;

  const onClick = (e: MouseEvent) => {
    e.stopPropagation();
    selectBlock(block.id);
  };

  return (
    <div
      className={`canvas-block ${isSelected ? 'canvas-block--selected' : ''}`}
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
          />
        </Tooltip>
        <Tooltip title="Duplicate">
          <Button
            type="text"
            size="small"
            icon={<CopyOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              duplicateBlock(block.id);
            }}
          />
        </Tooltip>
        <Tooltip title="Delete">
          <Button
            type="text"
            size="small"
            danger
            icon={<DeleteOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              deleteBlock(block.id);
            }}
          />
        </Tooltip>
      </div>
      <BlockRenderer block={block} />
    </div>
  );
}
