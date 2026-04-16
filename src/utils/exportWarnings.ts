import type { Block } from '../types/blocks';

export interface ExportWarning {
  blockId: string;
  severity: 'warning' | 'info';
  message: string;
}

const PILL_REGEX = /<span\b([^>]*?\bclass="[^"]*\bvariable-pill\b[^"]*"[^>]*?)>[^<]*<\/span>/g;

function extractAttr(attrs: string, name: string): string | null {
  const m = new RegExp(`${name}="([^"]*)"`).exec(attrs);
  return m ? m[1] : null;
}

function scanBlock(block: Block, warnings: ExportWarning[]): void {
  if (block.type === 'text') {
    let match: RegExpExecArray | null;
    PILL_REGEX.lastIndex = 0;
    while ((match = PILL_REGEX.exec(block.content)) !== null) {
      const attrs = match[1];
      const key = extractAttr(attrs, 'data-variable');
      const def = extractAttr(attrs, 'data-default');
      if (key && !def) {
        warnings.push({
          blockId: block.id,
          severity: 'warning',
          message: `\`${key}\` has no fallback — HubSpot will show blank if unset`,
        });
      }
    }
  }

  if (block.type === 'repeater') {
    if (!block.dataSource.trim()) {
      warnings.push({
        blockId: block.id,
        severity: 'warning',
        message: 'Repeater has empty dataSource — loop will not render',
      });
    }
    if (!block.itemAlias.trim()) {
      warnings.push({
        blockId: block.id,
        severity: 'warning',
        message: 'Repeater has empty itemAlias — variables inside won\'t resolve',
      });
    }
    block.children.forEach((child) => scanBlock(child, warnings));
  }

  if (block.type === 'columns') {
    block.columns.forEach((col) => col.children.forEach((child) => scanBlock(child, warnings)));
  }
  if (block.type === 'conditional') {
    block.branches.forEach((br) => br.blocks.forEach((child) => scanBlock(child, warnings)));
    block.elseBlocks.forEach((child) => scanBlock(child, warnings));
  }
}

export function scanExportWarnings(blocks: Block[]): ExportWarning[] {
  const warnings: ExportWarning[] = [];
  blocks.forEach((block) => scanBlock(block, warnings));
  return warnings;
}
