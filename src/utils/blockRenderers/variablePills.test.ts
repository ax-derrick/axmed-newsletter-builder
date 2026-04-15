import { describe, it, expect } from 'vitest';
import { serializeVariablesInHtml } from './variablePills';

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
