import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { v4 as uuid } from 'uuid';
import type { ConditionalBlock, Block } from '../../types/blocks';
import { CanvasBlock } from '../Canvas/CanvasBlock';
import { AppendZone } from '../Canvas/AppendZone';
import { useEditor } from '../../context/EditorContext';

function Dropzone({ id, children }: { id: string; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id, data: { type: 'cond-slot', slotId: id } });
  return (
    <div ref={setNodeRef} className={`cond-dropzone ${isOver ? 'cond-dropzone--over' : ''}`}>
      {children}
    </div>
  );
}

function BranchBlocks({ id, blocks }: { id: string; blocks: Block[] }) {
  return (
    <Dropzone id={id}>
      <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
        {blocks.length === 0 ? (
          <div className="cond-empty">Drop blocks here</div>
        ) : (
          <>
            {blocks.map((child) => <CanvasBlock key={child.id} block={child} />)}
            <AppendZone parentId={id} />
          </>
        )}
      </SortableContext>
    </Dropzone>
  );
}

export function ConditionalBlockEditor({ block }: { block: ConditionalBlock }) {
  const { updateBlock } = useEditor();

  function addElseIf() {
    updateBlock(block.id, {
      branches: [
        ...block.branches,
        {
          id: uuid(),
          condition: { variable: 'contact.product_type', operator: 'equals', value: '' },
          blocks: [],
        },
      ],
    } as Partial<ConditionalBlock>);
  }

  return (
    <div className="block-conditional">
      {block.branches.map((br, i) => (
        <div key={br.id}>
          <div className="block-conditional__label">
            {i === 0 ? 'IF' : 'ELSE IF'} <code>{br.condition.variable}</code>{' '}
            <strong>{br.condition.operator}</strong>{' '}
            {br.condition.value != null && <code>"{br.condition.value}"</code>}
            <span className="block-conditional__hint"> — configure in Properties</span>
          </div>
          <BranchBlocks id={br.id} blocks={br.blocks} />
        </div>
      ))}
      <Button type="dashed" size="small" icon={<PlusOutlined />} onClick={addElseIf}>Add ELSE IF</Button>
      <div className="block-conditional__label" style={{ marginTop: 12 }}>ELSE</div>
      <BranchBlocks id={`${block.id}-else`} blocks={block.elseBlocks} />
    </div>
  );
}
