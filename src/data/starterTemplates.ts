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
    description: 'Editorial weekly digest with featured article, highlights, and top headlines.',
    category: 'Newsletter',
    build: () =>
      wrap('Axmed Weekly', [
        // 1. Top nav strip — uppercase menu on Axmed indigo.
        text(
          '<p style="background:#302AB0;color:#ffffff;padding:12px 16px;text-align:center;font-size:12px;font-weight:600;letter-spacing:1px;margin:0;">MARKETS &nbsp;·&nbsp; TENDERS &nbsp;·&nbsp; SUPPLIERS &nbsp;·&nbsp; INSIGHTS &nbsp;·&nbsp; AXMED LAB</p>',
          'center',
        ),

        // 2. Hero image + "Weekly Picks" label.
        image(HERO_IMAGE, 'Axmed Weekly hero', 100, 'center'),
        createBlock('divider'),
        text(
          '<p style="color:#302AB0;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin:0;">Weekly Picks · Tender wins, supplier growth, market expansion &amp; regulatory updates</p>',
          'center',
        ),
        createBlock('spacer'),

        // 3. Featured cards section on dark navy background.
        // Lead article (full width) — image, then dark card body.
        text(
          '<div style="background:#040b22;color:#ffffff;padding:0;">'
          + `<img src="${ARTICLE_IMAGE_1}" alt="Lead story" width="560" style="display:block;width:100%;max-width:560px;height:auto;"/>`
          + '<div style="padding:24px 24px 28px;">'
          + '<p style="color:#FFC107;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin:0 0 12px;">MARKETS &nbsp;·&nbsp; 6 min read</p>'
          + '<h2 style="color:#ffffff;font-size:26px;font-weight:700;line-height:1.25;letter-spacing:-0.5px;margin:0 0 14px;text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:1px;">East African Tender Volumes Hit 3-Year High</h2>'
          + '<p style="color:#cbd1e0;font-size:14px;font-weight:500;margin:0;">By Dr. Aisha Mohammed</p>'
          + '</div>'
          + '</div>',
        ),

        // Two stacked secondary cards on dark bg, side-by-side.
        twoCols(
          [
            text(
              '<div style="background:#040b22;color:#ffffff;padding:0;">'
              + `<img src="${ARTICLE_IMAGE_2}" alt="WHO Prequalification" width="280" style="display:block;width:100%;max-width:280px;height:auto;"/>`
              + '<div style="padding:18px 18px 22px;">'
              + '<p style="color:#FFC107;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin:0 0 8px;">SUPPLIERS &nbsp;·&nbsp; 4 min</p>'
              + '<h3 style="color:#ffffff;font-size:18px;font-weight:700;line-height:1.3;margin:0 0 10px;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px;">WHO Prequalification Fast-Tracks 12 New SKUs</h3>'
              + '<p style="color:#cbd1e0;font-size:13px;font-weight:500;margin:0;">By James Okafor</p>'
              + '</div>'
              + '</div>',
            ),
          ],
          [
            text(
              '<div style="background:#040b22;color:#ffffff;padding:0;">'
              + `<img src="${ARTICLE_IMAGE_3}" alt="FMHACA standards" width="280" style="display:block;width:100%;max-width:280px;height:auto;"/>`
              + '<div style="padding:18px 18px 22px;">'
              + '<p style="color:#FFC107;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin:0 0 8px;">REGULATORY &nbsp;·&nbsp; 5 min</p>'
              + '<h3 style="color:#ffffff;font-size:18px;font-weight:700;line-height:1.3;margin:0 0 10px;text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1px;">Nigeria\'s FMHACA Tightens Quality Standards</h3>'
              + '<p style="color:#cbd1e0;font-size:13px;font-weight:500;margin:0;">By Sarah Chen</p>'
              + '</div>'
              + '</div>',
            ),
          ],
          16,
        ),

        createBlock('spacer'),

        // 4. Weekly Highlight section — light cream bg, two inner white cards.
        text(
          '<div style="background:#f5f3ee;padding:28px 24px 8px;">'
          + '<h2 style="color:#040b22;font-size:28px;font-weight:700;letter-spacing:-0.5px;margin:0 0 4px;">Weekly Highlight</h2>'
          + '<p style="color:#4a4f5f;font-size:13px;margin:0;">In-depth stories from the Axmed network this week</p>'
          + '</div>',
        ),
        // Highlight card 1
        text(
          '<div style="background:#f5f3ee;padding:0 24px 20px;">'
          + '<div style="background:#ffffff;border-radius:8px;overflow:hidden;">'
          + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">'
          + '<tr>'
          + `<td valign="top" width="40%" style="padding:0;"><img src="${HIGHLIGHT_IMAGE_1}" alt="Pharmacy network" width="200" style="display:block;width:100%;max-width:200px;height:auto;"/></td>`
          + '<td valign="top" style="padding:20px 22px;">'
          + '<h3 style="color:#040b22;font-size:18px;font-weight:700;line-height:1.3;margin:0 0 10px;">How 400 Pharmacies Joined the Axmed Network in Q1</h3>'
          + '<p style="color:#4a4f5f;font-size:14px;line-height:1.5;margin:0 0 14px;">A look behind the onboarding push that brought hundreds of independent pharmacies onto the platform across three new countries.</p>'
          + `<p style="margin:0;"><a href="#" style="text-decoration:none;">${readMoreLink('Read More')}</a></p>`
          + '</td>'
          + '</tr>'
          + '</table>'
          + '</div>'
          + '</div>',
        ),
        // Highlight card 2
        text(
          '<div style="background:#f5f3ee;padding:0 24px 28px;">'
          + '<div style="background:#ffffff;border-radius:8px;overflow:hidden;">'
          + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">'
          + '<tr>'
          + `<td valign="top" width="40%" style="padding:0;"><img src="${HIGHLIGHT_IMAGE_2}" alt="Supplier response time" width="200" style="display:block;width:100%;max-width:200px;height:auto;"/></td>`
          + '<td valign="top" style="padding:20px 22px;">'
          + '<h3 style="color:#040b22;font-size:18px;font-weight:700;line-height:1.3;margin:0 0 10px;">Why Supplier Response Time Matters More Than Price</h3>'
          + '<p style="color:#4a4f5f;font-size:14px;line-height:1.5;margin:0 0 14px;">New data from across the network shows that buyers consistently favour suppliers who respond within six hours — even at a 3-5% premium.</p>'
          + `<p style="margin:0;"><a href="#" style="text-decoration:none;">${readMoreLink('Read More')}</a></p>`
          + '</td>'
          + '</tr>'
          + '</table>'
          + '</div>'
          + '</div>',
        ),

        createBlock('spacer'),

        // 5. Top Headlines section — 3-column grid.
        text(
          '<h2 style="color:#040b22;font-size:24px;font-weight:700;letter-spacing:-0.5px;margin:0 0 4px;">Top Headlines</h2>',
        ),
        text(
          '<p style="color:#4a4f5f;font-size:13px;margin:0 0 8px;">Quick reads from this week across the platform</p>',
        ),
        threeCols(
          [
            image(HEADLINE_IMAGE_1, 'Francophone West Africa', 100, 'left'),
            text(
              '<p style="color:#667085;font-size:11px;font-weight:600;letter-spacing:0.4px;text-transform:uppercase;margin:8px 0 6px;">Albert Ndlovu &nbsp;·&nbsp; 3 min</p>'
              + '<p style="color:#040b22;font-size:15px;font-weight:700;line-height:1.3;margin:0 0 8px;">Axmed Expands to Francophone West Africa</p>'
              + '<p style="color:#4a4f5f;font-size:13px;line-height:1.5;margin:0 0 10px;">Senegal and Côte d\'Ivoire are first in the new regional rollout, with local supplier onboarding already underway.</p>'
              + `<p style="margin:0;"><a href="#" style="text-decoration:none;">${readMoreLink('Read More')}</a></p>`,
            ),
          ],
          [
            image(HEADLINE_IMAGE_2, 'Supplier Dashboard', 100, 'left'),
            text(
              '<p style="color:#667085;font-size:11px;font-weight:600;letter-spacing:0.4px;text-transform:uppercase;margin:8px 0 6px;">James Okafor &nbsp;·&nbsp; 2 min</p>'
              + '<p style="color:#040b22;font-size:15px;font-weight:700;line-height:1.3;margin:0 0 8px;">New Supplier Dashboard Released This Week</p>'
              + '<p style="color:#4a4f5f;font-size:13px;line-height:1.5;margin:0 0 10px;">A redesigned overview brings tender activity, quote performance, and fulfilment metrics into a single view.</p>'
              + `<p style="margin:0;"><a href="#" style="text-decoration:none;">${readMoreLink('Read More')}</a></p>`,
            ),
          ],
          [
            image(HEADLINE_IMAGE_3, 'Cold chain', 100, 'left'),
            text(
              '<p style="color:#667085;font-size:11px;font-weight:600;letter-spacing:0.4px;text-transform:uppercase;margin:8px 0 6px;">Sarah Chen &nbsp;·&nbsp; 7 min</p>'
              + '<p style="color:#040b22;font-size:15px;font-weight:700;line-height:1.3;margin:0 0 8px;">Interview: Cold Chain Challenges in 2026</p>'
              + '<p style="color:#4a4f5f;font-size:13px;line-height:1.5;margin:0 0 10px;">Three logistics leads on the infrastructure gaps still slowing temperature-sensitive shipments across the continent.</p>'
              + `<p style="margin:0;"><a href="#" style="text-decoration:none;">${readMoreLink('Read More')}</a></p>`,
            ),
          ],
          16,
        ),
        createBlock('spacer'),
      ]),
  },
  {
    id: 'newsletter',
    name: 'Newsletter',
    description: 'Monthly Axmed update with highlights and team note.',
    category: 'Newsletter',
    build: () =>
      wrap('Monthly Newsletter', [
        text('<h1>This month at Axmed</h1>'),
        text(
          '<p>Hi <span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>, here\'s what moved on the platform in <span data-variable="digest.monthName" data-default="this month" class="variable-pill">this month</span> — new markets, new tender activity, and a note from the team.</p>',
        ),
        createBlock('divider'),
        text('<h2>Highlights</h2>'),
        text(
          '<p>Over <strong>1,200 SKUs</strong> were quoted across seven African markets. Four new suppliers joined the network, and first-response times dropped 22% compared with last month.</p>',
        ),
        createBlock('divider'),
        text('<h2>From the team</h2>'),
        text(
          '<p>We spent the last four weeks in Nairobi and Lagos walking through procurement workflows with our partners. Every improvement we ship starts with those conversations — thank you for making time.</p>',
        ),
        { ...createBlock('button'), text: 'Read the full update', align: 'left' } as Block,
        createBlock('spacer'),
        text('<p>— The Axmed team</p>'),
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
            text('<p style="color:#040b22;font-size:18px;font-weight:600;">Focus on what matters.</p>'),
            text('<p style="color:#4a4f5f;font-size:16px;font-weight:300;">Prioritize features you actually care about.</p>'),
            createBlock('divider'),
            text('<p style="color:#040b22;font-size:18px;font-weight:600;">Design with intention.</p>'),
            text('<p style="color:#4a4f5f;font-size:16px;font-weight:300;">Build a better experience for everyone.</p>'),
          ],
          [
            createBlock('divider'),
            text('<p style="color:#040b22;font-size:18px;font-weight:600;">Work smarter together.</p>'),
            text('<p style="color:#4a4f5f;font-size:16px;font-weight:300;">Improve your daily workflow.</p>'),
            createBlock('divider'),
            text('<p style="color:#040b22;font-size:18px;font-weight:600;">Move faster.</p>'),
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
  {
    id: 'tender-opportunity',
    name: 'New Tender Opportunity',
    description: 'Alert suppliers about a matching tender with pending SKUs.',
    category: 'Transactional',
    build: () =>
      wrap('New Tender Opportunity', [
        text(
          '<h2 style="font-size:20px;font-weight:700;color:#101828;margin:0;">New Tender Opportunity: <span data-variable="tender.skuCount" data-default="3" class="variable-pill">3</span> SKU(s) are pending quotation</h2>',
        ),
        text('<p>Dear <span data-variable="supplier.name" data-default="Cipla Pharmaceuticals" class="variable-pill">Supplier name</span>,</p>'),
        text(
          '<p>A new tender has been created that matches <span data-variable="supplier.name" data-default="your company" class="variable-pill">Supplier name</span>\'s portfolio. <strong><span data-variable="tender.skuCount" data-default="3" class="variable-pill">3</span> SKU(s)</strong> are pending quotations in this tender.</p>',
        ),
        text('<p>Submit your quotes for the SKU(s) and don\'t miss this chance to make your best offer!</p>'),
        { ...createBlock('button'), text: 'Submit quotes', url: 'https://app.axmed.com/dashboard/tenders', align: 'left' } as Block,
        createBlock('spacer'),
        text('<p>Best regards,<br>The Axmed Team</p>'),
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
