import type { ColumnsBlock } from '../../types/blocks';
import { renderBlocks, type RenderContext } from './index';
import { styleCss } from './styleAttrs';

export function renderColumns(block: ColumnsBlock, ctx: RenderContext): string {
  const totalWidth = 560; // 600 container - 40 total padding
  const innerCtx: RenderContext = { ...ctx, depth: ctx.depth + 1 };

  const columnHtml = block.columns
    .map((col, idx) => {
      const colWidth = Math.floor((totalWidth * col.width) / 100) - block.gap;
      const children = renderBlocks(col.children, innerCtx);
      const msoOpen =
        idx === 0
          ? `<!--[if mso]><table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%"><tr><td valign="top" width="${colWidth}"><![endif]-->`
          : `<!--[if mso]></td><td valign="top" width="${block.gap}"></td><td valign="top" width="${colWidth}"><![endif]-->`;
      const html = `${msoOpen}
<div class="email-col" style="display: inline-block; width: 100%; max-width: ${colWidth}px; vertical-align: top;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%">
    ${children}
  </table>
</div>`;
      return html;
    })
    .join('\n');

  const defaultStyle = `padding: 8px 20px;`;
  const customStyle = styleCss(block);
  return `
<tr>
  <td class="email-block" style="${defaultStyle}${customStyle ? ';' + customStyle : ''}">
    ${columnHtml}
    <!--[if mso]></td></tr></table><![endif]-->
  </td>
</tr>`;
}
