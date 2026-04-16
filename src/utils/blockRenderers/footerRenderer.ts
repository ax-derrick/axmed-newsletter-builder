import type { FooterBlock } from '../../types/blocks';
import type { RenderContext } from './index';
import { resolveTemplateString } from './variablePills';

export function renderFooter(block: FooterBlock, ctx: RenderContext): string {
  const resolve = (s: string) => (ctx.mode === 'preview' ? resolveTemplateString(s, ctx.sampleData) : s);

  const companyName = resolve(block.companyName);
  const address = resolve(block.address);
  const unsubscribeUrl = resolve(block.unsubscribeUrl);
  const copyright = resolve(block.copyright);

  const socials = block.socialLinks
    .map(
      (s) =>
        `<a href="${s.url}" style="display:inline-block; margin-left:8px; line-height:0;"><img src="${s.iconUrl}" alt="${s.platform}" width="28" height="28" style="border:0; display:block;" /></a>`
    )
    .join('');

  const secondaryLine = [
    address ? address : '',
    unsubscribeUrl
      ? `<a href="${unsubscribeUrl}" style="color:#999; text-decoration:underline;">Unsubscribe</a>`
      : '',
  ]
    .filter(Boolean)
    .join(' · ');

  return `
<tr>
  <td style="padding: 24px 0 0 0;">
    <table role="presentation" class="email-footer-card" width="100%" border="0" cellpadding="0" cellspacing="0" style="background: #f5f5f7; border-radius: 24px 24px 0 0;">
      <tr>
        <td style="padding: 44px 40px; font-family: Inter, Helvetica, Arial, sans-serif; color: #4a4f5f;">
          <table role="presentation" width="100%" border="0" cellpadding="0" cellspacing="0">
            <tr>
              <td align="left" style="vertical-align:middle;">
                <img src="${block.logoUrl}" alt="${companyName}" width="${block.logoWidth}" style="display:block; border:0; height:auto;" />
              </td>
              <td align="right" style="vertical-align:middle;">
                ${socials}
              </td>
            </tr>
          </table>
          <div style="margin-top: 20px; font-size: 14px; line-height: 1.6; color: #4a4f5f;">${copyright}</div>
          ${secondaryLine ? `<div style="margin-top: 8px; font-size: 12px; line-height: 1.6; color: #8a8f9c;">${secondaryLine}</div>` : ''}
        </td>
      </tr>
    </table>
  </td>
</tr>`;
}
