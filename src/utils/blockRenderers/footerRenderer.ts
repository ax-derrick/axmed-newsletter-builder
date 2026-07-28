import type { FooterBlock } from '../../types/blocks';
import type { RenderContext } from './index';
import { resolveTemplateString } from './variablePills';
import { styleCss } from './styleAttrs';

/** Convert raw HubL footer field values to MailChimp merge tags. */
function mailchimpFooterField(s: string): string {
  // Address fields — MailChimp provides a single pre-formatted address tag
  if (/site_settings\.company_street_address/.test(s)) return '*|LIST:ADDRESS|*';
  return s
    .replace(/\{\{\s*site_settings\.company_name\s*(?:\|[^}]*)?\s*\}\}/g, '*|LIST:COMPANY|*')
    .replace(/\{\{\s*unsubscribe_link\s*(?:\|[^}]*)?\s*\}\}/g, '*|UNSUB|*')
    .replace(/\{\{\s*[^}]+\}\}/g, ''); // strip any remaining unknown HubL tokens
}

export function renderFooter(block: FooterBlock, ctx: RenderContext): string {
  const resolve = (s: string) => {
    if (ctx.mode === 'preview') return resolveTemplateString(s, ctx.sampleData);
    if (ctx.syntax === 'mailchimp') return mailchimpFooterField(s);
    return s;
  };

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

  const defaultStyle = `padding: 32px 40px 24px; border-top: 1px solid #e8e8e8; font-family: Inter, Helvetica, Arial, sans-serif; color: #4a4f5f;`;
  const customStyle = styleCss(block);
  return `
<tr>
  <td class="email-block" style="${defaultStyle}${customStyle ? ';' + customStyle : ''}">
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
</tr>`;
}
