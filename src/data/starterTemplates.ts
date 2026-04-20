import type { Newsletter, Block, ColumnsBlock, SmartTableBlock, RepeaterBlock } from '../types/blocks';
import { createBlock, createNewsletter } from '../utils/blockFactory';
import { v4 as uuid } from 'uuid';

export interface StarterTemplate {
  id: string;
  name: string;
  description: string;
  category: 'Product Update' | 'Newsletter' | 'Transactional' | 'Announcement' | 'Blank';
  build: () => Newsletter;
}

function text(html: string, align: 'left' | 'center' | 'right' = 'left'): Block {
  return { id: uuid(), type: 'text', content: html, align };
}

function image(src: string, alt = '', width = 100, align: 'left' | 'center' | 'right' = 'center'): Block {
  return { id: uuid(), type: 'image', src, alt, width, align };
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

function threeCols(a: Block[], b: Block[], c: Block[], gap = 16): ColumnsBlock {
  return {
    id: uuid(),
    type: 'columns',
    gap,
    columns: [
      { id: uuid(), width: 33, children: a },
      { id: uuid(), width: 33, children: b },
      { id: uuid(), width: 34, children: c },
    ],
  };
}

// Helper for consistent "read more" inline link styling used in editorial templates.
function readMoreLink(text = 'Read more'): string {
  return `<span style="display:inline-block;border:1px solid rgba(48,42,176,0.3);padding:8px 15px;color:#302AB0;font-size:14px;letter-spacing:0.3px;">${text}</span>`;
}

// Placeholder hero / article images for the Weekly Digest editorial layout.
const HERO_IMAGE = 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1200&h=600&fit=crop';
const ARTICLE_IMAGE_1 = 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&h=600&fit=crop';
const ARTICLE_IMAGE_2 = 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&h=400&fit=crop';
const ARTICLE_IMAGE_3 = 'https://images.unsplash.com/photo-1554734867-bf3c00a49371?w=600&h=400&fit=crop';
const HIGHLIGHT_IMAGE_1 = 'https://images.unsplash.com/photo-1631549916768-4119b2e5f926?w=600&h=600&fit=crop';
const HIGHLIGHT_IMAGE_2 = 'https://images.unsplash.com/photo-1576602976047-174e57a47881?w=600&h=600&fit=crop';
const HEADLINE_IMAGE_1 = 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=600&h=400&fit=crop';
const HEADLINE_IMAGE_2 = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop';
const HEADLINE_IMAGE_3 = 'https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=600&h=400&fit=crop';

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
    description: 'Announce a new product feature for Axmed customers.',
    category: 'Product Update',
    build: () =>
      wrap('Product Update', [
        text(
          '<h1>Smarter sourcing, faster quoting.</h1>',
          'left',
        ),
        text(
          '<p>Hi <span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>, we\'ve shipped a new update to the Axmed platform that cuts the time between receiving a tender and submitting a competitive quote.</p>',
        ),
        createBlock('divider'),
        text('<h2>What\'s new</h2>'),
        text(
          '<p>Auto-matched SKUs now surface pending quotations the moment a buyer posts a tender — no more combing through portfolios by hand. Your team sees exactly which products are in scope, with a suggested price band based on recent market activity.</p>',
        ),
        createBlock('divider'),
        text('<h2>Why it matters</h2>'),
        text(
          '<p>Suppliers piloting this flow reduced their average response time from 36 hours to under 6. Faster quotes mean more wins — and more reliable supply for the markets that need it most.</p>',
        ),
        { ...createBlock('button'), text: 'See the release notes' } as Block,
        createBlock('spacer'),
        text('<p>Questions? Reply to this email — the team reads every one.</p>'),
      ]),
  },
  {
    id: 'weekly-digest',
    name: 'Weekly Digest',
    description: 'Editorial weekly — single-column, typography-led, modeled on Morning Brew / Stratechery.',
    category: 'Newsletter',
    build: () =>
      wrap('Axmed Weekly', [
        // 1. Masthead — small-caps issue line.
        text(
          '<p style="color:#6b7280;font-size:11px;font-weight:600;letter-spacing:2px;text-transform:uppercase;margin:0;">Axmed Weekly &nbsp;·&nbsp; Issue 42 &nbsp;·&nbsp; April 20, 2026</p>',
          'center',
        ),
        createBlock('spacer'),

        // 2. Editorial headline — big, tight, no ornament.
        text(
          '<h1 style="color:#0a1929;font-size:40px;font-weight:700;line-height:1.1;letter-spacing:-1.2px;margin:0;">This week in pharmaceutical supply chains.</h1>',
        ),
        createBlock('spacer'),

        // 3. Editor's note.
        text(
          '<p style="color:#4a4f5f;font-size:17px;line-height:1.6;margin:0;">Tender volumes in East Africa are at a three-year high, WHO prequalification just cleared 12 new SKUs for African markets, and Nigeria\'s regulator has redrawn the bar for quality assurance. Here\'s what moved, and why it matters.</p>',
        ),
        createBlock('spacer'),

        // Thin accent rule — single brand color accent, not a hard gray line.
        text(
          '<div style="border-top:2px solid #302AB0;width:48px;margin:0;"></div>',
        ),
        createBlock('spacer'),

        // 4. FEATURED story.
        text(
          '<p style="color:#302AB0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 16px;">Featured</p>'
          + '<h2 style="color:#0a1929;font-size:28px;font-weight:700;line-height:1.2;letter-spacing:-0.5px;margin:0 0 12px;">East African tender volumes hit a three-year high</h2>'
          + '<p style="color:#6b7280;font-size:13px;margin:0 0 16px;">By Dr. Aisha Mohammed &nbsp;·&nbsp; 8 min read</p>',
        ),
        image(HERO_IMAGE, 'East Africa tender activity', 100, 'center'),
        text(
          '<p style="color:#0a1929;font-size:17px;line-height:1.7;margin:16px 0 0;">Public and faith-based buyers across Kenya, Uganda, Tanzania and Rwanda posted a combined <strong>1,240 tenders</strong> in Q1 — up 38% year-over-year. What\'s driving it, and what suppliers need to prepare for next quarter.</p>'
          + '<p style="margin:16px 0 0;"><a href="#" style="color:#302AB0;text-decoration:none;font-weight:600;font-size:15px;">Read the full story →</a></p>',
        ),
        createBlock('spacer'),
        createBlock('divider'),
        createBlock('spacer'),

        // 5. By the numbers — editorial data block.
        text(
          '<p style="color:#302AB0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 20px;">By the numbers</p>',
        ),
        threeCols(
          [
            text(
              '<p style="color:#0a1929;font-size:36px;font-weight:700;line-height:1;letter-spacing:-1px;margin:0 0 8px;">400</p>'
              + '<p style="color:#4a4f5f;font-size:14px;line-height:1.5;margin:0;">New independent pharmacies onboarded in Q1 across three countries.</p>',
            ),
          ],
          [
            text(
              '<p style="color:#0a1929;font-size:36px;font-weight:700;line-height:1;letter-spacing:-1px;margin:0 0 8px;">6h</p>'
              + '<p style="color:#4a4f5f;font-size:14px;line-height:1.5;margin:0;">Response window separating winning suppliers from the rest.</p>',
            ),
          ],
          [
            text(
              '<p style="color:#0a1929;font-size:36px;font-weight:700;line-height:1;letter-spacing:-1px;margin:0 0 8px;">12</p>'
              + '<p style="color:#4a4f5f;font-size:14px;line-height:1.5;margin:0;">New SKUs cleared WHO prequalification for African markets this week.</p>',
            ),
          ],
          24,
        ),
        createBlock('spacer'),
        createBlock('divider'),
        createBlock('spacer'),

        // 6. Also this week — two stories side-by-side, clean.
        text(
          '<p style="color:#302AB0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 20px;">Also this week</p>',
        ),
        twoCols(
          [
            image(ARTICLE_IMAGE_2, 'WHO Prequalification', 100, 'left'),
            text(
              '<p style="color:#6b7280;font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;margin:12px 0 6px;">Suppliers</p>'
              + '<h3 style="color:#0a1929;font-size:20px;font-weight:700;line-height:1.25;letter-spacing:-0.3px;margin:0 0 8px;">WHO prequalification fast-tracks 12 new SKUs</h3>'
              + '<p style="color:#4a4f5f;font-size:14px;line-height:1.6;margin:0 0 12px;">The acceleration signals a shift in how the WHO is working with regional regulators to reduce bottlenecks.</p>'
              + '<p style="margin:0;"><a href="#" style="color:#302AB0;text-decoration:none;font-weight:600;font-size:14px;">Read more →</a></p>',
            ),
          ],
          [
            image(ARTICLE_IMAGE_3, 'FMHACA standards', 100, 'left'),
            text(
              '<p style="color:#6b7280;font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;margin:12px 0 6px;">Regulatory</p>'
              + '<h3 style="color:#0a1929;font-size:20px;font-weight:700;line-height:1.25;letter-spacing:-0.3px;margin:0 0 8px;">Nigeria\'s FMHACA tightens quality standards</h3>'
              + '<p style="color:#4a4f5f;font-size:14px;line-height:1.6;margin:0 0 12px;">What the new GMP requirements mean for local manufacturers and registered importers through 2026.</p>'
              + '<p style="margin:0;"><a href="#" style="color:#302AB0;text-decoration:none;font-weight:600;font-size:14px;">Read more →</a></p>',
            ),
          ],
          32,
        ),
        createBlock('spacer'),
        createBlock('divider'),
        createBlock('spacer'),

        // 7. In case you missed it — text-only list, editorial TOC style.
        text(
          '<p style="color:#302AB0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;margin:0 0 20px;">In case you missed it</p>'
          + '<div style="padding:14px 0;border-top:1px solid #e5e7eb;">'
          + '<p style="color:#6b7280;font-size:12px;font-weight:500;margin:0 0 4px;">Albert Ndlovu &nbsp;·&nbsp; 3 min read</p>'
          + '<p style="color:#0a1929;font-size:17px;font-weight:600;line-height:1.35;margin:0 0 4px;">Axmed expands to Francophone West Africa</p>'
          + '<p style="margin:0;"><a href="#" style="color:#302AB0;text-decoration:none;font-weight:500;font-size:14px;">Read →</a></p>'
          + '</div>'
          + '<div style="padding:14px 0;border-top:1px solid #e5e7eb;">'
          + '<p style="color:#6b7280;font-size:12px;font-weight:500;margin:0 0 4px;">James Okafor &nbsp;·&nbsp; 2 min read</p>'
          + '<p style="color:#0a1929;font-size:17px;font-weight:600;line-height:1.35;margin:0 0 4px;">New supplier dashboard released this week</p>'
          + '<p style="margin:0;"><a href="#" style="color:#302AB0;text-decoration:none;font-weight:500;font-size:14px;">Read →</a></p>'
          + '</div>'
          + '<div style="padding:14px 0;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;">'
          + '<p style="color:#6b7280;font-size:12px;font-weight:500;margin:0 0 4px;">Sarah Chen &nbsp;·&nbsp; 7 min read</p>'
          + '<p style="color:#0a1929;font-size:17px;font-weight:600;line-height:1.35;margin:0 0 4px;">Interview: cold chain challenges in 2026</p>'
          + '<p style="margin:0;"><a href="#" style="color:#302AB0;text-decoration:none;font-weight:500;font-size:14px;">Read →</a></p>'
          + '</div>',
        ),
        createBlock('spacer'),

        // 8. Editor's sign-off.
        text(
          '<p style="color:#4a4f5f;font-size:15px;line-height:1.6;font-style:italic;margin:0;">— Thanks for reading. If a colleague would benefit from this, forward it on. If this was forwarded to you, you can <a href="#" style="color:#302AB0;text-decoration:underline;">subscribe here</a>.</p>',
        ),
        createBlock('spacer'),
      ]),
  },
  {
    id: 'transactional',
    name: 'Transactional',
    description: 'Order confirmation with item summary and tracking CTA.',
    category: 'Transactional',
    build: () =>
      wrap('Order Confirmation', [
        text('<h1>Your order is confirmed.</h1>'),
        text(
          '<p>Hi <span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>, thanks for your order. We\'ve shared the details with the supplier and will keep you posted as it moves through fulfilment.</p>',
        ),
        createBlock('divider'),
        text('<h3>Order details</h3>'),
        text(
          '<p><strong>Order #<span data-variable="order.id" data-default="AX-00421" class="variable-pill">Order ID</span></strong><br>Placed on <span data-variable="order.placedAt" data-default="14 April 2026" class="variable-pill">Date</span><br>Shipping to <span data-variable="order.destination" data-default="Nairobi, KE" class="variable-pill">Destination</span></p>',
        ),
        createBlock('divider'),
        text('<h3>What happens next</h3>'),
        text(
          '<p>You\'ll receive a second email once your supplier accepts the order. Tracking updates appear automatically in your Axmed dashboard as soon as the shipment is collected.</p>',
        ),
        { ...createBlock('button'), text: 'View order status', align: 'left' } as Block,
        createBlock('spacer'),
        text('<p>Need to make a change? Reply to this email within 24 hours and we\'ll help.</p>'),
      ]),
  },
  {
    id: 'announcement',
    name: 'Announcement',
    description: 'Short, punchy announcement with a single CTA.',
    category: 'Announcement',
    build: () =>
      wrap('Big Announcement', [
        text('<h1>Axmed is live in Kenya.</h1>', 'center'),
        text(
          '<p>Today we\'re opening the platform to procurement teams across Kenya — the first step in our East Africa rollout. Expect faster tender response times, auto-matched SKUs, and a supplier network that keeps growing.</p>',
          'center',
        ),
        { ...createBlock('button'), text: 'Explore the launch', align: 'center' } as Block,
        createBlock('spacer'),
        text(
          '<p style="color:#4a4f5f;font-size:14px;">Already a customer? Your account works with the new markets automatically — no action needed.</p>',
          'center',
        ),
      ]),
  },
  {
    id: 'commercial-digest',
    name: 'Daily Commercial Digest',
    description: 'Order status digest grouped by organisation with pipeline table.',
    category: 'Newsletter',
    build: () => {
      const ordersTable: SmartTableBlock = {
        id: uuid(),
        type: 'smart-table',
        dataSource: 'org.orders',
        itemAlias: 'order',
        columns: [
          { id: uuid(), header: 'Order', variable: 'order.id' },
          { id: uuid(), header: 'Last Bids (72h)', variable: 'order.lastBids' },
          { id: uuid(), header: 'Order Status', variable: 'order.status' },
          { id: uuid(), header: 'Ready', variable: 'order.ready' },
          { id: uuid(), header: '% Ready', variable: 'order.percentReady' },
          { id: uuid(), header: 'Days', variable: 'order.days' },
        ],
        headerBg: '#F5F3FB',
        headerText: '#302AB0',
      };

      return wrap('Daily Commercial Digest', [
        // Top accent label (right-aligned, uppercase)
        text(
          '<p style="color:#667085;font-size:12px;font-weight:600;letter-spacing:0.5px;text-transform:uppercase;">Daily Commercial Digest</p>',
          'right',
        ),

        // Divider
        createBlock('divider'),

        // Intro paragraph
        text(
          '<p style="font-size:16px;color:#344054;line-height:1.7;">Hi <span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>, here is your daily order status digest for <strong style="color:#302AB0;"><span data-variable="digest.date" data-default="April 16th 2026, 6:00:36 am" class="variable-pill">Date</span></strong>. Below you will find a breakdown of active orders and pipeline progress across all organisations.</p>',
        ),

        // Dashboard link
        text(
          '<p style="font-size:14px;color:#344054;line-height:1.6;">For a full picture of order status, fulfilment timelines, and supplier activity, visit the <a href="https://app.axmed.com/dashboard/commercial" style="color:#302AB0;font-weight:600;text-decoration:none;">Commercial Operations Dashboard →</a></p>',
        ),

        createBlock('spacer'),

        // Per-org repeating section — header card + orders table
        {
          id: uuid(),
          type: 'repeater',
          dataSource: 'digest.organisations',
          itemAlias: 'org',
          children: [
            text(
              '<div style="background:#F8FAFF;border-radius:8px;padding:16px 20px;margin-bottom:8px;">'
              + '<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
              + '<td style="vertical-align:middle;">'
              + '<span style="font-size:16px;font-weight:700;color:#1D2939;"><span data-variable="org.name" data-default="Organisation name" class="variable-pill">Org name</span></span><br>'
              + '<span style="font-size:12px;color:#98A2B3;">ID #<span data-variable="org.id" data-default="000" class="variable-pill">ID</span></span>'
              + '</td>'
              + '<td style="text-align:right;vertical-align:middle;">'
              + '<span style="font-size:12px;color:#667085;font-weight:600;"><span data-variable="org.orderCount" data-default="3" class="variable-pill">3</span> orders</span>&nbsp;&nbsp;'
              + '<span style="color:#EF4444;font-weight:700;">●&thinsp;<span data-variable="org.overdue" data-default="0" class="variable-pill">0</span></span>&nbsp;'
              + '<span style="color:#F79009;font-weight:700;">●&thinsp;<span data-variable="org.atRisk" data-default="1" class="variable-pill">1</span></span>&nbsp;'
              + '<span style="color:#12B76A;font-weight:700;">●&thinsp;<span data-variable="org.onTrack" data-default="2" class="variable-pill">2</span></span>'
              + '</td>'
              + '</tr></table>'
              + '</div>',
            ),
            ordersTable,
            createBlock('spacer'),
          ],
        } satisfies RepeaterBlock,

        createBlock('spacer'),

        // Color legend
        text(
          '<div style="background:#F9FAFB;border-radius:6px;padding:12px 16px;font-size:12px;color:#667085;line-height:1.8;">'
          + '<strong style="color:#344054;">Status legend</strong><br>'
          + '<span style="color:#EF4444;font-weight:700;">●</span> Overdue — order has exceeded its expected delivery window<br>'
          + '<span style="color:#F79009;font-weight:700;">●</span> At risk — approaching deadline with incomplete fulfilment<br>'
          + '<span style="color:#12B76A;font-weight:700;">●</span> On track — progressing within expected timelines'
          + '</div>',
        ),
      ]);
    },
  },
];
