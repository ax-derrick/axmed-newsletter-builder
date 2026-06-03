import { v4 as uuid } from 'uuid';
import type {
  Block,
  BlockType,
  ButtonBlock,
  ColumnsBlock,
  ConditionalBlock,
  DividerBlock,
  FooterBlock,
  HeaderBlock,
  HtmlBlock,
  ImageBlock,
  Newsletter,
  RepeaterBlock,
  SmartTableBlock,
  SpacerBlock,
  TextBlock,
  VideoBlock,
} from '../types/blocks';
import { NEWSLETTER_VERSION } from '../types/blocks';

const AXMED_LOGO = 'https://axmed-stage-static-files.s3.eu-west-1.amazonaws.com/icons/email/Axmed_logogq.png';

export function createBlock(type: BlockType): Block {
  switch (type) {
    case 'text':
      return {
        id: uuid(),
        type: 'text',
        content: '<p>Type your text here…</p>',
        align: 'left',
      } satisfies TextBlock;
    case 'image':
      return {
        id: uuid(),
        type: 'image',
        src: '',
        alt: '',
        width: 100,
        align: 'center',
        maxHeight: 240,
        fit: 'cover',
      } satisfies ImageBlock;
    case 'video':
      return {
        id: uuid(),
        type: 'video',
        src: '',
        title: '',
        thumbnailUrl: '',
        align: 'center',
        width: 100,
        height: 280,
      } satisfies VideoBlock;
    case 'button':
      return {
        id: uuid(),
        type: 'button',
        text: 'Click here',
        url: '#',
        bgColor: '#302AB0',
        textColor: '#ffffff',
        borderRadius: 32,
        align: 'center',
      } satisfies ButtonBlock;
    case 'divider':
      return { id: uuid(), type: 'divider', color: '#d9d9d9', thickness: 1 } satisfies DividerBlock;
    case 'spacer':
      return { id: uuid(), type: 'spacer', height: 24 } satisfies SpacerBlock;
    case 'header':
      return {
        id: uuid(),
        type: 'header',
        logoUrl: AXMED_LOGO,
        logoWidth: 120,
        logoAlt: 'Axmed',
        align: 'left',
      } satisfies HeaderBlock;
    case 'footer':
      return {
        id: uuid(),
        type: 'footer',
        companyName: '{{ site_settings.company_name }}',
        address:
          '{{ site_settings.company_street_address_1 }}, {{ site_settings.company_city }}, {{ site_settings.company_state }}',
        unsubscribeUrl: '{{ unsubscribe_link }}',
        logoUrl: AXMED_LOGO,
        logoWidth: 96,
        copyright: `Copyright © Axmed ${new Date().getFullYear()}. All rights reserved.`,
        socialLinks: [
          {
            platform: 'linkedin',
            url: 'https://www.linkedin.com/company/axmedag/posts/?feedView=all',
            iconUrl: 'https://axmed-stage-static-files.s3.eu-west-1.amazonaws.com/icons/email/Linkedin_gq.png',
          },
          {
            platform: 'x',
            url: 'https://x.com/axmedrx',
            iconUrl: 'https://axmed-stage-static-files.s3.eu-west-1.amazonaws.com/icons/email/Twitter+X_gq.png',
          },
          {
            platform: 'instagram',
            url: 'https://www.instagram.com/axmed_ag/',
            iconUrl: 'https://axmed-stage-static-files.s3.eu-west-1.amazonaws.com/icons/email/Instagram_gq.png',
          },
          {
            platform: 'youtube',
            url: 'https://www.youtube.com/@Axmed_HealthTech',
            iconUrl: 'https://axmed-stage-static-files.s3.eu-west-1.amazonaws.com/icons/email/Youtube_gq.png',
          },
        ],
      } satisfies FooterBlock;
    case 'columns':
      return {
        id: uuid(),
        type: 'columns',
        gap: 16,
        columns: [
          { id: uuid(), width: 50, children: [] },
          { id: uuid(), width: 50, children: [] },
        ],
      } satisfies ColumnsBlock;
    case 'conditional':
      return {
        id: uuid(),
        type: 'conditional',
        branches: [
          {
            id: uuid(),
            condition: { variable: 'contact.product_type', operator: 'equals', value: '' },
            blocks: [],
          },
        ],
        elseBlocks: [],
      } satisfies ConditionalBlock;
    case 'smart-table':
      return {
        id: uuid(),
        type: 'smart-table',
        dataSource: 'contact.products',
        itemAlias: 'item',
        columns: [
          { id: uuid(), header: 'Name', variable: 'item.name' },
          { id: uuid(), header: 'Quantity', variable: 'item.quantity' },
          { id: uuid(), header: 'Price', variable: 'item.price' },
        ],
        headerBg: '#F5F3FB',
        headerText: '#302AB0',
      } satisfies SmartTableBlock;
    case 'repeater':
      return {
        id: uuid(),
        type: 'repeater',
        dataSource: 'items',
        itemAlias: 'item',
        children: [],
      } satisfies RepeaterBlock;
    case 'html':
      return {
        id: uuid(),
        type: 'html',
        content: '<!-- Paste raw HTML here -->',
        label: 'HTML',
      } satisfies HtmlBlock;
  }
}

export function createNewsletter(): Newsletter {
  const now = new Date().toISOString();
  return {
    id: uuid(),
    name: 'Untitled Email',
    subject: '',
    preheader: '',
    blocks: [createBlock('header'), createBlock('footer')],
    sampleData: {},
    version: NEWSLETTER_VERSION,
    createdAt: now,
    updatedAt: now,
    isFresh: true,
  };
}
