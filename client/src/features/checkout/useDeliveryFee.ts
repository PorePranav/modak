import { useQuery } from '@tanstack/react-query';

import { fetchDeliveryFee as fetchDeliveryFeeApi } from '../../services/apiAddresses';

export function useDeliveryFee(
  addressId: string | undefined,
  subtotal: number | undefined,
) {
  const {
    data: deliveryFee,
    isLoading,
    error,
  } = useQuery({
    queryKey: ['delivery-fee', addressId, subtotal],
    queryFn: () => fetchDeliveryFeeApi(addressId!),
    enabled: Boolean(addressId) && subtotal !== undefined,
  });

  return { deliveryFee, isLoading, error };
}
