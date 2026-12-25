import type { CustomerType } from '../../../types/adminTypes';

export const customerTypeLabels: Record<CustomerType, string> = {
  RETAIL: 'Retail',
  WHOLESALE: 'Wholesale',
};

export const customerTypes: { value: CustomerType; label: string }[] = [
  { value: 'RETAIL', label: customerTypeLabels.RETAIL },
  { value: 'WHOLESALE', label: customerTypeLabels.WHOLESALE },
];

export const customerTypeFilters: {
  value: CustomerType | 'ALL';
  label: string;
}[] = [{ value: 'ALL', label: 'Retail and wholesale' }, ...customerTypes];

export function readCustomerType(value: string | null): CustomerType | '' {
  return value === 'RETAIL' || value === 'WHOLESALE' ? value : '';
}
