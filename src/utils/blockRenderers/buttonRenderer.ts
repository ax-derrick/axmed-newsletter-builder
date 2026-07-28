import type { ButtonBlock } from '../../types/blocks';
import { styleCss } from './styleAttrs';

export function renderButton(block: ButtonBlock): string {
  const defaultStyle = `padding: 16px 40px;`;
  const customStyle = styleCss(block);
  return `
<tr>
  <td align="${block.align}" class="email-block email-btn" style="${defaultStyle}${customStyle ? ';' + customStyle : ''}">
    <table role="presentation" class="email-btn__table" cellspacing="0" cellpadding="0" border="0" style="display: inline-table;">
      <tr>
        <td align="center" style="background-color: ${block.bgColor}; border-radius: ${block.borderRadius}px; padding: 0 28px;">
          <a href="${block.url}" class="email-cta" style="color: ${block.textColor}; text-decoration: none; font-family: Inter, Helvetica, Arial, sans-serif; font-weight: 400; font-size: 16px; line-height: 44px; display: inline-block; min-width: 44px;">
            ${block.text}
          </a>
        </td>
      </tr>
    </table>
  </td>
</tr>`;
}
