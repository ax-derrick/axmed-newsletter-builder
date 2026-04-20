import { describe, it, expect } from 'vitest';
import { createBlock, createNewsletter } from './blockFactory';

describe('createBlock', () => {
  it('creates a text block with defaults', () => {
    const block = createBlock('text');
    expect(block.type).toBe('text');
    expect(block.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(block).toMatchObject({ content: '<p>Type your text here…</p>', align: 'left' });
  });

  it('creates an image block with defaults', () => {
    const block = createBlock('image');
    expect(block).toMatchObject({
      type: 'image',
      src: '',
      alt: '',
      width: 100,
      align: 'center',
    });
  });

  it('creates a button block with defaults', () => {
    const block = createBlock('button');
    expect(block).toMatchObject({
      type: 'button',
      text: 'Click here',
      url: '#',
      bgColor: '#302AB0',
      textColor: '#ffffff',
      borderRadius: 32,
      align: 'center',
    });
  });

  it('creates a divider block', () => {
    const block = createBlock('divider');
    expect(block).toMatchObject({ type: 'divider', color: '#d9d9d9', thickness: 1 });
  });

  it('creates a spacer block', () => {
    const block = createBlock('spacer');
    expect(block).toMatchObject({ type: 'spacer', height: 24 });
  });

  it('creates a header block', () => {
    const block = createBlock('header');
    expect(block.type).toBe('header');
    expect(block).toHaveProperty('logoUrl');
  });

  it('creates a footer block', () => {
    const block = createBlock('footer');
    expect(block.type).toBe('footer');
    expect(block).toHaveProperty('socialLinks');
  });

  it('creates a columns block with 2 columns', () => {
    const block = createBlock('columns');
    if (block.type !== 'columns') throw new Error('wrong type');
    expect(block.columns).toHaveLength(2);
    expect(block.columns[0].width).toBe(50);
    expect(block.columns[1].width).toBe(50);
    expect(block.columns[0].children).toEqual([]);
  });

  it('creates blocks with unique ids', () => {
    const a = createBlock('text');
    const b = createBlock('text');
    expect(a.id).not.toBe(b.id);
  });
});

describe('createNewsletter', () => {
  it('creates a newsletter with header and footer, marked as fresh', () => {
    const newsletter = createNewsletter();
    expect(newsletter.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(newsletter.version).toBe(1);
    expect(newsletter.blocks).toHaveLength(2);
    expect(newsletter.blocks[0].type).toBe('header');
    expect(newsletter.blocks[1].type).toBe('footer');
    expect(newsletter.isFresh).toBe(true);
  });
});
