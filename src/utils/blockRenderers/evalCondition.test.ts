import { describe, it, expect } from 'vitest';
import { evalCondition } from './evalCondition';

describe('evalCondition', () => {
  const data = { contact: { product_type: 'pharma', company: '' } };
  it('equals matches', () => expect(evalCondition({ variable: 'contact.product_type', operator: 'equals', value: 'pharma' }, data)).toBe(true));
  it('equals mismatch', () => expect(evalCondition({ variable: 'contact.product_type', operator: 'equals', value: 'diag' }, data)).toBe(false));
  it('exists truthy', () => expect(evalCondition({ variable: 'contact.product_type', operator: 'exists' }, data)).toBe(true));
  it('exists for empty string', () => expect(evalCondition({ variable: 'contact.company', operator: 'exists' }, data)).toBe(false));
  it('contains', () => expect(evalCondition({ variable: 'contact.product_type', operator: 'contains', value: 'harm' }, data)).toBe(true));
});
