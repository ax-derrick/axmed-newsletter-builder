import type { FooterBlock } from '../../types/blocks';

export function renderFooter(block: FooterBlock): string {
  const socials = block.socialLinks
    .map(
      (s) =>
        `<a href="${s.url}" style="display:inline-block; margin-left:8px; line-height:0;"><img src="${s.iconUrl}" alt="${s.platform}" width="28" height="28" style="border:0; display:block;" /></a>`
    )
    .join('');

  const secondaryLine = [
    block.address ? block.address : '',
    block.unsubscribeUrl
      ? `<a href="${block.unsubscribeUrl}" style="color:#999; text-decoration:underline;">Unsubscribe</a>`
      : '',
  ]
    .filter(Boolean)
    .join(' · ');

  return `
<tr>
  <td style="padding: 32px 40px 24px; border-top: 1px solid #e8e8e8; font-family: Inter, Helvetica, Arial, sans-serif; color: #4a4f5f;">
    <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">
      <tr>
        <td align="left" style="vertical-align:middle;">
          <img src="${block.logoUrl}" alt="${block.companyName}" width="${block.logoWidth}" style="display:block; border:0; height:auto;" />
        </td>
        <td align="right" style="vertical-align:middle;">
          ${socials}
        </td>
      </tr>
    </table>
    <div style="margin-top: 20px; font-size: 14px; color: #4a4f5f;">${block.copyright}</div>
    ${secondaryLine ? `<div style="margin-top: 8px; font-size: 12px; color: #999;">${secondaryLine}</div>` : ''}
  </td>
</tr>`;
}
