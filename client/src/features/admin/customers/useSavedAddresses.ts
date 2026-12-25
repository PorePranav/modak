import { useQuery } from '@tanstack/react-query';

import { fetchSavedAddresses as fetchSavedAddressesApi } from '../../../services/apiAdmin';

export function useSavedAddresses(phone: string) {
  const { data: savedAddresses = [] } = useQuery({
    queryKey: ['admin', 'savedAddresses', phone],
    queryFn: () => fetchSavedAddressesApi(phone),
    enabled: /^[6-9]\d{9}$/.test(phone),
  });

  return { savedAddresses };
}
