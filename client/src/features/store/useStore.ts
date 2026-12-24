import { useQuery } from '@tanstack/react-query';

import { fetchStore as fetchStoreApi } from '../../services/apiStore';

export function useStore() {
  const {
    data: store,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['store'],
    queryFn: fetchStoreApi,
  });

  return { store, isPending, error, refetch };
}
