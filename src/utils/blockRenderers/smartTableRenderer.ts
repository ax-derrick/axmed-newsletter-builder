import type { SmartTableBlock, SmartTableColumn } from '../../types/blocks';
import type { RenderContext } from './index';
import { styleCss } from './styleAttrs';

function resolvePath(path: string, data: Record<string, unknown>): string {
  const parts = path.split('.');
  let cur: unknown = data;
  for (const p of parts) {
    if (cur && typeof cur === 'object' && !Array.isArray(cur)) {
      cur = (cur as Record<string, unknown>)[p];
    } else { cur = undefined; break; }
  }
  return cur === undefined || cur === null ? '' : String(cur);
}

function colWidthStyle(col: SmartTableColumn, totalCols: number): string {
  const w = col.width ?? Math.floor(100 / totalCols);
  return `width: ${w}%;`;
}

function renderCell(content: string, textColor?: string, widthStyle = ''): string {
  return `<td style="${widthStyle}padding: 10px 12px; border-bottom: 1px solid #d9d9d9; font-family: Inter, Helvetica, Arial, sans-serif; font-size: 14px; color: ${textColor ?? '#040b22'}; word-break: break-word;">${content}</td>`;
}

export function renderSmartTable(block: SmartTableBlock, ctx: RenderContext): string {
  const totalCols = block.columns.length;
  const headerHtml = `<tr>${block.columns
    .map(c => `<th style="${colWidthStyle(c, totalCols)}padding: 10px 12px; background: ${block.headerBg}; color: ${block.headerText}; text-align: left; font-family: Inter, Arial, sans-serif; font-size: 14px; font-weight: 600;">${c.header}</th>`)
    .join('')}</tr>`;

  if (ctx.mode === 'preview') {
    const source = block.dataSource.split('.').reduce<unknown>((acc, k) => {
      if (acc && typeof acc === 'object' && !Array.isArray(acc)) return (acc as Record<string, unknown>)[k];
      return undefined;
    }, ctx.sampleData as unknown);
    const items = Array.isArray(source) ? (source as Record<string, unknown>[]) : [];
    const rowsHtml = items
      .map(item => {
        const scoped: Record<string, unknown> = { ...ctx.sampleData, [block.itemAlias]: item };
        return `<tr>${block.columns.map(c => renderCell(resolvePath(c.variable, scoped), undefined, colWidthStyle(c, totalCols))).join('')}</tr>`;
      })
      .join('');
    const defaultStylePreview = `padding: 8px 40px;`;
    const customStylePreview = styleCss(block);
    return `
<tr><td class="email-block" style="${defaultStylePreview}${customStylePreview ? ';' + customStylePreview : ''}">
  <table cellspacing="0" cellpadding="0" border="0" width="100%" style="border-collapse: collapse; table-layout: fixed;">
    ${headerHtml}
    ${rowsHtml || `<tr><td colspan="${block.columns.length}" style="padding: 16px; text-align: center; color: #999;">(No rows in sample data)</td></tr>`}
  </table>
</td></tr>`;
  }

  if (ctx.syntax === 'mailchimp') {
    const defaultStyle = `padding: 8px 40px;`;
    const customStyle = styleCss(block);
    return `
<!-- MAILCHIMP: Smart table (${block.dataSource}) rendered as static header — loops not supported -->
<tr><td class="email-block" style="${defaultStyle}${customStyle ? ';' + customStyle : ''}">
  <table cellspacing="0" cellpadding="0" border="0" width="100%" style="border-collapse: collapse; table-layout: fixed;">
    ${headerHtml}
    <tr><td colspan="${block.columns.length}" style="padding: 16px; text-align: center; color: #999; font-family: Inter, Arial, sans-serif; font-size: 14px;">(Dynamic rows — replace manually or connect via MailChimp RSS)</td></tr>
  </table>
</td></tr>`;
  }

  const rowPlaceholder = `<tr>${block.columns
    .map(c => {
      const tag = ctx.syntax === 'hubl'
        ? `{{ ${c.variable} }}`
        : `{{${c.variable.split('.').pop() ?? c.variable}}}`;
      return renderCell(tag, undefined, colWidthStyle(c, totalCols));
    })
    .join('')}</tr>`;

  const loopOpen = ctx.syntax === 'hubl'
    ? `{% for ${block.itemAlias} in ${block.dataSource} %}`
    : `{{#each ${block.dataSource.split('.').pop() ?? block.dataSource}}}`;
  const loopClose = ctx.syntax === 'hubl' ? '{% endfor %}' : '{{/each}}';

  const defaultStyle = `padding: 8px 40px;`;
  const customStyle = styleCss(block);
  return `
<tr><td class="email-block" style="${defaultStyle}${customStyle ? ';' + customStyle : ''}">
  <table cellspacing="0" cellpadding="0" border="0" width="100%" style="border-collapse: collapse; table-layout: fixed;">
    ${headerHtml}
    ${loopOpen}
    ${rowPlaceholder}
    ${loopClose}
  </table>
</td></tr>`;
}
