import { useState } from 'react';
import { ConfigProvider } from 'antd';
import { DndContext, PointerSensor, useSensor, useSensors, closestCenter, DragOverlay } from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { EditorProvider, useEditor } from './context/EditorContext';
import Header from './components/Layout/Header';
import { EditorCanvas } from './components/Canvas';
import { BlockPalette } from './components/Palette';
import { createBlock } from './utils/blockFactory';
import { findBlock } from './hooks/useBlockTree';
import type { BlockType } from './types/blocks';
import './index.css';

function DnDShell({ children }: { children: React.ReactNode }) {
  const { newsletter, moveBlock, addBlockInstance } = useEditor();
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function onDragStart(e: DragStartEvent) { setActiveId(String(e.active.id)); }

  function onDragEnd(e: DragEndEvent) {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const activeData = active.data.current as
      | { type: 'block'; block: import('./types/blocks').Block }
      | { type: 'palette'; blockType: BlockType }
      | undefined;
    if (!activeData) return;

    if (activeData.type === 'palette') {
      const overIndex = newsletter.blocks.findIndex((b) => b.id === over.id);
      addBlockInstance(createBlock(activeData.blockType), {
        parentId: null,
        index: overIndex === -1 ? undefined : overIndex + 1,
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
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={onDragStart} onDragEnd={onDragEnd}>
      {children}
      <DragOverlay>
        {activeBlock ? <div className="canvas-block canvas-block--dragging">{activeBlock.type}</div> : null}
      </DragOverlay>
    </DndContext>
  );
}

function App() {
  return (
    <EditorProvider>
      <ConfigProvider>
        <DnDShell>
          <div className="app">
            <Header />
            <main className="app__main">
              <aside className="app__palette"><BlockPalette /></aside>
              <section className="app__canvas"><EditorCanvas /></section>
              <aside className="app__properties"><div style={{padding:16,color:'#999'}}>Properties</div></aside>
            </main>
          </div>
        </DnDShell>
      </ConfigProvider>
    </EditorProvider>
  );
}

export default App;
