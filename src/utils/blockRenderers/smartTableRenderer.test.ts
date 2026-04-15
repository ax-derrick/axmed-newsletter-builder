import { describe, it, expect } from 'vitest';
import { renderSmartTable } from './smartTableRenderer';
import type { SmartTableBlock } from '../../types/blocks';

const block: SmartTableBlock = {
  id: 'st', type: 'smart-table',
  dataSource: 'contact.products',
  itemAlias: 'item',
  columns: [
    { id: 'c1', header: 'Name', variable: 'item.name' },
    { id: 'c2', header: 'Qty', variable: 'item.qty' },
  ],
  headerBg: '#4A25AA',
  headerText: '#ffffff',
};

describe('renderSmartTable', () => {
  it('emits HubL for loop', () => {
    const html = renderSmartTable(block, { mode: 'email', syntax: 'hubl', sampleData: {}, depth: 0 });
    expect(html).toContain('{% for item in contact.products %}');
    expect(html).toContain('{{ item.name }}');
    expect(html).toContain('{% endfor %}');
  });

  it('emits Handlebars each', () => {
    const html = renderSmartTable(block, { mode: 'email', syntax: 'handlebars', sampleData: {}, depth: 0 });
    expect(html).toContain('{{#each products}}');
    expect(html).toContain('{{/each}}');
  });

  it('preview expands rows', () => {
    const html = renderSmartTable(block, {
      mode: 'preview', syntax: 'hubl',
      sampleData: { contact: { products: [{ name: 'A', qty: 2 }, { name: 'B', qty: 5 }] } },
      depth: 0,
    });
    expect(html).toContain('A');
    expect(html).toContain('B');
    expect(html).toContain('2');
    expect(html).toContain('5');
  });

  it('preview empty', () => {
    const html = renderSmartTable(block, {
      mode: 'preview', syntax: 'hubl', sampleData: {}, depth: 0,
    });
    expect(html).toContain('No rows in sample data');
  });
});
