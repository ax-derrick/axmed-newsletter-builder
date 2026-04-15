import { describe, it, expect } from 'vitest';
import { renderColumns } from './columnsRenderer';
import type { ColumnsBlock } from '../../types/blocks';

const ctx = { mode: 'email' as const, syntax: 'hubl' as const, sampleData: {}, depth: 0 };

describe('renderColumns', () => {
  it('renders 2 columns with MSO conditionals', () => {
    const block: ColumnsBlock = {
      id: 'c', type: 'columns', gap: 16,
      columns: [
        { id: 'L', width: 50, children: [{ id: 'a', type: 'spacer', height: 8 }] },
        { id: 'R', width: 50, children: [{ id: 'b', type: 'spacer', height: 8 }] },
      ],
    };
    const html = renderColumns(block, ctx);
    expect(html).toContain('<!--[if mso]>');
    expect(html).toContain('<![endif]-->');
    expect(html).toContain('display: inline-block');
    expect(html.match(/height: 8px/g)?.length).toBe(2);
  });

  it('renders 3 columns', () => {
    const block: ColumnsBlock = {
      id: 'c', type: 'columns', gap: 16,
      columns: [
        { id: '1', width: 33, children: [] },
        { id: '2', width: 33, children: [] },
        { id: '3', width: 34, children: [] },
      ],
    };
    const html = renderColumns(block, ctx);
    expect((html.match(/display: inline-block/g) ?? []).length).toBe(3);
  });
});
