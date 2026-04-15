import Mention from '@tiptap/extension-mention';
import { ReactRenderer } from '@tiptap/react';
import tippy, { type Instance } from 'tippy.js';
import type { Editor } from '@tiptap/react';
import { DEFAULT_VARIABLES, type VariableDefinition } from '../../data/variableCatalog';
import { VariableSuggestion, type VariableSuggestionRef } from './VariableSuggestion';

function getAllVariables(): VariableDefinition[] {
  try {
    const raw = localStorage.getItem('axmed-custom-variables');
    const custom: VariableDefinition[] = raw ? JSON.parse(raw) : [];
    const defaultKeys = new Set(DEFAULT_VARIABLES.map((v) => v.key));
    return [...DEFAULT_VARIABLES, ...custom.filter((v) => !defaultKeys.has(v.key))];
  } catch {
    return DEFAULT_VARIABLES;
  }
}

export const VariableMention = Mention.extend({
  name: 'variable',
  addAttributes() {
    return {
      id: { default: null, parseHTML: (el) => (el as HTMLElement).getAttribute('data-variable'), renderHTML: (attrs) => ({ 'data-variable': attrs.id }) },
      label: { default: null },
      defaultValue: { default: null, parseHTML: (el) => (el as HTMLElement).getAttribute('data-default'), renderHTML: (attrs) => (attrs.defaultValue ? { 'data-default': attrs.defaultValue } : {}) },
    };
  },
  renderHTML({ node, HTMLAttributes }) {
    return [
      'span',
      { ...HTMLAttributes, class: 'variable-pill' },
      `${node.attrs.label ?? node.attrs.id}`,
    ];
  },
  renderText({ node }) {
    return `${node.attrs.label ?? node.attrs.id}`;
  },
}).configure({
  HTMLAttributes: { class: 'variable-pill' },
  suggestion: {
    char: '{{',
    items: ({ query }: { query: string }): VariableDefinition[] =>
      getAllVariables()
        .filter((v) => `${v.label} ${v.key}`.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 20),
    render: () => {
      let component: ReactRenderer<VariableSuggestionRef> | null = null;
      let popup: Instance[] | null = null;

      return {
        onStart: (props: { editor: Editor; clientRect?: (() => DOMRect | null) | null }) => {
          component = new ReactRenderer(VariableSuggestion, { props, editor: props.editor });
          if (!props.clientRect) return;
          popup = tippy('body', {
            getReferenceClientRect: props.clientRect as () => DOMRect,
            appendTo: () => document.body,
            content: component.element,
            showOnCreate: true,
            interactive: true,
            trigger: 'manual',
            placement: 'bottom-start',
          }) as Instance[];
        },
        onUpdate: (props: { clientRect?: (() => DOMRect | null) | null }) => {
          component?.updateProps(props);
          if (!props.clientRect || !popup) return;
          popup[0].setProps({ getReferenceClientRect: props.clientRect as () => DOMRect });
        },
        onKeyDown: (props: { event: KeyboardEvent }) => {
          if (props.event.key === 'Escape') {
            popup?.[0].hide();
            return true;
          }
          return component?.ref?.onKeyDown(props) ?? false;
        },
        onExit: () => {
          popup?.[0].destroy();
          component?.destroy();
        },
      };
    },
  },
});
