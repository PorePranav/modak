import { useQuery } from '@tanstack/react-query';

import { fetchStore as fetchStoreApi } from '../../../services/apiAdmin';

export function useAdminStore() {
  const {
    data: store,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'store'],
    queryFn: fetchStoreApi,
  });

  return { store, isPending, error, refetch };
}
