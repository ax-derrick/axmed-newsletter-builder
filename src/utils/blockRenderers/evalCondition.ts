import type { Condition } from '../../types/blocks';

function resolveVariable(path: string, data: Record<string, unknown>): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && !Array.isArray(acc)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, data);
}

export function evalCondition(cond: Condition, data: Record<string, unknown>): boolean {
  const value = resolveVariable(cond.variable, data);
  switch (cond.operator) {
    case 'equals': return String(value) === String(cond.value ?? '');
    case 'not_equals': return String(value) !== String(cond.value ?? '');
    case 'contains': return typeof value === 'string' && value.includes(cond.value ?? '');
    case 'exists': return value !== undefined && value !== null && value !== '';
    case 'not_exists': return value === undefined || value === null || value === '';
  }
}
