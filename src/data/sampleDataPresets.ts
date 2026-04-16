export interface SampleDataPreset {
  id: string;
  name: string;
  description: string;
  data: Record<string, unknown>;
}

export const SAMPLE_DATA_PRESETS: SampleDataPreset[] = [
  {
    id: 'pharma',
    name: 'Pharma customer',
    description: 'A customer who orders pharmaceutical products',
    data: {
      contact: {
        firstname: 'Sarah',
        lastname: 'Johnson',
        email: 'sarah@medtech.example',
        company: 'MedTech Pharma Ltd',
        product_type: 'pharma',
        region: 'EU',
        products: [
          { name: 'Paracetamol 500mg', qty: 1000, price: '$120' },
          { name: 'Amoxicillin 250mg', qty: 500, price: '$340' },
          { name: 'Ibuprofen 200mg', qty: 2000, price: '$180' },
        ],
      },
      site_settings: {
        company_name: 'Axmed',
        company_city: 'London',
        company_state: 'UK',
      },
    },
  },
  {
    id: 'diagnostics',
    name: 'Diagnostics customer',
    description: 'A customer focused on diagnostic equipment',
    data: {
      contact: {
        firstname: 'Dr. Ahmed',
        lastname: 'Hassan',
        email: 'ahmed@lab.example',
        company: 'City Diagnostics Lab',
        product_type: 'diagnostics',
        region: 'MENA',
        products: [
          { name: 'Glucose Test Strips', qty: 5000, price: '$0.42/ea' },
          { name: 'HbA1c Analyzer', qty: 2, price: '$2,400' },
        ],
      },
      site_settings: {
        company_name: 'Axmed',
        company_city: 'London',
        company_state: 'UK',
      },
    },
  },
  {
    id: 'new-customer',
    name: 'New customer (no orders yet)',
    description: 'Recently signed up — no order history',
    data: {
      contact: {
        firstname: 'Maria',
        lastname: 'Garcia',
        email: 'maria.garcia@newclinic.example',
        company: 'New Clinic',
        product_type: '',
        region: 'LATAM',
        products: [],
      },
      site_settings: {
        company_name: 'Axmed',
        company_city: 'London',
        company_state: 'UK',
      },
    },
  },
  {
    id: 'wholesale',
    name: 'Wholesale distributor',
    description: 'Large-volume distributor with wide catalog',
    data: {
      contact: {
        firstname: 'James',
        lastname: 'Okafor',
        email: 'james@distco.example',
        company: 'DistCo West Africa',
        product_type: 'wholesale',
        region: 'AFRICA',
        products: [
          { name: 'Azithromycin 500mg', qty: 10000, price: '$0.88/ea' },
          { name: 'Metformin 500mg', qty: 25000, price: '$0.14/ea' },
          { name: 'Artemether/Lumefantrine', qty: 5000, price: '$3.40/ea' },
          { name: 'Ciprofloxacin 500mg', qty: 8000, price: '$0.62/ea' },
        ],
      },
      site_settings: {
        company_name: 'Axmed',
        company_city: 'London',
        company_state: 'UK',
      },
    },
  },
  {
    id: 'commercial-ops',
    name: 'Commercial Ops (digest)',
    description: 'Order pipeline data for daily digest emails',
    data: {
      contact: {
        firstname: 'Operations',
        lastname: 'Team',
        email: 'ops@axmed.com',
        company: 'Axmed',
        product_type: 'internal',
        region: 'Global',
        products: [],
      },
      org: {
        name: 'Kaduna State Health Supplies Management Agency (KADHSMA)',
        id: '409',
        orders: [
          { id: 'O-20250929000125', lastBids: '0', status: 'under_quotation', ready: '7 / 8', percentReady: '87.5%', days: '198d' },
          { id: 'O-20260106000182', lastBids: '2', status: 'sourcing', ready: '11 / 15', percentReady: '73.3%', days: '99d' },
          { id: 'O-20251117000151', lastBids: '0', status: 'under_quotation', ready: '40 / 152', percentReady: '26.3%', days: '145d' },
        ],
      },
      digest: {
        date: 'April 16th 2026, 6:00:36 am',
        monthName: 'April',
      },
      site_settings: {
        company_name: 'Axmed',
        company_city: 'London',
        company_state: 'UK',
      },
    },
  },
];
