import type { ProductOption } from '../../types/types';
import { formatAmount } from '../../utils/currency';

export function sizesLabel(options: ProductOption[]) {
  return options.length === 1 ? options[0].label : `${options.length} sizes`;
}

export function priceLabel(options: ProductOption[]) {
  const prices = options.map(({ price }) => Number(price));
  const lowest = Math.min(...prices);
  const isSamePrice = prices.every((price) => price === lowest);

  return isSamePrice ? formatAmount(lowest) : `From ${formatAmount(lowest)}`;
}
