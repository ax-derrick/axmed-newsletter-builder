import type { DividerBlock } from '../../types/blocks';
export function renderDivider(block: DividerBlock): string {
  return `
<tr>
  <td style="padding: 24px 40px;">
    <div style="border-top: ${block.thickness}px solid ${block.color};"></div>
  </td>
</tr>`;
}
