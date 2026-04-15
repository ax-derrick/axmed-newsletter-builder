import { useEditor } from '../../context/EditorContext';
import { CanvasBlock } from './CanvasBlock';

export function EditorCanvas() {
  const { newsletter, selectBlock } = useEditor();

  return (
    <div className="editor-canvas" onClick={() => selectBlock(null)}>
      <div className="editor-canvas__container">
        {newsletter.blocks.map((block) => (
          <CanvasBlock key={block.id} block={block} />
        ))}
      </div>
    </div>
  );
}
