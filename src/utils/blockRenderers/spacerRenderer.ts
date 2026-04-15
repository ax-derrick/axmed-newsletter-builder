import type { SpacerBlock } from '../../types/blocks';
export function renderSpacer(block: SpacerBlock): string {
  return `<tr><td style="height: ${block.height}px; font-size: 1px; line-height: 1px;">&nbsp;</td></tr>`;
}
