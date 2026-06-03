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

/**
 * Image block with optional style.
 * `maxHeight` defaults to 240 (Cap image height ON) so templates never push layouts
 * out of shape with tall assets. Pass `null` to explicitly opt out of the cap.
 */
function imageBlock(
  src: string,
  alt = '',
  width = 100,
  align: 'left' | 'center' | 'right' = 'center',
  style?: BlockStyle,
  maxHeight: number | null = 240,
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
const ARTICLE_IMAGE_2 = preset('hero-healthcare-pro');
const ARTICLE_IMAGE_3 = preset('maternal-africa');

function wrap(name: string, middle: Block[]): Newsletter {
  const n = createNewsletter();
  return {
    ...n,
    name,
    blocks: [n.blocks[0], ...middle, n.blocks[1]],
    updatedAt: new Date().toISOString(),
    isFresh: false,
  };
}

export const STARTER_TEMPLATES: StarterTemplate[] = [
  {
    id: 'blank',
    name: 'Blank',
    description: 'Start with just a header and footer.',
    category: 'Blank',
    build: () => ({ ...createNewsletter(), isFresh: false }),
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
    description: 'Minimal editorial weekly — single column, strong typography, real editable blocks.',
    category: 'Newsletter',
    build: () =>
      wrap('Axmed Weekly', [
        // Masthead
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;color:#667085;font-size:11px;font-weight:600;letter-spacing:2px;text-transform:uppercase;">Axmed Weekly &nbsp;·&nbsp; Issue 42 &nbsp;·&nbsp; April 20, 2026</p>',
          { paddingTop: 8, paddingBottom: 24, paddingLeft: 40, paddingRight: 40 },
          'center',
        ),
        // Big editorial headline
        textBlockStyled(
          '<h1 style="margin:0;font-family:Inter,Arial,sans-serif;color:#101828;font-size:36px;font-weight:700;line-height:1.1;letter-spacing:-1.2px;">This week in pharmaceutical supply chains.</h1>',
          { paddingTop: 0, paddingBottom: 20, paddingLeft: 40, paddingRight: 40 },
          'left',
        ),
        // Intro paragraph
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;color:#475467;font-size:18px;line-height:1.6;">Tender volumes in East Africa are at a three-year high, WHO prequalification just cleared 12 new SKUs, and Nigeria\'s regulator has redrawn the bar for quality assurance. Here\'s what moved, and why it matters.</p>',
          { paddingTop: 0, paddingBottom: 24, paddingLeft: 40, paddingRight: 40 },
          'left',
        ),
        // Accent divider
        { id: uuid(), type: 'divider', color: '#302AB0', thickness: 2 } satisfies Block,
        { id: uuid(), type: 'spacer', height: 24 } satisfies Block,

        // FEATURED story
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;color:#302AB0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Featured</p>',
          { paddingTop: 0, paddingBottom: 12, paddingLeft: 40, paddingRight: 40 },
          'left',
        ),
        textBlockStyled(
          '<h2 style="margin:0;font-family:Inter,Arial,sans-serif;color:#101828;font-size:30px;font-weight:700;line-height:1.2;letter-spacing:-0.5px;">East African tender volumes hit a three-year high</h2>',
          { paddingTop: 0, paddingBottom: 10, paddingLeft: 40, paddingRight: 40 },
          'left',
        ),
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;color:#667085;font-size:13px;">By Dr. Aisha Mohammed &nbsp;·&nbsp; 8 min read</p>',
          { paddingTop: 0, paddingBottom: 16, paddingLeft: 40, paddingRight: 40 },
          'left',
        ),
        imageBlock(HERO_IMAGE, 'East Africa tender activity', 100, 'center', { paddingTop: 0, paddingBottom: 16, paddingLeft: 40, paddingRight: 40 }),
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;color:#101828;font-size:18px;line-height:1.7;">Public and faith-based buyers across Kenya, Uganda, Tanzania and Rwanda posted a combined <strong>1,240 tenders</strong> in Q1 — up 38% year-over-year. What\'s driving it, and what suppliers need to prepare for next quarter.</p>',
          { paddingTop: 0, paddingBottom: 12, paddingLeft: 40, paddingRight: 40 },
          'left',
        ),
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;"><a href="#" style="color:#302AB0;text-decoration:none;font-weight:600;font-size:15px;">Read the full story →</a></p>',
          { paddingTop: 0, paddingBottom: 32, paddingLeft: 40, paddingRight: 40 },
          'left',
        ),
        { id: uuid(), type: 'divider', color: '#e5e7eb', thickness: 1 } satisfies Block,
        { id: uuid(), type: 'spacer', height: 32 } satisfies Block,

        // ALSO THIS WEEK — two stories side-by-side
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;color:#302AB0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Also this week</p>',
          { paddingTop: 0, paddingBottom: 20, paddingLeft: 40, paddingRight: 40 },
          'left',
        ),
        columnsBlock(
          [
            {
              width: 50,
              children: [
                imageBlock(ARTICLE_IMAGE_2, 'WHO Prequalification', 100, 'left', { paddingTop: 0, paddingBottom: 12, paddingLeft: 0, paddingRight: 0 }),
                textBlockStyled(
                  '<p style="margin:0 0 6px;font-family:Inter,Arial,sans-serif;color:#667085;font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;">Suppliers</p>'
                  + '<h3 style="margin:0 0 8px;font-family:Inter,Arial,sans-serif;color:#101828;font-size:20px;font-weight:700;line-height:1.25;letter-spacing:-0.3px;">WHO prequalification fast-tracks 12 new SKUs</h3>'
                  + '<p style="margin:0 0 12px;font-family:Inter,Arial,sans-serif;color:#475467;font-size:14px;line-height:1.6;">A shift in how WHO is working with regional regulators to reduce bottlenecks.</p>'
                  + '<p style="margin:0;"><a href="#" style="color:#302AB0;text-decoration:none;font-weight:600;font-size:14px;">Read more →</a></p>',
                  { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 },
                  'left',
                ),
              ],
            },
            {
              width: 50,
              children: [
                imageBlock(ARTICLE_IMAGE_3, 'FMHACA standards', 100, 'left', { paddingTop: 0, paddingBottom: 12, paddingLeft: 0, paddingRight: 0 }),
                textBlockStyled(
                  '<p style="margin:0 0 6px;font-family:Inter,Arial,sans-serif;color:#667085;font-size:11px;font-weight:600;letter-spacing:1px;text-transform:uppercase;">Regulatory</p>'
                  + '<h3 style="margin:0 0 8px;font-family:Inter,Arial,sans-serif;color:#101828;font-size:20px;font-weight:700;line-height:1.25;letter-spacing:-0.3px;">Nigeria\'s FMHACA tightens quality standards</h3>'
                  + '<p style="margin:0 0 12px;font-family:Inter,Arial,sans-serif;color:#475467;font-size:14px;line-height:1.6;">What the new GMP requirements mean for local manufacturers and importers through 2026.</p>'
                  + '<p style="margin:0;"><a href="#" style="color:#302AB0;text-decoration:none;font-weight:600;font-size:14px;">Read more →</a></p>',
                  { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 },
                  'left',
                ),
              ],
            },
          ],
          24,
          { paddingTop: 0, paddingBottom: 32, paddingLeft: 40, paddingRight: 40 },
        ),
        { id: uuid(), type: 'divider', color: '#e5e7eb', thickness: 1 } satisfies Block,
        { id: uuid(), type: 'spacer', height: 32 } satisfies Block,

        // IN CASE YOU MISSED IT — clean list
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;color:#302AB0;font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">In case you missed it</p>',
          { paddingTop: 0, paddingBottom: 20, paddingLeft: 40, paddingRight: 40 },
          'left',
        ),
        textBlockStyled(
          '<div style="padding:16px 0;border-top:1px solid #e5e7eb;">'
          + '<p style="margin:0 0 4px;font-family:Inter,Arial,sans-serif;color:#667085;font-size:12px;font-weight:500;">Albert Ndlovu &nbsp;·&nbsp; 3 min read</p>'
          + '<p style="margin:0 0 6px;font-family:Inter,Arial,sans-serif;color:#101828;font-size:18px;font-weight:600;line-height:1.35;">Axmed expands to Francophone West Africa</p>'
          + '<p style="margin:0;"><a href="#" style="color:#302AB0;text-decoration:none;font-weight:500;font-size:14px;">Read →</a></p>'
          + '</div>'
          + '<div style="padding:16px 0;border-top:1px solid #e5e7eb;">'
          + '<p style="margin:0 0 4px;font-family:Inter,Arial,sans-serif;color:#667085;font-size:12px;font-weight:500;">James Okafor &nbsp;·&nbsp; 2 min read</p>'
          + '<p style="margin:0 0 6px;font-family:Inter,Arial,sans-serif;color:#101828;font-size:18px;font-weight:600;line-height:1.35;">New supplier dashboard released this week</p>'
          + '<p style="margin:0;"><a href="#" style="color:#302AB0;text-decoration:none;font-weight:500;font-size:14px;">Read →</a></p>'
          + '</div>'
          + '<div style="padding:16px 0;border-top:1px solid #e5e7eb;border-bottom:1px solid #e5e7eb;">'
          + '<p style="margin:0 0 4px;font-family:Inter,Arial,sans-serif;color:#667085;font-size:12px;font-weight:500;">Sarah Chen &nbsp;·&nbsp; 7 min read</p>'
          + '<p style="margin:0 0 6px;font-family:Inter,Arial,sans-serif;color:#101828;font-size:18px;font-weight:600;line-height:1.35;">Interview: cold chain challenges in 2026</p>'
          + '<p style="margin:0;"><a href="#" style="color:#302AB0;text-decoration:none;font-weight:500;font-size:14px;">Read →</a></p>'
          + '</div>',
          { paddingTop: 0, paddingBottom: 32, paddingLeft: 40, paddingRight: 40 },
          'left',
        ),

        // Editor's sign-off
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;color:#475467;font-size:15px;line-height:1.6;font-style:italic;">— Thanks for reading. If a colleague would benefit from this, forward it on. If this was forwarded to you, <a href="#" style="color:#302AB0;text-decoration:underline;">subscribe here</a>.</p>',
          { paddingTop: 0, paddingBottom: 24, paddingLeft: 40, paddingRight: 40 },
          'left',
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
          '<p style="color:#475467;font-size:14px;">Already a customer? Your account works with the new markets automatically — no action needed.</p>',
          'center',
        ),
      ]),
  },
  {
    id: 'release-notes',
    name: 'Release Notes',
    description: 'Versioned platform release notes — editorial header, hero image, goal-organised changes.',
    category: 'Product Update',
    build: () =>
      wrap('Release Notes', [
        // Masthead — version + draft badge
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:11px;font-weight:700;color:#302AB0;letter-spacing:2px;text-transform:uppercase;">release_v1.0.78 &nbsp;·&nbsp; 02 June 2026 &nbsp;·&nbsp; <span style="font-family:inherit;background:#FEF3C7;color:#92400E;padding:2px 8px;border-radius:4px;letter-spacing:0;text-transform:none;font-size:11px;">DRAFT</span></p>',
          { paddingTop: 8, paddingBottom: 12, paddingLeft: 40, paddingRight: 40 },
        ),

        // Big headline
        textBlockStyled(
          '<h1 style="margin:0;font-family:Inter,Arial,sans-serif;color:#101828;font-size:34px;font-weight:700;line-height:1.1;letter-spacing:-1.2px;">What\'s new on Axmed.</h1>',
          { paddingTop: 0, paddingBottom: 8, paddingLeft: 40, paddingRight: 40 },
        ),

        // Intro sentence
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:16px;color:#475467;line-height:1.65;">Hi Axmates! Here\'s everything that shipped this cycle — organized by the company goals they serve.</p>',
          { paddingTop: 0, paddingBottom: 20, paddingLeft: 40, paddingRight: 40 },
        ),

        // Hero image
        imageBlock(preset('stock-hero'), 'Axmed platform update', 100, 'center', { paddingTop: 0, paddingBottom: 0, paddingLeft: 0, paddingRight: 0 }, 280),

        { id: uuid(), type: 'divider', color: '#302AB0', thickness: 2 } satisfies Block,
        { id: uuid(), type: 'spacer', height: 28 } satisfies Block,

        // ── Goal 1 ─────────────────────────────────────────────────────────
        imageBlock(preset('financing'), 'Marketplace and data', 100, 'center', { paddingTop: 0, paddingBottom: 16, paddingLeft: 40, paddingRight: 40 }, 180),

        textBlockStyled(
          '<h2 style="margin:0;font-family:Inter,Arial,sans-serif;color:#101828;font-size:20px;font-weight:700;line-height:1.3;letter-spacing:-0.3px;">Goal 1: Establish Marketplace as Single Source of Truth</h2>',
          { paddingTop: 0, paddingBottom: 14, paddingLeft: 40, paddingRight: 40 },
        ),
        textBlockStyled(
          '<ul style="margin:0;padding-left:20px;font-family:Inter,Arial,sans-serif;font-size:15px;color:#344054;line-height:1.75;">'
          + '<li style="margin-bottom:10px;"><strong>Supplier PO construction is now fully editable before issuance.</strong> PO number and effective date can be corrected or backfilled on any Draft or Cleared by Commercial PO.</li>'
          + '<li style="margin-bottom:10px;"><strong>Post-quotation bids can be recorded retroactively.</strong> Ops can now log bids from suppliers who quoted outside the platform, so every tender\'s full bid picture is captured in LUMA. Any SKU not yet in the supplier\'s portfolio is added automatically — no separate step needed.</li>'
          + '<li style="margin-bottom:10px;"><strong>Pitchfork now requires destination country and applicable date for non-USD price submissions.</strong> Both fields are used to convert prices to USD for the Pricing Ledger, ensuring exchange rate conversions are accurate and traceable.</li>'
          + '<li style="margin-bottom:0;"><strong>Fixed:</strong> Duplicate SKU entries were appearing in the Sonar EMA view. The source of the duplication has been identified and resolved.</li>'
          + '</ul>',
          { paddingTop: 0, paddingBottom: 28, paddingLeft: 40, paddingRight: 40 },
        ),

        { id: uuid(), type: 'divider', color: '#e5e7eb', thickness: 1 } satisfies Block,
        { id: uuid(), type: 'spacer', height: 28 } satisfies Block,

        // ── Goal 4 ─────────────────────────────────────────────────────────
        imageBlock(preset('nurse-lifenet'), 'Core workflows and eQMS', 100, 'center', { paddingTop: 0, paddingBottom: 16, paddingLeft: 40, paddingRight: 40 }, 180),

        textBlockStyled(
          '<h2 style="margin:0;font-family:Inter,Arial,sans-serif;color:#101828;font-size:20px;font-weight:700;line-height:1.3;letter-spacing:-0.3px;">Goal 4: Make Core Workflows Operational &amp; Enforced</h2>',
          { paddingTop: 0, paddingBottom: 14, paddingLeft: 40, paddingRight: 40 },
        ),
        textBlockStyled(
          '<ul style="margin:0;padding-left:20px;font-family:Inter,Arial,sans-serif;font-size:15px;color:#344054;line-height:1.75;">'
          + '<li style="margin-bottom:10px;"><strong>Buyers can confirm goods receipt on the platform.</strong> Delivered shipments now have a "Confirm Receipt" action. Any flagged issue automatically surfaces a link to raise a Quality Complaint — no off-platform steps needed.</li>'
          + '<li style="margin-bottom:0;"><strong>eQMS: supplier recall notifications and adverse event tracking improved.</strong> Suppliers are now emailed when a recall touches their account. Adverse events now track authority reporting (admin-only), and the order detail page links directly to the QC / AE / Support action menu.</li>'
          + '</ul>',
          { paddingTop: 0, paddingBottom: 28, paddingLeft: 40, paddingRight: 40 },
        ),

        { id: uuid(), type: 'divider', color: '#e5e7eb', thickness: 1 } satisfies Block,
        { id: uuid(), type: 'spacer', height: 20 } satisfies Block,

        // Closing
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:15px;color:#475467;line-height:1.7;">Do not hesitate to get in touch with us if you have any questions.</p>',
          { paddingTop: 0, paddingBottom: 8, paddingLeft: 40, paddingRight: 40 },
        ),
      ]),
  },
  {
    id: 'tech-update',
    name: 'Tech Update',
    description: 'Platform release notes organized by company goals — highlights section + full notes.',
    category: 'Product Update',
    build: () =>
      wrap('Tech Update', [
        // Greeting
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:16px;color:#101828;line-height:1.7;">Hi Axmates!</p>',
          { paddingTop: 0, paddingBottom: 12, paddingLeft: 40, paddingRight: 40 },
        ),

        // Intro
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:16px;color:#344054;line-height:1.7;">We are happy to announce a few fresh updates that are already on our platform and they are captured below.</p>',
          { paddingTop: 0, paddingBottom: 12, paddingLeft: 40, paddingRight: 40 },
        ),

        // Context — release note format explanation
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:15px;color:#475467;line-height:1.7;">Release notes are now organized around our quarterly company goals. Every change is framed by the business outcome it drives, making it easier to see how the platform is evolving and where we\'re headed.</p>',
          { paddingTop: 0, paddingBottom: 24, paddingLeft: 40, paddingRight: 40 },
        ),

        { id: uuid(), type: 'divider', color: '#302AB0', thickness: 2 } satisfies Block,
        { id: uuid(), type: 'spacer', height: 24 } satisfies Block,

        // ── Summary & highlights ────────────────────────────────────────────
        textBlockStyled(
          '<h2 style="margin:0;font-family:Inter,Arial,sans-serif;color:#101828;font-size:24px;font-weight:700;line-height:1.2;letter-spacing:-0.3px;">Summary and highlights</h2>',
          { paddingTop: 0, paddingBottom: 20, paddingLeft: 40, paddingRight: 40 },
        ),

        // Highlight 1
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:15px;color:#344054;line-height:1.7;"><strong>Supplier PO construction is now fully editable before issuance</strong> — PO number and effective date can be corrected or backfilled on any Draft or Cleared by Commercial PO.</p>',
          { paddingTop: 0, paddingBottom: 10, paddingLeft: 40, paddingRight: 40 },
        ),
        imageBlock(preset('hero-video-thumb'), 'Supplier PO screenshot', 100, 'left', { paddingTop: 0, paddingBottom: 20, paddingLeft: 40, paddingRight: 40 }, 240),

        // Highlight 2
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:15px;color:#344054;line-height:1.7;"><strong>Buyers can confirm goods receipt on the platform</strong> — Delivered shipments now have a "Confirm Receipt" action. Any flagged issue automatically surfaces a link to raise a Quality Complaint.</p>',
          { paddingTop: 0, paddingBottom: 10, paddingLeft: 40, paddingRight: 40 },
        ),
        imageBlock(preset('hero-video-thumb'), 'Goods receipt screenshot', 100, 'left', { paddingTop: 0, paddingBottom: 24, paddingLeft: 40, paddingRight: 40 }, 240),

        { id: uuid(), type: 'divider', color: '#e5e7eb', thickness: 1 } satisfies Block,
        { id: uuid(), type: 'spacer', height: 24 } satisfies Block,

        // ── Full Release Notes ──────────────────────────────────────────────
        textBlockStyled(
          '<h2 style="margin:0;font-family:Inter,Arial,sans-serif;color:#101828;font-size:24px;font-weight:700;line-height:1.2;letter-spacing:-0.3px;">Full Release Notes</h2>',
          { paddingTop: 0, paddingBottom: 20, paddingLeft: 40, paddingRight: 40 },
        ),

        // Goal 1
        textBlockStyled(
          '<h3 style="margin:0;font-family:Inter,Arial,sans-serif;color:#302AB0;font-size:16px;font-weight:700;line-height:1.4;">Goal 1: Establish Marketplace as Single Source of Truth</h3>',
          { paddingTop: 0, paddingBottom: 12, paddingLeft: 40, paddingRight: 40 },
        ),
        textBlockStyled(
          '<ul style="margin:0;padding-left:20px;font-family:Inter,Arial,sans-serif;font-size:15px;color:#344054;line-height:1.7;">'
          + '<li style="margin-bottom:8px;"><strong>Supplier PO construction is now fully editable before issuance.</strong> PO number and effective date can be corrected or backfilled on any Draft or Cleared by Commercial PO.</li>'
          + '<li style="margin-bottom:8px;"><strong>Post-quotation bids can be recorded retroactively.</strong> Ops can now log bids from suppliers who quoted outside the platform, so every tender\'s full bid picture is captured in LUMA. Any SKU not yet in the supplier\'s portfolio is added automatically, keeping supply-side coverage up to date without a separate step.</li>'
          + '<li style="margin-bottom:8px;"><strong>Pitchfork now requires destination country and applicable date for non-USD price submissions.</strong> Both fields are used to convert prices to USD for the Pricing Ledger, ensuring exchange rate conversions are accurate and traceable.</li>'
          + '<li style="margin-bottom:8px;"><strong>Fixed:</strong> Duplicate SKU entries were appearing in the Sonar EMA view. The source of the duplication has been identified and resolved.</li>'
          + '</ul>',
          { paddingTop: 0, paddingBottom: 24, paddingLeft: 40, paddingRight: 40 },
        ),

        // Goal 4
        textBlockStyled(
          '<h3 style="margin:0;font-family:Inter,Arial,sans-serif;color:#302AB0;font-size:16px;font-weight:700;line-height:1.4;">Goal 4: Make Core Workflows Operational &amp; Enforced</h3>',
          { paddingTop: 0, paddingBottom: 12, paddingLeft: 40, paddingRight: 40 },
        ),
        textBlockStyled(
          '<ul style="margin:0;padding-left:20px;font-family:Inter,Arial,sans-serif;font-size:15px;color:#344054;line-height:1.7;">'
          + '<li style="margin-bottom:8px;"><strong>Buyers can confirm goods receipt on the platform.</strong> Delivered shipments now have a "Confirm Receipt" action. Any flagged issue automatically surfaces a link to raise a Quality Complaint — no off-platform steps needed.</li>'
          + '<li style="margin-bottom:8px;"><strong>eQMS: supplier recall notifications and adverse event tracking improved.</strong> Suppliers are now emailed when a recall touches their account. Adverse events now track authority reporting (admin-only), and the order detail page links directly to the QC / AE / Support action menu.</li>'
          + '</ul>',
          { paddingTop: 0, paddingBottom: 24, paddingLeft: 40, paddingRight: 40 },
        ),

        { id: uuid(), type: 'divider', color: '#e5e7eb', thickness: 1 } satisfies Block,
        { id: uuid(), type: 'spacer', height: 24 } satisfies Block,

        // Closing
        textBlockStyled(
          '<p style="margin:0;font-family:Inter,Arial,sans-serif;font-size:15px;color:#344054;line-height:1.7;">Do not hesitate to get in touch with us if you have any questions.</p>',
          { paddingTop: 0, paddingBottom: 8, paddingLeft: 40, paddingRight: 40 },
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
          '<p style="font-family:Inter,Arial,sans-serif;color:#667085;font-size:12px;font-weight:600;letter-spacing:0.5px;text-transform:uppercase;">Daily Commercial Digest</p>',
          'right',
        ),

        // Divider
        createBlock('divider'),

        // Intro paragraph
        text(
          '<p style="font-family:Inter,Arial,sans-serif;font-size:16px;color:#344054;line-height:1.7;">Hi <span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>, here is your daily order status digest for <strong style="font-family:Inter,Arial,sans-serif;color:#302AB0;"><span data-variable="digest.date" data-default="April 16th 2026, 6:00:36 am" class="variable-pill">Date</span></strong>. Below you will find a breakdown of active orders and pipeline progress across all organisations.</p>',
        ),

        // Dashboard link
        text(
          '<p style="font-family:Inter,Arial,sans-serif;font-size:14px;color:#344054;line-height:1.6;">For a full picture of order status, fulfilment timelines, and supplier activity, visit the <a href="https://app.axmed.com/dashboard/commercial" style="font-family:Inter,Arial,sans-serif;color:#302AB0;font-weight:600;text-decoration:none;">Commercial Operations Dashboard →</a></p>',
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
              '<div style="background:#F8FAFF;border-radius:8px;padding:16px 20px;margin-bottom:8px;font-family:Inter,Arial,sans-serif;">'
              + '<table width="100%" cellpadding="0" cellspacing="0" border="0"><tr>'
              + '<td style="vertical-align:middle;">'
              + '<span style="font-family:Inter,Arial,sans-serif;font-size:16px;font-weight:700;color:#101828;"><span data-variable="org.name" data-default="Organisation name" class="variable-pill">Org name</span></span><br>'
              + '<span style="font-family:Inter,Arial,sans-serif;font-size:12px;color:#98A2B3;">ID #<span data-variable="org.id" data-default="000" class="variable-pill">ID</span></span>'
              + '</td>'
              + '<td style="text-align:right;vertical-align:middle;">'
              + '<span style="font-family:Inter,Arial,sans-serif;font-size:12px;color:#667085;font-weight:600;"><span data-variable="org.orderCount" data-default="3" class="variable-pill">3</span> orders</span>&nbsp;&nbsp;'
              + '<span style="font-family:Inter,Arial,sans-serif;color:#EF4444;font-weight:700;">●&thinsp;<span data-variable="org.overdue" data-default="0" class="variable-pill">0</span></span>&nbsp;'
              + '<span style="font-family:Inter,Arial,sans-serif;color:#F79009;font-weight:700;">●&thinsp;<span data-variable="org.atRisk" data-default="1" class="variable-pill">1</span></span>&nbsp;'
              + '<span style="font-family:Inter,Arial,sans-serif;color:#12B76A;font-weight:700;">●&thinsp;<span data-variable="org.onTrack" data-default="2" class="variable-pill">2</span></span>'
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
          '<div style="background:#F9FAFB;border-radius:6px;padding:12px 16px;font-family:Inter,Arial,sans-serif;font-size:12px;color:#667085;line-height:1.8;">'
          + '<strong style="font-family:Inter,Arial,sans-serif;color:#344054;">Status legend</strong><br>'
          + '<span style="font-family:Inter,Arial,sans-serif;color:#EF4444;font-weight:700;">●</span> Overdue — order has exceeded its expected delivery window<br>'
          + '<span style="font-family:Inter,Arial,sans-serif;color:#F79009;font-weight:700;">●</span> At risk — approaching deadline with incomplete fulfilment<br>'
          + '<span style="font-family:Inter,Arial,sans-serif;color:#12B76A;font-weight:700;">●</span> On track — progressing within expected timelines'
          + '</div>',
        ),
      ]);
    },
  },
];
