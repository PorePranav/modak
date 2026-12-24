import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

import { createAddress as createAddressApi } from '../../services/apiAddresses';
import type { Address, AddressPayload } from '../../types/types';

export function useCreateAddress() {
  const queryClient = useQueryClient();

  const { mutate: createAddress, isPending: isCreating } = useMutation<
    Address,
    Error,
    AddressPayload
  >({
    mutationFn: createAddressApi,
    onSuccess: (address) => {
      toast.success('Address saved');
      queryClient.setQueryData<Address[]>(['addresses'], (prev) =>
        prev ? [...prev, address] : prev,
      );
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    },
    onError: (error) => {
      toast.error(error.message || 'Could not save the address');
    },
  });

  return { createAddress, isCreating };
}
