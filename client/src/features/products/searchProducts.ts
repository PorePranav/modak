import type { Product } from '../../types/types';

export function searchProducts(products: Product[], search: string) {
  const words = search.toLowerCase().split(/\s+/).filter(Boolean);

  return products.filter(({ name, marathiName, description, options }) => {
    const text = [
      name,
      marathiName,
      description,
      ...options.map(({ label }) => label),
    ]
      .join(' ')
      .toLowerCase();

    return words.every((word) => text.includes(word));
  });
}
