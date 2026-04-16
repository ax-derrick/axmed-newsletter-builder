import { describe, it, expect } from 'vitest';
import { serializeVariablesInHtml, toHubSpotTokens } from './variablePills';

describe('serializeVariablesInHtml (HubL)', () => {
  it('converts pill spans to HubL merge tags', () => {
    const input = `Hi <span data-variable="contact.firstname" data-default="there" class="variable-pill">First name</span>!`;
    const out = serializeVariablesInHtml(input, 'hubl');
    expect(out).toBe('Hi {{ contact.firstname | default:"there" }}!');
  });

  it('omits default when not provided', () => {
    const input = `<span data-variable="contact.email" class="variable-pill">Email</span>`;
    const out = serializeVariablesInHtml(input, 'hubl');
    expect(out).toBe('{{ contact.email }}');
  });

  it('handles multiple pills', () => {
    const input = `<span data-variable="a" class="variable-pill">A</span> and <span data-variable="b" class="variable-pill">B</span>`;
    expect(serializeVariablesInHtml(input, 'hubl')).toBe('{{ a }} and {{ b }}');
  });
});

describe('serializeVariablesInHtml (Handlebars)', () => {
  it('converts pill spans to Handlebars tags (no default filter)', () => {
    const input = `Hi <span data-variable="firstname" data-default="there" class="variable-pill">First name</span>!`;
    const out = serializeVariablesInHtml(input, 'handlebars');
    expect(out).toBe('Hi {{firstname}}!');
  });
});

describe('toHubSpotTokens', () => {
  it('rewrites contact token with default', () => {
    const input = '{{ contact.firstname | default:"there" }}';
    expect(toHubSpotTokens(input)).toBe('{{ personalization_token("contact.firstname", "there") }}');
  });

  it('rewrites contact token without default to empty fallback', () => {
    const input = '{{ contact.lastname }}';
    expect(toHubSpotTokens(input)).toBe('{{ personalization_token("contact.lastname", "") }}');
  });

  it('passes through site_settings tokens', () => {
    const input = '{{ site_settings.company_name }}';
    expect(toHubSpotTokens(input)).toBe('{{ site_settings.company_name }}');
  });

  it('passes through for/endfor loop tags', () => {
    const input = '{% for org in digest.organisations %}{% endfor %}';
    expect(toHubSpotTokens(input)).toBe('{% for org in digest.organisations %}{% endfor %}');
  });

  it('rewrites multiple tokens in one string', () => {
    const input = 'Hi {{ contact.firstname | default:"there" }}, your org is {{ contact.company }}';
    expect(toHubSpotTokens(input)).toBe(
      'Hi {{ personalization_token("contact.firstname", "there") }}, your org is {{ personalization_token("contact.company", "") }}'
    );
  });
});
