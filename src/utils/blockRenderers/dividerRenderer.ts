import type { DividerBlock } from '../../types/blocks';
import { styleCss } from './styleAttrs';

export function renderDivider(block: DividerBlock): string {
  const defaultStyle = `padding: 24px 40px;`;
  const customStyle = styleCss(block);
  return `
<tr>
  <td style="${defaultStyle}${customStyle ? ';' + customStyle : ''}">
    <div style="border-top: ${block.thickness}px solid ${block.color};"></div>
  </td>
</tr>`;
}
