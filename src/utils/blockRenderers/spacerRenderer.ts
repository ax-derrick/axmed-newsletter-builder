import type { SpacerBlock } from '../../types/blocks';
import { styleCss } from './styleAttrs';

export function renderSpacer(block: SpacerBlock): string {
  const defaultStyle = `height: ${block.height}px; font-size: 1px; line-height: 1px;`;
  const customStyle = styleCss(block);
  return `<tr><td class="email-block" style="${defaultStyle}${customStyle ? ';' + customStyle : ''}">&nbsp;</td></tr>`;
}
