import type { Newsletter, Block } from '../types/blocks';

export type IssueSeverity = 'error' | 'warning' | 'info';

export interface A11yIssue {
  id: string;
  severity: IssueSeverity;
  message: string;
  blockId?: string;
  blockType?: string;
  rule: string;
}

function walk(blocks: Block[], fn: (b: Block) => void) {
  for (const b of blocks) {
    fn(b);
    if (b.type === 'columns') {
      for (const col of b.columns) walk(col.children, fn);
    }
    if (b.type === 'conditional') {
      for (const br of b.branches) walk(br.blocks, fn);
      walk(b.elseBlocks, fn);
    }
    if (b.type === 'repeater') {
      walk(b.children, fn);
    }
  }
}

function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(a: string, b: string): number | null {
  const rgbA = hexToRgb(a);
  const rgbB = hexToRgb(b);
  if (!rgbA || !rgbB) return null;
  const l1 = relativeLuminance(rgbA);
  const l2 = relativeLuminance(rgbB);
  const [lighter, darker] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (lighter + 0.05) / (darker + 0.05);
}

export function checkAccessibility(newsletter: Newsletter): A11yIssue[] {
  const issues: A11yIssue[] = [];
  const push = (i: Omit<A11yIssue, 'id'>) =>
    issues.push({ ...i, id: `${i.rule}-${i.blockId ?? 'root'}-${issues.length}` });

  if (!newsletter.preheader.trim()) {
    push({
      severity: 'warning',
      message: 'No preheader text — inbox previews will use body content instead.',
      rule: 'preheader-missing',
    });
  }

  const allHeadings: { level: number; text: string; blockId: string }[] = [];
  let hasContentImages = false;

  walk(newsletter.blocks, (b) => {
    if (b.type === 'image') {
      hasContentImages = true;
      if (!b.alt || b.alt === 'Image') {
        push({
          severity: 'error',
          message: 'Image has no descriptive alt text (screen readers will skip it).',
          blockId: b.id,
          blockType: 'image',
          rule: 'alt-missing',
        });
      }
    }

    if (b.type === 'button') {
      if (!b.text.trim()) {
        push({
          severity: 'error',
          message: 'Button has no visible text.',
          blockId: b.id,
          blockType: 'button',
          rule: 'button-empty',
        });
      }
      if (!b.url.trim() || b.url === '#') {
        push({
          severity: 'error',
          message: `Button "${b.text}" has no URL.`,
          blockId: b.id,
          blockType: 'button',
          rule: 'button-url-missing',
        });
      }
      const ratio = contrastRatio(b.bgColor, b.textColor);
      if (ratio !== null && ratio < 4.5) {
        push({
          severity: 'warning',
          message: `Button "${b.text}" color contrast is ${ratio.toFixed(2)}:1 (WCAG AA needs 4.5:1).`,
          blockId: b.id,
          blockType: 'button',
          rule: 'button-contrast',
        });
      }
    }

    if (b.type === 'text') {
      const html = b.content;
      // Extract headings
      const headingMatches = html.matchAll(/<h([123])[^>]*>([\s\S]*?)<\/h\1>/gi);
      for (const m of headingMatches) {
        const level = parseInt(m[1], 10);
        const text = m[2].replace(/<[^>]+>/g, '').trim();
        allHeadings.push({ level, text, blockId: b.id });
        if (!text) {
          push({
            severity: 'error',
            message: `Empty H${level} heading.`,
            blockId: b.id,
            blockType: 'text',
            rule: 'heading-empty',
          });
        }
      }

      // Check for tiny font sizes in inline styles
      const fontSizeMatches = html.matchAll(/font-size\s*:\s*(\d+)px/gi);
      for (const m of fontSizeMatches) {
        const size = parseInt(m[1], 10);
        if (size < 14) {
          push({
            severity: 'warning',
            message: `Font size ${size}px is below 14px (mobile readability at risk).`,
            blockId: b.id,
            blockType: 'text',
            rule: 'font-size-small',
          });
        }
      }

      // Unclear link text
      const linkMatches = html.matchAll(/<a[^>]*>([\s\S]*?)<\/a>/gi);
      for (const m of linkMatches) {
        const text = m[1].replace(/<[^>]+>/g, '').trim().toLowerCase();
        if (['click here', 'here', 'read more', 'more'].includes(text)) {
          push({
            severity: 'warning',
            message: `Link text "${text}" is not descriptive — screen readers read links out of context.`,
            blockId: b.id,
            blockType: 'text',
            rule: 'link-text-unclear',
          });
        }
      }
    }
  });

  // H1 count + hierarchy
  const h1Count = allHeadings.filter((h) => h.level === 1).length;
  if (h1Count === 0 && hasContentImages) {
    push({
      severity: 'warning',
      message: 'No H1 heading in the email — screen reader users skim by headings.',
      rule: 'h1-missing',
    });
  }
  if (h1Count > 1) {
    push({
      severity: 'warning',
      message: `Multiple H1 headings (${h1Count}) — use one H1 as the main title.`,
      rule: 'h1-multiple',
    });
  }

  // Skipped levels
  for (let i = 1; i < allHeadings.length; i++) {
    const prev = allHeadings[i - 1];
    const cur = allHeadings[i];
    if (cur.level > prev.level + 1) {
      push({
        severity: 'info',
        message: `Heading jumps from H${prev.level} to H${cur.level} — consider H${prev.level + 1} in between.`,
        blockId: cur.blockId,
        blockType: 'text',
        rule: 'heading-hierarchy',
      });
    }
  }

  return issues;
}
