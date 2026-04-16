import { describe, it, expect } from 'vitest';
import { scanExportWarnings } from './exportWarnings';
import type { Block, TextBlock, RepeaterBlock } from '../types/blocks';

function makeText(content: string): TextBlock {
  return { id: '1', type: 'text', content, align: 'left' };
}

describe('scanExportWarnings', () => {
  it('warns on variable pill without data-default', () => {
    const blocks: Block[] = [
      makeText('<p>Hi <span class="variable-pill" data-variable="contact.firstname">First name</span></p>'),
    ];
    const warnings = scanExportWarnings(blocks);
    expect(warnings).toHaveLength(1);
    expect(warnings[0].message).toContain('contact.firstname');
    expect(warnings[0].message).toContain('fallback');
  });

  it('no warning when data-default is present', () => {
    const blocks: Block[] = [
      makeText('<p>Hi <span class="variable-pill" data-variable="contact.firstname" data-default="there">First name</span></p>'),
    ];
    const warnings = scanExportWarnings(blocks);
    expect(warnings).toHaveLength(0);
  });

  it('warns on repeater with empty dataSource', () => {
    const repeater: RepeaterBlock = {
      id: '2', type: 'repeater', dataSource: '', itemAlias: 'item', children: [],
    };
    const warnings = scanExportWarnings([repeater]);
    expect(warnings.some((w) => w.message.includes('dataSource'))).toBe(true);
  });

  it('warns on repeater with empty itemAlias', () => {
    const repeater: RepeaterBlock = {
      id: '3', type: 'repeater', dataSource: 'items', itemAlias: '', children: [],
    };
    const warnings = scanExportWarnings([repeater]);
    expect(warnings.some((w) => w.message.includes('itemAlias'))).toBe(true);
  });
});
