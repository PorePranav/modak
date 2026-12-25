import type { Product } from '../../types/types';
import { lowestPrice } from './productUi';

export type PriceRange = {
  id: string;
  label: string;
  includes: (price: number) => boolean;
};

export const priceRanges: PriceRange[] = [
  { id: 'low', label: 'Under ₹100', includes: (price) => price < 100 },
  {
    id: 'mid',
    label: '₹100 to ₹150',
    includes: (price) => price >= 100 && price <= 150,
  },
  { id: 'high', label: 'Above ₹150', includes: (price) => price > 150 },
];

export function readPriceRange(value: string | null) {
  return priceRanges.find(({ id }) => id === value);
}

export function isInPriceRange({ options }: Product, range?: PriceRange) {
  return !range || range.includes(lowestPrice(options));
}
