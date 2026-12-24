import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchOrders as fetchOrdersApi } from '../../../services/apiAdmin';
import type { AdminOrderParams } from '../../../types/adminTypes';

export function useAdminOrders(params: AdminOrderParams) {
  const { data, isPending, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ['admin', 'orders', params],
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
