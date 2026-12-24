import { useQuery } from '@tanstack/react-query';

import { fetchAddresses as fetchAddressesApi } from '../../services/apiAddresses';

export function useAddresses(enabled = true) {
  const {
    data: addresses = [],
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['addresses'],
    queryFn: fetchAddressesApi,
    enabled,
  });

  return { addresses, isPending, error, refetch };
}
