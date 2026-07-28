import type { HtmlBlock } from '../../types/blocks';
import { styleCss } from './styleAttrs';

export function renderHtml(block: HtmlBlock): string {
  // Raw HTML passthrough — the email shell wraps it, but content is verbatim.
  // Wrap in a <tr><td> so it fits the email-container <table> structure.
  const defaultStyle = `padding: 0;`;
  const customStyle = styleCss(block);
  return `
<tr>
  <td class="email-block" style="${defaultStyle}${customStyle ? ';' + customStyle : ''}">
    ${block.content}
  </td>
</tr>`;
}
