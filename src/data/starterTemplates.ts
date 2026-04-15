import type { Newsletter, Block, ColumnsBlock } from '../types/blocks';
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

function twoCols(left: Block[], right: Block[], gap = 48): ColumnsBlock {
  return {
    id: uuid(),
    type: 'columns',
    gap,
    columns: [
      { id: uuid(), width: 50, children: left },
      { id: uuid(), width: 50, children: right },
    ],
  };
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
  {
    id: 'feedback-survey',
    name: 'Feedback Survey',
    description: 'Ask customers for quick product feedback.',
    category: 'Announcement',
    build: () =>
      wrap('Feedback Survey', [
        text('<h1 style="font-size:44px;font-weight:600;letter-spacing:-1px;line-height:1.2;">We\'d love<br>your feedback.</h1>', 'center'),
        text('<p style="color:#4a4f5f;font-size:16px;font-weight:300;line-height:1.3;">You\'re using Axmed, and we want to make sure it\'s working brilliantly for you. Mind answering a few quick questions?</p>', 'center'),
        { ...createBlock('button'), text: 'Take 30 seconds', align: 'center' } as Block,
        { ...createBlock('image'), width: 66, align: 'center' } as Block,
        text('<h2 style="font-size:20px;font-weight:600;">You\'re helping us to:</h2>'),
        twoCols(
          [
            createBlock('divider'),
            text('<p style="color:#040b22;font-size:17px;font-weight:600;">Focus on what matters.</p>'),
            text('<p style="color:#4a4f5f;font-size:16px;font-weight:300;">Prioritize features you actually care about.</p>'),
            createBlock('divider'),
            text('<p style="color:#040b22;font-size:17px;font-weight:600;">Design with intention.</p>'),
            text('<p style="color:#4a4f5f;font-size:16px;font-weight:300;">Build a better experience for everyone.</p>'),
          ],
          [
            createBlock('divider'),
            text('<p style="color:#040b22;font-size:17px;font-weight:600;">Work smarter together.</p>'),
            text('<p style="color:#4a4f5f;font-size:16px;font-weight:300;">Improve your daily workflow.</p>'),
            createBlock('divider'),
            text('<p style="color:#040b22;font-size:17px;font-weight:600;">Move faster.</p>'),
            text('<p style="color:#4a4f5f;font-size:16px;font-weight:300;">Shape what we build next, sooner.</p>'),
          ],
        ),
        createBlock('spacer'),
        text('<p style="color:#040b22;font-size:20px;font-weight:300;letter-spacing:-1px;">Thanks from our team at Axmed</p>', 'center'),
      ]),
  },
  {
    id: 'confirm-subscription',
    name: 'Confirm Subscription',
    description: 'Double opt-in confirmation email.',
    category: 'Transactional',
    build: () =>
      wrap('Confirm your subscription', [
        text('<h1 style="color:#ffffff;font-size:32px;font-weight:600;letter-spacing:-1px;line-height:1.2;">Confirm your<br>subscription</h1>', 'center'),
        text('<p>Hi <span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>,</p>'),
        text('<p>Thanks for signing up! Before we start sending you product updates, tips, and resources, we just need to confirm it\'s really you.</p>'),
        text('<p>If you didn\'t request this, feel free to ignore this email.</p>'),
        { ...createBlock('button'), text: 'Confirm subscription', align: 'center' } as Block,
      ]),
  },
  {
    id: 'terms-update',
    name: 'Terms Update',
    description: 'Notify users of updated terms and conditions.',
    category: 'Announcement',
    build: () =>
      wrap('We\'ve updated our terms', [
        text('<h1 style="font-size:32px;font-weight:600;letter-spacing:-1px;line-height:1.2;">We\'ve updated our terms</h1>'),
        text('<p>To keep things clear, simple, and up-to-date, we\'ve made a few changes to our Terms &amp; Conditions. Here\'s a quick overview:</p>'),
        createBlock('divider'),
        text('<h2 style="font-size:24px;font-weight:600;letter-spacing:-1px;">What\'s new</h2>'),
        text('<p>We\'ve clarified how we handle your data, refined our cancellation policy, and updated sections to reflect new features.</p>'),
        createBlock('divider'),
        text('<h2 style="font-size:24px;font-weight:600;letter-spacing:-1px;">How this affects you</h2>'),
        text('<p>Nothing changes about how you use Axmed day-to-day. These updates are simply meant to make things clearer and easier to understand.</p>'),
        { ...createBlock('button'), text: 'Read the full terms', align: 'left' } as Block,
        createBlock('spacer'),
        text('<p>If you have questions, just hit reply — we\'re here to help.</p>'),
      ]),
  },
];
