import type { ProductCategory } from '../../types/types';

export const categoryLabels: Record<ProductCategory, string> = {
  SWEETS: 'Sweets',
  LADOO: 'Ladoo',
  FARAL: 'Faral',
  NAMKEEN: 'Namkeen',
  CHIWDA: 'Chiwda',
  GIFT_BOX: 'Gift boxes',
  SNACK_BOX: 'Snack boxes',
  OTHER: 'Other',
};

export const categories = Object.keys(categoryLabels) as ProductCategory[];

export function readCategory(value: string | null) {
  return categories.find((category) => category === value);
}
