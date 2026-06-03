import type { ImageBlock } from '../../types/blocks';
import { styleCss } from './styleAttrs';
import { detectVideo } from '../videoUtils';

export function renderImage(block: ImageBlock): string {
  const alt = block.alt || 'Image';
  const video = detectVideo(block.src);

  let inner: string;

  if (video) {
    const height = typeof block.maxHeight === 'number' && block.maxHeight > 0
      ? block.maxHeight
      : 280;
    // Play badge row below thumbnail
    const badge = `<div style="margin-top:8px; font-family:Inter,Arial,sans-serif; font-size:13px; color:#302AB0; font-weight:600;">▶&nbsp; Watch video</div>`;
    inner = `<a href="${video.watchUrl}" style="text-decoration:none; display:inline-block; width:${block.width}%; max-width:100%;">
      <div style="display:inline-block; width:100%; height:${height}px; overflow:hidden; line-height:0; vertical-align:top;">
        <img src="${video.thumbnailSrc}" alt="▶ ${alt}" style="width:100%; height:100%; object-fit:cover; display:block; border:0;" />
      </div>
      ${badge}
    </a>`;
  } else {
    const hasCap = typeof block.maxHeight === 'number' && block.maxHeight > 0;
    const fit = block.fit ?? 'cover';

    if (hasCap) {
      inner = `<div style="display:inline-block; width:${block.width}%; height:${block.maxHeight}px; overflow:hidden; line-height:0; vertical-align:top;">
        <img src="${block.src}" alt="${alt}" style="width:100%; height:100%; object-fit:${fit}; display:block; border:0;" />
      </div>`;
    } else {
      inner = `<img src="${block.src}" alt="${alt}" width="${block.width}%" style="display:inline-block; max-width:100%; height:auto; border:0;" />`;
    }

    inner = block.linkUrl
      ? `<a href="${block.linkUrl}" style="text-decoration: none;">${inner}</a>`
      : inner;
  }

  const defaultStyle = `padding: 8px 40px; font-family: Inter, Arial, sans-serif;`;
  const customStyle = styleCss(block);

  return `
<tr>
  <td align="${block.align}" style="${defaultStyle}${customStyle ? ';' + customStyle : ''}">
    ${inner}
  </td>
</tr>`;
}
