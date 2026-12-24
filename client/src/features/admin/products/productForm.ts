import type {
  AdminProduct,
  ProductOptionPayload,
  ProductPayload,
} from '../../../types/adminTypes';
import type { ProductUnit } from '../../../types/types';

export type ProductValues = {
  name: string;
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
};

export const emptyProduct: ProductValues = {
  name: '',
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
};

export const toProductValues = ({
  name,
  description,
  hsnCode,
  gstRate,
  isActive,
}: AdminProduct): ProductValues => ({
  name,
  description,
  hsnCode,
  gstRate: String(Number(gstRate)),
  isActive,
});

export const toProductPayload = (values: ProductValues): ProductPayload => ({
  ...values,
  gstRate: Number(values.gstRate),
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
