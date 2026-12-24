import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { updateAddress as updateAddressApi } from '../../services/apiAddresses';
import type { Address, UpdateAddressPayload } from '../../types/types';

export function useUpdateAddress() {
  const queryClient = useQueryClient();

  const { mutate: updateAddress, isPending: isUpdating } = useMutation<
    Address,
    Error,
    UpdateAddressPayload
  >({
    mutationFn: updateAddressApi,
    onSuccess: (address) => {
      toast.success('Address saved');
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      queryClient.invalidateQueries({ queryKey: ['delivery-fee', address.id] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not save the address');
    },
  });

  return { updateAddress, isUpdating };
}
