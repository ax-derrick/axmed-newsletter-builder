import type { VideoBlock } from '../../types/blocks';
import { detectVideoSource } from '../videoUtils';
import { styleCss } from './styleAttrs';

export function renderVideo(block: VideoBlock): string {
  const defaultStyle = `padding: 8px 40px; font-family: Inter, Arial, sans-serif;`;
  const customStyle = styleCss(block);
  const tdStyle = `${defaultStyle}${customStyle ? ';' + customStyle : ''}`;
  const height = block.height ?? 280;
  const label = block.title || 'Watch video';

  if (block.thumbnailUrl) {
    const source = detectVideoSource(block.src);
    const watchUrl =
      source?.type === 'youtube' ? source.watchUrl :
      source?.type === 'sharepoint' ? source.videoUrl :
      block.src;
    const inner = `<a href="${watchUrl}" style="text-decoration:none; display:inline-block; width:${block.width}%; max-width:100%;">
      <div style="display:inline-block; width:100%; height:${height}px; overflow:hidden; line-height:0; vertical-align:top;">
        <img src="${block.thumbnailUrl}" alt="&#9654; ${label}" style="width:100%; height:100%; object-fit:cover; display:block; border:0;" />
      </div>
      <div style="margin-top:8px; font-family:Inter,Arial,sans-serif; font-size:13px; color:#302AB0; font-weight:600;">&#9654;&nbsp; Watch video</div>
    </a>`;
    return `\n<tr>\n  <td align="${block.align}" class="email-block" style="${tdStyle}">\n    ${inner}\n  </td>\n</tr>`;
  }

  const source = detectVideoSource(block.src);

  if (source?.type === 'youtube') {
    const inner = `<a href="${source.watchUrl}" style="text-decoration:none; display:inline-block; width:${block.width}%; max-width:100%;">
      <div style="display:inline-block; width:100%; height:${height}px; overflow:hidden; line-height:0; vertical-align:top;">
        <img src="${source.thumbnailSrc}" alt="&#9654; ${label}" style="width:100%; height:100%; object-fit:cover; display:block; border:0;" />
      </div>
      <div style="margin-top:8px; font-family:Inter,Arial,sans-serif; font-size:13px; color:#302AB0; font-weight:600;">&#9654;&nbsp; Watch video</div>
    </a>`;
    return `\n<tr>\n  <td align="${block.align}" class="email-block" style="${tdStyle}">\n    ${inner}\n  </td>\n</tr>`;
  }

  if (source?.type === 'sharepoint') {
    const card = `<a href="${source.videoUrl}" style="text-decoration:none; display:inline-block; width:${block.width}%; max-width:100%;">
      <table cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#101828; border-radius:8px;">
        <tr>
          <td align="center" valign="middle" style="padding:32px 24px; text-align:center; height:${height}px;">
            <div style="display:inline-block; width:56px; height:56px; background:#302AB0; border-radius:50%; text-align:center; line-height:56px; font-size:22px; color:#ffffff; margin-bottom:14px;">&#9654;</div><br />
            ${block.title ? `<div style="font-family:Inter,Arial,sans-serif; font-size:15px; font-weight:600; color:#ffffff; margin-bottom:10px;">${block.title}</div>` : ''}
            <div style="font-family:Inter,Arial,sans-serif; font-size:13px; color:#a5b4fc; font-weight:600; letter-spacing:0.3px;">&#9654;&nbsp; Watch video</div>
          </td>
        </tr>
      </table>
    </a>`;
    return `\n<tr>\n  <td align="${block.align}" class="email-block" style="${tdStyle}">\n    ${card}\n  </td>\n</tr>`;
  }

  return `\n<tr>\n  <td align="${block.align}" class="email-block" style="${tdStyle}">\n    <div style="padding:24px; background:#f5f5f5; text-align:center; font-family:Inter,Arial,sans-serif; font-size:13px; color:#999; border-radius:6px;">Video — no URL set</div>\n  </td>\n</tr>`;
}
