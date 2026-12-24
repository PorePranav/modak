import { useQuery } from '@tanstack/react-query';

import { fetchDeliveryFee as fetchDeliveryFeeApi } from '../../services/apiAddresses';

export function useDeliveryFee(addressId: string | undefined) {
  const {
    data: deliveryFee,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['delivery-fee', addressId],
    queryFn: () => fetchDeliveryFeeApi(addressId!),
    enabled: Boolean(addressId),
  });

  return { deliveryFee, isLoading, error };
}
