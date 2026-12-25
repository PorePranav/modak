import api from './api';
import type { Product, ProductPage, ProductParams } from '../types/types';

const MAX_LIMIT = 100;

export async function fetchProducts({
  page,
  limit,
  search,
  category,
}: ProductParams): Promise<ProductPage> {
  const { data } = await api.get('/products', {
    params: { page, limit, search: search || undefined, category },
  });
  return {
    products: data.data,
    total: data.total,
    page: data.page,
    limit: data.limit,
  };
}

export async function fetchAllProducts(search: string): Promise<ProductPage> {
  const firstPage = await fetchProducts({ page: 1, limit: MAX_LIMIT, search });
  const pageCount = Math.ceil(firstPage.total / MAX_LIMIT);
  const otherPages = await Promise.all(
    Array.from({ length: Math.max(pageCount - 1, 0) }, (_, i) =>
      fetchProducts({ page: i + 2, limit: MAX_LIMIT, search }),
    ),
  );

  return {
    ...firstPage,
    products: [firstPage, ...otherPages].flatMap(({ products }) => products),
  };
}

export async function fetchProduct(productId: string): Promise<Product> {
  const { data } = await api.get(`/products/${productId}`);
  return data.data;
}
