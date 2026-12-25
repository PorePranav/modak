import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchProducts as fetchProductsApi } from '../../../services/apiAdmin';
import type { AdminProductParams } from '../../../types/adminTypes';

export function useAdminProducts(params: AdminProductParams) {
  const { data, isPending, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ['admin', 'products', params],
    queryFn: () => fetchProductsApi(params),
    placeholderData: keepPreviousData,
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
