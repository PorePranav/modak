import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchAllProducts as fetchAllProductsApi } from '../../services/apiProducts';

export function useAllProducts(search: string) {
  const { data, isPending, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ['products', 'all', search],
    queryFn: () => fetchAllProductsApi(search),
    placeholderData: keepPreviousData,
  });

  return {
    products: data?.products ?? [],
    isPending,
    isPlaceholderData,
    error,
    refetch,
  };
}
