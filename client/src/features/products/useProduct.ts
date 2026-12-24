import { useQuery, useQueryClient } from '@tanstack/react-query';

import { fetchProduct as fetchProductApi } from '../../services/apiProducts';
import type { ProductPage } from '../../types/types';

export function useProduct(productId: string) {
  const queryClient = useQueryClient();

  const {
    data: product,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['product', productId],
    queryFn: () => fetchProductApi(productId),
    placeholderData: () =>
      queryClient
        .getQueriesData<ProductPage>({ queryKey: ['products'] })
        .flatMap(([, data]) => data?.products ?? [])
        .find(({ id }) => id === productId),
  });

  return { product, isPending, error, refetch };
}
