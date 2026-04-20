import { useEditor as useTipTap, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import FontFamily from '@tiptap/extension-font-family';
import { useEffect } from 'react';
import type { TextBlock } from '../../types/blocks';
import { useEditor } from '../../context/EditorContext';
import { VariableMention } from './VariableMention';
import { FontSize } from './FontSize';
import { PreserveInlineStyle, PreserveInlineSpanStyle } from './PreserveInlineStyle';
import { TextToolbar } from './TextToolbar';
import { useRegisterEditor } from '../../hooks/useEditorRegistry';

export function TextBlockEditor({ block }: { block: TextBlock }) {
  const { updateBlock } = useEditor();

  const tiptap = useTipTap({
    extensions: [
      StarterKit.configure({
        link: false,
      }),
      Link.configure({ openOnClick: false }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      FontFamily,
      FontSize,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Placeholder.configure({ placeholder: 'Type text here… type {{ to insert a variable' }),
      VariableMention,
      PreserveInlineStyle,
      PreserveInlineSpanStyle,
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

  useRegisterEditor(block.id, tiptap);

  return (
    <div
      className={`block-text block-text--${block.align}`}
      style={{ textAlign: block.align }}
    >
      {tiptap && <TextToolbar editor={tiptap} />}
      <EditorContent editor={tiptap} />
    </div>
  );
}
