import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchOrders as fetchOrdersApi } from '../../services/apiOrders';

export function useOrders(params: { page: number; limit: number }) {
  const { data, isPending, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ['orders', params],
    queryFn: () => fetchOrdersApi(params),
    placeholderData: keepPreviousData,
  });

  return {
    orders: data?.orders ?? [],
    total: data?.total ?? 0,
    isPending,
    isPlaceholderData,
    error,
    refetch,
  };
}
