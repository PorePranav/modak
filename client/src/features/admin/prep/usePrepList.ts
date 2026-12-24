import { useQuery } from '@tanstack/react-query';

import { fetchPrepList as fetchPrepListApi } from '../../../services/apiAdmin';

export function usePrepList(date: string) {
  const {
    data: prepList,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'prep-list', date],
    queryFn: () => fetchPrepListApi(date),
  });

  return { prepList, isPending, error, refetch };
}
