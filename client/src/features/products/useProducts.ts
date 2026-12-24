import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchProducts as fetchProductsApi } from '../../services/apiProducts';
import type { ProductParams } from '../../types/types';

export function useProducts(params: ProductParams, enabled = true) {
  const { data, isPending, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ['products', params],
    queryFn: () => fetchProductsApi(params),
    placeholderData: keepPreviousData,
    enabled,
  });

  return {
    products: data?.products ?? [],
    total: data?.total ?? 0,
    isPending,
    isPlaceholderData,
    error,
    refetch,
  };
}
