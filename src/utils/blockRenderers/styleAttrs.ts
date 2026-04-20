import type { BaseBlock } from '../../types/blocks';

/** Build a CSS string from a block's optional style (background, padding, border-radius). */
export function styleCss(block: BaseBlock, extra: string = ''): string {
  const s = block.style ?? {};
  const parts: string[] = [];
  if (s.backgroundColor) parts.push(`background-color:${s.backgroundColor}`);
  if (s.borderRadius != null) parts.push(`border-radius:${s.borderRadius}px`);
  const pt = s.paddingTop ?? null;
  const pr = s.paddingRight ?? null;
  const pb = s.paddingBottom ?? null;
  const pl = s.paddingLeft ?? null;
  // If any padding is set, emit all four (fall back to 0 for missing ones)
  if (pt != null || pr != null || pb != null || pl != null) {
    parts.push(`padding:${pt ?? 0}px ${pr ?? 0}px ${pb ?? 0}px ${pl ?? 0}px`);
  }
  if (extra) parts.push(extra);
  return parts.join(';');
}

/** Whether any custom style is set on the block. */
export function hasCustomStyle(block: BaseBlock): boolean {
  const s = block.style ?? {};
  return !!(s.backgroundColor || s.borderRadius != null
    || s.paddingTop != null || s.paddingBottom != null
    || s.paddingLeft != null || s.paddingRight != null);
}
