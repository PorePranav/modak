import { useQuery } from '@tanstack/react-query';

import { fetchProduct as fetchProductApi } from '../../../services/apiAdmin';

export function useAdminProduct(productId: string) {
  const {
    data: product,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'product', productId],
    queryFn: () => fetchProductApi(productId),
  });

  return { product, isPending, error, refetch };
}
