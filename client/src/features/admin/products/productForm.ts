import type {
  AdminProduct,
  ProductOptionPayload,
  ProductPayload,
} from '../../../types/adminTypes';
import type { ProductCategory, ProductUnit } from '../../../types/types';

export type ProductValues = {
  name: string;
  marathiName: string;
  category: ProductCategory;
  minLeadDays: string;
  description: string;
  hsnCode: string;
  gstRate: string;
  isActive: boolean;
};

export type OptionValues = {
  label: string;
  unit: ProductUnit;
  amount: string;
  price: string;
  tallyName: string;
};

export const emptyProduct: ProductValues = {
  name: '',
  marathiName: '',
  category: 'SWEETS',
  minLeadDays: '0',
  description: '',
  hsnCode: '210690',
  gstRate: '5',
  isActive: true,
};

export const emptyOption: OptionValues = {
  label: '',
  unit: 'PIECE',
  amount: '',
  price: '',
  tallyName: '',
};

export const toProductValues = ({
  name,
  marathiName,
  category,
  minLeadDays,
  description,
  hsnCode,
  gstRate,
  isActive,
}: AdminProduct): ProductValues => ({
  name,
  marathiName: marathiName ?? '',
  category,
  minLeadDays: String(minLeadDays),
  description,
  hsnCode,
  gstRate: String(Number(gstRate)),
  isActive,
});

export const toProductPayload = (values: ProductValues): ProductPayload => ({
  ...values,
  gstRate: Number(values.gstRate),
  minLeadDays: Number(values.minLeadDays),
});

export const toOptionPayload = (
  values: OptionValues,
): ProductOptionPayload => ({
  ...values,
  amount: Number(values.amount),
  price: Number(values.price),
});

export function amountLabel(unit: ProductUnit, amount: number) {
  if (unit === 'GRAM') return `${amount} g`;
  return `${amount} ${amount === 1 ? 'piece' : 'pieces'}`;
}
