import { Extension } from '@tiptap/core';

/**
 * TipTap extension that preserves the inline `style` attribute on common block
 * nodes when parsing HTML into the editor schema, and re-emits it on render.
 *
 * Without this, pasting/loading HTML like <h1 style="font-size:40px">…</h1>
 * strips the style at parse time and the canvas renders headings in the
 * editor's defaults — diverging from the exported email.
 */
export const PreserveInlineStyle = Extension.create({
  name: 'preserveInlineStyle',
  addGlobalAttributes() {
    return [
      {
        // Apply to block-level nodes that commonly carry inline style in email HTML.
        types: ['paragraph', 'heading', 'listItem', 'bulletList', 'orderedList', 'blockquote'],
        attributes: {
          style: {
            default: null,
            parseHTML: (element) => element.getAttribute('style'),
            renderHTML: (attributes) => {
              if (!attributes.style) return {};
              return { style: attributes.style };
            },
          },
        },
      },
    ];
  },
});

/**
 * Similar to PreserveInlineStyle but for inline span marks — preserves a raw
 * style attribute on the TextStyle mark so compound inline styles from email
 * HTML (e.g. "color:#fff;font-weight:700;letter-spacing:-0.02em") survive.
 */
export const PreserveInlineSpanStyle = Extension.create({
  name: 'preserveInlineSpanStyle',
  addGlobalAttributes() {
    return [
      {
        types: ['textStyle'],
        attributes: {
          rawStyle: {
            default: null,
            parseHTML: (element) => {
              const style = element.getAttribute('style');
              return style || null;
            },
            renderHTML: (attributes) => {
              if (!attributes.rawStyle) return {};
              return { style: attributes.rawStyle };
            },
          },
        },
      },
    ];
  },
});
