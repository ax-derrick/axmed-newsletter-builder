import { describe, it, expect } from 'vitest';
import { renderBlock, renderBlocks } from './index';
import type { Block } from '../../types/blocks';

const ctx = { mode: 'email' as const, syntax: 'hubl' as const, sampleData: {}, depth: 0 };

describe('renderBlock (email mode, HubL)', () => {
  it('renders a text block wrapped in a table row with inline styles', () => {
    const block: Block = { id: 't1', type: 'text', content: '<p>Hello</p>', align: 'left' };
    const html = renderBlock(block, ctx);
    expect(html).toContain('<tr');
    expect(html).toContain('<p>Hello</p>');
  });

  it('renders a button block as table-based CTA', () => {
    const block: Block = {
      id: 'b1', type: 'button', text: 'Go', url: 'https://x.com',
      bgColor: '#302AB0', textColor: '#fff', borderRadius: 32, align: 'center',
    };
    const html = renderBlock(block, ctx);
    expect(html).toContain('<a');
    expect(html).toContain('href="https://x.com"');
    expect(html).toContain('background-color: #302AB0');
    expect(html).toContain('class="email-cta"');
  });

  it('does not stack a minimum link height on top of the button cell padding', () => {
    const block: Block = {
      id: 'b1', type: 'button', text: 'Go', url: 'https://x.com',
      bgColor: '#302AB0', textColor: '#fff', borderRadius: 32, align: 'center',
    };
    const html = renderBlock(block, ctx);

    expect(html).not.toContain('min-height: 44px');
    expect(html).toContain('padding: 0 28px');
    expect(html).toContain('line-height: 44px');
  });

  it('renders divider as hr row', () => {
    const block: Block = { id: 'd1', type: 'divider', color: '#e0e0e0', thickness: 2 };
    const html = renderBlock(block, ctx);
    expect(html).toContain('border-top: 2px solid #e0e0e0');
    expect(html).toContain('class="email-divider"');
  });

  it('renders spacer as empty td with height', () => {
    const block: Block = { id: 's1', type: 'spacer', height: 32 };
    const html = renderBlock(block, ctx);
    expect(html).toContain('height: 32px');
  });

  it('renders image with width percentage', () => {
    const block: Block = { id: 'i1', type: 'image', src: 'x.png', alt: 'x', width: 60, align: 'center' };
    const html = renderBlock(block, ctx);
    expect(html).toContain('src="x.png"');
    expect(html).toContain('alt="x"');
    expect(html).toContain('width="60%"');
  });

  it('renders header block with logo', () => {
    const block: Block = { id: 'h1', type: 'header', logoUrl: 'logo.png', logoWidth: 120, logoAlt: 'Brand', align: 'left' };
    const html = renderBlock(block, ctx);
    expect(html).toContain('src="logo.png"');
    expect(html).toContain('width="120"');
    expect(html).toContain('class="email-logo-surface"');
  });

  it('renders footer block', () => {
    const block: Block = {
      id: 'f1', type: 'footer', companyName: 'Acme', address: '123 St', unsubscribeUrl: '#',
      socialLinks: [], logoUrl: '', logoWidth: 100, copyright: '© Acme',
    };
    const html = renderBlock(block, ctx);
    expect(html).toContain('Acme');
    expect(html).toContain('Unsubscribe');
  });
});

describe('renderBlocks', () => {
  it('renders multiple blocks in order', () => {
    const blocks: Block[] = [
      { id: 's', type: 'spacer', height: 8 },
      { id: 'd', type: 'divider', color: '#000', thickness: 1 },
    ];
    const html = renderBlocks(blocks, ctx);
    const spacerIdx = html.indexOf('height: 8px');
    const dividerIdx = html.indexOf('border-top: 1px solid #000');
    expect(spacerIdx).toBeGreaterThan(-1);
    expect(dividerIdx).toBeGreaterThan(spacerIdx);
  });
});

describe('block.style applied by renderers', () => {
  it('applies backgroundColor and padding to a text block td', () => {
    const block: Block = {
      id: 't1',
      type: 'text',
      content: '<p>Hi</p>',
      align: 'left',
      style: { backgroundColor: '#022c06', paddingTop: 20, paddingBottom: 20 },
    };
    const html = renderBlock(block, ctx);
    expect(html).toContain('background-color:#022c06');
    expect(html).toContain('padding:20px 0px 20px 0px');
  });

  it('applies backgroundColor, borderRadius, padding to a columns wrapper', () => {
    const block: Block = {
      id: 'c1',
      type: 'columns',
      gap: 12,
      columns: [
        { id: 'col1', width: 100, children: [] },
      ],
      style: { backgroundColor: '#f5f3ee', borderRadius: 8, paddingLeft: 20, paddingRight: 20 },
    };
    const html = renderBlock(block, ctx);
    expect(html).toContain('background-color:#f5f3ee');
    expect(html).toContain('border-radius:8px');
    expect(html).toContain('padding:0px 20px 0px 20px');
  });

  it('does not emit a style block when no block.style is set', () => {
    const block: Block = { id: 'd', type: 'divider', color: '#000', thickness: 1 };
    const html = renderBlock(block, ctx);
    expect(html).not.toContain('background-color:');
    expect(html).not.toContain('border-radius:');
  });
});

describe('renderBlock — video', () => {
  const videoCtx = { mode: 'email' as const, syntax: 'hubl' as const, sampleData: {}, depth: 0 };

  it('renders YouTube URL as linked thumbnail with watch badge', () => {
    const block: Block = {
      id: 'v1', type: 'video',
      src: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      align: 'center', width: 100, height: 280,
    };
    const html = renderBlock(block, videoCtx);
    expect(html).toContain('img.youtube.com/vi/dQw4w9WgXcQ');
    expect(html).toContain('href="https://www.youtube.com/watch?v=dQw4w9WgXcQ"');
    expect(html).toContain('Watch video');
  });

  it('renders SharePoint URL as branded placeholder card', () => {
    const block: Block = {
      id: 'v2', type: 'video',
      src: 'https://axmedrx1-my.sharepoint.com/embed/foo',
      title: 'eQMS walkthrough',
      align: 'center', width: 100, height: 280,
    };
    const html = renderBlock(block, videoCtx);
    expect(html).toContain('href="https://axmedrx1-my.sharepoint.com/embed/foo"');
    expect(html).toContain('eQMS walkthrough');
    expect(html).toContain('Watch video');
    expect(html).not.toContain('<iframe');
  });

  it('renders SharePoint embed code as branded card using extracted URL', () => {
    const embedCode = `<iframe src="https://axmedrx1-my.sharepoint.com/embed/bar" width="640" height="360"></iframe>`;
    const block: Block = {
      id: 'v3', type: 'video',
      src: embedCode,
      align: 'center', width: 100, height: 280,
    };
    const html = renderBlock(block, videoCtx);
    expect(html).toContain('href="https://axmedrx1-my.sharepoint.com/embed/bar"');
    expect(html).not.toContain('<iframe');
  });

  it('uses custom thumbnailUrl when provided', () => {
    const block: Block = {
      id: 'v4', type: 'video',
      src: 'https://axmedrx1-my.sharepoint.com/embed/foo',
      thumbnailUrl: 'https://example.com/thumb.jpg',
      title: 'Demo',
      align: 'center', width: 100, height: 280,
    };
    const html = renderBlock(block, videoCtx);
    expect(html).toContain('src="https://example.com/thumb.jpg"');
    expect(html).toContain('Watch video');
  });

  it('renders fallback placeholder when src is empty', () => {
    const block: Block = {
      id: 'v5', type: 'video',
      src: '', align: 'center', width: 100, height: 280,
    };
    const html = renderBlock(block, videoCtx);
    expect(html).toContain('no URL set');
  });
});
