import { useDroppable } from '@dnd-kit/core';

interface Props {
  parentId: string | null;
  label?: string;
}

export function AppendZone({ parentId, label }: Props) {
  const id = parentId === null ? 'append-root' : `append-${parentId}`;
  const { setNodeRef, isOver, active } = useDroppable({
    id,
    data: { type: 'append', parentId },
  });
  const isDragActive = !!active;
  return (
    <div
      ref={setNodeRef}
      className={`append-zone ${isOver ? 'append-zone--over' : ''} ${isDragActive ? 'append-zone--active' : ''}`}
      aria-label={label ?? 'Drop here to append'}
    />
  );
}
