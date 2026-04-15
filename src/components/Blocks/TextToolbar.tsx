import { BubbleMenu } from '@tiptap/react/menus';
import type { Editor } from '@tiptap/react';
import { Select, ColorPicker, Tooltip, Divider } from 'antd';
import {
  BoldOutlined,
  ItalicOutlined,
  UnderlineOutlined,
  StrikethroughOutlined,
  LinkOutlined,
  UnorderedListOutlined,
  OrderedListOutlined,
  CodeOutlined,
  ClearOutlined,
  FontColorsOutlined,
  HighlightOutlined,
} from '@ant-design/icons';
import { useEffect, useState } from 'react';

const FONT_FAMILIES = [
  { label: 'Default', value: '' },
  { label: 'Inter', value: 'Inter, sans-serif' },
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Helvetica', value: 'Helvetica, sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: '"Times New Roman", serif' },
  { label: 'Courier New', value: '"Courier New", monospace' },
  { label: 'Verdana', value: 'Verdana, sans-serif' },
];

const FONT_SIZES = ['12px', '14px', '16px', '18px', '20px', '24px', '28px', '32px', '40px', '48px'];

interface TbBtnProps {
  title: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function TbBtn({ title, active, onClick, children }: TbBtnProps) {
  return (
    <Tooltip title={title}>
      <button
        type="button"
        onMouseDown={(e) => { e.preventDefault(); onClick(); }}
        className={`tb-btn${active ? ' tb-btn--active' : ''}`}
      >
        {children}
      </button>
    </Tooltip>
  );
}

export function TextToolbar({ editor }: { editor: Editor }) {
  const [, force] = useState(0);

  useEffect(() => {
    if (!editor) return;
    const rerender = () => force((n) => n + 1);
    editor.on('selectionUpdate', rerender);
    editor.on('transaction', rerender);
    return () => {
      editor.off('selectionUpdate', rerender);
      editor.off('transaction', rerender);
    };
  }, [editor]);

  const setLink = () => {
    const prev = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('URL', prev ?? 'https://');
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const currentHeading = editor.isActive('heading', { level: 1 })
    ? 'h1'
    : editor.isActive('heading', { level: 2 })
    ? 'h2'
    : editor.isActive('heading', { level: 3 })
    ? 'h3'
    : editor.isActive('blockquote')
    ? 'quote'
    : 'p';

  const applyBlock = (v: string) => {
    const chain = editor.chain().focus();
    if (v === 'p') chain.setParagraph().run();
    else if (v === 'h1') chain.toggleHeading({ level: 1 }).run();
    else if (v === 'h2') chain.toggleHeading({ level: 2 }).run();
    else if (v === 'h3') chain.toggleHeading({ level: 3 }).run();
    else if (v === 'quote') chain.toggleBlockquote().run();
  };

  const currentFont = (editor.getAttributes('textStyle').fontFamily as string) ?? '';
  const currentSize = (editor.getAttributes('textStyle').fontSize as string) ?? '';

  return (
    <BubbleMenu
      editor={editor}
      options={{ placement: 'top' }}
    >
      <div className="text-toolbar">
        <Select
          size="small"
          value={currentHeading}
          onChange={applyBlock}
          options={[
            { label: 'Paragraph', value: 'p' },
            { label: 'Heading 1', value: 'h1' },
            { label: 'Heading 2', value: 'h2' },
            { label: 'Heading 3', value: 'h3' },
            { label: 'Quote', value: 'quote' },
          ]}
          style={{ width: 110 }}
        />
        <Select
          size="small"
          value={currentFont}
          onChange={(v) =>
            v
              ? editor.chain().focus().setFontFamily(v).run()
              : editor.chain().focus().unsetFontFamily().run()
          }
          options={FONT_FAMILIES}
          style={{ width: 120 }}
        />
        <Select
          size="small"
          value={currentSize}
          placeholder="Size"
          onChange={(v) =>
            v
              ? editor.chain().focus().setMark('textStyle', { fontSize: v }).run()
              : editor.chain().focus().setMark('textStyle', { fontSize: null }).run()
          }
          options={[{ label: 'Default', value: '' }, ...FONT_SIZES.map((s) => ({ label: s, value: s }))]}
          style={{ width: 80 }}
        />
        <Divider orientation="vertical" style={{ margin: '0 2px' }} />
        <TbBtn title="Bold (⌘B)" active={editor.isActive('bold')} onClick={() => editor.chain().focus().toggleBold().run()}>
          <BoldOutlined />
        </TbBtn>
        <TbBtn title="Italic (⌘I)" active={editor.isActive('italic')} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <ItalicOutlined />
        </TbBtn>
        <TbBtn title="Underline (⌘U)" active={editor.isActive('underline')} onClick={() => editor.chain().focus().toggleUnderline().run()}>
          <UnderlineOutlined />
        </TbBtn>
        <TbBtn title="Strikethrough" active={editor.isActive('strike')} onClick={() => editor.chain().focus().toggleStrike().run()}>
          <StrikethroughOutlined />
        </TbBtn>
        <TbBtn title="Code" active={editor.isActive('code')} onClick={() => editor.chain().focus().toggleCode().run()}>
          <CodeOutlined />
        </TbBtn>
        <TbBtn title="Superscript" active={editor.isActive('superscript')} onClick={() => editor.chain().focus().toggleSuperscript().run()}>
          <span style={{ fontSize: 11, fontWeight: 600 }}>x²</span>
        </TbBtn>
        <TbBtn title="Subscript" active={editor.isActive('subscript')} onClick={() => editor.chain().focus().toggleSubscript().run()}>
          <span style={{ fontSize: 11, fontWeight: 600 }}>x₂</span>
        </TbBtn>
        <Divider orientation="vertical" style={{ margin: '0 2px' }} />
        <Tooltip title="Text color">
          <span className="tb-color">
            <FontColorsOutlined />
            <ColorPicker
              size="small"
              value={(editor.getAttributes('textStyle').color as string) ?? '#000000'}
              onChangeComplete={(c) => editor.chain().focus().setColor(c.toHexString()).run()}
            />
          </span>
        </Tooltip>
        <Tooltip title="Highlight">
          <span className="tb-color">
            <HighlightOutlined />
            <ColorPicker
              size="small"
              value={(editor.getAttributes('highlight').color as string) ?? '#ffff00'}
              onChangeComplete={(c) => editor.chain().focus().setMark('highlight', { color: c.toHexString() }).run()}
            />
          </span>
        </Tooltip>
        <Divider orientation="vertical" style={{ margin: '0 2px' }} />
        <TbBtn title="Bullet list" active={editor.isActive('bulletList')} onClick={() => editor.chain().focus().toggleBulletList().run()}>
          <UnorderedListOutlined />
        </TbBtn>
        <TbBtn title="Numbered list" active={editor.isActive('orderedList')} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
          <OrderedListOutlined />
        </TbBtn>
        <TbBtn title="Link" active={editor.isActive('link')} onClick={setLink}>
          <LinkOutlined />
        </TbBtn>
        <TbBtn title="Clear formatting" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}>
          <ClearOutlined />
        </TbBtn>
      </div>
    </BubbleMenu>
  );
}
