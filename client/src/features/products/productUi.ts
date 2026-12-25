import type { ProductOption } from '../../types/types';
import { formatAmount } from '../../utils/currency';

export function sizesLabel(options: ProductOption[]) {
  return options.length === 1 ? options[0].label : `${options.length} sizes`;
}

export function lowestPrice(options: ProductOption[]) {
  return Math.min(...options.map(({ price }) => Number(price)));
}

export function priceLabel(options: ProductOption[]) {
  const lowest = lowestPrice(options);
  const isSamePrice = options.every(({ price }) => Number(price) === lowest);

  return isSamePrice ? formatAmount(lowest) : `From ${formatAmount(lowest)}`;
}

export const productGridClass =
  'grid grid-cols-2 gap-x-3 gap-y-0 sm:grid-cols-3 sm:gap-x-4 xl:grid-cols-4';
