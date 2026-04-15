import { useEffect } from 'react';
import type { Editor } from '@tiptap/react';

// Module-level map of blockId → TipTap Editor instance
const registry = new Map<string, Editor>();

export function registerEditor(blockId: string, editor: Editor | null) {
  if (editor) registry.set(blockId, editor);
  else registry.delete(blockId);
}

export function getEditor(blockId: string): Editor | null {
  return registry.get(blockId) ?? null;
}

export function useRegisterEditor(blockId: string, editor: Editor | null) {
  useEffect(() => {
    if (editor) registry.set(blockId, editor);
    return () => {
      registry.delete(blockId);
    };
  }, [blockId, editor]);
}
