import { describe, it, expect } from 'vitest';
import { migrateNewsletter } from './migration';
import type { Newsletter, TextBlock } from '../types/blocks';

interface OldNewsletter {
  id: string;
  name: string;
  preheader: string;
  headline: string;
  body: string;
  signOffName: string;
  signOffTitle: string;
  sectionOrder: string[];
  createdAt: string;
  updatedAt: string;
}

describe('migrateNewsletter', () => {
  const oldFormat: OldNewsletter = {
    id: 'old-id',
    name: 'Old Email',
    preheader: 'Preview text',
    headline: 'The Big News',
    body: '<p>Hello!</p>',
    signOffName: 'Sarah',
    signOffTitle: 'Head of Growth',
    sectionOrder: ['body', 'signoff'],
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-02-01T00:00:00.000Z',
  };

  it('leaves new-format newsletters unchanged', () => {
    const newFormat: Newsletter = {
      id: 'new-id',
      name: 'New Email',
      subject: 'Sub',
      preheader: 'x',
      blocks: [],
      sampleData: {},
      version: 1,
      createdAt: 'now',
      updatedAt: 'now',
    };
    expect(migrateNewsletter(newFormat)).toEqual(newFormat);
  });

  it('adds subject field to older newsletters missing it', () => {
    const missingSubject = {
      id: 'x',
      name: 'X',
      preheader: '',
      blocks: [],
      sampleData: {},
      version: 1,
      createdAt: 'now',
      updatedAt: 'now',
    } as unknown as Newsletter;
    const migrated = migrateNewsletter(missingSubject);
    expect(migrated.subject).toBe('');
  });

  it('converts old format into block-based format', () => {
    const migrated = migrateNewsletter(oldFormat as unknown as Newsletter);
    expect(migrated.version).toBe(1);
    expect(migrated.id).toBe('old-id');
    expect(migrated.name).toBe('Old Email');
    expect(migrated.preheader).toBe('Preview text');
    expect(migrated.sampleData).toEqual({});
  });

  it('produces header, headline text, body text, signoff text, footer blocks', () => {
    const migrated = migrateNewsletter(oldFormat as unknown as Newsletter);
    const types = migrated.blocks.map((b) => b.type);
    expect(types[0]).toBe('header');
    expect(types[types.length - 1]).toBe('footer');
    // Headline, body, signoff all become text blocks
    const textBlocks = migrated.blocks.filter((b) => b.type === 'text') as TextBlock[];
    expect(textBlocks.length).toBe(3);
    expect(textBlocks[0].content).toContain('The Big News');
    expect(textBlocks[1].content).toContain('Hello!');
    expect(textBlocks[2].content).toContain('Sarah');
    expect(textBlocks[2].content).toContain('Head of Growth');
  });

  it('skips empty old fields', () => {
    const empty = {
      ...oldFormat,
      headline: '',
      body: '',
      signOffName: '',
      signOffTitle: '',
    };
    const migrated = migrateNewsletter(empty as unknown as Newsletter);
    const textBlocks = migrated.blocks.filter((b) => b.type === 'text');
    expect(textBlocks.length).toBe(0);
    expect(migrated.blocks.map((b) => b.type)).toEqual(['header', 'footer']);
  });
});
