import { useQuery } from '@tanstack/react-query';

import { fetchSavedAddresses as fetchSavedAddressesApi } from '../../../services/apiAdmin';

const PIN_CHECK_MS = 5000;

export function useSavedAddresses(phone: string) {
  const {
    data: savedAddresses = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ['admin', 'savedAddresses', phone],
    queryFn: () => fetchSavedAddressesApi(phone),
    refetchInterval: ({ state }) =>
      state.data?.some(({ isWaitingForPin }) => isWaitingForPin)
        ? PIN_CHECK_MS
        : false,
    enabled: /^[6-9]\d{9}$/.test(phone),
  });

  return { savedAddresses, isLoading, error };
}
