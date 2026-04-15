export type VariableType = 'string' | 'number' | 'boolean' | 'array' | 'object';

export interface VariableDefinition {
  key: string;       // e.g., "contact.firstname"
  label: string;     // e.g., "First name"
  category: string;  // e.g., "Customer"
  type: VariableType;
  defaultValue?: string;
}

export const DEFAULT_VARIABLES: VariableDefinition[] = [
  // Customer
  { key: 'contact.firstname', label: 'First name', category: 'Customer', type: 'string', defaultValue: 'there' },
  { key: 'contact.lastname', label: 'Last name', category: 'Customer', type: 'string' },
  { key: 'contact.email', label: 'Email', category: 'Customer', type: 'string' },
  { key: 'contact.company', label: 'Company', category: 'Customer', type: 'string' },
  { key: 'contact.product_type', label: 'Product type', category: 'Customer', type: 'string' },
  { key: 'contact.region', label: 'Region', category: 'Customer', type: 'string' },
  { key: 'contact.products', label: 'Products', category: 'Customer', type: 'array' },
  // Company
  { key: 'site_settings.company_name', label: 'Company name', category: 'Company', type: 'string', defaultValue: 'Axmed' },
  // System
  { key: 'unsubscribe_link', label: 'Unsubscribe URL', category: 'System', type: 'string' },
];

export function groupVariablesByCategory(vars: VariableDefinition[]): Record<string, VariableDefinition[]> {
  return vars.reduce((acc, v) => {
    (acc[v.category] ||= []).push(v);
    return acc;
  }, {} as Record<string, VariableDefinition[]>);
}
