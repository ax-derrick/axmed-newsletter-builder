import { describe, expect, it } from 'vitest';
import { preparePreviewHtml } from './previewHtml';

const emailHtml = `<!doctype html>
<html>
  <head><style>p { color: #040b22; }</style></head>
  <body>
    <table><tr><td>
      <table class="email-container">
        <tr><td class="email-block"><span class="email-logo-surface"><img src="logo.png" /></span></td></tr>
        <tr><td class="email-block">
          <h1>Heading</h1>
          <p>Body copy</p>
          <ul><li>List item</li></ul>
          <a href="#">Link</a>
          <div class="email-divider"></div>
          <table><tr><th>Header</th><td>Cell</td></tr></table>
          <a class="email-cta" style="color:#fff;background:#302AB0">CTA</a>
        </td></tr>
      </table>
    </td></tr></table>
  </body>
</html>`;

describe('preparePreviewHtml', () => {
  it('returns light preview HTML unchanged', () => {
    expect(preparePreviewHtml(emailHtml, 'light')).toBe(emailHtml);
  });

  it('injects a scoped, readable dark palette before the closing head', () => {
    const html = preparePreviewHtml(emailHtml, 'dark');

    expect(html).toContain('<style data-preview-dark-theme>');
    expect(html.indexOf('data-preview-dark-theme')).toBeLessThan(html.indexOf('</head>'));
    expect(html).toContain('background: #1a1a2e !important');
    expect(html).toContain('.email-container');
    expect(html).toContain('background-color: #1e1e2e !important');
    expect(html).toContain('color: #d0d5dd !important');
    expect(html).toContain('color: #f8fafc !important');
    expect(html).toContain('color: #8b9cff !important');
    expect(html).toContain('border-color: #45455f !important');
    expect(html).toContain('.email-logo-surface');
    expect(html).toContain('background-color: #f8fafc !important');
  });

  it('does not override configured CTA colors', () => {
    const html = preparePreviewHtml(emailHtml, 'dark');
    const theme = html.match(/<style data-preview-dark-theme>([\s\S]*?)<\/style>/)?.[1] ?? '';

    expect(theme).toContain('a:not(.email-cta)');
    expect(theme).not.toMatch(/\.email-cta\s*\{[^}]*color:/);
    expect(theme).not.toMatch(/\.email-cta\s*\{[^}]*background/);
  });

  it('replaces an existing preview theme instead of duplicating it', () => {
    const once = preparePreviewHtml(emailHtml, 'dark');
    const twice = preparePreviewHtml(once, 'dark');

    expect(twice.match(/data-preview-dark-theme/g)).toHaveLength(1);
  });
});
