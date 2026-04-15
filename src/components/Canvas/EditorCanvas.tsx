import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Input, Button, Tooltip } from 'antd';
import { EditOutlined } from '@ant-design/icons';
import { useState } from 'react';
import { useEditor } from '../../context/EditorContext';
import { CanvasBlock } from './CanvasBlock';
import { AppendZone } from './AppendZone';
import { SendTestFab } from './SendTestFab';

export function EditorCanvas() {
  const { newsletter, selectBlock, setName } = useEditor();
  const [editing, setEditing] = useState(false);
  const [tempName, setTempName] = useState(newsletter.name);

  function startEdit() {
    setTempName(newsletter.name);
    setEditing(true);
  }
  function commit() {
    const v = tempName.trim();
    if (v) setName(v);
    setEditing(false);
  }

  return (
    <div className="editor-canvas" onClick={() => selectBlock(null)}>
      <div className="canvas-title" onClick={(e) => e.stopPropagation()}>
        {editing ? (
          <Input
            autoFocus
            size="small"
            value={tempName}
            onChange={(e) => setTempName(e.target.value)}
            onBlur={commit}
            onPressEnter={commit}
            onKeyDown={(e) => { if (e.key === 'Escape') setEditing(false); }}
            className="canvas-title__input"
          />
        ) : (
          <Tooltip title="Click to rename">
            <button type="button" className="canvas-title__button" onClick={startEdit}>
              <span className="canvas-title__text">{newsletter.name}</span>
              <Button
                type="text"
                size="small"
                icon={<EditOutlined />}
                className="canvas-title__edit-icon"
                tabIndex={-1}
                aria-label="Rename"
              />
            </button>
          </Tooltip>
        )}
      </div>
      <div className="editor-canvas__container">
        <SortableContext
          items={newsletter.blocks.map((b) => b.id)}
          strategy={verticalListSortingStrategy}
        >
          {newsletter.blocks.map((block) => (
            <CanvasBlock key={block.id} block={block} />
          ))}
        </SortableContext>
        <AppendZone parentId={null} />
      </div>
      <SendTestFab />
    </div>
  );
}
