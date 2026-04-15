import { useEditor as useTipTap, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';
import { useEffect } from 'react';
import type { TextBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';
import { VariableMention } from './VariableMention';

export function TextBlockEditor({ block }: { block: TextBlock }) {
  const { updateBlock } = useEditor();

  const tiptap = useTipTap({
    extensions: [
      StarterKit,
      Link.configure({ openOnClick: false }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder: 'Type text here… type {{ to insert a variable' }),
      VariableMention,
    ],
    content: block.content,
    onUpdate: ({ editor }) => {
      updateBlock(block.id, { content: editor.getHTML() } as Partial<TextBlock>);
    },
  });

  useEffect(() => {
    if (tiptap && tiptap.getHTML() !== block.content) {
      tiptap.commands.setContent(block.content, { emitUpdate: false });
    }
  }, [block.content, tiptap]);

  return (
    <div
      className={`block-text block-text--${block.align}`}
      style={{ textAlign: block.align }}
    >
      <EditorContent editor={tiptap} />
    </div>
  );
}
