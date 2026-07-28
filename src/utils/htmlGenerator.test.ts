import { describe, it, expect } from 'vitest';
import { generateEmailHtml, generatePreviewHtml } from './htmlGenerator';
import type { Newsletter } from '../types/blocks';

function sample(): Newsletter {
  return {
    id: 'n1',
    name: 'Test',
    subject: 'Test',
    preheader: 'Peek',
    blocks: [
      { id: 'h', type: 'header', logoUrl: 'logo.png', logoWidth: 120, logoAlt: 'A', align: 'left' },
      { id: 't', type: 'text', content: '<p>Hi</p>', align: 'left' },
      { id: 'b', type: 'button', text: 'Go', url: 'https://example.com', bgColor: '#302AB0', textColor: '#fff', borderRadius: 32, align: 'center' },
      { id: 'f', type: 'footer', companyName: 'Acme', address: '1 St', unsubscribeUrl: '#', socialLinks: [], logoUrl: '', logoWidth: 100, copyright: '© Acme' },
    ],
    sampleData: {},
    version: 1,
    createdAt: 'now',
    updatedAt: 'now',
  };
}

describe('generateEmailHtml', () => {
  it('produces a full HTML document', () => {
    const html = generateEmailHtml(sample(), 'hubl');
    expect(html).toContain('<!DOCTYPE html');
    expect(html).toContain('<html');
    expect(html).toContain('Peek');
    expect(html).toContain('Hi');
    expect(html).toContain('logo.png');
    expect(html).toContain('Acme');
  });

  it('scopes mobile padding to block cells instead of every nested table cell', () => {
    const html = generateEmailHtml(sample(), 'hubl');

    expect(html).not.toContain('.email-stack td {');
    expect(html).toContain('.email-block { padding-left: 20px !important; padding-right: 20px !important; }');
    expect(html).toContain('class="email-block"');
  });

  it('expands both the button table and link in the mobile layout', () => {
    const html = generateEmailHtml(sample(), 'hubl');

    expect(html).toContain('.email-btn__table { width: 100% !important; }');
    expect(html).toContain('class="email-btn__table"');
    expect(html).toContain('.email-btn a { display: block !important; width: 100% !important;');
  });
});

describe('generatePreviewHtml', () => {
  it('produces HTML that can be dangerouslySetInnerHTML-ed', () => {
    const html = generatePreviewHtml(sample());
    expect(html).toContain('Hi');
    expect(html).not.toContain('<!DOCTYPE html');
  });
});
