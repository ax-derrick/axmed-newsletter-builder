import type { TextBlock } from '../../types/blocks';
import type { RenderContext } from './index';
import { serializeVariablesInHtml, resolveVariablesInHtml } from './variablePills';

export function renderText(block: TextBlock, ctx: RenderContext): string {
  const content = ctx.mode === 'email'
    ? serializeVariablesInHtml(block.content, ctx.syntax)
    : resolveVariablesInHtml(block.content, ctx.sampleData);
  return `
<tr>
  <td align="${block.align}" style="padding: 8px 40px; color: #1a1a2e; font-family: Inter, Arial, sans-serif; font-size: 16px; line-height: 1.6;">
    ${content}
  </td>
</tr>`;
}
