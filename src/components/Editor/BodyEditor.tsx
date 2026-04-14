import StarterKit from '@tiptap/starter-kit';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor as useTiptapEditor } from '@tiptap/react';
import { Button, Tooltip, Divider } from 'antd';
import {
  BoldOutlined,
  ItalicOutlined,
  UnorderedListOutlined,
  OrderedListOutlined,
  LinkOutlined,
} from '@ant-design/icons';
import { useEffect } from 'react';
import { useEditor } from '../../context/EditorContext';
import { CtaButton } from './CtaNode';

export default function BodyEditor() {
  const { newsletter, updateField } = useEditor();

  const editor = useTiptapEditor({
    extensions: [
      StarterKit,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
      }),
      Placeholder.configure({
        placeholder: 'Start writing your email body here...',
      }),
      CtaButton,
    ],
    content: newsletter.body || '<p></p>',
    onUpdate: ({ editor }) => {
      updateField('body', editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'body-editor-content',
      },
    },
  });

  useEffect(() => {
    if (editor && newsletter.body !== editor.getHTML()) {
      editor.commands.setContent(newsletter.body || '<p></p>');
    }
  }, [newsletter.id]);

  if (!editor) return null;

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('Enter URL:', previousUrl);
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const insertCta = () => {
    editor.chain().focus().insertContent({
      type: 'ctaButton',
      attrs: { text: '', url: '' },
    }).run();
  };

  return (
    <div className="body-editor">
      <div className="body-editor-toolbar">
        <Tooltip title="Bold">
          <Button
            size="small"
            type="text"
            icon={<BoldOutlined />}
            onClick={() => editor.chain().focus().toggleBold().run()}
            className={editor.isActive('bold') ? 'active' : ''}
          />
        </Tooltip>
        <Tooltip title="Italic">
          <Button
            size="small"
            type="text"
            icon={<ItalicOutlined />}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            className={editor.isActive('italic') ? 'active' : ''}
          />
        </Tooltip>

        <Divider type="vertical" style={{ margin: '0 2px' }} />

        <Tooltip title="Bullet list">
          <Button
            size="small"
            type="text"
            icon={<UnorderedListOutlined />}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            className={editor.isActive('bulletList') ? 'active' : ''}
          />
        </Tooltip>
        <Tooltip title="Numbered list">
          <Button
            size="small"
            type="text"
            icon={<OrderedListOutlined />}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
            className={editor.isActive('orderedList') ? 'active' : ''}
          />
        </Tooltip>

        <Divider type="vertical" style={{ margin: '0 2px' }} />

        <Tooltip title="Add link">
          <Button
            size="small"
            type="text"
            icon={<LinkOutlined />}
            onClick={setLink}
            className={editor.isActive('link') ? 'active' : ''}
          />
        </Tooltip>

        <Divider type="vertical" style={{ margin: '0 2px' }} />

        <Tooltip title="Insert CTA button">
          <Button
            size="small"
            type="text"
            onClick={insertCta}
            className="cta-toolbar-btn"
          >
            CTA
          </Button>
        </Tooltip>
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
