import { useQuery } from '@tanstack/react-query';

import { fetchCustomer as fetchCustomerApi } from '../../../services/apiAdmin';

export function useCustomer(customerId: string) {
  const {
    data: customer,
    isPending,
    error,
    refetch,
  } = useQuery({
    queryKey: ['admin', 'customer', customerId],
    queryFn: () => fetchCustomerApi(customerId),
    enabled: customerId !== '',
  });

  return { customer, isPending, error, refetch };
}
