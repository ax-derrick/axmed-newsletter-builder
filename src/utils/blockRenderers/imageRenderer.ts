import type { ImageBlock } from '../../types/blocks';
import { styleCss } from './styleAttrs';

export function renderImage(block: ImageBlock): string {
  const hasCap = typeof block.maxHeight === 'number' && block.maxHeight > 0;
  const fit = block.fit ?? 'cover';
  const alt = block.alt || 'Image';

  let inner: string;
  if (hasCap) {
    inner = `<div style="display:inline-block; width:${block.width}%; height:${block.maxHeight}px; overflow:hidden; line-height:0; vertical-align:top;">
      <img src="${block.src}" alt="${alt}" style="width:100%; height:100%; object-fit:${fit}; display:block; border:0;" />
    </div>`;
  } else {
    inner = `<img src="${block.src}" alt="${alt}" width="${block.width}%" style="display:inline-block; max-width:100%; height:auto; border:0;" />`;
  }

  const linked = block.linkUrl
    ? `<a href="${block.linkUrl}" style="text-decoration: none;">${inner}</a>`
    : inner;

  const defaultStyle = `padding: 8px 40px; font-family: Inter, Arial, sans-serif;`;
  const customStyle = styleCss(block);

  return `
<tr>
  <td align="${block.align}" class="email-block" style="${defaultStyle}${customStyle ? ';' + customStyle : ''}">
    ${linked}
  </td>
</tr>`;
}
