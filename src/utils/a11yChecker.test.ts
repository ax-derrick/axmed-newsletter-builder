import { describe, it, expect } from 'vitest';
import { checkAccessibility } from './a11yChecker';
import type { Newsletter } from '../types/blocks';

function nl(partial: Partial<Newsletter>): Newsletter {
  return {
    id: 'n1',
    name: 'Test',
    subject: 'Test subject',
    preheader: 'Preview',
    blocks: [],
    sampleData: {},
    version: 1,
    createdAt: 'now',
    updatedAt: 'now',
    ...partial,
  };
}

describe('a11yChecker', () => {
  it('flags empty preheader', () => {
    const issues = checkAccessibility(nl({ preheader: '' }));
    expect(issues.some((i) => i.rule === 'preheader-missing')).toBe(true);
  });

  it('flags images without alt text', () => {
    const issues = checkAccessibility(
      nl({
        blocks: [
          { id: 'i1', type: 'image', src: 'x.png', alt: '', width: 100, align: 'center' },
        ],
      })
    );
    expect(issues.some((i) => i.rule === 'alt-missing')).toBe(true);
  });

  it('flags buttons with no URL', () => {
    const issues = checkAccessibility(
      nl({
        blocks: [
          {
            id: 'b1',
            type: 'button',
            text: 'Go',
            url: '#',
            bgColor: '#302AB0',
            textColor: '#fff',
            borderRadius: 32,
            align: 'center',
          },
        ],
      })
    );
    expect(issues.some((i) => i.rule === 'button-url-missing')).toBe(true);
  });

  it('passes when everything is well-formed', () => {
    const issues = checkAccessibility(
      nl({
        preheader: 'Nice preview',
        blocks: [
          {
            id: 't1',
            type: 'text',
            content: '<h1>Hello</h1><p>Lorem ipsum content.</p>',
            align: 'left',
          },
          {
            id: 'b1',
            type: 'button',
            text: 'Learn more',
            url: 'https://x.com',
            bgColor: '#302AB0',
            textColor: '#ffffff',
            borderRadius: 32,
            align: 'center',
          },
        ],
      })
    );
    expect(issues.length).toBe(0);
  });

  it('flags multiple H1', () => {
    const issues = checkAccessibility(
      nl({
        blocks: [
          { id: 't1', type: 'text', content: '<h1>One</h1>', align: 'left' },
          { id: 't2', type: 'text', content: '<h1>Two</h1>', align: 'left' },
        ],
      })
    );
    expect(issues.some((i) => i.rule === 'h1-multiple')).toBe(true);
  });

  it('flags unclear link text', () => {
    const issues = checkAccessibility(
      nl({
        blocks: [
          {
            id: 't1',
            type: 'text',
            content: '<p>Learn <a href="x">click here</a> now</p>',
            align: 'left',
          },
        ],
      })
    );
    expect(issues.some((i) => i.rule === 'link-text-unclear')).toBe(true);
  });

  it('flags low contrast button', () => {
    const issues = checkAccessibility(
      nl({
        blocks: [
          {
            id: 'b1',
            type: 'button',
            text: 'Low',
            url: 'https://x.com',
            bgColor: '#cccccc',
            textColor: '#ffffff',
            borderRadius: 32,
            align: 'center',
          },
        ],
      })
    );
    expect(issues.some((i) => i.rule === 'button-contrast')).toBe(true);
  });
});
