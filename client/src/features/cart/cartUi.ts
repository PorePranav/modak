import type { CartItem, Store } from '../../types/types';

export function isAvailable({ productOption }: CartItem) {
  return productOption.isActive && productOption.product.isActive;
}

export function getMinLeadDays(items: CartItem[], store: Store) {
  return Math.max(
    store.minLeadDays,
    ...items.map(({ productOption }) => productOption.product.minLeadDays),
  );
}

export function getLongestNoticeProducts(items: CartItem[], store: Store) {
  const minLeadDays = getMinLeadDays(items, store);
  if (minLeadDays === store.minLeadDays) return [];

  return [
    ...new Set(
      items
        .map(({ productOption }) => productOption.product)
        .filter((product) => product.minLeadDays === minLeadDays)
        .map(({ name }) => name),
    ),
  ];
}
