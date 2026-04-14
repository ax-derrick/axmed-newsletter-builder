import { Node, mergeAttributes } from '@tiptap/core';
import { ReactNodeViewRenderer, NodeViewWrapper } from '@tiptap/react';
import type { NodeViewProps } from '@tiptap/react';
import { Input, Popover, Space, Typography } from 'antd';
import { EditOutlined, DeleteOutlined, LinkOutlined } from '@ant-design/icons';
import { useState } from 'react';

const { Text } = Typography;

// React component that renders the CTA in the editor
function CtaNodeView({ node, updateAttributes, deleteNode, selected }: NodeViewProps) {
  const [editing, setEditing] = useState(!node.attrs.text);
  const { text, url } = node.attrs;

  const editForm = (
    <Space direction="vertical" size="small" style={{ width: 260 }}>
      <div>
        <Text type="secondary" style={{ fontSize: 11 }}>Button label</Text>
        <Input
          size="small"
          placeholder="e.g. Learn More"
          value={text}
          onChange={(e) => updateAttributes({ text: e.target.value })}
          autoFocus
        />
      </div>
      <div>
        <Text type="secondary" style={{ fontSize: 11 }}>URL</Text>
        <Input
          size="small"
          placeholder="e.g. https://axmed.com"
          value={url}
          onChange={(e) => updateAttributes({ url: e.target.value })}
          prefix={<LinkOutlined style={{ color: '#999', fontSize: 11 }} />}
        />
      </div>
    </Space>
  );

  return (
    <NodeViewWrapper className="cta-node-wrapper" data-drag-handle>
      <div className={`cta-node ${selected ? 'cta-node-selected' : ''}`}>
        <Popover
          content={editForm}
          trigger="click"
          open={editing}
          onOpenChange={setEditing}
          placement="bottom"
        >
          <div className="cta-node-button" onClick={() => setEditing(true)}>
            {text || 'Button'}
          </div>
        </Popover>
        <div className="cta-node-actions">
          <button className="cta-action-btn" onClick={() => setEditing(true)} title="Edit">
            <EditOutlined />
          </button>
          <button className="cta-action-btn cta-action-delete" onClick={deleteNode} title="Remove">
            <DeleteOutlined />
          </button>
        </div>
      </div>
    </NodeViewWrapper>
  );
}

// TipTap extension definition
export const CtaButton = Node.create({
  name: 'ctaButton',
  group: 'block',
  atom: true, // not editable inline, treated as a single unit
  draggable: true,

  addAttributes() {
    return {
      text: {
        default: '',
        renderHTML: (attributes) => ({ 'data-text': attributes.text }),
        parseHTML: (element) => element.getAttribute('data-text') || '',
      },
      url: {
        default: '',
        renderHTML: (attributes) => ({ 'data-url': attributes.url }),
        parseHTML: (element) => element.getAttribute('data-url') || '',
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-cta-button]',
      },
    ];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, { 'data-cta-button': '', class: 'cta-button-node' }),
    ];
  },

  addNodeView() {
    return ReactNodeViewRenderer(CtaNodeView);
  },
});
