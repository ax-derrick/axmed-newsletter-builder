import type { TextBlock } from '../../types/blocks';
import type { RenderContext } from './index';
import { serializeVariablesInHtml, resolveVariablesInHtml } from './variablePills';
import { styleCss } from './styleAttrs';

export function renderText(block: TextBlock, ctx: RenderContext): string {
  const content = ctx.mode === 'email'
    ? serializeVariablesInHtml(block.content, ctx.syntax)
    : resolveVariablesInHtml(block.content, ctx.sampleData);
  const defaultStyle = `padding: 8px 40px; color: #040b22; font-family: Inter, Helvetica, Arial, sans-serif; font-size: 16px; font-weight: 400; line-height: 1.3; word-break: break-word; overflow-wrap: anywhere;`;
  const customStyle = styleCss(block);
  return `
<tr>
  <td align="${block.align}" class="email-block" style="${defaultStyle}${customStyle ? ';' + customStyle : ''}">
    ${content}
  </td>
</tr>`;
}
