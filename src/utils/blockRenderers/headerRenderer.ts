import type { HeaderBlock } from '../../types/blocks';
import { styleCss } from './styleAttrs';

export function renderHeader(block: HeaderBlock): string {
  const browserStrip = block.browserViewUrl
    ? `
<tr>
  <td class="email-block" style="padding: 8px 8px 0 8px;">
    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="background: #f9f9fb; border-radius: 8px;">
      <tr>
        <td align="center" style="padding: 10px; font-family: Inter, Helvetica, Arial, sans-serif; font-size: 14px; font-weight: 400; color: #040b22;">
          <a href="${block.browserViewUrl}" style="color: #040b22; text-decoration: none;">${block.browserViewLabel ?? 'View in browser'}</a>
        </td>
      </tr>
    </table>
  </td>
</tr>`
    : '';

  const align = block.align ?? 'left';
  const marginMap: Record<string, string> = {
    left: '0',
    center: '0 auto',
    right: '0 0 0 auto',
  };
  const defaultStyle = `padding: 24px 40px 32px 40px;`;
  const customStyle = styleCss(block);
  const logo = block.logoUrl
    ? `
<tr>
  <td align="${align}" class="email-block" style="${defaultStyle}${customStyle ? ';' + customStyle : ''}">
    <span class="email-logo-surface" style="display: inline-block; margin: ${marginMap[align]}; line-height: 0;">
      <img src="${block.logoUrl}" alt="${block.logoAlt}" width="${block.logoWidth}" style="border: 0; display: block;" />
    </span>
  </td>
</tr>`
    : '';

  return `${browserStrip}${logo}`;
}
