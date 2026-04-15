import type { Editor } from '@tiptap/react';
import type { VariableDefinition } from '../data/variableCatalog';

export function insertVariableIntoEditor(editor: Editor, variable: VariableDefinition) {
  editor
    .chain()
    .focus()
    .insertContent({
      type: 'variable',
      attrs: {
        id: variable.key,
        label: variable.label,
        defaultValue: variable.defaultValue ?? null,
      },
    })
    .insertContent(' ')
    .run();
}
