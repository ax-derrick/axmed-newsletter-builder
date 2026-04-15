import type { HeaderBlock } from '../../types/blocks';
export function renderHeader(block: HeaderBlock): string {
  if (!block.logoUrl) return '';
  return `
<tr>
  <td align="center" style="padding: 32px 40px 16px;">
    <img src="${block.logoUrl}" alt="${block.logoAlt}" width="${block.logoWidth}" style="border: 0; display: block;" />
  </td>
</tr>`;
}
