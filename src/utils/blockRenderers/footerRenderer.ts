import type { FooterBlock } from '../../types/blocks';
export function renderFooter(block: FooterBlock): string {
  const socials = block.socialLinks
    .map(
      (s) => `<a href="${s.url}" style="margin: 0 6px;"><img src="${s.iconUrl}" alt="${s.platform}" width="24" style="border:0; display:inline-block;" /></a>`
    )
    .join('');
  return `
<tr>
  <td align="center" style="padding: 32px 40px; color: #999; font-family: Arial, sans-serif; font-size: 12px; line-height: 1.6;">
    <div style="margin-bottom: 12px;">${socials}</div>
    <div>${block.companyName}</div>
    <div>${block.address}</div>
    <div><a href="${block.unsubscribeUrl}" style="color: #999;">Unsubscribe</a></div>
  </td>
</tr>`;
}
