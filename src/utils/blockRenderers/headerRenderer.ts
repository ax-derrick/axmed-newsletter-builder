import type { HeaderBlock } from '../../types/blocks';

export function renderHeader(block: HeaderBlock): string {
  const browserStrip = block.browserViewUrl
    ? `
<tr>
  <td style="padding: 8px 8px 0 8px;">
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

  const logo = block.logoUrl
    ? `
<tr>
  <td align="center" style="padding: 24px 0 32px 0;">
    <img src="${block.logoUrl}" alt="${block.logoAlt}" width="${block.logoWidth}" style="border: 0; display: block; margin: 0 auto;" />
  </td>
</tr>`
    : '';

  return `${browserStrip}${logo}`;
}
