import type { Block, Newsletter, TextBlock } from '../types/blocks';
import { NEWSLETTER_VERSION } from '../types/blocks';
import { createBlock } from './blockFactory';
import { v4 as uuid } from 'uuid';

interface LegacyNewsletter {
  id: string;
  name: string;
  preheader: string;
  headline: string;
  body: string;
  signOffName: string;
  signOffTitle: string;
  sectionOrder?: string[];
  createdAt: string;
  updatedAt: string;
}

function isLegacy(n: unknown): n is LegacyNewsletter {
  if (!n || typeof n !== 'object') return false;
  const obj = n as Record<string, unknown>;
  return (
    typeof obj.headline === 'string' &&
    typeof obj.body === 'string' &&
    !Array.isArray(obj.blocks)
  );
}

function makeText(content: string, align: TextBlock['align'] = 'left'): TextBlock {
  return { id: uuid(), type: 'text', content, align };
}

function applyImageDefaults(blocks: Block[]): Block[] {
  return blocks.map((b) => {
    if (b.type === 'image') {
      return {
        ...b,
        maxHeight: b.maxHeight ?? 240,
        fit: b.fit ?? 'cover',
      };
    }
    if (b.type === 'columns') {
      return {
        ...b,
        columns: b.columns.map((c) => ({ ...c, children: applyImageDefaults(c.children) })),
      };
    }
    if (b.type === 'conditional') {
      return {
        ...b,
        branches: b.branches.map((br) => ({ ...br, blocks: applyImageDefaults(br.blocks) })),
        elseBlocks: applyImageDefaults(b.elseBlocks),
      };
    }
    if (b.type === 'repeater') {
      return { ...b, children: applyImageDefaults(b.children) };
    }
    return b;
  });
}

export function migrateNewsletter(input: Newsletter): Newsletter {
  if (!isLegacy(input)) {
    return {
      ...input,
      subject: input.subject ?? '',
      blocks: applyImageDefaults(input.blocks),
    };
  }
  const legacy = input as unknown as LegacyNewsletter;
  const blocks: Block[] = [createBlock('header')];

  if (legacy.headline.trim()) {
    blocks.push(
      makeText(
        `<h1 style="margin:0;font-size:28px;font-weight:700;">${legacy.headline}</h1>`,
        'left'
      )
    );
  }
  if (legacy.body.trim()) {
    blocks.push(makeText(legacy.body, 'left'));
  }
  if (legacy.signOffName.trim() || legacy.signOffTitle.trim()) {
    const signoff = [legacy.signOffName, legacy.signOffTitle].filter(Boolean).join('<br>');
    blocks.push(makeText(`<p>${signoff}</p>`, 'left'));
  }

  blocks.push(createBlock('footer'));

  return {
    id: legacy.id,
    name: legacy.name,
    subject: '',
    preheader: legacy.preheader,
    blocks,
    sampleData: {},
    version: NEWSLETTER_VERSION,
    createdAt: legacy.createdAt,
    updatedAt: legacy.updatedAt,
  };
}
