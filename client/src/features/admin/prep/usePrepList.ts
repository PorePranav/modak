import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchPrepList as fetchPrepListApi } from '../../../services/apiAdmin';
import type { PrepParams } from '../../../types/adminTypes';

export function usePrepList(params: PrepParams) {
  const {
    data: prepList,
    isPending,
    isPlaceholderData,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'prep-list', params],
    queryFn: () => fetchPrepListApi(params),
    placeholderData: keepPreviousData,
  });

  return { prepList, isPending, isPlaceholderData, error, refetch };
}
