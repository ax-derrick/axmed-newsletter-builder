import { forwardRef, useImperativeHandle, useState } from 'react';
import type { VariableDefinition } from '../../data/variableCatalog';

interface Props {
  items: VariableDefinition[];
  command: (item: { id: string; label: string; defaultValue?: string }) => void;
}

export interface VariableSuggestionRef {
  onKeyDown: (e: { event: KeyboardEvent }) => boolean;
}

export const VariableSuggestion = forwardRef<VariableSuggestionRef, Props>(function VariableSuggestion(
  { items, command },
  ref
) {
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectItem = (index: number) => {
    const item = items[index];
    if (!item) return;
    command({ id: item.key, label: item.label, defaultValue: item.defaultValue });
  };

  useImperativeHandle(ref, () => ({
    onKeyDown: ({ event }) => {
      if (event.key === 'ArrowUp') {
        setSelectedIndex((i) => (i + items.length - 1) % items.length);
        return true;
      }
      if (event.key === 'ArrowDown') {
        setSelectedIndex((i) => (i + 1) % items.length);
        return true;
      }
      if (event.key === 'Enter') {
        selectItem(selectedIndex);
        return true;
      }
      return false;
    },
  }));

  const grouped = items.reduce((acc, v, idx) => {
    (acc[v.category] ||= []).push({ ...v, idx });
    return acc;
  }, {} as Record<string, (VariableDefinition & { idx: number })[]>);

  return (
    <div className="variable-suggestion">
      {Object.entries(grouped).map(([cat, vars]) => (
        <div key={cat}>
          <div className="variable-suggestion__category">{cat}</div>
          {vars.map((v) => (
            <div
              key={v.key}
              className={`variable-suggestion__item ${v.idx === selectedIndex ? 'variable-suggestion__item--active' : ''}`}
              onClick={() => selectItem(v.idx)}
            >
              ⚡ {v.label}
            </div>
          ))}
        </div>
      ))}
      {items.length === 0 && <div className="variable-suggestion__empty">No variables match</div>}
    </div>
  );
});
