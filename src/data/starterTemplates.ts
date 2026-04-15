import type { Newsletter, Block } from '../types/blocks';
import { createBlock, createNewsletter } from '../utils/blockFactory';
import { v4 as uuid } from 'uuid';

export interface StarterTemplate {
  id: string;
  name: string;
  description: string;
  category: 'Product Update' | 'Newsletter' | 'Transactional' | 'Announcement' | 'Blank';
  build: () => Newsletter;
}

function text(html: string, align: 'left' | 'center' = 'left'): Block {
  return { id: uuid(), type: 'text', content: html, align };
}

function wrap(name: string, middle: Block[]): Newsletter {
  const n = createNewsletter();
  return {
    ...n,
    name,
    blocks: [n.blocks[0], ...middle, n.blocks[1]],
    updatedAt: new Date().toISOString(),
  };
}

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: 'blank',
    name: 'Blank',
    description: 'Start with just a header and footer.',
    category: 'Blank',
    build: () => createNewsletter(),
  },
  {
    id: 'product-update',
    name: 'Product Update',
    description: 'Announce a new product feature.',
    category: 'Product Update',
    build: () =>
      wrap('Product Update', [
        text('<h1>Introducing our new feature</h1>', 'left'),
        text('<p>Hi <span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>, we\'re excited to share an update.</p>'),
        createBlock('image'),
        text('<p>This improves workflow and saves time. Read more below.</p>'),
        { ...createBlock('button'), text: 'Learn more' } as Block,
        createBlock('divider'),
      ]),
  },
  {
    id: 'newsletter',
    name: 'Newsletter',
    description: 'Monthly update with multiple sections.',
    category: 'Newsletter',
    build: () =>
      wrap('Monthly Newsletter', [
        text('<h1>This month at Axmed</h1>'),
        text('<h2>Highlights</h2><p>Here are the key updates…</p>'),
        createBlock('divider'),
        text('<h2>From the team</h2><p>A personal note.</p>'),
        createBlock('spacer'),
        text('<p>— Axmed team</p>'),
      ]),
  },
  {
    id: 'transactional',
    name: 'Transactional',
    description: 'Order or transaction confirmation.',
    category: 'Transactional',
    build: () =>
      wrap('Order Confirmation', [
        text('<h1>Your order is confirmed</h1>'),
        text('<p>Hi <span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>, thanks for your order.</p>'),
        createBlock('divider'),
        text('<h3>Order details</h3><p>Order placed — you\'ll receive updates shortly.</p>'),
        { ...createBlock('button'), text: 'View order' } as Block,
      ]),
  },
  {
    id: 'announcement',
    name: 'Announcement',
    description: 'Big news, short email.',
    category: 'Announcement',
    build: () =>
      wrap('Big Announcement', [
        createBlock('image'),
        text('<h1>We have news</h1>', 'center'),
        text('<p>A short, punchy message about the announcement.</p>', 'center'),
        { ...createBlock('button'), text: 'Read more' } as Block,
      ]),
  },
];
