import { describe, it, expect } from 'vitest';
import { renderConditional } from './conditionalRenderer';
import type { ConditionalBlock } from '../../types/blocks';

const block: ConditionalBlock = {
  id: 'c', type: 'conditional',
  branches: [
    {
      id: 'br1',
      condition: { variable: 'contact.type', operator: 'equals', value: 'pharma' },
      blocks: [{ id: 's1', type: 'spacer', height: 8 }],
    },
  ],
  elseBlocks: [{ id: 's2', type: 'spacer', height: 16 }],
};

describe('renderConditional (hubl)', () => {
  it('emits HubL if/else', () => {
    const html = renderConditional(block, { mode: 'email', syntax: 'hubl', sampleData: {}, depth: 0 });
    expect(html).toContain('{% if contact.type == "pharma" %}');
    expect(html).toContain('{% else %}');
    expect(html).toContain('{% endif %}');
  });
});

describe('renderConditional (handlebars)', () => {
  it('emits Handlebars if/else', () => {
    const html = renderConditional(block, { mode: 'email', syntax: 'handlebars', sampleData: {}, depth: 0 });
    expect(html).toContain('{{#if (eq type "pharma")}}');
    expect(html).toContain('{{else}}');
    expect(html).toContain('{{/if}}');
  });
});

describe('renderConditional (preview)', () => {
  it('evaluates condition and renders matching branch', () => {
    const html = renderConditional(block, {
      mode: 'preview', syntax: 'hubl',
      sampleData: { contact: { type: 'pharma' } }, depth: 0,
    });
    expect(html).toContain('height: 8px');
    expect(html).not.toContain('height: 16px');
  });

  it('falls back to else when no branch matches', () => {
    const html = renderConditional(block, {
      mode: 'preview', syntax: 'hubl',
      sampleData: { contact: { type: 'diag' } }, depth: 0,
    });
    expect(html).toContain('height: 16px');
  });
});
