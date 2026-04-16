import type { ImageBlock } from '../../types/blocks';

export function renderImage(block: ImageBlock): string {
  const img = `<img src="${block.src}" alt="${block.alt || 'Image'}" width="${block.width}%" style="display: inline-block; max-width: 100%; height: auto; border: 0;" />`;
  const linked = block.linkUrl ? `<a href="${block.linkUrl}" style="text-decoration: none;">${img}</a>` : img;
  return `
<tr>
  <td align="${block.align}" style="padding: 8px 40px; font-family: Inter, Arial, sans-serif;">
    ${linked}
  </td>
</tr>`;
}
