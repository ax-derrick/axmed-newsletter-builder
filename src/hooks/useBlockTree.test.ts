import { describe, it, expect } from 'vitest';
import {
  findBlock,
  updateBlock,
  deleteBlock,
  insertBlock,
  moveBlock,
} from './useBlockTree';
import type { Block, TextBlock, ColumnsBlock } from '../types/blocks';

function text(id: string, content = ''): TextBlock {
  return { id, type: 'text', content, align: 'left' };
}

function columns(id: string, left: Block[] = [], right: Block[] = []): ColumnsBlock {
  return {
    id,
    type: 'columns',
    gap: 16,
    columns: [
      { id: `${id}-L`, width: 50, children: left },
      { id: `${id}-R`, width: 50, children: right },
    ],
  };
}

describe('findBlock', () => {
  it('finds a top-level block', () => {
    const tree = [text('a'), text('b')];
    expect(findBlock(tree, 'b')).toEqual(text('b'));
  });

  it('finds a block inside a column', () => {
    const tree = [columns('c', [text('nested')])];
    expect(findBlock(tree, 'nested')).toEqual(text('nested'));
  });

  it('returns null for missing id', () => {
    expect(findBlock([text('a')], 'missing')).toBeNull();
  });
});

describe('updateBlock', () => {
  it('updates a top-level block', () => {
    const tree = [text('a', 'old'), text('b')];
    const next = updateBlock(tree, 'a', (b) => ({ ...b, content: 'new' } as TextBlock));
    expect((next[0] as TextBlock).content).toBe('new');
    expect(next[1]).toBe(tree[1]); // unchanged references
  });

  it('updates a block inside a column', () => {
    const tree = [columns('c', [text('nested', 'old')])];
    const next = updateBlock(tree, 'nested', (b) => ({ ...b, content: 'new' } as TextBlock));
    const col = next[0] as ColumnsBlock;
    expect((col.columns[0].children[0] as TextBlock).content).toBe('new');
  });
});

describe('deleteBlock', () => {
  it('deletes a top-level block', () => {
    const tree = [text('a'), text('b'), text('c')];
    const next = deleteBlock(tree, 'b');
    expect(next).toHaveLength(2);
    expect(next.map((b) => b.id)).toEqual(['a', 'c']);
  });

  it('deletes a block inside a column', () => {
    const tree = [columns('c', [text('n1'), text('n2')])];
    const next = deleteBlock(tree, 'n1');
    const col = next[0] as ColumnsBlock;
    expect(col.columns[0].children.map((b) => b.id)).toEqual(['n2']);
  });
});

describe('insertBlock', () => {
  it('inserts at top level at a given index', () => {
    const tree = [text('a'), text('b')];
    const next = insertBlock(tree, text('x'), { parentId: null, index: 1 });
    expect(next.map((b) => b.id)).toEqual(['a', 'x', 'b']);
  });

  it('inserts into a column at a given index', () => {
    const tree = [columns('c', [text('n1')])];
    const next = insertBlock(tree, text('x'), { parentId: 'c-L', index: 0 });
    const col = next[0] as ColumnsBlock;
    expect(col.columns[0].children.map((b) => b.id)).toEqual(['x', 'n1']);
  });

  it('insertBlock with parentId null appends when index is omitted', () => {
    const tree = [text('a')];
    const next = insertBlock(tree, text('x'), { parentId: null });
    expect(next.map((b) => b.id)).toEqual(['a', 'x']);
  });
});

describe('moveBlock', () => {
  it('moves a block within the top level', () => {
    const tree = [text('a'), text('b'), text('c')];
    const next = moveBlock(tree, 'c', { parentId: null, index: 0 });
    expect(next.map((b) => b.id)).toEqual(['c', 'a', 'b']);
  });

  it('moves a block from root into a column', () => {
    const tree = [columns('c', [], []), text('x')];
    const next = moveBlock(tree, 'x', { parentId: 'c-R', index: 0 });
    expect(next).toHaveLength(1);
    const col = next[0] as ColumnsBlock;
    expect(col.columns[1].children.map((b) => b.id)).toEqual(['x']);
  });

  it('moves a block out of a column to root', () => {
    const tree = [columns('c', [text('n1')])];
    const next = moveBlock(tree, 'n1', { parentId: null, index: 0 });
    expect(next.map((b) => b.id)).toEqual(['n1', 'c']);
    const col = next[1] as ColumnsBlock;
    expect(col.columns[0].children).toEqual([]);
  });
});
