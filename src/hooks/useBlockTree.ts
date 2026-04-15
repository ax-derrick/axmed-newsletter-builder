import type { Block, ColumnsBlock } from '../types/blocks';

export interface BlockLocation {
  parentId: string | null; // null for root; otherwise the column id (for ColumnsBlock columns)
  index?: number;          // position within the parent list; undefined means append
}

/** Find a block by id anywhere in the tree. */
export function findBlock(blocks: Block[], id: string): Block | null {
  for (const block of blocks) {
    if (block.id === id) return block;
    if (block.type === 'columns') {
      for (const col of block.columns) {
        const found = findBlock(col.children, id);
        if (found) return found;
      }
    }
  }
  return null;
}

/** Recursively map over every block, including column children. */
function mapBlocks(blocks: Block[], visit: (b: Block) => Block): Block[] {
  return blocks.map((block) => {
    if (block.type === 'columns') {
      const mapped: ColumnsBlock = {
        ...block,
        columns: block.columns.map((col) => ({
          ...col,
          children: mapBlocks(col.children, visit),
        })),
      };
      return visit(mapped);
    }
    return visit(block);
  });
}

/** Replace the block matching `id` with the result of `updater(existing)`. */
export function updateBlock(
  blocks: Block[],
  id: string,
  updater: (block: Block) => Block
): Block[] {
  return mapBlocks(blocks, (b) => (b.id === id ? updater(b) : b));
}

/** Remove the block with the given id from anywhere in the tree. */
export function deleteBlock(blocks: Block[], id: string): Block[] {
  const out: Block[] = [];
  for (const block of blocks) {
    if (block.id === id) continue;
    if (block.type === 'columns') {
      out.push({
        ...block,
        columns: block.columns.map((col) => ({
          ...col,
          children: deleteBlock(col.children, id),
        })),
      });
    } else {
      out.push(block);
    }
  }
  return out;
}

function insertIntoList(list: Block[], block: Block, index?: number): Block[] {
  if (index === undefined || index >= list.length) return [...list, block];
  if (index <= 0) return [block, ...list];
  return [...list.slice(0, index), block, ...list.slice(index)];
}

/** Insert a block at the given location (parent id + index). */
export function insertBlock(
  blocks: Block[],
  block: Block,
  location: BlockLocation
): Block[] {
  if (location.parentId === null) {
    return insertIntoList(blocks, block, location.index);
  }
  return blocks.map((b) => {
    if (b.type !== 'columns') return b;
    return {
      ...b,
      columns: b.columns.map((col) => {
        if (col.id === location.parentId) {
          return { ...col, children: insertIntoList(col.children, block, location.index) };
        }
        return { ...col, children: insertBlock(col.children, block, location) };
      }),
    };
  });
}

/** Remove the block with `id` and reinsert it at `destination`. */
export function moveBlock(
  blocks: Block[],
  id: string,
  destination: BlockLocation
): Block[] {
  const found = findBlock(blocks, id);
  if (!found) return blocks;
  const pruned = deleteBlock(blocks, id);
  return insertBlock(pruned, found, destination);
}
