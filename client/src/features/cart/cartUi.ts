import type { CartItem } from '../../types/types';

export function isAvailable({ productOption }: CartItem) {
  return productOption.isActive && productOption.product.isActive;
}
