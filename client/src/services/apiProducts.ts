import api from './api';
import type { Product, ProductPage, ProductParams } from '../types/types';

export async function fetchProducts({
  page,
  limit,
  search,
}: ProductParams): Promise<ProductPage> {
  const { data } = await api.get('/products', {
    params: { page, limit, search: search || undefined },
  });
  return {
    products: data.data,
    total: data.total,
    page: data.page,
    limit: data.limit,
  };
}

export async function fetchProduct(productId: string): Promise<Product> {
  const { data } = await api.get(`/products/${productId}`);
  return data.data;
}
