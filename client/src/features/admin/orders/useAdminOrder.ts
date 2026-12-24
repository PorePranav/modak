import { useQuery } from '@tanstack/react-query';

import { fetchOrder as fetchOrderApi } from '../../../services/apiAdmin';

export function useAdminOrder(orderId: string) {
  const {
    data: order,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'order', orderId],
    queryFn: () => fetchOrderApi(orderId),
  });

  return { order, isPending, error, refetch };
}
