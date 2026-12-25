import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { fetchCustomers as fetchCustomersApi } from '../../../services/apiAdmin';
import type { CustomerParams } from '../../../types/adminTypes';

export function useCustomers(params: CustomerParams, enabled = true) {
  const { data, isPending, isPlaceholderData, error, refetch } = useQuery({
    queryKey: ['admin', 'customers', params],
    queryFn: () => fetchCustomersApi(params),
    placeholderData: keepPreviousData,
    enabled,
  });

  return {
    customers: data?.customers ?? [],
    total: data?.total ?? 0,
    dues: data?.dues,
    isPending,
    isPlaceholderData,
    error,
    refetch,
  };
}
