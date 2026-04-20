import type { Newsletter, Block, BlockStyle, ColumnsBlock, SmartTableBlock, RepeaterBlock, ImageBlock, TextBlock } from '../types/blocks';
import { createBlock, createNewsletter } from '../utils/blockFactory';
import { PRESET_IMAGES } from './presetImages';
import { v4 as uuid } from 'uuid';

function preset(id: string): string {
  const p = PRESET_IMAGES.find((p) => p.id === id);
  if (!p) throw new Error(`Missing preset image: ${id}`);
  return p.src;
}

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

/** Text block with a custom BlockStyle (bg, padding, radius). */
function textBlockStyled(content: string, style: BlockStyle, align: 'left' | 'center' | 'right' = 'left'): TextBlock {
  return { id: uuid(), type: 'text', content, align, style };
}

/** Image block with optional style. */
function imageBlock(
  src: string,
  alt = '',
  width = 100,
  align: 'left' | 'center' | 'right' = 'center',
  style?: BlockStyle,
  maxHeight?: number,
): ImageBlock {
  const b: ImageBlock = { id: uuid(), type: 'image', src, alt, width, align };
  if (style) b.style = style;
  if (maxHeight != null) b.maxHeight = maxHeight;
  return b;
}

/** Columns wrapper — pass children per column (width 0–100). */
function columnsBlock(
  cols: Array<{ width: number; children: Block[] }>,
  gap = 12,
  style?: BlockStyle,
): ColumnsBlock {
  const block: ColumnsBlock = {
    id: uuid(),
    type: 'columns',
    gap,
    columns: cols.map((c) => ({ id: uuid(), width: c.width, children: c.children })),
  };
  if (style) block.style = style;
  return block;
}

// Hero / article images for the Weekly Digest editorial layout — sourced from the preset catalog.
const HERO_IMAGE = preset('medicine-access');
const ARTICLE_IMAGE_1 = preset('nurse-lifenet');
const ARTICLE_IMAGE_2 = preset('hero-healthcare-pro');
const ARTICLE_IMAGE_3 = preset('maternal-africa');
const HIGHLIGHT_IMAGE_1 = preset('financing');
const HIGHLIGHT_IMAGE_2 = preset('every-pregnancy');
const HEADLINE_IMAGE_1 = preset('family-care');
const HEADLINE_IMAGE_2 = preset('hero-mother-child');
const HEADLINE_IMAGE_3 = preset('grant-6m');

function wrap(name: string, middle: Block[]): Newsletter {
  const n = createNewsletter();
  return {
    ...n,
    name,
    blocks: [n.blocks[0], ...middle, n.blocks[1]],
    updatedAt: new Date().toISOString(),
  };
}

// =============================================================================
// Weekly Digest helpers — keep visual constants in one place so a user's clean-up
// of any one block is obvious in the editor.
// =============================================================================
const DARK_GREEN = '#022c06';
const INNER_DARK = '#011703';
const YELLOW = '#fff30c';
const CREAM = '#f5f3ee';
const WHITE = '#ffffff';

// NOTE: The "outlined Read More" uses an inline-styled <a> inside a Text block
// because the current Button block doesn't expose a border field. When Button
// grows a border style, these can be swapped to real Button blocks.
const READ_MORE_ANCHOR = '<a href="#" style="display:inline-block;border:1px solid rgba(2,44,6,0.3);background-color:transparent;padding:8px 15px;text-decoration:none;font-family:Inter,Arial,sans-serif;color:#022c06;font-weight:400;font-size:16px;line-height:120%;">Read More</a>';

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
    description: 'Editorial weekly — dark hero, yellow accent nav, featured + highlights + 3-col headlines.',
    category: 'Newsletter',
    build: () =>
      wrap('Axmed Weekly', [
        // =====================================================================
        // SECTION 1: Dark-green hero with yellow nav, hero image, and featured cards.
        // A 1-column columnsBlock acts as the green wrapper so user can tweak it.
        // =====================================================================
        columnsBlock(
          [
            {
              width: 100,
              children: [
                // Yellow nav strip (full-bleed within green wrapper)
                textBlockStyled(
                  '<p style="font-family:Inter,Arial,sans-serif;color:#080808;font-weight:700;font-size:14px;line-height:90%;letter-spacing:0;text-transform:uppercase;margin:0;text-align:center;">MARKETS &nbsp;&nbsp;&nbsp;TENDERS &nbsp;&nbsp;&nbsp;SUPPLIERS &nbsp;&nbsp;&nbsp;INSIGHTS &nbsp;&nbsp;&nbsp;AXMED LAB</p>',
                  { backgroundColor: YELLOW, paddingTop: 10, paddingBottom: 10, paddingLeft: 20, paddingRight: 20 },
                  'center',
                ),
                { id: uuid(), type: 'spacer', height: 20 } satisfies Block,
                // Hero image
                imageBlock(HERO_IMAGE, 'Axmed Weekly hero', 100, 'center', { paddingTop: 0, paddingBottom: 0, paddingLeft: 20, paddingRight: 20 }),
                { id: uuid(), type: 'spacer', height: 20 } satisfies Block,
                // "Weekly Picks" label (white text)
                textBlockStyled(
                  '<p style="font-family:Inter,Arial,sans-serif;color:#ffffff;font-weight:400;font-size:16px;line-height:110%;margin:0;">Weekly Picks</p>',
                  { paddingTop: 0, paddingBottom: 12, paddingLeft: 20, paddingRight: 20 },
                  'left',
                ),
                // Feature cards: 2-col (lead left, 2 stacked right)
                columnsBlock(
                  [
                    // LEFT column — big lead card
                    {
                      width: 58,
                      children: [
                        imageBlock(ARTICLE_IMAGE_1, 'Lead story', 100, 'center', { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 }),
                        textBlockStyled(
                          '<p style="margin:0 0 8px;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:100%;letter-spacing:-0.02em;">'
                          + '<span style="color:#fff30c;">Tenders&nbsp;&nbsp;</span><span style="color:#ffffff;">•</span><span style="color:#fff30c;">&nbsp;&nbsp;</span><span style="color:#ffffff;">10 min read</span>'
                          + '</p>'
                          + '<p style="margin:0 0 8px;"><span style="font-family:Inter,Arial,sans-serif;color:#ffffff;font-weight:700;font-size:24px;line-height:122%;letter-spacing:-0.03em;text-decoration:underline;">East African Tender Volumes Hit 3-Year High</span></p>'
                          + '<p style="margin:0;font-family:Inter,Arial,sans-serif;color:#ffffff;font-weight:400;font-size:14px;line-height:120%;">Dr. Aisha Mohammed</p>',
                          { backgroundColor: INNER_DARK, paddingTop: 24, paddingBottom: 24, paddingLeft: 18, paddingRight: 18 },
                          'left',
                        ),
                      ],
                    },
                    // RIGHT column — 2 stacked small cards
                    {
                      width: 42,
                      children: [
                        imageBlock(ARTICLE_IMAGE_2, 'WHO Prequalification', 100, 'center', { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 }),
                        textBlockStyled(
                          '<p style="margin:0 0 8px;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:100%;letter-spacing:-0.02em;">'
                          + '<span style="color:#fff30c;">Suppliers&nbsp;&nbsp;</span><span style="color:#ffffff;">•</span><span style="color:#fff30c;">&nbsp;&nbsp;</span><span style="color:#ffffff;">16 min read</span>'
                          + '</p>'
                          + '<p style="margin:0;"><span style="font-family:Inter,Arial,sans-serif;color:#ffffff;font-weight:400;font-size:14px;line-height:120%;letter-spacing:-0.03em;text-decoration:underline;">WHO Prequalification Fast-Tracks 12 New SKUs</span></p>',
                          { backgroundColor: INNER_DARK, paddingTop: 12, paddingBottom: 12, paddingLeft: 12, paddingRight: 12 },
                          'left',
                        ),
                        { id: uuid(), type: 'spacer', height: 12 } satisfies Block,
                        imageBlock(ARTICLE_IMAGE_3, 'FMHACA standards', 100, 'center', { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 }),
                        textBlockStyled(
                          '<p style="margin:0 0 8px;font-family:Inter,Arial,sans-serif;font-size:12px;line-height:100%;letter-spacing:-0.02em;">'
                          + '<span style="color:#fff30c;">Regulatory&nbsp;&nbsp;</span><span style="color:#ffffff;">•</span><span style="color:#fff30c;">&nbsp;&nbsp;</span><span style="color:#ffffff;">12 min read</span>'
                          + '</p>'
                          + '<p style="margin:0;"><span style="font-family:Inter,Arial,sans-serif;color:#ffffff;font-weight:400;font-size:14px;line-height:120%;letter-spacing:-0.03em;text-decoration:underline;">Nigeria\'s FMHACA Tightens Quality Standards</span></p>',
                          { backgroundColor: INNER_DARK, paddingTop: 12, paddingBottom: 12, paddingLeft: 12, paddingRight: 12 },
                          'left',
                        ),
                      ],
                    },
                  ],
                  12,
                ),
              ],
            },
          ],
          0,
          { backgroundColor: DARK_GREEN, paddingTop: 20, paddingBottom: 20, paddingLeft: 0, paddingRight: 0 },
        ),

        // =====================================================================
        // SECTION 2: Cream "Weekly Highlight" with two inner white cards.
        // =====================================================================
        columnsBlock(
          [
            {
              width: 100,
              children: [
                textBlockStyled(
                  '<h2 style="margin:0;font-family:Inter,Arial,sans-serif;color:#080808;font-weight:700;font-size:36px;line-height:40px;letter-spacing:-0.03em;">Weekly Highlight</h2>',
                  { paddingTop: 24, paddingBottom: 20, paddingLeft: 20, paddingRight: 20 },
                  'left',
                ),
                // Inner card 1 — white with image left, title+excerpt+CTA right
                columnsBlock(
                  [
                    {
                      width: 50,
                      children: [
                        imageBlock(HIGHLIGHT_IMAGE_1, 'Pharmacy network growth', 100, 'center', { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 }),
                      ],
                    },
                    {
                      width: 50,
                      children: [
                        textBlockStyled(
                          '<p style="margin:0 0 8px;"><span style="font-family:Inter,Arial,sans-serif;color:#080808;font-weight:700;font-size:24px;line-height:120%;letter-spacing:-0.04em;">How 400 Pharmacies Joined the Axmed Network in Q1</span></p>'
                          + '<p style="margin:0 0 16px;font-family:Inter,Arial,sans-serif;color:rgba(8,8,8,0.702);font-weight:400;font-size:14px;line-height:140%;">A look behind the onboarding push that brought hundreds of independent pharmacies onto the platform across three new countries...</p>'
                          + READ_MORE_ANCHOR,
                          { paddingTop: 0, paddingBottom: 0, paddingLeft: 6, paddingRight: 0 },
                          'left',
                        ),
                      ],
                    },
                  ],
                  12,
                  { backgroundColor: WHITE, paddingTop: 20, paddingBottom: 20, paddingLeft: 20, paddingRight: 20 },
                ),
                { id: uuid(), type: 'spacer', height: 16 } satisfies Block,
                // Inner card 2
                columnsBlock(
                  [
                    {
                      width: 50,
                      children: [
                        imageBlock(HIGHLIGHT_IMAGE_2, 'Supplier response times', 100, 'center', { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 }),
                      ],
                    },
                    {
                      width: 50,
                      children: [
                        textBlockStyled(
                          '<p style="margin:0 0 8px;"><span style="font-family:Inter,Arial,sans-serif;color:#080808;font-weight:700;font-size:24px;line-height:120%;letter-spacing:-0.04em;">Why Supplier Response Time Matters More Than Price</span></p>'
                          + '<p style="margin:0 0 16px;font-family:Inter,Arial,sans-serif;color:rgba(8,8,8,0.702);font-weight:400;font-size:14px;line-height:140%;">New data from across the network shows buyers consistently favour suppliers who respond within six hours — even at a 3-5% premium.</p>'
                          + READ_MORE_ANCHOR,
                          { paddingTop: 0, paddingBottom: 0, paddingLeft: 6, paddingRight: 0 },
                          'left',
                        ),
                      ],
                    },
                  ],
                  12,
                  { backgroundColor: WHITE, paddingTop: 20, paddingBottom: 20, paddingLeft: 20, paddingRight: 20 },
                ),
                { id: uuid(), type: 'spacer', height: 8 } satisfies Block,
              ],
            },
          ],
          0,
          { backgroundColor: CREAM, paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 },
        ),

        // =====================================================================
        // SECTION 3: Cream "Top Headlines" with a 3-column grid.
        // =====================================================================
        columnsBlock(
          [
            {
              width: 100,
              children: [
                textBlockStyled(
                  '<h2 style="margin:0;font-family:Inter,Arial,sans-serif;color:#080808;font-weight:700;font-size:36px;line-height:40px;letter-spacing:-0.03em;">Top Headlines</h2>',
                  { paddingTop: 0, paddingBottom: 20, paddingLeft: 20, paddingRight: 20 },
                  'left',
                ),
                columnsBlock(
                  [
                    {
                      width: 33,
                      children: [
                        imageBlock(HEADLINE_IMAGE_1, 'Francophone West Africa', 100, 'center', { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 }, 130),
                        textBlockStyled(
                          '<p style="margin:10px 0;font-family:Inter,Arial,sans-serif;font-size:14px;line-height:100%;"><span style="color:#080808;">Albert Ndlovu&nbsp;&nbsp;</span><span style="color:#838383;font-size:12px;">•</span><span style="color:#080808;">&nbsp;&nbsp;</span><span style="color:rgba(8,8,8,0.702);">13 min read</span></p>'
                          + '<p style="margin:0 0 10px;font-family:Inter,Arial,sans-serif;color:#080808;font-weight:700;font-size:16px;line-height:120%;letter-spacing:-0.02em;">Axmed Expands to Francophone West Africa</p>'
                          + '<p style="margin:0 0 10px;font-family:Inter,Arial,sans-serif;color:rgba(8,8,8,0.702);font-size:14px;line-height:130%;">Senegal and Côte d\'Ivoire lead the regional rollout.</p>'
                          + READ_MORE_ANCHOR,
                          { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 },
                          'left',
                        ),
                      ],
                    },
                    {
                      width: 33,
                      children: [
                        imageBlock(HEADLINE_IMAGE_2, 'Supplier dashboard', 100, 'center', { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 }, 130),
                        textBlockStyled(
                          '<p style="margin:10px 0;font-family:Inter,Arial,sans-serif;font-size:14px;line-height:100%;"><span style="color:#080808;">James Okafor&nbsp;&nbsp;</span><span style="color:#838383;font-size:12px;">•</span><span style="color:#080808;">&nbsp;&nbsp;</span><span style="color:rgba(8,8,8,0.702);">15 min read</span></p>'
                          + '<p style="margin:0 0 10px;font-family:Inter,Arial,sans-serif;color:#080808;font-weight:700;font-size:16px;line-height:120%;letter-spacing:-0.02em;">New Supplier Dashboard Released This Week</p>'
                          + '<p style="margin:0 0 10px;font-family:Inter,Arial,sans-serif;color:rgba(8,8,8,0.702);font-size:14px;line-height:130%;">Tender activity, quote performance, and fulfilment metrics in one view.</p>'
                          + READ_MORE_ANCHOR,
                          { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 },
                          'left',
                        ),
                      ],
                    },
                    {
                      width: 34,
                      children: [
                        imageBlock(HEADLINE_IMAGE_3, 'Cold chain challenges', 100, 'center', { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 }, 130),
                        textBlockStyled(
                          '<p style="margin:10px 0;font-family:Inter,Arial,sans-serif;font-size:14px;line-height:100%;"><span style="color:#080808;">Sarah Chen&nbsp;&nbsp;</span><span style="color:#838383;font-size:12px;">•</span><span style="color:#080808;">&nbsp;&nbsp;</span><span style="color:rgba(8,8,8,0.702);">20 min read</span></p>'
                          + '<p style="margin:0 0 10px;font-family:Inter,Arial,sans-serif;color:#080808;font-weight:700;font-size:16px;line-height:120%;letter-spacing:-0.02em;">Interview: Cold Chain Challenges in 2026</p>'
                          + '<p style="margin:0 0 10px;font-family:Inter,Arial,sans-serif;color:rgba(8,8,8,0.702);font-size:14px;line-height:130%;">Logistics leads on the infrastructure gaps still slowing sensitive shipments.</p>'
                          + READ_MORE_ANCHOR,
                          { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 },
                          'left',
                        ),
                      ],
                    },
                  ],
                  12,
                ),
                { id: uuid(), type: 'spacer', height: 24 } satisfies Block,
              ],
            },
          ],
          0,
          { backgroundColor: CREAM, paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 },
        ),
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
