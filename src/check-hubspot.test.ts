import { describe, it } from 'vitest';
import { toHubSpot } from './utils/exportTransformers';

describe('check hubspot output', () => {
  it('logs the actual output', () => {
    const input = `<!DOCTYPE html><html><head></head><body>
{{ tender.skuCount | default:"3" }}
{{ supplier.name | default:"Cipla Pharmaceuticals" }}
{{ contact.firstname | default:"there" }}
{{ site_settings.company_name }}
{{ unsubscribe_link }}
</body></html>`;
    const output = toHubSpot(input);
    console.log('====OUTPUT====');
    console.log(output);
    console.log('====END====');
  });
});
