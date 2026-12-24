import { useQuery } from '@tanstack/react-query';

import { fetchOrder as fetchOrderApi } from '../../services/apiOrders';

const POLL_INTERVAL = 3000;
const MAX_POLLS = 20;

export function useOrder(orderId: string, pollWhilePending = false) {
  const {
    data: order,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => fetchOrderApi(orderId),
    refetchInterval: ({ state }) =>
      pollWhilePending &&
      state.data?.status === 'PENDING' &&
      state.dataUpdateCount < MAX_POLLS
        ? POLL_INTERVAL
        : false,
  });

  return { order, isPending, error, refetch };
}
