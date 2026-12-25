import { useQuery } from '@tanstack/react-query';

import { fetchOperators as fetchOperatorsApi } from '../../../services/apiAdmin';

export function useOperators() {
  const {
    data: operators,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'operators'],
    queryFn: fetchOperatorsApi,
  });

  return { operators, isPending, error, refetch };
}
