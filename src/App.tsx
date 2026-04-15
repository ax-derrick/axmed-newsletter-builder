import { useState } from 'react';
import { ConfigProvider } from 'antd';
import { DndContext, PointerSensor, useSensor, useSensors, closestCenter, DragOverlay } from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { EditorProvider, useEditor } from './context/EditorContext';
import Header from './components/Layout/Header';
import { EditorCanvas } from './components/Canvas';
import { BlockPalette } from './components/Palette';
import { PropertiesPanel } from './components/Properties';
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
    const overData = over.data.current as
      | { type: 'column'; columnId: string }
      | undefined;
    if (!activeData) return;

    // Determine destination
    const destination = (() => {
      if (overData?.type === 'column') {
        return { parentId: overData.columnId };
      }
      // Otherwise, dropping onto a block — find the parent (root or column id)
      const overId = String(over.id);
      // Is it a root-level block?
      const rootIndex = newsletter.blocks.findIndex((b) => b.id === overId);
      if (rootIndex !== -1) return { parentId: null, index: rootIndex + 1 };
      // Otherwise, search inside columns
      for (const b of newsletter.blocks) {
        if (b.type !== 'columns') continue;
        for (const col of b.columns) {
          const idx = col.children.findIndex((c) => c.id === overId);
          if (idx !== -1) return { parentId: col.id, index: idx + 1 };
        }
      }
      return null;
    })();

    if (!destination) return;

    if (activeData.type === 'palette') {
      addBlockInstance(createBlock(activeData.blockType), destination);
      return;
    }
    if (active.id === over.id) return;
    moveBlock(String(active.id), destination);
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
              <aside className="app__properties"><PropertiesPanel /></aside>
            </main>
          </div>
        </DnDShell>
      </ConfigProvider>
    </EditorProvider>
  );
}

export default App;
