import type { HtmlBlock } from '../../types/blocks';

export function renderHtml(block: HtmlBlock): string {
  // Raw HTML passthrough — the email shell wraps it, but content is verbatim.
  // Wrap in a <tr><td> so it fits the email-container <table> structure.
  return `
<tr>
  <td style="padding: 0;">
    ${block.content}
  </td>
</tr>`;
}
