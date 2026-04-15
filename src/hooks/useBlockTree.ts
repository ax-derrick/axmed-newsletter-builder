import type { Block, ColumnsBlock, ConditionalBlock } from '../types/blocks';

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
    if (block.type === 'conditional') {
      for (const branch of block.branches) {
        const found = findBlock(branch.blocks, id);
        if (found) return found;
      }
      const elseFound = findBlock(block.elseBlocks, id);
      if (elseFound) return elseFound;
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
    if (block.type === 'conditional') {
      const mapped: ConditionalBlock = {
        ...block,
        branches: block.branches.map((br) => ({
          ...br,
          blocks: mapBlocks(br.blocks, visit),
        })),
        elseBlocks: mapBlocks(block.elseBlocks, visit),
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
      continue;
    }
    if (block.type === 'conditional') {
      out.push({
        ...block,
        branches: block.branches.map((br) => ({
          ...br,
          blocks: deleteBlock(br.blocks, id),
        })),
        elseBlocks: deleteBlock(block.elseBlocks, id),
      });
      continue;
    }
    out.push(block);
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
    if (b.type === 'columns') {
      return {
        ...b,
        columns: b.columns.map((col) => {
          if (col.id === location.parentId) {
            return { ...col, children: insertIntoList(col.children, block, location.index) };
          }
          return { ...col, children: insertBlock(col.children, block, location) };
        }),
      };
    }
    if (b.type === 'conditional') {
      return {
        ...b,
        branches: b.branches.map((br) =>
          br.id === location.parentId
            ? { ...br, blocks: insertIntoList(br.blocks, block, location.index) }
            : { ...br, blocks: insertBlock(br.blocks, block, location) }
        ),
        elseBlocks:
          location.parentId === `${b.id}-else`
            ? insertIntoList(b.elseBlocks, block, location.index)
            : insertBlock(b.elseBlocks, block, location),
      };
    }
    return b;
  });
}

/** Find the location (parent + index) of a block in the tree. */
export function findBlockLocation(
  blocks: Block[],
  id: string,
  parentId: string | null = null
): { parentId: string | null; index: number } | null {
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block.id === id) return { parentId, index: i };
    if (block.type === 'columns') {
      for (const col of block.columns) {
        const found = findBlockLocation(col.children, id, col.id);
        if (found) return found;
      }
    }
    if (block.type === 'conditional') {
      for (const br of block.branches) {
        const found = findBlockLocation(br.blocks, id, br.id);
        if (found) return found;
      }
      const elseFound = findBlockLocation(block.elseBlocks, id, `${block.id}-else`);
      if (elseFound) return elseFound;
    }
  }
  return null;
}

/** Remove the block with `id` and reinsert it at `destination`. */
export function moveBlock(
  blocks: Block[],
  id: string,
  destination: BlockLocation
): Block[] {
  const found = findBlock(blocks, id);
  if (!found) return blocks;
  const source = findBlockLocation(blocks, id);

  let adjustedIndex = destination.index;
  if (
    source &&
    source.parentId === destination.parentId &&
    destination.index !== undefined &&
    source.index < destination.index
  ) {
    adjustedIndex = destination.index - 1;
  }

  const pruned = deleteBlock(blocks, id);
  return insertBlock(pruned, found, { ...destination, index: adjustedIndex });
}
