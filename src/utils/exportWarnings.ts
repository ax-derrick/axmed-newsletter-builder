import type { Block, Newsletter } from '../types/blocks';

export interface ExportWarning {
  blockId: string;
  severity: 'warning' | 'info';
  message: string;
}

const RAW_TOKEN_REGEX = /\{\{\s*([^}|\s]+)(?:\s*\|\s*default\s*:\s*"([^"]*)")?\s*\}\}/g;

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

function scanRawString(field: string, label: string, warnings: ExportWarning[]): void {
  let match: RegExpExecArray | null;
  RAW_TOKEN_REGEX.lastIndex = 0;
  while ((match = RAW_TOKEN_REGEX.exec(field)) !== null) {
    const key = match[1];
    const def = match[2];
    if (key.startsWith('site_settings.')) continue;
    if (!def) {
      warnings.push({
        blockId: `__${label}__`,
        severity: 'warning',
        message: `${label} uses \`${key}\` without a fallback — it will send blank if unset`,
      });
    }
  }
}

export function scanExportWarnings(
  blocks: Block[],
  newsletter?: Pick<Newsletter, 'subject' | 'preheader'>,
): ExportWarning[] {
  const warnings: ExportWarning[] = [];
  blocks.forEach((block) => scanBlock(block, warnings));
  if (newsletter?.subject) scanRawString(newsletter.subject, 'Subject', warnings);
  if (newsletter?.preheader) scanRawString(newsletter.preheader, 'Preheader', warnings);
  return warnings;
}

function scanMailChimpBlock(block: Block, warnings: ExportWarning[]): void {
  if (block.type === 'repeater') {
    warnings.push({
      blockId: block.id,
      severity: 'warning',
      message: 'Repeater blocks are not supported by MailChimp — rendered as a single static iteration',
    });
    block.children.forEach((child) => scanMailChimpBlock(child, warnings));
  }
  if (block.type === 'smart-table') {
    warnings.push({
      blockId: block.id,
      severity: 'warning',
      message: 'Smart table blocks are not supported by MailChimp — header rendered as static, rows removed',
    });
  }
  if (block.type === 'conditional') {
    block.branches.forEach((br) => {
      const op = br.condition.operator;
      if (op === 'equals' || op === 'not_equals' || op === 'contains') {
        warnings.push({
          blockId: block.id,
          severity: 'warning',
          message: `Conditional operator "${op}" is not supported by MailChimp — branch content shown statically`,
        });
      }
      br.blocks.forEach((child) => scanMailChimpBlock(child, warnings));
    });
    block.elseBlocks.forEach((child) => scanMailChimpBlock(child, warnings));
  }
  if (block.type === 'columns') {
    block.columns.forEach((col) => col.children.forEach((child) => scanMailChimpBlock(child, warnings)));
  }
}

export function scanMailChimpWarnings(
  blocks: Block[],
  newsletter?: Pick<Newsletter, 'subject' | 'preheader'>,
): ExportWarning[] {
  const warnings: ExportWarning[] = [];
  blocks.forEach((block) => scanMailChimpBlock(block, warnings));
  if (newsletter?.subject) scanRawString(newsletter.subject, 'Subject', warnings);
  if (newsletter?.preheader) scanRawString(newsletter.preheader, 'Preheader', warnings);
  return warnings;
}
