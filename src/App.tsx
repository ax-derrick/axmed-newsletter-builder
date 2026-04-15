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
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import type { BlockType } from './types/blocks';
import './index.css';

function DnDShell({ children }: { children: React.ReactNode }) {
  const { newsletter, moveBlock, addBlockInstance } = useEditor();
  useKeyboardShortcuts();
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

    // Determine destination
    const destination = (() => {
      const overData = over.data.current as
        | { type: 'column'; columnId: string }
        | { type: 'cond-slot'; slotId: string }
        | { type: 'append'; parentId: string | null }
        | undefined;
      if (overData?.type === 'column') return { parentId: overData.columnId };
      if (overData?.type === 'cond-slot') return { parentId: overData.slotId };
      if (overData?.type === 'append') return { parentId: overData.parentId, index: undefined };

      const overId = String(over.id);
      const rootIndex = newsletter.blocks.findIndex((b) => b.id === overId);
      if (rootIndex !== -1) return { parentId: null, index: rootIndex };

      // Walk tree to find parent of the over block (column or conditional branch)
      function search(
        blocks: typeof newsletter.blocks,
      ): { parentId: string | null; index: number } | null {
        for (const b of blocks) {
          if (b.type === 'columns') {
            for (const col of b.columns) {
              const idx = col.children.findIndex((c) => c.id === overId);
              if (idx !== -1) return { parentId: col.id, index: idx };
              const deeper = search(col.children);
              if (deeper) return deeper;
            }
          }
          if (b.type === 'conditional') {
            for (const br of b.branches) {
              const idx = br.blocks.findIndex((c) => c.id === overId);
              if (idx !== -1) return { parentId: br.id, index: idx };
              const deeper = search(br.blocks);
              if (deeper) return deeper;
            }
            const elseIdx = b.elseBlocks.findIndex((c) => c.id === overId);
            if (elseIdx !== -1) return { parentId: `${b.id}-else`, index: elseIdx };
            const deeper = search(b.elseBlocks);
            if (deeper) return deeper;
          }
        }
        return null;
      }
      return search(newsletter.blocks);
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
      <DragOverlay dropAnimation={{ duration: 250, easing: 'cubic-bezier(0.2, 0, 0, 1)' }}>
        {activeBlock ? (
          <div className="drag-overlay">
            <div className="drag-overlay__tag">{activeBlock.type}</div>
          </div>
        ) : null}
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
