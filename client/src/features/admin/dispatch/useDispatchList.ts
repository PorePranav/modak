import { useQuery } from '@tanstack/react-query';

import { fetchDispatchList as fetchDispatchListApi } from '../../../services/apiAdmin';

export function useDispatchList(date: string) {
  const {
    data: orders,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'dispatch', date],
    queryFn: () => fetchDispatchListApi(date),
  });

  return { orders, isPending, error, refetch };
}
