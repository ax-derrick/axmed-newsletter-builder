import { describe, it, expect } from 'vitest';
import { toHubSpot, toSendGrid, stripDocWrappers } from './exportTransformers';

const FULL_HTML = `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet" type="text/css" />
  <style>body { margin: 0; } h1 { color: red; }</style>
</head>
<body style="margin: 0; padding: 0;">
  <table role="presentation" width="100%"><tr><td>Hello {{ contact.firstname | default:"there" }}</td></tr></table>
</body>
</html>`;

describe('stripDocWrappers', () => {
  it('extracts body content without html/head/body tags', () => {
    const result = stripDocWrappers(FULL_HTML);
    expect(result).not.toContain('<!DOCTYPE');
    expect(result).not.toContain('<html');
    expect(result).not.toContain('<head');
    expect(result).not.toContain('<body');
    expect(result).not.toContain('</html>');
    expect(result).not.toContain('</body>');
    expect(result).toContain('<table role="presentation"');
    expect(result).toContain('Hello');
  });

  it('removes <style> blocks', () => {
    const result = stripDocWrappers(FULL_HTML);
    expect(result).not.toContain('<style');
    expect(result).not.toContain('</style>');
  });

  it('removes <link> tags', () => {
    const result = stripDocWrappers(FULL_HTML);
    expect(result).not.toContain('<link');
  });
});

describe('toHubSpot', () => {
  it('strips wrappers and rewrites tokens', () => {
    const result = toHubSpot(FULL_HTML);
    expect(result).not.toContain('<html');
    expect(result).toContain('personalization_token("contact.firstname", "there")');
  });
});

describe('toSendGrid', () => {
  it('strips wrappers and keeps handlebars tokens', () => {
    const input = FULL_HTML.replace(
      '{{ contact.firstname | default:"there" }}',
      '{{firstname}}'
    );
    const result = toSendGrid(input);
    expect(result).not.toContain('<html');
    expect(result).toContain('{{firstname}}');
  });
});
