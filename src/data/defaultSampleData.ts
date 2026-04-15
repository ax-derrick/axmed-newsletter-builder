/**
 * Exhaustive default sample data used for previews when the newsletter's sampleData is empty.
 * Every variable in `variableCatalog.ts` AND every `{{ site_settings.* }}` merge tag referenced
 * by the default Footer block resolves to a real value from this object.
 */
export const DEFAULT_SAMPLE_DATA: Record<string, unknown> = {
  contact: {
    firstname: 'Sarah',
    lastname: 'Johnson',
    email: 'sarah.johnson@medtech.example',
    company: 'MedTech Pharma Ltd',
    product_type: 'pharma',
    region: 'EU',
    products: [
      { name: 'Paracetamol 500mg', quantity: 1000, price: '$120', sku: 'PCM-500' },
      { name: 'Amoxicillin 250mg', quantity: 500, price: '$340', sku: 'AMX-250' },
      { name: 'Ibuprofen 200mg', quantity: 2000, price: '$180', sku: 'IBU-200' },
    ],
    plan: 'premium',
    orders_count: 12,
    joined_at: '2024-03-14',
  },
  site_settings: {
    company_name: 'Axmed',
    company_street_address_1: '123 Health Street',
    company_city: 'London',
    company_state: 'UK',
    company_postal_code: 'EC1A 1BB',
    company_country: 'United Kingdom',
  },
  unsubscribe_link: 'https://axmed.com/unsubscribe?token=sample',
};
